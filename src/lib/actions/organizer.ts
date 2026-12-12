'use server';

import { eq } from 'drizzle-orm';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { assertAdmin, assertTripOrganizer, getCurrentUser, type Actor } from '@/lib/dal/auth';
import { tags } from '@/lib/cache-tags';
import { expire, refresh } from './invalidate';
import {
  ActionError,
  NotAuthorisedError,
  NotFoundError,
  fromZodError,
  guard,
  ok,
  type ActionResult,
} from './result';
import {
  advanceListingSchema,
  createPlaceSchema,
  createTripSchema,
  moderateReviewSchema,
  publishTripSchema,
  submitOrgKycSchema,
  updateOrgStatusSchema,
} from '@/lib/schemas';

const KANBAN_ORDER = ['draft', 'live', 'full', 'past'] as const;

async function creatorOrgId(actor: Actor): Promise<string> {
  if (actor.role === 'admin') return 'seawatch-ngo';

  const orgMem = await db.query.orgMembers.findFirst({
    where: eq(schema.orgMembers.userId, actor.id),
  });
  if (orgMem) return orgMem.orgId;

  const membership = await db.query.groupMembers.findFirst({
    where: (m, { and, eq: e }) => and(e(m.userId, actor.id), e(m.role, 'organizer')),
  });
  if (!membership) throw new NotAuthorisedError();

  const trip = await db.query.trips.findFirst({ where: eq(schema.trips.id, membership.tripId) });
  return trip?.orgId ?? 'seawatch-ngo';
}

async function uniqueTripId(title: string): Promise<string> {
  const base =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40) || 'trip';

  for (let n = 0; ; n++) {
    const candidate = n === 0 ? base : `${base}-${n}`;
    const clash = await db.query.trips.findFirst({ where: eq(schema.trips.id, candidate) });
    if (!clash) return candidate;
  }
}

export async function createTrip(input: unknown): Promise<ActionResult<{ tripId: string }>> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = createTripSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const {
      title,
      destination,
      type,
      days,
      groupSize,
      contribution,
      description,
      startDate,
      effort,
      coverUrl,
      about1,
      about2,
      datesLabel,
      agesLabel,
      lat,
      lng,
    } = parsed.data;

    const orgId = await creatorOrgId(actor);
    const id = await uniqueTripId(title);

    const parsedStart = startDate ? new Date(startDate) : null;
    const validStart = parsedStart && !Number.isNaN(parsedStart.getTime()) ? parsedStart : null;
    const validEnd = validStart
      ? new Date(validStart.getTime() + days * 86_400_000)
      : null;

    const computedDates =
      datesLabel ||
      (validStart && validEnd
        ? `${validStart.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })} – ${validEnd.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })} · ${days} days`
        : `${days} days`);

    const costLabel = `€${contribution.toLocaleString('en-IE')}`;
    const effortVal = effort ?? 'Moderate';
    const priceCents = contribution * 100;
    const depositCents = Math.round(priceCents * 0.25);

    await db.transaction(async (tx) => {
      await tx.insert(schema.trips).values({
        id,
        orgId,
        name: title,
        place: destination,
        kind: type,
        tagClass: /adventure/i.test(type) ? 'tag-accent' : 'tag-accent-2',
        cats: [/adventure/i.test(type) ? 'adventure' : 'volunteer'],
        blurb: description.slice(0, 180),
        imgSeed: coverUrl || 'hero',
        priceCents,
        effort: effortVal,
        capacity: groupSize,
        seatsTaken: 1,
        status: 'draft',
        sort: 999,
        startsOn: validStart,
        endsOn: validEnd,
        lat: lat ?? null,
        lng: lng ?? null,
      });

      await tx.insert(schema.tripDetails).values({
        tripId: id,
        about1: about1 || description,
        about2: about2 || 'Full orientation and local partner support included from day one.',
        datesLabel: computedDates,
        costLabel,
        effortLabel: effortVal,
        agesLabel: agesLabel || '18+',
      });

      await tx.insert(schema.priceTiers).values([
        {
          id: `${id}-tier-0`,
          tripId: id,
          name: 'Deposit',
          amountCents: depositCents,
          note: 'Refundable up to 60 days out',
          pct: 25,
          sort: 0,
        },
        {
          id: `${id}-tier-1`,
          tripId: id,
          name: 'Balance',
          amountCents: priceCents - depositCents,
          note: 'Due 30 days before departure',
          pct: 75,
          sort: 1,
        },
      ]);

      await tx.insert(schema.groupMembers).values({
        tripId: id,
        userId: actor.id,
        role: 'organizer',
      });
    });

    expire(tags.orgListings(orgId));
    refresh(tags.trips, tags.trip(id));

    return ok({ tripId: id });
  });
}

