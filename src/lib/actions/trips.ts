'use server';

import { randomUUID } from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { getCurrentUser, assertTripOrganizer } from '@/lib/dal/auth';
import { verifyHumanRequest } from '@/lib/bot-guard';
import { tags } from '@/lib/cache-tags';
import { sendAfterResponse, sendBookingReceiptEmail, sendRequestResolvedEmail } from '@/lib/email';
import { expire, refresh } from './invalidate';
import { ActionError, NotFoundError, fromZodError, guard, ok, type ActionResult } from './result';
import {
  payDepositSchema,
  resolveRequestSchema,
  submitRequestSchema,
} from '@/lib/schemas';

/* The join flow: request, resolve, pay.

   Every action follows the same order — resolve the actor, validate the input,
   authorize, write, invalidate. Authorization is here rather than only in
   middleware because a Server Action is a public endpoint: hiding a button does
   not stop anyone POSTing to it. */

export async function submitRequest(input: unknown): Promise<ActionResult<{ id: string }>> {
  return guard(async () => {
    const botCheck = await verifyHumanRequest();
    if (!botCheck.allowed) {
      throw new ActionError(botCheck.reason ?? 'Request blocked');
    }

    const actor = await getCurrentUser();

    const parsed = submitRequestSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const {
      tripId,
      note,
      emergencyContact,
      emergencyPhone,
      passportCountry,
      insuranceDocUrl,
      referralCode,
    } = parsed.data;

    /* These three reads are independent — they share nothing but the actor and
       the trip id — so they go together rather than in series. Each is a
       round-trip to a remote database; run sequentially, a cold first submit
       could take longer than the client waits. The error priority below is
       unchanged: trip existence first, then membership, then an open request. */
    const [trip, membership, existing] = await Promise.all([
      db.query.trips.findFirst({ where: eq(schema.trips.id, tripId) }),
      db.query.groupMembers.findFirst({
        where: and(
          eq(schema.groupMembers.tripId, tripId),
          eq(schema.groupMembers.userId, actor.id)
        ),
      }),
      db.query.joinRequests.findFirst({
        where: and(
          eq(schema.joinRequests.tripId, tripId),
          eq(schema.joinRequests.userId, actor.id),
          sql`${schema.joinRequests.status} <> 'declined'`
        ),
      }),
    ]);

    if (!trip) throw new NotFoundError('That trip no longer exists');
    // Already a member? Requesting again is meaningless, and the partial unique
    // index would reject the insert with a constraint error. Say so instead.
    if (membership) throw new ActionError('You are already on this trip');
    if (existing) throw new ActionError('You already have a request open for this trip');

    const [row] = await db
      .insert(schema.joinRequests)
      .values({
        tripId,
        userId: actor.id,
        note,
        emergencyContact,
        emergencyPhone,
        passportCountry: passportCountry || null,
        insuranceDocUrl: insuranceDocUrl || null,
        referralCode: referralCode?.trim().toUpperCase() || null,
        status: 'pending',
      })
      .returning({ id: schema.joinRequests.id });

    expire(tags.userRequest(actor.id, tripId), tags.groupRequests(tripId));

    return ok({ id: row.id });
  });
}

export async function resolveRequest(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = resolveRequestSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { requestId, approved } = parsed.data;

    const request = await db.query.joinRequests.findFirst({
      where: eq(schema.joinRequests.id, requestId),
    });
    if (!request) throw new NotFoundError('That request no longer exists');

    // Organizer of *this* trip only — not any organizer.
    await assertTripOrganizer(actor, request.tripId);

    if (request.status !== 'pending') {
      throw new ActionError('That request has already been resolved');
    }

    const trip = await db.query.trips.findFirst({
      where: eq(schema.trips.id, request.tripId),
    });
    if (!trip) throw new NotFoundError('That trip no longer exists');

    if (approved && trip.seatsTaken >= trip.capacity) {
      throw new ActionError('This trip is full — no seats left to approve into');
    }

    /* One transaction: approving means resolving the request, adding the member
       and taking a seat. A partial apply would leave a member with no seat
       counted, or a full trip with a pending request that can never resolve. */
    await db.transaction(async (tx) => {
      await tx
        .update(schema.joinRequests)
        .set({
          status: approved ? 'approved' : 'declined',
          resolvedAt: new Date(),
          resolvedBy: actor.id,
        })
        .where(eq(schema.joinRequests.id, requestId));

      if (approved) {
        await tx
          .insert(schema.groupMembers)
          .values({ tripId: request.tripId, userId: request.userId, role: 'traveller' })
          .onConflictDoNothing();

        await tx
          .update(schema.trips)
          .set({ seatsTaken: sql`${schema.trips.seatsTaken} + 1` })
          .where(eq(schema.trips.id, request.tripId));
      }

      await tx.insert(schema.notifications).values({
        userId: request.userId,
        kind: approved ? 'approved' : 'system',
        title: approved
          ? `${actor.name} approved your request`
          : `Your request for ${trip.name} was declined`,
        body: approved
          ? `You’re in for ${trip.name}. Pay your deposit to lock your spot.`
          : 'The organiser could not offer you a place this time.',
      });
    });

    expire(
      tags.groupRequests(request.tripId),
      tags.groupMembers(request.tripId),
      tags.userRequest(request.userId, request.tripId),
      tags.userNotifications(request.userId)
    );
    refresh(tags.trip(request.tripId), tags.trips);

    const applicant = await db.query.users.findFirst({
      where: eq(schema.users.id, request.userId),
      columns: { name: true, email: true },
    });
    if (applicant?.email) {
      sendAfterResponse(() =>
        sendRequestResolvedEmail({
          to: applicant.email,
          name: applicant.name,
          tripId: trip.id,
          tripName: trip.name,
          organizerName: actor.name,
          approved,
        })
      );
    }

    return ok();
  });
}

