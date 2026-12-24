import 'server-only';

import { asc, count, eq } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { SCHEDULE } from '@/data/trips';
import { tags } from '@/lib/cache-tags';
import type { ScheduleItem, Trip, TripDetail } from '@/data/types';
import { resolvePhotoUrl } from '@/lib/media';

/* Trip catalogue reads.

   Each reader returns the exact shape the screens already consume, so the
   screens swap a static import for a call without touching the components. The
   parity tests in trips.test.ts assert that equivalence against src/data.

   These are the actor-independent catalogue reads, so each is cached with
   `'use cache'`, a long `cacheLife('max')`, and the `cacheTag` its write path
   invalidates: `tags.trips` for the whole-catalogue reads, `tags.trip(id)` for
   a single trip's detail (organizer edits refresh both; a route comment refreshes
   `tags.trip(tripId)`, which is why the counted routes list carries that tag).
   `getTrip` and `getSchedule` need no directive — one filters the already-cached
   `getTrips`, the other returns a constant. */

/* The live-mode day schedule. Authored content — the same fixed day the
   prototype showed — behind a reader so the Live screen drops its src/data
   import. A real per-trip itinerary would replace the constant here. */
export async function getSchedule(): Promise<ScheduleItem[]> {
  return SCHEDULE;
}

/** "3 spots left" / "Waitlist", derived from seats rather than stored as text. */
function spotsLabel(capacity: number, taken: number): string {
  const left = capacity - taken;
  return left <= 0 ? 'Waitlist' : `${left} spots left`;
}

/* The prototype showed three member monograms plus an overflow count on each
   card. Rebuilt from real membership, falling back to the overflow-only form
   when a trip has no seeded roster. */
function faces(initials: string[], taken: number): string[] {
  const shown = initials.slice(0, 3);
  const rest = taken - shown.length;
  return rest > 0 ? [...shown, `+${rest}`] : shown;
}

export async function getTrips(): Promise<Trip[]> {
  'use cache';
  cacheTag(tags.trips);
  cacheLife('max');
  const rows = await db.query.trips.findMany({
    // Drafts live only in the organizer console; they are not discoverable until
    // published.
    where: (t, { ne }) => ne(t.status, 'draft'),
    orderBy: (t) => asc(t.sort),
    with: {
      org: true,
    },
  });

  const members = await db
    .select({ tripId: schema.groupMembers.tripId, initials: schema.users.initials })
    .from(schema.groupMembers)
    .innerJoin(schema.users, eq(schema.users.id, schema.groupMembers.userId));

  const byTrip = new Map<string, string[]>();
  for (const m of members) {
    byTrip.set(m.tripId, [...(byTrip.get(m.tripId) ?? []), m.initials]);
  }

  return rows.map((t) => ({
    id: t.id,
    name: t.name,
    place: t.place,
    kind: t.kind,
    tagClass: t.tagClass,
    cats: t.cats,
    spots: spotsLabel(t.capacity, t.seatsTaken),
    slotId: `st-${t.id}`,
    img: resolvePhotoUrl(t.imgSeed),
    faces: faces(byTrip.get(t.id) ?? [], t.seatsTaken),
    blurb: t.blurb,
  }));
}

export async function getTrip(id: string): Promise<Trip | null> {
  const all = await getTrips();
  return all.find((t) => t.id === id) ?? null;
}

/** Only the turtle trip has authored detail copy; the UI falls back to it. */
export async function getTripDetail(id: string): Promise<TripDetail | null> {
  'use cache';
  cacheTag(tags.trip(id));
  cacheLife('max');
  const row = await db.query.tripDetails.findFirst({
    where: eq(schema.tripDetails.tripId, id),
  });
  if (!row) return null;

  const days = await db.query.itineraryDays.findMany({
    where: (d, { and, eq: e }) => and(e(d.tripId, id), e(d.scope, 'summary')),
    orderBy: (d) => asc(d.sort),
  });

  return {
    about1: row.about1,
    about2: row.about2,
    dates: row.datesLabel,
    cost: row.costLabel,
    effort: row.effortLabel,
    ages: row.agesLabel,
    itinerary: days.map((d) => ({ day: d.dayLabel, title: d.title, body: d.body })),
  };
}

export async function getItinerary(tripId: string) {
  'use cache';
  cacheTag(tags.trip(tripId));
  cacheLife('max');
  const days = await db.query.itineraryDays.findMany({
    where: (d, { and, eq: e }) => and(e(d.tripId, tripId), e(d.scope, 'full')),
    orderBy: (d) => asc(d.sort),
  });

  return days.map((d) => ({
    day: d.dayLabel,
    date: d.dateLabel ?? '',
    title: d.title,
    body: d.body,
    tag: d.tag ?? '',
    tagClass: d.tagClass ?? 'tag-neutral',
  }));
}

