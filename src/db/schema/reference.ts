/* Reference data: the trip catalogue and everything hanging off it.

   Seeded from src/data/*.ts and edited through the console rather than written
   by travellers. Ids are the prototype's own strings ("turtle", "algarve") so
   existing URLs and generateStaticParams keep working. */

import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { users } from './users';

/** Partner NGOs. Ratings are stored, trip counts are derived. */
export const orgs = pgTable('orgs', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  country: text('country').notNull(),
  /** "Verified" | "Pending" | "Suspended" — drives the console's status tag. */
  status: text('status').notNull().default('Pending'),
  rating: real('rating'),
  blurb: text('blurb'),
  mission: text('mission'),
  website: text('website'),
  emergencyPhone: text('emergency_phone'),
  logoSeed: text('logo_seed'),
  since: integer('since'),
  registrationNumber: text('registration_number'),
  registrationDocUrl: text('registration_doc_url'),
  kycNotes: text('kyc_notes'),
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
});

/** Organization team members and roles. */
export const orgMembers = pgTable(
  'org_members',
  {
    orgId: text('org_id')
      .notNull()
      .references(() => orgs.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** owner | organizer | editor | viewer */
    role: text('role').notNull().default('organizer'),
    joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.orgId, t.userId] }),
    index('org_members_user_idx').on(t.userId),
  ]
);

export const trips = pgTable(
  'trips',
  {
    id: text('id').primaryKey(),
    orgId: text('org_id').references(() => orgs.id, { onDelete: 'restrict' }),
    name: text('name').notNull(),
    place: text('place').notNull(),
    /** "Volunteer" | "Adventure" — the display label. */
    kind: text('kind').notNull(),
    /** Design-system tag class the prototype paired with `kind`. */
    tagClass: text('tag_class').notNull(),
    /** Filter categories: volunteer, adventure, family, seniors. */
    cats: text('cats').array().notNull().default([]),
    blurb: text('blurb').notNull(),
    imgSeed: text('img_seed').notNull(),
    /** Money in cents; never float. */
    priceCents: integer('price_cents').notNull(),
    /** "Easy" | "Moderate" | "Challenging". */
    effort: text('effort').notNull(),
    capacity: integer('capacity').notNull().default(12),
    /* Confirmed seats. The prototype authored "3 spots left" / "Waitlist" as
       free text; storing the number instead lets both that label and the
       console's "9/12" derive from one value. Maintained by the approve action.
       The seed backfills it from the prototype's labels — group_members only
       holds the four participants the prototype actually named. */
    seatsTaken: integer('seats_taken').notNull().default(0),
    /** Publication state, drives the console kanban: draft|live|full|past. */
    status: text('status').notNull().default('draft'),
    /* Catalogue order. The prototype's TRIPS array was deliberately ordered —
       the turtle trip leads — and ordering by id instead put Algarve first. */
    sort: integer('sort').notNull().default(0),
    startsOn: timestamp('starts_on', { withTimezone: true }),
    endsOn: timestamp('ends_on', { withTimezone: true }),
    lat: real('lat'),
    lng: real('lng'),
  },
  (t) => [index('trips_status_idx').on(t.status), index('trips_org_idx').on(t.orgId)]
);

/** The long-form copy on a trip page. One row per trip. */
export const tripDetails = pgTable('trip_details', {
  tripId: text('trip_id')
    .primaryKey()
    .references(() => trips.id, { onDelete: 'cascade' }),
  about1: text('about1').notNull(),
  about2: text('about2').notNull(),
  /* Pre-formatted display strings the prototype authored by hand. Kept as text
     rather than derived from startsOn/endsOn so the copy stays editable. */
  datesLabel: text('dates_label').notNull(),
  costLabel: text('cost_label').notNull(),
  effortLabel: text('effort_label').notNull(),
  agesLabel: text('ages_label').notNull(),
});

export const itineraryDays = pgTable(
  'itinerary_days',
  {
    id: text('id').primaryKey(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    /* The prototype authors two itineraries per trip at different granularity:
       a three-entry 'summary' on the trip page and the six-entry 'full'
       day-by-day on the group's Itinerary tab. They carry different copy, so
       they are separate rows rather than one list rendered two ways. */
    scope: text('scope').notNull().default('full'),
    dayLabel: text('day_label').notNull(),
    dateLabel: text('date_label'),
    title: text('title').notNull(),
    body: text('body').notNull(),
    tag: text('tag'),
    tagClass: text('tag_class'),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [index('itinerary_trip_idx').on(t.tripId, t.scope, t.sort)]
);

/** Route options a group votes between. */
export const routes = pgTable(
  'routes',
  {
    id: text('id').primaryKey(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    meta: text('meta').notNull(),
    description: text('description').notNull(),
    imgSeed: text('img_seed').notNull(),
    isOrganizerPick: boolean('is_organizer_pick').notNull().default(false),
    /* Likes stay a stored counter because nothing else records them — there is
       no likes table to count. The comment count is NOT stored: route_comments
       is its source of truth, so it is counted instead. A denormalised copy
       drifted the moment a comment was deleted without decrementing it. */
    likesCount: integer('likes_count').notNull().default(0),
  },
  (t) => [index('routes_trip_idx').on(t.tripId)]
);

export const stops = pgTable(
  'stops',
  {
    id: text('id').primaryKey(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    label: text('label').notNull(),
    name: text('name').notNull(),
    days: text('days').notNull(),
    note: text('note').notNull(),
    lat: real('lat'),
    lng: real('lng'),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [index('stops_trip_idx').on(t.tripId, t.sort)]
);

/** The packing checklist template. Per-user ticks live in packing_progress. */
export const packingItems = pgTable(
  'packing_items',
  {
    id: text('id').primaryKey(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    groupLabel: text('group_label').notNull(),
    label: text('label').notNull(),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [index('packing_items_trip_idx').on(t.tripId, t.sort)]
);

export const tripDocs = pgTable(
  'trip_docs',
  {
    id: text('id').primaryKey(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    subtitle: text('subtitle'),
    url: text('url'),
    content: text('content'),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [index('trip_docs_trip_idx').on(t.tripId, t.sort)]
);

export const priceTiers = pgTable(
  'price_tiers',
  {
    id: text('id').primaryKey(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    amountCents: integer('amount_cents').notNull(),
    note: text('note'),
    /** Share of the contribution this tier represents, for the console bar. */
    pct: integer('pct').notNull().default(0),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [index('price_tiers_trip_idx').on(t.tripId, t.sort)]
);

/** Which trips visit which atlas city. */
export const cityTrips = pgTable(
  'city_trips',
  {
    cityId: text('city_id').notNull(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.cityId, t.tripId] })]
);

/* ── relations ─────────────────────────────────────────────────────────── */

export const orgsRelations = relations(orgs, ({ many }) => ({
  trips: many(trips),
}));

export const tripsRelations = relations(trips, ({ one, many }) => ({
  org: one(orgs, { fields: [trips.orgId], references: [orgs.id] }),
  detail: one(tripDetails, { fields: [trips.id], references: [tripDetails.tripId] }),
  itinerary: many(itineraryDays),
  routes: many(routes),
  stops: many(stops),
  packingItems: many(packingItems),
  docs: many(tripDocs),
  priceTiers: many(priceTiers),
}));

export const routesRelations = relations(routes, ({ one }) => ({
  trip: one(trips, { fields: [routes.tripId], references: [trips.id] }),
}));
