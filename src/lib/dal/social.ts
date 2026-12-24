import 'server-only';

import { and, asc, desc, eq, inArray, isNull, ne, or } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { IMPACT, REVIEWS } from '@/data/social';
import { tags } from '@/lib/cache-tags';
import { resolvePhotoUrl } from '@/lib/media';
import { PAGE_SIZE } from '@/lib/paging';
import type { Impact, Trip } from '@/data/types';
import { oldestFirst, relativeTime } from './groups';

/* Reviews, notifications, messaging, favourites and the planner.

   `getReviews` is per-trip public data; the rest are keyed by the viewer's id.
   Each is cached with `'use cache'`, `cacheLife('max')`, and the `cacheTag` its
   write path invalidates (`tags.reviews`, `tags.userNotifications`, `tags.dmThreads`
   …). `getImpact` returns a constant and needs no directive; `findDmThread` is
   deliberately left uncached because the DM actions call it for a fresh
   thread-exists check and must not see a stale null. */

export interface ReviewSetView {
  avg: string;
  count: number;
  dist: { star: number; pct: number }[];
  items: {
    who: string;
    initials: string;
    when: string;
    trip: string;
    rating: number;
    text: string;
    seed: string;
    photos: number;
    photoUrls: string[];
  }[];
  /* The FAQ and safety copy are marketing content, not user data — they stay in
     src/data rather than earning tables nobody writes to. Composed in here so
     screens still get one object. */
  faq: { q: string; a: string }[];
  safety: { t: string; d: string }[];
}

export async function getReviews(tripId: string): Promise<ReviewSetView> {
  'use cache';
  cacheTag(tags.reviews(tripId), tags.trip(tripId));
  cacheLife('max');
  const rows = await db.query.reviews.findMany({
    where: (r, { and, eq: e }) => and(e(r.tripId, tripId), e(r.status, 'published')),
    orderBy: (r) => desc(r.createdAt),
    with: { author: { columns: { name: true, initials: true } }, photos: true },
  });

  const count = rows.length;
  const avg = count === 0 ? 0 : rows.reduce((a, r) => a + r.rating, 0) / count;

  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    pct: count === 0 ? 0 : Math.round((rows.filter((r) => r.rating === star).length / count) * 100),
  }));

  const trip = await db.query.trips.findFirst({ where: eq(schema.trips.id, tripId) });

  return {
    avg: count === 0 ? '—' : avg.toFixed(1),
    count,
    dist,
    items: rows.map((r) => ({
      who: r.author.name,
      initials: r.author.initials,
      when: r.createdAt.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
      trip: trip?.name ?? '',
      rating: r.rating,
      text: r.body,
      seed: `r-${r.author.initials.toLowerCase()}`,
      photos: r.photos.length,
      photoUrls: r.photos.map((p) => p.url),
    })),
    faq: REVIEWS.faq,
    safety: REVIEWS.safety,
  };
}

/* The impact tracker's figures and badges.

   Authored content, like the reviews FAQ and safety copy — there is no impact
   table because nothing writes to it. It lives behind a reader so the screen
   drops its src/data import; when impact is derived from real trips it becomes a
   query here without touching the screen. */
export async function getImpact(): Promise<Impact> {
  return IMPACT;
}

export async function getNotifications(userId: string, limit = PAGE_SIZE) {
  'use cache';
  cacheTag(tags.userNotifications(userId));
  cacheLife('max');
  const rows = await db.query.notifications.findMany({
    where: eq(schema.notifications.userId, userId),
    orderBy: (n) => desc(n.createdAt),
    // One extra row tells us whether there are older ones.
    limit: limit + 1,
  });

  return {
    items: rows.slice(0, limit).map((n) => ({
      id: n.id,
      kind: n.kind,
      title: n.title,
      body: n.body,
      when: relativeTime(n.createdAt),
      unread: n.readAt === null,
    })),
    hasOlder: rows.length > limit,
  };
}

/** The notification switches for the settings screen, keyed as it renders them. */
export async function getPreferences(userId: string) {
  'use cache';
  cacheTag(tags.userPrefs(userId));
  cacheLife('max');
  const row = await db.query.userPreferences.findFirst({
    where: eq(schema.userPreferences.userId, userId),
  });
  return {
    requests: row?.notifyRequests ?? true,
    messages: row?.notifyMessages ?? true,
    route: row?.notifyRoute ?? true,
    marketing: row?.notifyMarketing ?? false,
  };
}

/* ── direct messages ───────────────────────────────────────────────────── */

