/* Seeds the database from the prototype data in src/data.

   Those modules were themselves extracted by evaluating the design prototype,
   so seeding from them keeps the database byte-faithful to the source rather
   than introducing a third hand-typed copy.

   Idempotent: every insert is onConflictDoNothing, so re-running against a
   dirty development database is safe. Run with `npm run db:seed`. */

import { randomUUID } from 'node:crypto';
import { loadEnvConfig } from '@next/env';
import { eq, isNull, sql as dsql } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { DEMO_PASSWORD } from '../lib/demo-credentials';
import { createDb } from './client';
import * as s from './schema';
import {
  DOCS,
  EFFORTS,
  EXPENSES,
  ITINERARY_FULL,
  PACKING,
  PRICES,
  ROUTES,
  STOPS,
  TRIPS,
  TRIP_DETAIL,
} from '@/data/trips';
import { CITY_TRIPS, CONTINENTS } from '@/data/atlas';
import { ORGS, PAYOUTS, PRICE_TIERS } from '@/data/organizer';
import { NOTIFS, REVIEWS } from '@/data/social';
import {
  ATLAS_CITIES,
  ATLAS_CITY_COORDS,
  ATLAS_COUNTRIES,
  ATLAS_PLACES,
  ATLAS_RESTAURANTS,
} from './atlas-source';
import {
  DOC_CONTENT,
  EXTRA_TRIP_DETAILS,
  ORG_EXTRA,
  TRIP_COORDS_AND_DATES,
} from './seed-rich';

/* Standalone script: loads .env.local itself and opens its own connection,
   rather than going through @/db (which carries the `server-only` marker and
   throws outside the React Server Component runtime). */
loadEnvConfig(process.cwd());

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set — copy .env.example to .env.local');

const { sql, db } = createDb(url, { max: 1 });

/* The prototype authored "3 spots left" / "Waitlist" as free text against a
   12-person cap. Converted here to a number so the label and the console's
   "9/12" both derive from one value. */
const SEATS_TAKEN: Record<string, number> = {
  turtle: 9,
  annapurna: 6,
  algarve: 12,
  mekong: 8,
  patagonia: 10,
  lisbon: 7,
};

