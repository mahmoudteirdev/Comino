'use server';

import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { assertTripMember, assertTripOrganizer, getCurrentUser } from '@/lib/dal/auth';
import { tags } from '@/lib/cache-tags';
import { expire } from './invalidate';
import { ActionError, NotFoundError, fromZodError, guard, ok, type ActionResult } from './result';
import {
  addCommentSchema,
  addExpenseSchema,
  addGroupMediaSchema,
  checkInSchema,
  confirmRouteSchema,
  postUpdateSchema,
  sendMessageSchema,
  settleExpenseSchema,
  togglePackSchema,
  toggleRouteVoteSchema,
  triggerSosSchema,
} from '@/lib/schemas';

/* Writes inside a trip's group.

   Membership is the gate on all of these: the group chat, the packing list and
   the route discussion are private to the people actually on the trip. */

export async function sendMessage(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = sendMessageSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId, body } = parsed.data;

    await assertTripMember(actor, tripId);

    await db.insert(schema.groupMessages).values({ tripId, userId: actor.id, body });

    // Read-your-own-writes: the author must see their message immediately.
    expire(tags.groupMessages(tripId));

    return ok();
  });
}

export async function addComment(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = addCommentSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { routeId, body } = parsed.data;

    const route = await db.query.routes.findFirst({ where: eq(schema.routes.id, routeId) });
    if (!route) throw new NotFoundError('That route no longer exists');

    await assertTripMember(actor, route.tripId);

    // No counter to maintain: getRoutes counts route_comments directly.
    await db.insert(schema.routeComments).values({ routeId, userId: actor.id, body });

    expire(tags.routeComments(routeId), tags.trip(route.tripId));

    return ok();
  });
}

export async function confirmRoute(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = confirmRouteSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId, routeId } = parsed.data;

    // Locking the route is the organizer's decision, not a member's.
    await assertTripOrganizer(actor, tripId);

    const route = await db.query.routes.findFirst({
      where: and(eq(schema.routes.id, routeId), eq(schema.routes.tripId, tripId)),
    });
    if (!route) throw new NotFoundError('That route does not belong to this trip');

    await db.transaction(async (tx) => {
      /* One decision per trip, so re-confirming replaces rather than duplicates.
         The primary key is the trip id, which makes this an upsert. */
      await tx
        .insert(schema.routeDecisions)
        .values({ tripId, routeId, confirmedBy: actor.id })
        .onConflictDoUpdate({
          target: schema.routeDecisions.tripId,
          set: { routeId, confirmedBy: actor.id, confirmedAt: new Date() },
        });

      await tx.insert(schema.groupUpdates).values({
        tripId,
        authorId: actor.id,
        body: `Route confirmed — ${route.name} it is!`,
      });

      // Everyone on the trip should hear about it.
      const members = await tx.query.groupMembers.findMany({
        where: eq(schema.groupMembers.tripId, tripId),
      });
      if (members.length > 0) {
        await tx.insert(schema.notifications).values(
          members
            .filter((m) => m.userId !== actor.id)
            .map((m) => ({
              userId: m.userId,
              kind: 'route',
              title: 'Route decision is live',
              body: `${route.name} was confirmed — check the updated map and itinerary.`,
            }))
        );
      }
    });

    expire(tags.routeDecision(tripId), tags.groupUpdates(tripId));

    return ok();
  });
}

export async function postUpdate(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = postUpdateSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId, body } = parsed.data;

    // Group-wide announcements are the organizer's channel.
    await assertTripOrganizer(actor, tripId);

    await db.insert(schema.groupUpdates).values({ tripId, authorId: actor.id, body });

    expire(tags.groupUpdates(tripId));

    return ok();
  });
}

export async function togglePack(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = togglePackSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { itemId, checked } = parsed.data;

    const item = await db.query.packingItems.findFirst({
      where: eq(schema.packingItems.id, itemId),
    });
    if (!item) throw new NotFoundError('That packing item no longer exists');

    await assertTripMember(actor, item.tripId);

    /* Composite primary key (user, item), so this upserts the traveller's own
       tick and can never touch anyone else's. */
    await db
      .insert(schema.packingProgress)
      .values({ userId: actor.id, itemId, checked, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: [schema.packingProgress.userId, schema.packingProgress.itemId],
        set: { checked, updatedAt: new Date() },
      });

    expire(tags.userPacking(actor.id, item.tripId));

    return ok();
  });
}

export async function checkIn(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = checkInSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId, day } = parsed.data;

    await assertTripMember(actor, tripId);

    const existing = await db.query.tripCheckins.findFirst({
      where: and(
        eq(schema.tripCheckins.tripId, tripId),
        eq(schema.tripCheckins.userId, actor.id),
        eq(schema.tripCheckins.day, day)
      ),
    });
    if (existing) throw new ActionError('You have already checked in today');

    await db.insert(schema.tripCheckins).values({ tripId, userId: actor.id, day });

    expire(tags.groupMembers(tripId));

    return ok();
  });
}