export async function getRoutes(tripId: string) {
  'use cache';
  cacheTag(tags.trip(tripId));
  cacheLife('max');
  const rows = await db.query.routes.findMany({
    where: eq(schema.routes.tripId, tripId),
    orderBy: (r) => asc(r.id),
  });

  /* Counted, not stored: the number on the card is the number of comments a
     reader can actually scroll to. One grouped aggregate over a small table. */
  const counts = await db
    .select({ routeId: schema.routeComments.routeId, c: count() })
    .from(schema.routeComments)
    .groupBy(schema.routeComments.routeId);
  const byRoute = new Map(counts.map((c) => [c.routeId, Number(c.c)]));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    meta: r.meta,
    desc: r.description,
    comments: byRoute.get(r.id) ?? 0,
    likes: r.likesCount,
    slotId: `st-${r.id}`,
    img: resolvePhotoUrl(r.imgSeed),
    isOrganizerPick: r.isOrganizerPick,
  }));
}

export async function getStops(tripId: string) {
  'use cache';
  cacheTag(tags.trip(tripId));
  cacheLife('max');
  const rows = await db.query.stops.findMany({
    where: eq(schema.stops.tripId, tripId),
    orderBy: (s) => asc(s.sort),
  });

  return rows.map((s) => ({
    n: s.label,
    name: s.name,
    days: s.days,
    note: s.note,
    lat: s.lat,
    lng: s.lng,
  }));
}

/** The packing template, grouped as the UI renders it. */
export async function getPackingTemplate(tripId: string) {
  'use cache';
  cacheTag(tags.trip(tripId));
  cacheLife('max');
  const rows = await db.query.packingItems.findMany({
    where: eq(schema.packingItems.tripId, tripId),
    orderBy: (p) => asc(p.sort),
  });

  const groups: { group: string; items: { id: string; t: string }[] }[] = [];
  for (const row of rows) {
    let group = groups.find((g) => g.group === row.groupLabel);
    if (!group) {
      group = { group: row.groupLabel, items: [] };
      groups.push(group);
    }
    group.items.push({ id: row.id, t: row.label });
  }
  return groups;
}

export async function getTripDocs(tripId: string) {
  'use cache';
  cacheTag(tags.trip(tripId));
  cacheLife('max');
  const rows = await db.query.tripDocs.findMany({
    where: eq(schema.tripDocs.tripId, tripId),
    orderBy: (d) => asc(d.sort),
  });
  return rows.map((d) => ({ id: d.id, t: d.title, s: d.subtitle ?? '', url: d.url ?? null, content: d.content ?? null }));
}

export async function getTripCoords(): Promise<Record<string, [number, number]>> {
  'use cache';
  cacheTag(tags.trips);
  cacheLife('max');
  const rows = await db
    .select({ id: schema.trips.id, lat: schema.trips.lat, lng: schema.trips.lng })
    .from(schema.trips);
  const out: Record<string, [number, number]> = {};
  for (const r of rows) {
    if (r.lat != null && r.lng != null) out[r.id] = [r.lat, r.lng];
  }
  return out;
}

export async function getTripMeta(tripId: string) {
  'use cache';
  cacheTag(tags.trip(tripId), tags.groupMembers(tripId));
  cacheLife('max');
  const trip = await db.query.trips.findFirst({
    where: eq(schema.trips.id, tripId),
    with: { org: true, detail: true },
  });
  if (!trip) return null;

  const orgMember = await db.query.groupMembers.findFirst({
    where: (m, { and, eq: e }) => and(e(m.tripId, tripId), e(m.role, 'organizer')),
    with: { user: { columns: { name: true, initials: true } } },
  });

  return {
    orgId: trip.org?.id ?? null,
    orgName: trip.org?.name ?? 'Camino Partner',
    orgEmergencyPhone: trip.org?.emergencyPhone ?? '+351 21 000 112',
    organizerId: orgMember?.userId ?? null,
    organizerName: orgMember?.user.name ?? 'Trip Organizer',
    organizerInitials: orgMember?.user.initials ?? 'TO',
    datesLabel: trip.detail?.datesLabel ?? 'Dates TBC',
    startsOn: trip.startsOn ? trip.startsOn.toISOString() : null,
    endsOn: trip.endsOn ? trip.endsOn.toISOString() : null,
  };
}

export async function getPriceTiers(tripId: string) {
  'use cache';
  cacheTag(tags.trip(tripId));
  cacheLife('max');
  const rows = await db.query.priceTiers.findMany({
    where: eq(schema.priceTiers.tripId, tripId),
    orderBy: (t) => asc(t.sort),
  });
  return rows.map((t) => ({
    name: t.name,
    amount: `€${(t.amountCents / 100).toLocaleString('en-IE')}`,
    note: t.note ?? '',
    pct: t.pct,
  }));
}

/** Contribution in cents, keyed by trip — replaces the PRICES constant. */
export async function getPrices(): Promise<Record<string, number>> {
  'use cache';
  cacheTag(tags.trips);
  cacheLife('max');
  const rows = await db.select({ id: schema.trips.id, cents: schema.trips.priceCents }).from(schema.trips);
  return Object.fromEntries(rows.map((r) => [r.id, r.cents / 100]));
}

/** Effort by trip — replaces the EFFORTS constant. */
export async function getEfforts(): Promise<Record<string, string>> {
  'use cache';
  cacheTag(tags.trips);
  cacheLife('max');
  const rows = await db.select({ id: schema.trips.id, effort: schema.trips.effort }).from(schema.trips);
  return Object.fromEntries(rows.map((r) => [r.id, r.effort]));
}
