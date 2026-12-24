import 'server-only';

import { asc, desc, eq, inArray } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { tags } from '@/lib/cache-tags';
import { PAGE_SIZE } from '@/lib/paging';

/* Reads for a trip's group space.

   Anything whose shape depends on who is looking — `mine` on a chat bubble, a
   traveller's packing ticks — takes the viewer's id as an explicit argument
   rather than reaching for the session inside. That keeps these functions pure,
   which is what lets `use cache` make the viewer part of the cache key instead of
   accidentally sharing one user's view with another.

   Each reader with a matching write path is cached with `'use cache'`,
   `cacheLife('max')`, and that path's `cacheTag`. Two are deliberately left
   uncached: `getMyTripStandings` aggregates the viewer's standing across every
   trip, which no single tag invalidates cleanly, and `getCheckin` has no tag at
   all — both run fresh at request time inside their page's Suspense boundary
   rather than caching against invalidation that would leave them stale. */

/** "2h ago", "Yesterday", "Just now" — the prototype authored these by hand. */
export function relativeTime(at: Date, now = new Date()): string {
  const mins = Math.floor((now.getTime() - at.getTime()) / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return at.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

/** Sorted rather than reversed, so rows sharing a timestamp keep their order. */
export function oldestFirst<T extends { createdAt: Date }>(rows: T[]): T[] {
  return rows.toSorted((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

/** The newest `limit` messages, oldest first. */
export async function getGroupMessages(tripId: string, viewerId: string, limit = PAGE_SIZE) {
  'use cache';
  cacheTag(tags.groupMessages(tripId));
  cacheLife('max');
  const [newest, organizers] = await Promise.all([
    db.query.groupMessages.findMany({
      where: eq(schema.groupMessages.tripId, tripId),
      orderBy: (m) => desc(m.createdAt),
      // One extra row tells us whether there are older ones.
      limit: limit + 1,
      with: { author: { columns: { name: true, initials: true } } },
    }),
    db.query.groupMembers.findMany({
      where: (m, { and, eq: e }) => and(e(m.tripId, tripId), e(m.role, 'organizer')),
      columns: { userId: true },
    }),
  ]);
  const organizerIds = new Set(organizers.map((o) => o.userId));

  return {
    messages: oldestFirst(newest.slice(0, limit)).map((m) => ({
      who: m.userId === viewerId ? 'You' : m.author.name,
      initials: m.author.initials,
      text: m.body,
      mine: m.userId === viewerId,
      isOrg: organizerIds.has(m.userId),
    })),
    hasOlder: newest.length > limit,
  };
}

/** Every route's discussion in one query, keyed by route id. */
export async function getRouteCommentsByRoute(routeIds: string[], viewerId: string) {
  'use cache';
  cacheTag(...routeIds.map(tags.routeComments));
  cacheLife('max');
  const rows = await db.query.routeComments.findMany({
    where: inArray(schema.routeComments.routeId, routeIds),
    orderBy: (c) => asc(c.createdAt),
    with: { author: { columns: { name: true, initials: true } } },
  });

  return Object.fromEntries(
    routeIds.map((id) => [
      id,
      rows
        .filter((c) => c.routeId === id)
        .map((c) => ({
          who: c.userId === viewerId ? 'You' : c.author.name,
          initials: c.author.initials,
          ago: relativeTime(c.createdAt),
          text: c.body,
        })),
    ])
  );
}

export async function getGroupUpdates(tripId: string) {
  'use cache';
  cacheTag(tags.groupUpdates(tripId));
  cacheLife('max');
  const rows = await db.query.groupUpdates.findMany({
    where: eq(schema.groupUpdates.tripId, tripId),
    orderBy: (u) => desc(u.createdAt),
  });

  const authors = await db.query.users.findMany({
    where: inArray(
      schema.users.id,
      rows.map((u) => u.authorId)
    ),
    columns: { id: true, name: true, initials: true },
  });
  const byId = new Map(authors.map((a) => [a.id, a]));

  return rows.map((u) => ({
    who: byId.get(u.authorId)?.name ?? 'Organizer',
    initials: byId.get(u.authorId)?.initials ?? '??',
    when: relativeTime(u.createdAt),
    text: u.body,
  }));
}

/** Pending join requests, for the organizer dashboard and the chat sidebar. */
export async function getPendingRequests(tripId: string) {
  'use cache';
  cacheTag(tags.groupRequests(tripId));
  cacheLife('max');
  const rows = await db.query.joinRequests.findMany({
    where: (r, { and, eq: e }) => and(e(r.tripId, tripId), e(r.status, 'pending')),
    orderBy: (r) => asc(r.createdAt),
    with: { user: { columns: { name: true, initials: true, home: true } } },
  });

  return rows.map((r) => ({
    id: r.id,
    name: r.user.name,
    initials: r.user.initials,
    from: r.user.home ?? '',
    note: r.note ?? '',
    passportCountry: r.passportCountry ?? null,
    insuranceDocUrl: r.insuranceDocUrl ?? null,
    when: relativeTime(r.createdAt),
  }));
}

/* Where the viewer stands on every trip, in one query.

   Trip cards show "Joined ✓" or "Request", which the prototype read from
   `state.requested`. Fetching this per card would be an N+1, so it comes back as
   one map the list can look up. */
export type TripStanding = 'member' | 'pending' | 'approved' | 'declined';

export async function getMyTripStandings(
  userId: string
): Promise<Record<string, TripStanding>> {
  const [memberships, requests] = await Promise.all([
    db
      .select({ tripId: schema.groupMembers.tripId })
      .from(schema.groupMembers)
      .where(eq(schema.groupMembers.userId, userId)),
    db
      .select({ tripId: schema.joinRequests.tripId, status: schema.joinRequests.status })
      .from(schema.joinRequests)
      .where(eq(schema.joinRequests.userId, userId)),
  ]);

  const out: Record<string, TripStanding> = {};
  // Requests first so confirmed membership wins where both exist.
  for (const r of requests) out[r.tripId] = r.status as TripStanding;
  for (const m of memberships) out[m.tripId] = 'member';
  return out;
}

/** The actor's own request for a trip — drives the request screen's three states. */
export async function getMyRequest(userId: string, tripId: string) {
  'use cache';
  cacheTag(tags.userRequest(userId, tripId));
  cacheLife('max');
  const row = await db.query.joinRequests.findFirst({
    where: (r, { and, eq: e }) => and(e(r.tripId, tripId), e(r.userId, userId)),
    orderBy: (r) => desc(r.createdAt),
  });
  return row ? { id: row.id, status: row.status } : null;
}

export async function getMembers(tripId: string) {
  'use cache';
  cacheTag(tags.groupMembers(tripId));
  cacheLife('max');
  const rows = await db.query.groupMembers.findMany({
    where: eq(schema.groupMembers.tripId, tripId),
    orderBy: (m) => asc(m.joinedAt),
    with: { user: { columns: { name: true, initials: true } } },
  });

  return rows.map((m) => ({
    id: m.userId,
    name: m.user.name,
    initials: m.user.initials,
    role: m.role === 'organizer' ? 'SeaWatch NGO · Organizer' : 'Traveller',
    org: m.role === 'organizer',
  }));
}

/** Which packing items this traveller has ticked. */
export async function getPackingProgress(
  userId: string,
  tripId: string
): Promise<Record<string, boolean>> {
  'use cache';
  cacheTag(tags.userPacking(userId, tripId));
  cacheLife('max');
  /* Start from the template, not from progress: a traveller who has ticked
     nothing still needs every item back, or the checklist renders short and the
     "n / total packed" counter is wrong. */
  const items = await db
    .select({ id: schema.packingItems.id })
    .from(schema.packingItems)
    .where(eq(schema.packingItems.tripId, tripId));

  const mine = await db.query.packingProgress.findMany({
    where: eq(schema.packingProgress.userId, userId),
  });
  const checked = new Set(mine.filter((m) => m.checked).map((m) => m.itemId));

  return Object.fromEntries(items.map((i) => [i.id, checked.has(i.id)]));
}

export async function getRouteDecision(tripId: string) {
  'use cache';
  cacheTag(tags.routeDecision(tripId));
  cacheLife('max');
  const row = await db.query.routeDecisions.findFirst({
    where: eq(schema.routeDecisions.tripId, tripId),
  });
  return row ? { routeId: row.routeId, confirmedAt: row.confirmedAt } : null;
}

export async function getExpenses(tripId: string, viewerId: string) {
  'use cache';
  cacheTag(tags.groupExpenses(tripId));
  cacheLife('max');
  const rows = await db.query.expenses.findMany({
    where: eq(schema.expenses.tripId, tripId),
    orderBy: (e) => asc(e.createdAt),
    with: { payer: { columns: { name: true, initials: true } } },
  });

  const items = rows.map((e) => ({
    id: e.id,
    who: e.payerId === viewerId ? 'You' : e.payer.name.split(' ')[0],
    initials: e.payer.initials,
    what: e.label,
    amount: e.amountCents / 100,
    per: e.perPersonCents / 100,
    when: e.spentOn ?? relativeTime(e.createdAt),
    mine: e.payerId === viewerId,
  }));

  const settlements = await db.query.expenseSettlements.findMany({
    where: eq(schema.expenseSettlements.tripId, tripId),
    orderBy: (s) => desc(s.createdAt),
  });

  const paidByMeCents = rows
    .filter((e) => e.payerId === viewerId)
    .reduce((a, e) => a + e.amountCents, 0);
  const myShareOfOthersCents = rows
    .filter((e) => e.payerId !== viewerId)
    .reduce((a, e) => a + e.perPersonCents, 0);
  /* Others' share of what the viewer paid: total amount paid minus viewer's own split. */
  const owedToMeFromExpenses = rows
    .filter((e) => e.payerId === viewerId)
    .reduce((a, e) => a + Math.max(0, e.amountCents - e.perPersonCents), 0);
  const settledPaidCents = settlements
    .filter((s) => s.fromUserId === viewerId)
    .reduce((a, s) => a + s.amountCents, 0);
  const settledReceivedCents = settlements
    .filter((s) => s.toUserId === viewerId)
    .reduce((a, s) => a + s.amountCents, 0);

  const netBalanceCents =
    myShareOfOthersCents - owedToMeFromExpenses - settledPaidCents + settledReceivedCents;

  return {
    items,
    /** Group total and the viewer's share of what everyone else paid. */
    totalCents: rows.reduce((a, e) => a + e.amountCents, 0),
    owedCents: myShareOfOthersCents,
    paidByMeCents,
    netBalanceCents,
  };
}

export async function getGroupMedia(tripId: string) {
  'use cache';
  cacheTag(tags.groupMedia(tripId));
  cacheLife('max');
  const rows = await db.query.groupMedia.findMany({
    where: eq(schema.groupMedia.tripId, tripId),
    orderBy: (m) => desc(m.createdAt),
    with: { uploader: { columns: { name: true, initials: true } } },
  });
  return rows.map((m) => ({
    id: m.id,
    url: m.url,
    caption: m.caption ?? '',
    isVideo: m.kind === 'video',
    uploaderName: m.uploader.name,
    uploaderInitials: m.uploader.initials,
    when: relativeTime(m.createdAt),
  }));
}

export async function getRouteVotes(tripId: string, viewerId: string) {
  'use cache';
  cacheTag(tags.trip(tripId));
  cacheLife('max');
  const tripRoutes = await db.query.routes.findMany({
    where: eq(schema.routes.tripId, tripId),
  });
  const routeIds = tripRoutes.map((r) => r.id);
  if (routeIds.length === 0) return {} as Record<string, { extra: number; voted: boolean }>;

  const votes = await db.query.routeVotes.findMany({
    where: inArray(schema.routeVotes.routeId, routeIds),
  });
  const out: Record<string, { extra: number; voted: boolean }> = {};
  for (const rId of routeIds) {
    const forRoute = votes.filter((v) => v.routeId === rId);
    out[rId] = {
      extra: forRoute.length,
      voted: forRoute.some((v) => v.userId === viewerId),
    };
  }
  return out;
}

export async function getRouteProposals(tripId: string) {
  'use cache';
  cacheTag(tags.routeProposals(tripId));
  cacheLife('max');
  const proposals = await db.query.routeProposals.findMany({
    where: eq(schema.routeProposals.tripId, tripId),
    orderBy: (p) => desc(p.createdAt),
  });
  if (proposals.length === 0) return [];

  const [items, users] = await Promise.all([
    db.query.routeProposalItems.findMany({
      where: inArray(
        schema.routeProposalItems.proposalId,
        proposals.map((p) => p.id)
      ),
      orderBy: (i) => [asc(i.day), asc(i.sort)],
    }),
    db.query.users.findMany({
      where: inArray(
        schema.users.id,
        proposals.map((p) => p.userId)
      ),
      columns: { id: true, name: true, initials: true },
    }),
  ]);
  const places = await db.query.places.findMany({
    where: inArray(
      schema.places.id,
      items.map((i) => i.placeId)
    ),
    columns: { id: true, name: true, cat: true },
  });

  const userById = new Map(users.map((u) => [u.id, u]));
  const placeById = new Map(places.map((p) => [p.id, p]));

  return proposals.map((p) => {
    const author = userById.get(p.userId);
    const pItems = items
      .filter((i) => i.proposalId === p.id)
      .map((i) => ({
        day: i.day,
        placeId: i.placeId,
        name: placeById.get(i.placeId)?.name ?? i.placeId,
        cat: placeById.get(i.placeId)?.cat ?? '',
      }));
    return {
      id: p.id,
      who: author?.name ?? 'Member',
      initials: author?.initials ?? '??',
      when: relativeTime(p.createdAt),
      items: pItems,
    };
  });
}

/** Whether the traveller has checked in on a given trip day. */
export async function getCheckin(userId: string, tripId: string, day: number) {
  const row = await db.query.tripCheckins.findFirst({
    where: (c, { and, eq: e }) =>
      and(e(c.tripId, tripId), e(c.userId, userId), e(c.day, day)),
  });
  return row ? { checkedInAt: row.checkedInAt } : null;
}

export async function getDayCheckins(tripId: string, day: number) {
  const rows = await db.query.tripCheckins.findMany({
    where: (c, { and, eq: e }) => and(e(c.tripId, tripId), e(c.day, day)),
  });
  return rows.map((r) => r.userId);
}