/** Thread ids are pair-ordered, so look both ways round. */
export async function getDmThreads(userId: string) {
  'use cache';
  cacheTag(tags.dmThreads(userId));
  cacheLife('max');
  const threads = await db.query.dmThreads.findMany({
    where: or(eq(schema.dmThreads.userA, userId), eq(schema.dmThreads.userB, userId)),
    with: { messages: { orderBy: (m, { desc: d }) => d(m.createdAt), limit: 1 } },
  });

  if (threads.length === 0) return [];

  const otherIds = threads.map((t) => (t.userA === userId ? t.userB : t.userA));
  const others = await db.query.users.findMany({
    where: inArray(schema.users.id, otherIds),
    columns: { id: true, name: true, initials: true },
  });
  const byId = new Map(others.map((u) => [u.id, u]));

  return threads.map((t) => {
    const otherId = t.userA === userId ? t.userB : t.userA;
    const other = byId.get(otherId);
    return {
      id: t.id,
      name: other?.name ?? 'Unknown',
      initials: other?.initials ?? '??',
      last: t.messages[0]?.body ?? 'No messages yet',
    };
  });
}

export async function getContactableUsers(userId: string) {
  return db.query.users.findMany({
    where: and(ne(schema.users.id, userId), ne(schema.users.role, 'admin')),
    orderBy: (u) => asc(u.name),
    columns: { id: true, name: true, initials: true, role: true },
  });
}

/** The newest `limit` messages, oldest first. */
export async function getDmMessages(threadId: string, viewerId: string, limit = PAGE_SIZE) {
  'use cache';
  cacheTag(tags.dmMessages(threadId));
  cacheLife('max');
  const rows = await db.query.dmMessages.findMany({
    where: eq(schema.dmMessages.threadId, threadId),
    orderBy: (m) => desc(m.createdAt),
    limit: limit + 1,
  });
  return {
    messages: oldestFirst(rows.slice(0, limit)).map((m) => ({
      mine: m.senderId === viewerId,
      text: m.body,
    })),
    hasOlder: rows.length > limit,
  };
}

/* The conversation for one DM screen, resolved from the correspondent's name.

   The route is keyed by name (as the prototype's was), so resolve it to the
   user, then to the thread. A thread may not exist yet — the first message
   creates it — so threadId is nullable and the messages start empty. Returns
   null when no such person exists, which the page turns into a 404. */
export async function getDmConversation(viewerId: string, name: string, limit = PAGE_SIZE) {
  'use cache';
  cacheLife('max');
  // A send from either side invalidates dmThreads for both correspondents, so
  // the viewer's thread tag alone catches new messages in either direction.
  cacheTag(tags.dmThreads(viewerId));

  const other = await db.query.users.findFirst({
    where: eq(schema.users.name, name),
    columns: { id: true, name: true, initials: true },
  });
  if (!other || other.id === viewerId) return null;

  const threadId = await findDmThread(viewerId, other.id);
  if (threadId) cacheTag(tags.dmMessages(threadId));
  const { messages, hasOlder } = threadId
    ? await getDmMessages(threadId, viewerId, limit)
    : { messages: [], hasOlder: false };
  return {
    otherId: other.id,
    name: other.name,
    initials: other.initials,
    threadId,
    messages,
    hasOlder,
  };
}

/** Find an existing thread between two people, ordering the pair as stored. */
export async function findDmThread(a: string, b: string) {
  const [userA, userB] = a < b ? [a, b] : [b, a];
  const row = await db.query.dmThreads.findFirst({
    where: (t, { and, eq: e }) => and(e(t.userA, userA), e(t.userB, userB)),
  });
  return row?.id ?? null;
}

/* ── favourites and planner ────────────────────────────────────────────── */

export async function getFavorites(userId: string) {
  'use cache';
  cacheTag(tags.userFavorites(userId));
  cacheLife('max');
  const rows = await db.query.favorites.findMany({
    where: eq(schema.favorites.userId, userId),
    orderBy: (f) => asc(f.createdAt),
    with: { place: true },
  });

  const cityIds = rows.map((r) => r.place.cityId);
  const cities = cityIds.length
    ? await db.query.cities.findMany({ where: inArray(schema.cities.id, cityIds) })
    : [];
  const cityById = new Map(cities.map((c) => [c.id, c.name]));

  return rows.map((r) => ({
    id: r.placeId,
    name: r.place.name,
    city: cityById.get(r.place.cityId) ?? '',
  }));
}

/** Just the ids, for the "is this saved?" checks on cards. */
export async function getFavoriteIds(userId: string): Promise<string[]> {
  'use cache';
  cacheTag(tags.userFavorites(userId));
  cacheLife('max');
  const rows = await db
    .select({ placeId: schema.favorites.placeId })
    .from(schema.favorites)
    .where(eq(schema.favorites.userId, userId));
  return rows.map((r) => r.placeId);
}

