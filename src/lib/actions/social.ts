'use server';

import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { assertTripMember, getCurrentUser } from '@/lib/dal/auth';
import { tags } from '@/lib/cache-tags';
import { expire } from './invalidate';
import { ActionError, NotFoundError, fromZodError, guard, ok, type ActionResult } from './result';
import {
  movePlanDaySchema,
  openDmSchema,
  proposeItinerarySchema,
  sendDmSchema,
  submitReviewSchema,
  toggleFavoriteSchema,
  togglePlanSchema,
  toggleSaveTripSchema,
  updatePreferencesSchema,
  updateProfileSchema,
} from '@/lib/schemas';

/* Personal writes: the planner, favourites, messaging, reviews and settings.

   These touch only the actor's own rows, so the authorization rule is simply
   that the row's user_id is the actor's — enforced by scoping every WHERE to
   `actor.id` rather than trusting an id from the client. */

export async function togglePlan(input: unknown): Promise<ActionResult<{ added: boolean }>> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = togglePlanSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { placeId } = parsed.data;

    const place = await db.query.places.findFirst({ where: eq(schema.places.id, placeId) });
    if (!place) throw new NotFoundError('That place no longer exists');

    const existing = await db.query.plannerItems.findFirst({
      where: and(
        eq(schema.plannerItems.userId, actor.id),
        eq(schema.plannerItems.placeId, placeId)
      ),
    });

    if (existing) {
      await db.delete(schema.plannerItems).where(eq(schema.plannerItems.id, existing.id));
    } else {
      await db.insert(schema.plannerItems).values({ userId: actor.id, placeId, day: 1 });
    }

    expire(tags.userPlanner(actor.id));

    return ok({ added: !existing });
  });
}

export async function movePlanDay(input: unknown): Promise<ActionResult<{ day: number }>> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = movePlanDaySchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { placeId, delta } = parsed.data;

    const item = await db.query.plannerItems.findFirst({
      where: and(
        eq(schema.plannerItems.userId, actor.id),
        eq(schema.plannerItems.placeId, placeId)
      ),
    });
    if (!item) throw new NotFoundError('That place is not in your planner');

    /* Clamp to the four buckets the UI offers. A check constraint backs this in
       the database, so an out-of-range value would be rejected anyway — but
       clamping matches the prototype, where the arrows simply stop. */
    const day = Math.min(4, Math.max(1, item.day + delta));

    await db
      .update(schema.plannerItems)
      .set({ day })
      .where(eq(schema.plannerItems.id, item.id));

    expire(tags.userPlanner(actor.id));

    return ok({ day });
  });
}

export async function toggleFavorite(input: unknown): Promise<ActionResult<{ added: boolean }>> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = toggleFavoriteSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { placeId } = parsed.data;

    const place = await db.query.places.findFirst({ where: eq(schema.places.id, placeId) });
    if (!place) throw new NotFoundError('That place no longer exists');

    const existing = await db.query.favorites.findFirst({
      where: and(eq(schema.favorites.userId, actor.id), eq(schema.favorites.placeId, placeId)),
    });

    if (existing) {
      await db
        .delete(schema.favorites)
        .where(
          and(eq(schema.favorites.userId, actor.id), eq(schema.favorites.placeId, placeId))
        );
    } else {
      await db.insert(schema.favorites).values({ userId: actor.id, placeId });
    }

    expire(tags.userFavorites(actor.id));

    return ok({ added: !existing });
  });
}

/** Pushes the actor's planner to a group as a suggested itinerary. */
export async function proposeItinerary(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = proposeItinerarySchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId } = parsed.data;

    await assertTripMember(actor, tripId);

    const items = await db.query.plannerItems.findMany({
      where: eq(schema.plannerItems.userId, actor.id),
    });
    if (items.length === 0) throw new ActionError('Your planner is empty');

    await db.transaction(async (tx) => {
      const [proposal] = await tx
        .insert(schema.routeProposals)
        .values({ tripId, userId: actor.id })
        .returning({ id: schema.routeProposals.id });

      await tx.insert(schema.routeProposalItems).values(
        items.map((i, index) => ({
          proposalId: proposal.id,
          placeId: i.placeId,
          day: i.day,
          sort: index,
        }))
      );
    });

    expire(tags.groupUpdates(tripId), tags.routeProposals(tripId));

    return ok();
  });
}

export async function submitReview(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = submitReviewSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId, rating, body, photoUrls } = parsed.data;

    /* Only people who actually went may review. Without this, review scores are
       worth nothing. */
    await assertTripMember(actor, tripId);

    const existing = await db.query.reviews.findFirst({
      where: and(eq(schema.reviews.tripId, tripId), eq(schema.reviews.userId, actor.id)),
    });
    if (existing) throw new ActionError('You have already reviewed this trip');

    /* Enters the moderation queue rather than publishing straight away — the
       console has a queue for exactly this reason. */
    await db.transaction(async (tx) => {
      const [review] = await tx
        .insert(schema.reviews)
        .values({
          tripId,
          userId: actor.id,
          rating,
          body,
          status: 'pending',
        })
        .returning({ id: schema.reviews.id });

      if (photoUrls && photoUrls.length > 0) {
        await tx.insert(schema.reviewPhotos).values(
          photoUrls.map((url, sort) => ({ reviewId: review.id, url, sort }))
        );
      }
    });

    expire(tags.reviews(tripId), tags.moderationQueue);

    return ok();
  });
}