export async function toggleRouteVote(
  input: unknown
): Promise<ActionResult<{ voted: boolean }>> {
  return guard(async () => {
    const actor = await getCurrentUser();
    const parsed = toggleRouteVoteSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { routeId } = parsed.data;

    const route = await db.query.routes.findFirst({ where: eq(schema.routes.id, routeId) });
    if (!route) throw new NotFoundError('That route no longer exists');

    await assertTripMember(actor, route.tripId);

    const existing = await db.query.routeVotes.findFirst({
      where: and(eq(schema.routeVotes.routeId, routeId), eq(schema.routeVotes.userId, actor.id)),
    });

    if (existing) {
      await db
        .delete(schema.routeVotes)
        .where(and(eq(schema.routeVotes.routeId, routeId), eq(schema.routeVotes.userId, actor.id)));
    } else {
      await db.insert(schema.routeVotes).values({ routeId, userId: actor.id });
    }

    expire(tags.trip(route.tripId));
    return ok({ voted: !existing });
  });
}

export async function addGroupMedia(input: unknown): Promise<ActionResult<{ id: string }>> {
  return guard(async () => {
    const actor = await getCurrentUser();
    const parsed = addGroupMediaSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId, url, caption, kind } = parsed.data;

    await assertTripMember(actor, tripId);

    const [row] = await db
      .insert(schema.groupMedia)
      .values({
        tripId,
        uploaderId: actor.id,
        url,
        caption: caption || null,
        kind: kind ?? 'image',
      })
      .returning({ id: schema.groupMedia.id });

    expire(tags.groupMedia(tripId));
    return ok({ id: row.id });
  });
}

export async function addExpense(input: unknown): Promise<ActionResult<{ id: string }>> {
  return guard(async () => {
    const actor = await getCurrentUser();
    const parsed = addExpenseSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId, label, amountEuros, spentOn } = parsed.data;

    await assertTripMember(actor, tripId);

    const [{ c: memberCount }] = await db
      .select({ c: sql<number>`count(*)::int` })
      .from(schema.groupMembers)
      .where(eq(schema.groupMembers.tripId, tripId));

    const divisor = Math.max(1, memberCount);
    const amountCents = Math.round(amountEuros * 100);
    const perPersonCents = Math.round(amountCents / divisor);

    const [row] = await db
      .insert(schema.expenses)
      .values({
        tripId,
        payerId: actor.id,
        label,
        amountCents,
        perPersonCents,
        spentOn: spentOn?.trim() || 'Today',
      })
      .returning({ id: schema.expenses.id });

    expire(tags.groupExpenses(tripId));
    return ok({ id: row.id });
  });
}

export async function settleExpense(input: unknown): Promise<ActionResult<{ id: string }>> {
  return guard(async () => {
    const actor = await getCurrentUser();
    const parsed = settleExpenseSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId, toUserId, amountEuros, note } = parsed.data;

    if (toUserId === actor.id) throw new ActionError('You cannot settle with yourself');
    await assertTripMember(actor, tripId);

    const recipient = await db.query.groupMembers.findFirst({
      where: and(eq(schema.groupMembers.tripId, tripId), eq(schema.groupMembers.userId, toUserId)),
    });
    if (!recipient) throw new NotFoundError('That recipient is not in this group');

    const [row] = await db
      .insert(schema.expenseSettlements)
      .values({
        tripId,
        fromUserId: actor.id,
        toUserId,
        amountCents: Math.round(amountEuros * 100),
        note: note?.trim() || null,
      })
      .returning({ id: schema.expenseSettlements.id });

    expire(tags.groupExpenses(tripId));
    return ok({ id: row.id });
  });
}

export async function triggerSos(input: unknown): Promise<ActionResult<{ id: string }>> {
  return guard(async () => {
    const actor = await getCurrentUser();
    const parsed = triggerSosSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId, note, lat, lng } = parsed.data;

    await assertTripMember(actor, tripId);

    const trip = await db.query.trips.findFirst({ where: eq(schema.trips.id, tripId) });
    if (!trip) throw new NotFoundError('That trip no longer exists');

    const [alert] = await db
      .insert(schema.sosAlerts)
      .values({
        tripId,
        userId: actor.id,
        lat: lat ?? null,
        lng: lng ?? null,
        note: note?.trim() || 'Emergency SOS triggered from app',
        status: 'active',
      })
      .returning({ id: schema.sosAlerts.id });

    const organizers = await db.query.groupMembers.findMany({
      where: and(eq(schema.groupMembers.tripId, tripId), eq(schema.groupMembers.role, 'organizer')),
    });
    const admins = await db.query.users.findMany({
      where: eq(schema.users.role, 'admin'),
      columns: { id: true },
    });
    const recipients = new Set([
      ...organizers.map((o) => o.userId),
      ...admins.map((a) => a.id),
    ]);
    recipients.delete(actor.id);

    const locText =
      lat != null && lng != null ? ` (${lat.toFixed(4)}, ${lng.toFixed(4)})` : '';
    if (recipients.size > 0) {
      await db.insert(schema.notifications).values(
        [...recipients].map((userId) => ({
          userId,
          kind: 'system',
          title: `SOS Alert · ${actor.name}`,
          body: `${actor.name} triggered an emergency SOS on ${trip.name}${locText}.`,
        }))
      );
      for (const uid of recipients) expire(tags.userNotifications(uid));
    }

    return ok({ id: alert.id });
  });
}