/** Pull the picsum seed out of a prototype image URL. */
function imgSeed(url: string): string {
  return url.match(/\/seed\/wf-([^/]+)\//)?.[1] ?? 'placeholder';
}

/** "€2,100" / "€160" → cents. */
function toCents(label: string): number {
  const n = Number(label.replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

const PEOPLE = [
  { key: 'sam', name: 'Sam Rivera', initials: 'SR', email: 'sam@rivera.co', home: 'Lisbon, Portugal', role: 'traveller' },
  { key: 'marta', name: 'Marta Alonso', initials: 'MA', email: 'marta@seawatch.org', home: 'Tortuguero, Costa Rica', role: 'organizer' },
  { key: 'ben', name: 'Ben Idris', initials: 'BI', email: 'ben@example.com', home: 'Berlin, Germany', role: 'traveller' },
  { key: 'priya', name: 'Priya N.', initials: 'PN', email: 'priya@example.com', home: 'Manchester, UK', role: 'traveller' },
  { key: 'kofi', name: 'Kofi Otieno', initials: 'KO', email: 'kofi@example.com', home: 'Nairobi', role: 'traveller' },
  { key: 'lena', name: 'Lena Vogt', initials: 'LV', email: 'lena@example.com', home: 'Vienna', role: 'traveller' },
  { key: 'marco', name: 'Marco Reis', initials: 'MR', email: 'marco@example.com', home: 'Faro', role: 'traveller' },
  { key: 'admin', name: 'Camino Admin', initials: 'CA', email: 'admin@camino.app', home: null, role: 'admin' },
] as const;

type PersonKey = (typeof PEOPLE)[number]['key'];

/* Append-only tables (chat, comments, expenses, notifications, payouts) have
   uuid primary keys and no natural unique key, so onConflictDoNothing has
   nothing to match and a second run would duplicate every row. Seed those only
   when the table is empty. */
async function seedIfEmpty<T extends Record<string, unknown>>(
  table: Parameters<typeof db.insert>[0],
  rows: T[],
  label: string
) {
  if (rows.length === 0) return;
  const existing = await db.select().from(table).limit(1);
  if (existing.length > 0) {
    console.log(`skipped ${label} — already seeded`);
    return;
  }
  await db.insert(table).values(rows);
}

async function seed() {
  const ids: Partial<Record<PersonKey, string>> = {};

  /* Every demo persona shares one bcrypt-hashed password (see
     src/lib/demo-credentials). Hash once, reuse for all. */
  const demoHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  /* ── people ──────────────────────────────────────────────────────── */
  for (const p of PEOPLE) {
    const [row] = await db
      .insert(s.users)
      .values({
        id: randomUUID(),
        name: p.name,
        email: p.email,
        initials: p.initials,
        home: p.home,
        role: p.role,
        passwordHash: demoHash,
      })
      .onConflictDoNothing({ target: s.users.email })
      .returning({ id: s.users.id });

    ids[p.key] =
      row?.id ??
      (await db.query.users.findFirst({ where: eq(s.users.email, p.email) }))!.id;
  }

  /* Backfill password + realistic avatars for demo personas. */
  await db.update(s.users).set({ passwordHash: demoHash }).where(isNull(s.users.passwordHash));
  const AVATARS: Partial<Record<PersonKey, string>> = {
    sam: '/images/avatars/sam.jpg',
    marta: '/images/avatars/marta.jpg',
    ben: '/images/avatars/ben.jpg',
    priya: '/images/avatars/priya.jpg',
    lena: '/images/avatars/dana.jpg',
  };
  for (const [key, avatarUrl] of Object.entries(AVATARS)) {
    const uid = ids[key as PersonKey];
    if (uid) {
      await db.update(s.users).set({ avatarUrl }).where(eq(s.users.id, uid));
    }
  }

  await db
    .insert(s.userPreferences)
    .values(
      Object.values(ids).map((userId) => ({ userId: userId! }))
    )
    .onConflictDoNothing();

  /* ── orgs ────────────────────────────────────────────────────────── */
  const orgId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');

  await db
    .insert(s.orgs)
    .values(
      ORGS.map((o) => {
        const id = orgId(o.name);
        const extra = ORG_EXTRA[id];
        return {
          id,
          name: o.name,
          country: o.country,
          status: o.status,
          rating: Number(o.rating),
          blurb: extra?.mission ?? null,
          mission: extra?.mission ?? null,
          website: extra?.website ?? null,
          emergencyPhone: extra?.emergencyPhone ?? null,
          verifiedAt: extra?.verified ? new Date('2024-01-15T00:00:00Z') : null,
          since: extra?.since ?? null,
          logoSeed: id,
        };
      })
    )
    .onConflictDoNothing();

  const seawatch = orgId('SeaWatch NGO');
  for (const o of ORGS) {
    const id = orgId(o.name);
    const extra = ORG_EXTRA[id];
    if (extra) {
      await db
        .update(s.orgs)
        .set({
          blurb: extra.mission,
          mission: extra.mission,
          website: extra.website,
          emergencyPhone: extra.emergencyPhone,
          since: extra.since,
          logoSeed: id,
          verifiedAt: extra.verified ? new Date('2024-01-15T00:00:00Z') : null,
        })
        .where(eq(s.orgs.id, id));
    }
  }

  await db
    .insert(s.orgMembers)
    .values([
      { orgId: seawatch, userId: ids.marta!, role: 'owner' },
      { orgId: seawatch, userId: ids.admin!, role: 'organizer' },
    ])
    .onConflictDoNothing();

  /* ── trips ───────────────────────────────────────────────────────── */
  await db
    .insert(s.trips)
    .values(
      TRIPS.map((t, i) => ({
        id: t.id,
        sort: i,
        orgId: seawatch,
        name: t.name,
        place: t.place,
        kind: t.kind,
        tagClass: t.tagClass,
        cats: t.cats,
        blurb: t.blurb,
        imgSeed: imgSeed(t.img),
        priceCents: (PRICES[t.id] ?? 0) * 100,
        effort: EFFORTS[t.id] ?? 'Moderate',
        capacity: 12,
        seatsTaken: SEATS_TAKEN[t.id] ?? 0,
        status: SEATS_TAKEN[t.id] >= 12 ? 'full' : 'live',
        startsOn: TRIP_COORDS_AND_DATES[t.id]?.startsOn ?? null,
        endsOn: TRIP_COORDS_AND_DATES[t.id]?.endsOn ?? null,
        lat: TRIP_COORDS_AND_DATES[t.id]?.lat ?? null,
        lng: TRIP_COORDS_AND_DATES[t.id]?.lng ?? null,
      }))
    )
    .onConflictDoNothing();

  for (const [tripId, meta] of Object.entries(TRIP_COORDS_AND_DATES)) {
    await db
      .update(s.trips)
      .set({
        lat: meta.lat,
        lng: meta.lng,
        startsOn: meta.startsOn,
        endsOn: meta.endsOn,
      })
      .where(eq(s.trips.id, tripId));
  }

  /* Only the turtle trip has authored detail copy; the UI falls back to it for
     the others, so the database mirrors that rather than duplicating Costa Rica
     prose onto Nepal. */
  for (const [tripId, d] of Object.entries(TRIP_DETAIL)) {
    await db
      .insert(s.tripDetails)
      .values({
        tripId,
        about1: d.about1,
        about2: d.about2,
        datesLabel: d.dates,
        costLabel: d.cost,
        effortLabel: d.effort,
        agesLabel: d.ages,
      })
      .onConflictDoNothing();
  }

  /* Two scopes: the trip page's short summary and the group tab's day-by-day.
     They carry different copy, so both are seeded. */
  await db
    .insert(s.itineraryDays)
    .values([
      ...(TRIP_DETAIL.turtle?.itinerary ?? []).map((d, i) => ({
        id: `turtle-summary-${i}`,
        tripId: 'turtle',
        scope: 'summary',
        dayLabel: d.day,
        dateLabel: null,
        title: d.title,
        body: d.body,
        tag: null,
        tagClass: null,
        sort: i,
      })),
      ...ITINERARY_FULL.map((d, i) => ({
        id: `turtle-day-${i}`,
        tripId: 'turtle',
        scope: 'full',
        dayLabel: d.day,
        dateLabel: d.date,
        title: d.title,
        body: d.body,
        tag: d.tag,
        tagClass: d.tagClass,
        sort: i,
      })),
    ])
    .onConflictDoNothing();

  await db
    .insert(s.routes)
    .values(
      ROUTES.map((r, i) => ({
        // Lowercased: ids are slugs everywhere else, and the action schemas
        // enforce that. The prototype's 'A'/'B'/'C' were arbitrary labels.
        id: `turtle-${r.id.toLowerCase()}`,
        tripId: 'turtle',
        name: r.name,
        meta: r.meta,
        description: r.desc,
        imgSeed: imgSeed(r.img),
        isOrganizerPick: i === 0,
        likesCount: r.likes,
      }))
    )
    .onConflictDoNothing();

  const COORDS: Record<string, [number, number]> = {
    'San José': [9.93, -84.08],
    Tortuguero: [10.54, -83.5],
    Cahuita: [9.74, -82.84],
  };

  await db
    .insert(s.stops)
    .values(
      STOPS.map((st, i) => ({
        id: `turtle-stop-${i}`,
        tripId: 'turtle',
        label: st.n,
        name: st.name,
        days: st.days,
        note: st.note,
        lat: COORDS[st.name]?.[0] ?? null,
        lng: COORDS[st.name]?.[1] ?? null,
        sort: i,
      }))
    )
    .onConflictDoNothing();

  /* Packing template keeps the prototype's p0…p9 ids so packing_progress rows
     stay readable and the "4 / 10 packed" default is reproducible. */
  const packingRows = PACKING.flatMap((g, gi) =>
    g.items.map((it, ii) => ({
      id: it.id,
      tripId: 'turtle',
      groupLabel: g.group,
      label: it.t,
      sort: gi * 100 + ii,
    }))
  );
  await db.insert(s.packingItems).values(packingRows).onConflictDoNothing();

  await db
    .insert(s.tripDocs)
    .values(
      DOCS.map((d, i) => ({
        id: `turtle-doc-${i}`,
        tripId: 'turtle',
        title: d.t,
        subtitle: d.s,
        content: DOC_CONTENT[d.t] ?? null,
        sort: i,
      }))
    )
    .onConflictDoNothing();
  for (const d of DOCS) {
    if (DOC_CONTENT[d.t]) {
      await db
        .update(s.tripDocs)
        .set({ content: DOC_CONTENT[d.t] })
        .where(eq(s.tripDocs.title, d.t));
    }
  }

  /* Seed destination-specific details, itineraries, stops, routes, tiers & docs
     for the remaining trips so every trip has real authored data. */
  for (const [tripId, extra] of Object.entries(EXTRA_TRIP_DETAILS)) {
    await db
      .insert(s.tripDetails)
      .values({
        tripId,
        about1: extra.about1,
        about2: extra.about2,
        datesLabel: extra.datesLabel,
        costLabel: extra.costLabel,
        effortLabel: extra.effortLabel,
        agesLabel: extra.agesLabel,
      })
      .onConflictDoNothing();

    await db
      .insert(s.itineraryDays)
      .values([
        ...extra.summary.map((d, i) => ({
          id: `${tripId}-summary-${i}`,
          tripId,
          scope: 'summary',
          dayLabel: d.day,
          dateLabel: null,
          title: d.title,
          body: d.body,
          tag: null,
          tagClass: null,
          sort: i,
        })),
        ...extra.summary.map((d, i) => ({
          id: `${tripId}-day-${i}`,
          tripId,
          scope: 'full',
          dayLabel: d.day,
          dateLabel: null,
          title: d.title,
          body: d.body,
          tag: i === 1 ? 'Volunteer' : 'Travel',
          tagClass: i === 1 ? 'tag-accent-2' : 'tag-neutral',
          sort: i,
        })),
      ])
      .onConflictDoNothing();

    await db
      .insert(s.stops)
      .values(
        extra.stops.map((st, i) => ({
          id: `${tripId}-stop-${i}`,
          tripId,
          label: st.n,
          name: st.name,
          days: st.days,
          note: st.note,
          lat: st.lat,
          lng: st.lng,
          sort: i,
        }))
      )
      .onConflictDoNothing();

    await db
      .insert(s.routes)
      .values(
        extra.routes.map((r, i) => ({
          id: r.id,
          tripId,
          name: r.name,
          meta: r.meta,
          description: r.desc,
          imgSeed: r.imgSeed,
          isOrganizerPick: i === 0,
          likesCount: 3 - i,
        }))
      )
      .onConflictDoNothing();

    const fullCents = (PRICES[tripId] ?? 500) * 100;
    const depositCents = Math.round(fullCents * 0.25);
    const balanceCents = fullCents - depositCents;
    await db
      .insert(s.priceTiers)
      .values([
        {
          id: `${tripId}-tier-0`,
          tripId,
          name: 'Deposit',
          amountCents: depositCents,
          note: 'Refundable up to 60 days out',
          pct: 25,
          sort: 0,
        },
        {
          id: `${tripId}-tier-1`,
          tripId,
          name: 'Balance',
          amountCents: balanceCents,
          note: 'Due 30 days before departure',
          pct: 75,
          sort: 1,
        },
        {
          id: `${tripId}-tier-2`,
          tripId,
          name: 'To the project',
          amountCents: Math.round(fullCents * 0.82),
          note: '82% of every contribution',
          pct: 82,
          sort: 2,
        },
      ])
      .onConflictDoNothing();

    await db
      .insert(s.tripDocs)
      .values(
        DOCS.map((d, i) => ({
          id: `${tripId}-doc-${i}`,
          tripId,
          title: d.t,
          subtitle: d.s,
          content: DOC_CONTENT[d.t] ?? null,
          sort: i,
        }))
      )
      .onConflictDoNothing();
  }

  await db
    .insert(s.priceTiers)
    .values(
      PRICE_TIERS.map((t, i) => ({
        id: `turtle-tier-${i}`,
        tripId: 'turtle',
        name: t.name,
        amountCents: toCents(t.amount),
        note: t.note,
        pct: t.pct,
        sort: i,
      }))
    )
    .onConflictDoNothing();

  /* ── atlas ───────────────────────────────────────────────────────── */
  // Remove deprecated 'il' country (cascades its legacy rows) and seed full global Atlas + Palestine.
  await db.delete(s.countries).where(eq(s.countries.id, 'il'));

  await db
    .insert(s.continents)
    .values(CONTINENTS.map((c, i) => ({ id: c.id, name: c.name, blurb: c.blurb, sort: i })))
    .onConflictDoNothing();

  async function upsertChunks<T>(items: T[], chunkSize: number, fn: (slice: T[]) => Promise<void>) {
    for (let i = 0; i < items.length; i += chunkSize) {
      await fn(items.slice(i, i + chunkSize));
    }
  }

  const countryRows = Object.entries(ATLAS_COUNTRIES).flatMap(([contId, list]) =>
    list.map((c, i) => ({
      id: c.id,
      continentId: contId,
      name: c.name,
      blurb: c.blurb,
      language: c.lang,
      currency: c.cur,
      season: c.season,
      sort: i,
    }))
  );
  await upsertChunks(countryRows, 150, async (slice) => {
    await db
      .insert(s.countries)
      .values(slice)
      .onConflictDoUpdate({
        target: s.countries.id,
        set: {
          continentId: dsql`excluded.continent_id`,
          name: dsql`excluded.name`,
          blurb: dsql`excluded.blurb`,
          language: dsql`excluded.language`,
          currency: dsql`excluded.currency`,
          season: dsql`excluded.season`,
          sort: dsql`excluded.sort`,
        },
      });
  });

  const cityRows = Object.entries(ATLAS_CITIES).flatMap(([countryId, list]) =>
    list.map((c, i) => ({
      id: c.id,
      countryId,
      name: c.name,
      lat: ATLAS_CITY_COORDS[c.id]?.[0] ?? null,
      lng: ATLAS_CITY_COORDS[c.id]?.[1] ?? null,
      sort: i,
    }))
  );
  await upsertChunks(cityRows, 150, async (slice) => {
    await db
      .insert(s.cities)
      .values(slice)
      .onConflictDoUpdate({
        target: s.cities.id,
        set: {
          countryId: dsql`excluded.country_id`,
          name: dsql`excluded.name`,
          lat: dsql`excluded.lat`,
          lng: dsql`excluded.lng`,
          sort: dsql`excluded.sort`,
        },
      });
  });

  const knownCities = new Set(cityRows.map((c) => c.id));

  const placeRows = Object.entries(ATLAS_PLACES)
    .filter(([cityId]) => knownCities.has(cityId))
    .flatMap(([cityId, list]) =>
      list.map((p, i) => ({
        id: p.id,
        cityId,
        name: p.name,
        cat: p.cat,
        blurb: p.blurb,
        status: 'published',
        sort: i,
      }))
    );
  await upsertChunks(placeRows, 150, async (slice) => {
    await db
      .insert(s.places)
      .values(slice)
      .onConflictDoUpdate({
        target: s.places.id,
        set: {
          cityId: dsql`excluded.city_id`,
          name: dsql`excluded.name`,
          cat: dsql`excluded.cat`,
          blurb: dsql`excluded.blurb`,
          sort: dsql`excluded.sort`,
        },
      });
  });

  const restaurantRows = Object.entries(ATLAS_RESTAURANTS)
    .filter(([cityId]) => knownCities.has(cityId))
    .flatMap(([cityId, list]) =>
      list.map((r, i) => ({
        id: `${cityId}-eat-${i}`,
        cityId,
        name: r.n,
        cuisine: r.c,
        price: r.p,
        sort: i,
      }))
    );
  await upsertChunks(restaurantRows, 150, async (slice) => {
    await db
      .insert(s.restaurants)
      .values(slice)
      .onConflictDoUpdate({
        target: s.restaurants.id,
        set: {
          cityId: dsql`excluded.city_id`,
          name: dsql`excluded.name`,
          cuisine: dsql`excluded.cuisine`,
          price: dsql`excluded.price`,
          sort: dsql`excluded.sort`,
        },
      });
  });

  const cityTripRows = Object.entries(CITY_TRIPS).flatMap(([cityId, tripIds]) =>
    tripIds.filter(() => knownCities.has(cityId)).map((tripId) => ({ cityId, tripId }))
  );
  await db.insert(s.cityTrips).values(cityTripRows).onConflictDoNothing();

  /* ── the turtle group ────────────────────────────────────────────── */
  await db
    .insert(s.groupMembers)
    .values([
      { tripId: 'turtle', userId: ids.marta!, role: 'organizer' },
      { tripId: 'turtle', userId: ids.sam!, role: 'traveller' },
      { tripId: 'turtle', userId: ids.ben!, role: 'traveller' },
      { tripId: 'turtle', userId: ids.priya!, role: 'traveller' },
    ])
    .onConflictDoNothing();

  await seedIfEmpty(
    s.groupMessages,
    [
      { tripId: 'turtle', userId: ids.marta!, body: "Welcome everyone! I've posted three route options in the Route tab — take a look and drop your thoughts. I'll lock it in by Friday." },
      { tripId: 'turtle', userId: ids.ben!, body: 'Just booked my vaccines. The coastal route looks perfect for me.' },
      { tripId: 'turtle', userId: ids.sam!, body: 'Same here — coastal gets my vote. Fewer transfers = more beach time.' },
      { tripId: 'turtle', userId: ids.priya!, body: 'Can we squeeze a rest day near Tortuguero? Those night patrols sound intense 😅' },
    ],
    'group messages'
  );

  await seedIfEmpty(
    s.routeComments,
    [
      { routeId: 'turtle-a', userId: ids.ben!, body: 'Fewer transfers means more time on the beach with the turtles. +1 from me.' },
      { routeId: 'turtle-a', userId: ids.priya!, body: "Agreed — but let's build in a rest day mid-week." },
    ],
    'route comments'
  );

  await seedIfEmpty(
    s.groupUpdates,
    [
      {
        tripId: 'turtle',
        authorId: ids.marta!,
        body: 'Route confirmed — Coastal it is! I’ve emailed the packing list. Bring a red-filter headlamp; white light disturbs nesting turtles.',
      },
    ],
    'group updates'
  );

  /* Sam's direct-message threads — the three the prototype opened with.

     mine:false in the prototype meant the other person was speaking, so the
     seeded senderId is the correspondent for those and Sam for the rest.
     Timestamps increase across every message so the thread's "last" line and the
     in-thread order are both deterministic. Guarded on dm_threads being empty,
     like the other append-only tables, so a re-seed does not double them. */
  if ((await db.select().from(s.dmThreads).limit(1)).length === 0) {
    const DMS: { withId: string; msgs: { fromSam: boolean; body: string }[] }[] = [
      {
        withId: ids.marta!,
        msgs: [
          { fromSam: false, body: 'Hi Sam! Great to have you on the team. Any dietary needs I should flag to the station?' },
          { fromSam: true, body: 'None at all — thanks for checking!' },
        ],
      },
      {
        withId: ids.priya!,
        msgs: [{ fromSam: false, body: 'Are you on the Tuesday night patrol too?' }],
      },
      {
        withId: ids.kofi!,
        msgs: [{ fromSam: false, body: 'Thanks for considering my request — happy to answer anything!' }],
      },
    ];

    const base = new Date('2026-07-20T09:00:00Z').getTime();
    let tick = 0;
    for (const dm of DMS) {
      // The table's check constraint requires user_a < user_b, so order the pair.
      const [userA, userB] = ids.sam! < dm.withId ? [ids.sam!, dm.withId] : [dm.withId, ids.sam!];
      const [thread] = await db
        .insert(s.dmThreads)
        .values({ userA, userB })
        .returning({ id: s.dmThreads.id });
      await db.insert(s.dmMessages).values(
        dm.msgs.map((m) => ({
          threadId: thread.id,
          senderId: m.fromSam ? ids.sam! : dm.withId,
          body: m.body,
          createdAt: new Date(base + tick++ * 60_000),
        }))
      );
    }
    console.log('seeded dm threads');
  }

  /* Pending join requests the organizer dashboard works through. */
  await db
    .insert(s.joinRequests)
    .values([
      { tripId: 'turtle', userId: ids.kofi!, note: 'Marine biology student — spent a season on hawksbill monitoring in Kenya.', status: 'pending' },
      { tripId: 'turtle', userId: ids.lena!, note: 'First volunteer trip. Fit, reliable, and can commit to the full two weeks.', status: 'pending' },
      { tripId: 'turtle', userId: ids.marco!, note: 'Portuguese + English, comfortable with night shifts and boat transfers.', status: 'pending' },
    ])
    .onConflictDoNothing();

  /* Sam's default packing ticks — p0, p1, p4, p6 — giving "4 / 10 packed". */
  await db
    .insert(s.packingProgress)
    .values(
      ['p0', 'p1', 'p4', 'p6'].map((itemId) => ({
        userId: ids.sam!,
        itemId,
        checked: true,
      }))
    )
    .onConflictDoNothing();

  const PAYER: Record<string, string> = {
    Marta: ids.marta!,
    Ben: ids.ben!,
    You: ids.sam!,
    Priya: ids.priya!,
  };
  await seedIfEmpty(
    s.expenses,
    EXPENSES.map((e) => ({
        tripId: 'turtle',
        payerId: PAYER[e.who] ?? ids.sam!,
        label: e.what,
        amountCents: e.amount * 100,
        perPersonCents: e.per * 100,
      spentOn: e.when,
    })),
    'expenses'
  );

  /* ── reviews ─────────────────────────────────────────────────────── */
  const REVIEWER: Record<string, string> = {
    'Priya N.': ids.priya!,
    'Tom H.': ids.ben!,
    'Dana R.': ids.lena!,
  };
  const reviewRows = REVIEWS.items
    .map((r) => ({
      tripId: 'turtle',
      userId: REVIEWER[r.who],
      rating: r.rating,
      body: r.text,
      status: 'published',
    }))
    .filter((r) => Boolean(r.userId));
  if (reviewRows.length) {
    await db.insert(s.reviews).values(reviewRows).onConflictDoNothing();
  }

  /* Moderation fixtures for the admin console: a pending queue and a couple of
     flagged (published) reviews. Distinct (trip, user) pairs from the turtle
     reviews above, so the unique index keeps this idempotent and the turtle
     page still shows exactly two. */
  await db
    .insert(s.reviews)
    .values([
      { tripId: 'annapurna', userId: ids.ben!, rating: 4, body: 'Guiding was excellent, though the lodges were basic. Worth it for the passes.', status: 'pending' },
      { tripId: 'mekong', userId: ids.priya!, rating: 5, body: 'The cleanup work felt genuinely useful and the team was wonderful.', status: 'pending' },
      { tripId: 'algarve', userId: ids.lena!, rating: 3, body: 'Beautiful coast, but the reforestation days were disorganised.', status: 'pending' },
      { tripId: 'patagonia', userId: ids.marco!, rating: 1, body: 'Check out my travel blog at example dot com for discount codes!', status: 'published', flagReason: 'Spam' },
      { tripId: 'lisbon', userId: ids.kofi!, rating: 2, body: 'The other volunteers were rude and unwelcoming the entire week.', status: 'published', flagReason: 'Reported by member' },
    ])
    .onConflictDoNothing();

  /* ── notifications + payouts ─────────────────────────────────────── */
  await seedIfEmpty(
    s.notifications,
    NOTIFS.map((n) => ({
        userId: ids.sam!,
        kind: n.kind,
        title: n.title,
        body: n.body,
      readAt: n.unread ? null : new Date(),
    })),
    'notifications'
  );

  await seedIfEmpty(
    s.payouts,
    PAYOUTS.map((p) => ({
        orgId: seawatch,
        amountCents: toCents(p.amount),
      status: p.status.toLowerCase(),
    })),
    'payouts'
  );

  /* ── group media & saved trips ───────────────────────────────────── */
  await seedIfEmpty(
    s.groupMedia,
    [
      { tripId: 'turtle', uploaderId: ids.marta!, url: '/images/gallery/turtle-1.jpg', caption: 'Dawn hatchling release', kind: 'image' },
      { tripId: 'turtle', uploaderId: ids.ben!, url: '/images/gallery/turtle-2.jpg', caption: 'Beach patrol briefing', kind: 'image' },
      { tripId: 'turtle', uploaderId: ids.priya!, url: '/images/gallery/turtle-3.jpg', caption: 'Morning canal boat transfer', kind: 'video' },
      { tripId: 'turtle', uploaderId: ids.sam!, url: '/images/gallery/turtle-4.jpg', caption: 'Rest day at Cahuita beach', kind: 'image' },
      { tripId: 'turtle', uploaderId: ids.marta!, url: '/images/routes/coastal.jpg', caption: 'Tortuguero coastline', kind: 'image' },
      { tripId: 'turtle', uploaderId: ids.ben!, url: '/images/routes/rainforest.jpg', caption: 'Rainforest canopy walk', kind: 'video' },
      { tripId: 'turtle', uploaderId: ids.sam!, url: '/images/trips/turtle.jpg', caption: 'Leatherback monitoring sector', kind: 'image' },
      { tripId: 'turtle', uploaderId: ids.marta!, url: '/images/hero/coastal-volunteers.jpg', caption: 'Team morning sweep', kind: 'image' },
    ],
    'group media'
  );

  await db
    .insert(s.savedTrips)
    .values([
      { userId: ids.sam!, tripId: 'annapurna' },
      { userId: ids.sam!, tripId: 'patagonia' },
      { userId: ids.sam!, tripId: 'turtle' },
    ])
    .onConflictDoNothing();

  /* ── report ──────────────────────────────────────────────────────── */
  const counts = {
    users: (await db.select().from(s.users)).length,
    orgs: (await db.select().from(s.orgs)).length,
    trips: (await db.select().from(s.trips)).length,
    countries: (await db.select().from(s.countries)).length,
    cities: (await db.select().from(s.cities)).length,
    places: (await db.select().from(s.places)).length,
    restaurants: (await db.select().from(s.restaurants)).length,
    packingItems: (await db.select().from(s.packingItems)).length,
    groupMessages: (await db.select().from(s.groupMessages)).length,
    joinRequests: (await db.select().from(s.joinRequests)).length,
    expenses: (await db.select().from(s.expenses)).length,
    reviews: (await db.select().from(s.reviews)).length,
  };
  console.table(counts);
}

seed()
  .then(async () => {
    await sql.end();
    console.log('seed complete');
  })
  .catch(async (err) => {
    console.error('seed failed:', err);
    await sql.end();
    process.exit(1);
  });