/* Records the deposit and confirms the booking.

   Payments are mocked, exactly as in the prototype: no card data is accepted,
   transmitted or stored, and this action takes no payment input at all. Wiring a
   real processor means a hosted element (Stripe Elements or equivalent) plus a
   webhook that advances `status` — the client must never be the thing that says
   "this was paid". */
export async function payDeposit(input: unknown): Promise<ActionResult<{ id: string }>> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = payDepositSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId } = parsed.data;

    // Independent reads, so in parallel — see submitRequest for why. Priority is
    // preserved below: trip existence, then an approved request, then a dup.
    const [trip, request, existing] = await Promise.all([
      db.query.trips.findFirst({ where: eq(schema.trips.id, tripId) }),
      /* Approved request required. Without this check anyone could book a trip
         they were never accepted onto by calling the endpoint directly. */
      db.query.joinRequests.findFirst({
        where: and(
          eq(schema.joinRequests.tripId, tripId),
          eq(schema.joinRequests.userId, actor.id),
          eq(schema.joinRequests.status, 'approved')
        ),
      }),
      db.query.bookings.findFirst({
        where: and(eq(schema.bookings.tripId, tripId), eq(schema.bookings.userId, actor.id)),
      }),
    ]);

    if (!trip) throw new NotFoundError('That trip no longer exists');
    if (!request) throw new ActionError('You need an approved request before booking');
    if (existing) throw new ActionError('You have already booked this trip');

    // The prototype's deposit is a quarter of the contribution.
    const depositCents = Math.round(trip.priceCents / 4);

    const paymentRef = `SIM-${randomUUID().slice(0, 8).toUpperCase()}`;
    const [row] = await db
      .insert(schema.bookings)
      .values({
        tripId,
        userId: actor.id,
        totalCents: trip.priceCents,
        paidCents: depositCents,
        status: 'deposit',
        paymentRef,
      })
      .returning({ id: schema.bookings.id });

    expire(tags.userBookings(actor.id), tags.userRequest(actor.id, tripId));
    refresh(tags.trip(tripId));

    sendAfterResponse(() =>
      sendBookingReceiptEmail({
        to: actor.email,
        name: actor.name,
        tripId: trip.id,
        tripName: trip.name,
        paymentRef,
        paidLabel: `€${Math.round(depositCents / 100)}`,
        kind: 'deposit',
      })
    );

    return ok({ id: row.id });
  });
}

export async function payBalance(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();
    const parsed = payDepositSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId } = parsed.data;

    const booking = await db.query.bookings.findFirst({
      where: and(eq(schema.bookings.tripId, tripId), eq(schema.bookings.userId, actor.id)),
    });
    if (!booking) throw new NotFoundError('No booking found for this trip');
    if (booking.status === 'cancelled' || booking.status === 'refunded') {
      throw new ActionError('This booking has already been cancelled');
    }
    if (booking.paidCents >= booking.totalCents) {
      throw new ActionError('Your booking is already paid in full');
    }

    await db.transaction(async (tx) => {
      await tx
        .update(schema.bookings)
        .set({
          paidCents: booking.totalCents,
          status: 'paid',
          updatedAt: new Date(),
        })
        .where(eq(schema.bookings.id, booking.id));

      await tx.insert(schema.notifications).values({
        userId: actor.id,
        kind: 'system',
        title: 'Balance payment confirmed',
        body: 'Your trip booking is now paid in full. Your receipt is ready in your wallet.',
      });
    });

    expire(tags.userBookings(actor.id), tags.userNotifications(actor.id));

    const trip = await db.query.trips.findFirst({ where: eq(schema.trips.id, tripId) });
    if (trip) {
      sendAfterResponse(() =>
        sendBookingReceiptEmail({
          to: actor.email,
          name: actor.name,
          tripId: trip.id,
          tripName: trip.name,
          paymentRef: booking.paymentRef ?? 'CAMINO',
          paidLabel: `€${Math.round(booking.totalCents / 100)}`,
          kind: 'balance',
        })
      );
    }
    return ok();
  });
}

export async function cancelBooking(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();
    const parsed = payDepositSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId } = parsed.data;

    const booking = await db.query.bookings.findFirst({
      where: and(eq(schema.bookings.tripId, tripId), eq(schema.bookings.userId, actor.id)),
    });
    if (!booking) throw new NotFoundError('No booking found for this trip');
    if (booking.status === 'cancelled' || booking.status === 'refunded') {
      throw new ActionError('This booking is already cancelled');
    }

    await db.transaction(async (tx) => {
      await tx
        .update(schema.bookings)
        .set({
          status: 'refunded',
          refundedCents: booking.paidCents,
          updatedAt: new Date(),
        })
        .where(eq(schema.bookings.id, booking.id));

      await tx.insert(schema.notifications).values({
        userId: actor.id,
        kind: 'system',
        title: 'Booking refunded',
        body: 'Your refundable payment has been marked as refunded in your wallet.',
      });
    });

    expire(tags.userBookings(actor.id), tags.userNotifications(actor.id));

    const trip = await db.query.trips.findFirst({ where: eq(schema.trips.id, tripId) });
    if (trip) {
      sendAfterResponse(() =>
        sendBookingReceiptEmail({
          to: actor.email,
          name: actor.name,
          tripId: trip.id,
          tripName: trip.name,
          paymentRef: booking.paymentRef ?? 'CAMINO',
          paidLabel: `€${Math.round(booking.paidCents / 100)}`,
          kind: 'refund',
        })
      );
    }
    return ok();
  });
}