/** Finds or creates the thread between the actor and someone else. */
export async function openDm(input: unknown): Promise<ActionResult<{ threadId: string }>> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = openDmSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { withUserId } = parsed.data;

    if (withUserId === actor.id) throw new ActionError('You cannot message yourself');

    const other = await db.query.users.findFirst({
      where: eq(schema.users.id, withUserId),
      columns: { id: true },
    });
    if (!other) throw new NotFoundError('That person no longer has an account');

    // The table's check constraint requires user_a < user_b, so order the pair.
    const [userA, userB] = actor.id < withUserId ? [actor.id, withUserId] : [withUserId, actor.id];

    const existing = await db.query.dmThreads.findFirst({
      where: and(eq(schema.dmThreads.userA, userA), eq(schema.dmThreads.userB, userB)),
    });
    if (existing) return ok({ threadId: existing.id });

    const [row] = await db
      .insert(schema.dmThreads)
      .values({ userA, userB })
      .returning({ id: schema.dmThreads.id });

    expire(tags.dmThreads(actor.id), tags.dmThreads(withUserId));

    return ok({ threadId: row.id });
  });
}

export async function sendDm(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = sendDmSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { threadId, body } = parsed.data;

    const thread = await db.query.dmThreads.findFirst({
      where: eq(schema.dmThreads.id, threadId),
    });
    if (!thread) throw new NotFoundError('That conversation no longer exists');

    /* Participant check. Without it, anyone holding a thread id could post into
       someone else's private conversation. */
    if (thread.userA !== actor.id && thread.userB !== actor.id) {
      throw new NotFoundError('That conversation no longer exists');
    }

    await db.insert(schema.dmMessages).values({ threadId, senderId: actor.id, body });

    const otherId = thread.userA === actor.id ? thread.userB : thread.userA;
    expire(tags.dmMessages(threadId), tags.dmThreads(actor.id), tags.dmThreads(otherId));

    return ok();
  });
}

export async function updatePreferences(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    const parsed = updatePreferencesSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);

    /* Only the keys the caller sent, so a settings toggle cannot blank the
       onboarding answers as a side effect. */
    const patch = Object.fromEntries(
      Object.entries(parsed.data).filter(([, v]) => v !== undefined)
    );
    if (Object.keys(patch).length === 0) return ok();

    await db
      .insert(schema.userPreferences)
      .values({ userId: actor.id, ...patch })
      .onConflictDoUpdate({ target: schema.userPreferences.userId, set: patch });

    expire(tags.userPrefs(actor.id));

    return ok();
  });
}

/** Marks every notification read. */
export async function markNotificationsRead(): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();

    await db
      .update(schema.notifications)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(schema.notifications.userId, actor.id),
          sql`${schema.notifications.readAt} is null`
        )
      );

    expire(tags.userNotifications(actor.id));

    return ok();
  });
}

export async function toggleSaveTrip(input: unknown): Promise<ActionResult<{ saved: boolean }>> {
  return guard(async () => {
    const actor = await getCurrentUser();
    const parsed = toggleSaveTripSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { tripId } = parsed.data;

    const trip = await db.query.trips.findFirst({ where: eq(schema.trips.id, tripId) });
    if (!trip) throw new NotFoundError('That trip no longer exists');

    const existing = await db.query.savedTrips.findFirst({
      where: and(eq(schema.savedTrips.userId, actor.id), eq(schema.savedTrips.tripId, tripId)),
    });

    if (existing) {
      await db
        .delete(schema.savedTrips)
        .where(and(eq(schema.savedTrips.userId, actor.id), eq(schema.savedTrips.tripId, tripId)));
    } else {
      await db.insert(schema.savedTrips).values({ userId: actor.id, tripId });
    }

    expire(tags.userSaved(actor.id));
    return ok({ saved: !existing });
  });
}

export async function updateProfile(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();
    const parsed = updateProfileSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);

    const { name, home, bio, avatarUrl } = parsed.data;
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const initials = parts.length
      ? parts
          .slice(0, 2)
          .map((p) => p[0]!.toUpperCase())
          .join('')
      : actor.initials;

    await db
      .update(schema.users)
      .set({
        name: name.trim(),
        initials,
        home: home?.trim() || null,
        bio: bio?.trim() || null,
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
      })
      .where(eq(schema.users.id, actor.id));

    expire(tags.userProfile(actor.id));
    return ok();
  });
}