export async function advanceListing(input: unknown): Promise<ActionResult<{ status: string }>> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = advanceListingSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId } = parsed.data;

    const trip = await db.query.trips.findFirst({ where: eq(schema.trips.id, tripId) });
    if (!trip) throw new NotFoundError('That trip no longer exists');

    await assertTripOrganizer(actor, tripId);

    const current = KANBAN_ORDER.indexOf(trip.status as (typeof KANBAN_ORDER)[number]);
    if (current === -1) throw new ActionError(`Unrecognised status: ${trip.status}`);
    if (current === KANBAN_ORDER.length - 1) {
      throw new ActionError('This trip is already in the final column');
    }

    const status = KANBAN_ORDER[current + 1];

    await db.update(schema.trips).set({ status }).where(eq(schema.trips.id, tripId));

    expire(tags.orgListings(trip.orgId ?? ''));
    refresh(tags.trip(tripId), tags.trips);

    return ok({ status });
  });
}

export async function publishTrip(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = publishTripSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId } = parsed.data;

    const trip = await db.query.trips.findFirst({ where: eq(schema.trips.id, tripId) });
    if (!trip) throw new NotFoundError('That trip no longer exists');

    await assertTripOrganizer(actor, tripId);

    if (trip.status === 'live') throw new ActionError('That trip is already live');

    const detail = await db.query.tripDetails.findFirst({
      where: eq(schema.tripDetails.tripId, tripId),
    });
    if (!detail) throw new ActionError('Add the trip description before publishing');

    await db.update(schema.trips).set({ status: 'live' }).where(eq(schema.trips.id, tripId));

    expire(tags.orgListings(trip.orgId ?? ''));
    refresh(tags.trip(tripId), tags.trips);

    return ok();
  });
}

export async function moderateReview(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = moderateReviewSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { reviewId, action, reason } = parsed.data;

    assertAdmin(actor);

    const review = await db.query.reviews.findFirst({
      where: eq(schema.reviews.id, reviewId),
    });
    if (!review) throw new NotFoundError('That review no longer exists');

    const status =
      action === 'approve' ? 'published' : action === 'remove' ? 'removed' : review.status;

    await db.transaction(async (tx) => {
      await tx
        .update(schema.reviews)
        .set({
          status,
          flagReason: action === 'keep' ? null : review.flagReason,
        })
        .where(eq(schema.reviews.id, reviewId));

      await tx.insert(schema.moderationActions).values({
        reviewId,
        moderatorId: actor.id,
        action,
        reason,
      });
    });

    expire(tags.moderationQueue, tags.reviews(review.tripId));

    return ok();
  });
}

export async function createPlace(input: unknown): Promise<ActionResult<{ id: string }>> {
  return guard(async () => {
    const actor = await getCurrentUser();
    if (actor.role !== 'admin' && actor.role !== 'organizer') {
      throw new NotAuthorisedError();
    }

    const parsed = createPlaceSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { cityId, name, cat, blurb } = parsed.data;

    const city = await db.query.cities.findFirst({ where: eq(schema.cities.id, cityId) });
    if (!city) throw new NotFoundError('City not found');

    const base =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 28) || 'place';
    const id = `${cityId}-${base}-${Date.now().toString(36).slice(-4)}`;

    await db.insert(schema.places).values({
      id,
      cityId,
      name,
      cat,
      blurb,
      status: 'published',
      sort: 99,
    });

    expire(tags.atlas);
    return ok({ id });
  });
}

export async function submitOrgKyc(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();
    if (actor.role !== 'admin' && actor.role !== 'organizer') {
      throw new NotAuthorisedError();
    }

    const parsed = submitOrgKycSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { orgId, registrationNumber, registrationDocUrl } = parsed.data;

    if (actor.role !== 'admin') {
      const mem = await db.query.orgMembers.findFirst({
        where: (m, { and, eq: e }) => and(e(m.orgId, orgId), e(m.userId, actor.id)),
      });
      if (!mem) throw new NotAuthorisedError();
    }

    const org = await db.query.orgs.findFirst({ where: eq(schema.orgs.id, orgId) });
    if (!org) throw new NotFoundError('Organization not found');

    await db
      .update(schema.orgs)
      .set({
        registrationNumber,
        registrationDocUrl,
        status: org.status === 'Verified' ? 'Verified' : 'Review',
      })
      .where(eq(schema.orgs.id, orgId));

    expire(tags.orgsAll);
    return ok();
  });
}

export async function updateOrgStatus(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();
    assertAdmin(actor);

    const parsed = updateOrgStatusSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { orgId, status, kycNotes } = parsed.data;

    const org = await db.query.orgs.findFirst({ where: eq(schema.orgs.id, orgId) });
    if (!org) throw new NotFoundError('Organization not found');

    await db
      .update(schema.orgs)
      .set({
        status,
        kycNotes: kycNotes !== undefined ? kycNotes || null : org.kycNotes,
        verifiedAt: status === 'Verified' ? new Date() : org.verifiedAt,
      })
      .where(eq(schema.orgs.id, orgId));

    expire(tags.orgsAll);
    return ok();
  });
}