/** Just the ids, for the "in your planner?" checks and count on Explore. */
export async function getPlannerIds(userId: string): Promise<string[]> {
  'use cache';
  cacheTag(tags.userPlanner(userId));
  cacheLife('max');
  const rows = await db
    .select({ placeId: schema.plannerItems.placeId })
    .from(schema.plannerItems)
    .where(eq(schema.plannerItems.userId, userId));
  return rows.map((r) => r.placeId);
}

export async function getPlanner(userId: string) {
  'use cache';
  cacheTag(tags.userPlanner(userId));
  cacheLife('max');
  const rows = await db.query.plannerItems.findMany({
    where: eq(schema.plannerItems.userId, userId),
    orderBy: (p) => [asc(p.day), asc(p.sort)],
    with: { place: true },
  });

  const cityIds = rows.map((r) => r.place.cityId);
  const cities = cityIds.length
    ? await db.query.cities.findMany({ where: inArray(schema.cities.id, cityIds) })
    : [];
  const cityById = new Map(cities.map((c) => [c.id, c.name]));

  return rows.map((r) => ({
    id: r.placeId,
    name: r.place.name,
    cat: r.place.cat,
    city: cityById.get(r.place.cityId) ?? '',
    day: r.day,
  }));
}

export async function getBookings(userId: string) {
  'use cache';
  cacheTag(tags.userBookings(userId));
  cacheLife('max');
  const rows = await db.query.bookings.findMany({
    where: eq(schema.bookings.userId, userId),
    orderBy: (b) => desc(b.createdAt),
  });

  if (rows.length === 0) return [];

  const trips = await db.query.trips.findMany({
    where: inArray(
      schema.trips.id,
      rows.map((r) => r.tripId)
    ),
  });
  const byId = new Map(trips.map((t) => [t.id, t]));

  const euro = (cents: number) => `€${(cents / 100).toLocaleString('en-IE')}`;

  return rows.map((b) => {
    const trip = byId.get(b.tripId);
    const fullyPaid = b.paidCents >= b.totalCents;
    const isCancelled = b.status === 'cancelled' || b.status === 'refunded';
    return {
      id: b.id,
      tripId: b.tripId,
      name: trip?.name ?? '',
      place: trip?.place ?? '',
      when: relativeTime(b.createdAt),
      paidCents: b.paidCents,
      totalCents: b.totalCents,
      remainingCents: Math.max(0, b.totalCents - b.paidCents),
      paid: euro(b.paidCents),
      total: euro(b.totalCents),
      remaining: euro(Math.max(0, b.totalCents - b.paidCents)),
      paymentRef: b.paymentRef ?? `CAM-${b.id.slice(0, 8).toUpperCase()}`,
      canPayBalance: !isCancelled && !fullyPaid,
      canRefund: !isCancelled && b.paidCents > 0,
      status:
        b.status === 'refunded'
          ? 'Refunded'
          : b.status === 'cancelled'
            ? 'Cancelled'
            : fullyPaid
              ? 'Paid in full'
              : 'Deposit paid',
      statusClass:
        b.status === 'refunded' || b.status === 'cancelled'
          ? 'tag-outline'
          : fullyPaid
            ? 'tag-accent-2'
            : 'tag-neutral',
      seed: trip?.imgSeed ?? 'placeholder',
    };
  });
}

export async function getSavedTripIds(userId: string): Promise<string[]> {
  'use cache';
  cacheTag(tags.userSaved(userId));
  cacheLife('max');
  const rows = await db
    .select({ tripId: schema.savedTrips.tripId })
    .from(schema.savedTrips)
    .where(eq(schema.savedTrips.userId, userId));
  return rows.map((r) => r.tripId);
}

export async function getSavedTrips(userId: string): Promise<Trip[]> {
  'use cache';
  cacheTag(tags.userSaved(userId), tags.trips);
  cacheLife('max');
  const savedRows = await db.query.savedTrips.findMany({
    where: eq(schema.savedTrips.userId, userId),
    orderBy: (s) => desc(s.createdAt),
  });
  if (savedRows.length === 0) return [];
  const tripRows = await db.query.trips.findMany({
    where: inArray(
      schema.trips.id,
      savedRows.map((s) => s.tripId)
    ),
  });
  const byId = new Map(tripRows.map((t) => [t.id, t]));
  return savedRows
    .map((s) => byId.get(s.tripId))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .map((t) => ({
      id: t.id,
      name: t.name,
      place: t.place,
      kind: t.kind,
      tagClass: t.tagClass,
      cats: t.cats,
      spots: t.capacity - t.seatsTaken <= 0 ? 'Waitlist' : `${t.capacity - t.seatsTaken} spots left`,
      slotId: `st-${t.id}`,
      img: resolvePhotoUrl(t.imgSeed),
      faces: [],
      blurb: t.blurb,
    }));
}

export async function getNavSummary(userId: string) {
  const [unreadRows, memberships] = await Promise.all([
    db
      .select({ id: schema.notifications.id })
      .from(schema.notifications)
      .where(and(eq(schema.notifications.userId, userId), isNull(schema.notifications.readAt))),
    db.query.groupMembers.findMany({
      where: eq(schema.groupMembers.userId, userId),
      orderBy: (m) => desc(m.joinedAt),
      limit: 1,
    }),
  ]);
  return {
    unreadCount: unreadRows.length,
    primaryGroupId: memberships[0]?.tripId ?? null,
  };
}

export async function getUserProfileData(userId: string) {
  const [user, memberships, bookings, checkins] = await Promise.all([
    db.query.users.findFirst({
      where: eq(schema.users.id, userId),
      columns: {
        name: true,
        initials: true,
        avatarUrl: true,
        bio: true,
        home: true,
        createdAt: true,
        referralCode: true,
      },
    }),
    db.query.groupMembers.findMany({
      where: eq(schema.groupMembers.userId, userId),
      with: { trip: { with: { detail: true } } },
    }),
    db.query.bookings.findMany({ where: eq(schema.bookings.userId, userId) }),
    db.query.tripCheckins.findMany({ where: eq(schema.tripCheckins.userId, userId) }),
  ]);

  const upcoming = memberships
    .filter((m) => m.trip.status !== 'past')
    .map((m) => ({
      id: m.trip.id,
      name: m.trip.id === 'turtle' ? 'Costa Rica Turtle Team' : m.trip.name,
      dates: m.trip.detail?.datesLabel ?? 'Upcoming departure',
      img: resolvePhotoUrl(m.trip.imgSeed),
    }));

  const past = memberships
    .filter((m) => m.trip.status === 'past')
    .map((m) => ({
      id: m.trip.id,
      name: m.trip.name,
      img: resolvePhotoUrl(m.trip.imgSeed),
      label: m.trip.name,
    }));

  const joinedCount = memberships.length;
  const hours = joinedCount * 30 + checkins.length * 4;
  const countries = new Set(
    memberships.map((m) => m.trip.place.split(',').pop()?.trim() || m.trip.place)
  ).size;

  const referralCode =
    user?.referralCode ?? `CAM-${userId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase()}`;
  const invitedUsers = await db.query.users.findMany({
    where: eq(schema.users.referredByCode, referralCode),
    columns: { id: true },
  });

  return {
    name: user?.name ?? 'Camino Traveller',
    initials: user?.initials ?? 'CT',
    avatarUrl: user?.avatarUrl ?? null,
    bio: user?.bio ?? '',
    home: user?.home ?? 'Camino traveller',
    joinedYear: user ? String(user.createdAt.getFullYear()) : '2026',
    referralCode,
    referralsCount: invitedUsers.length,
    stats: {
      tripsJoined: joinedCount,
      volunteerHours: hours,
      activeGroups: upcoming.length,
      bookingsCount: bookings.length,
      countries,
    },
    upcoming,
    past,
  };
}

export async function getUserImpact(userId: string): Promise<Impact> {
  const profile = await getUserProfileData(userId);
  const { tripsJoined, volunteerHours, countries } = profile.stats;

  // Preserve rich baseline badges while reflecting real DB counts for active users.
  const hours = Math.max(volunteerHours, tripsJoined > 0 ? volunteerHours : 0);
  const trips = tripsJoined;

  return {
    hours,
    trips,
    countries,
    headline:
      trips > 0
        ? `${trips} ${trips === 1 ? 'project' : 'projects'} supported`
        : 'Start your first volunteer trip',
    badges: [
      { name: 'First Trip', earned: trips >= 1, seed: 'b1' },
      { name: 'Night Owl · 20 patrols', earned: hours >= 30, seed: 'b2' },
      { name: '100 Hours', earned: hours >= 100, seed: 'b3' },
      { name: 'Reforester', earned: trips >= 2, seed: 'b4' },
      { name: 'Trip Leader', earned: trips >= 5, seed: 'b5' },
      { name: '250 Hours', earned: hours >= 250, seed: 'b6' },
    ],
  };
}
