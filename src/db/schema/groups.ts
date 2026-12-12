/* Everything that happens inside a trip's group: who is on it, who wants on,
   what they paid, and the nine tabs' worth of activity. */

import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { packingItems, routes, trips } from './reference';
import { users } from './users';

/** Confirmed participation. A traveller appears here once approved. */
export const groupMembers = pgTable(
  'group_members',
  {
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** traveller | organizer — organizer authorises the trip's write actions. */
    role: text('role').notNull().default('traveller'),
    joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.tripId, t.userId] }),
    index('group_members_user_idx').on(t.userId),
  ]
);

export const joinRequests = pgTable(
  'join_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    note: text('note'),
    emergencyContact: text('emergency_contact'),
    emergencyPhone: text('emergency_phone'),
    passportCountry: text('passport_country'),
    insuranceDocUrl: text('insurance_doc_url'),
    referralCode: text('referral_code'),
    /** pending | approved | declined. The request screen's three states are a
        switch on this, replacing the prototype's requestSent/requestApproved. */
    status: text('status').notNull().default('pending'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
    resolvedBy: uuid('resolved_by').references(() => users.id, { onDelete: 'set null' }),
  },
  (t) => [
    // The organizer dashboard lists pending requests per trip.
    index('join_requests_trip_status_idx').on(t.tripId, t.status),
    // One live request per person per trip; a declined one may be re-submitted.
    uniqueIndex('join_requests_open_key')
      .on(t.tripId, t.userId)
      .where(sql`${t.status} <> 'declined'`),
  ]
);

export const bookings = pgTable(
  'bookings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'restrict' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    totalCents: integer('total_cents').notNull(),
    paidCents: integer('paid_cents').notNull().default(0),
    refundedCents: integer('refunded_cents').notNull().default(0),
    /** deposit | paid | refunded | cancelled. */
    status: text('status').notNull().default('deposit'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    /* Payments are mocked for now. When Stripe lands, its identifiers go here
       and the webhook — not the client — advances `status`. No card data ever
       lands in this table. */
    paymentRef: text('payment_ref'),
  },
  (t) => [
    index('bookings_user_idx').on(t.userId),
    uniqueIndex('bookings_trip_user_key').on(t.tripId, t.userId),
  ]
);

export const groupMessages = pgTable(
  'group_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  // Chat reads newest-last but paginates newest-first.
  (t) => [index('group_messages_trip_idx').on(t.tripId, t.createdAt.desc())]
);

export const routeComments = pgTable(
  'route_comments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    routeId: text('route_id')
      .notNull()
      .references(() => routes.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('route_comments_route_idx').on(t.routeId, t.createdAt)]
);

/** The organizer's locked-in route. One per trip, hence the trip-id PK. */
export const routeDecisions = pgTable('route_decisions', {
  tripId: text('trip_id')
    .primaryKey()
    .references(() => trips.id, { onDelete: 'cascade' }),
  routeId: text('route_id')
    .notNull()
    .references(() => routes.id, { onDelete: 'cascade' }),
  confirmedBy: uuid('confirmed_by').references(() => users.id, { onDelete: 'set null' }),
  confirmedAt: timestamp('confirmed_at', { withTimezone: true }).notNull().defaultNow(),
});

export const groupUpdates = pgTable(
  'group_updates',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('group_updates_trip_idx').on(t.tripId, t.createdAt.desc())]
);

/** Per-user ticks against the trip's packing template. */
export const packingProgress = pgTable(
  'packing_progress',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemId: text('item_id')
      .notNull()
      .references(() => packingItems.id, { onDelete: 'cascade' }),
    checked: boolean('checked').notNull().default(false),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.itemId] })]
);

export const tripCheckins = pgTable(
  'trip_checkins',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Trip day number, so a traveller checks in once per day. */
    day: integer('day').notNull(),
    checkedInAt: timestamp('checked_in_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('trip_checkins_day_key').on(t.tripId, t.userId, t.day)]
);

export const expenses = pgTable(
  'expenses',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    payerId: uuid('payer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    label: text('label').notNull(),
    amountCents: integer('amount_cents').notNull(),
    /** Each participant's share, as the prototype stored it. */
    perPersonCents: integer('per_person_cents').notNull(),
    spentOn: text('spent_on'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('expenses_trip_idx').on(t.tripId, t.createdAt)]
);

/** Per-user vote/like on a trip route option. */
export const routeVotes = pgTable(
  'route_votes',
  {
    routeId: text('route_id')
      .notNull()
      .references(() => routes.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.routeId, t.userId] })]
);

/** Photos and videos shared inside a trip's group album. */
export const groupMedia = pgTable(
  'group_media',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    uploaderId: uuid('uploader_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    caption: text('caption'),
    /** image | video */
    kind: text('kind').notNull().default('image'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('group_media_trip_idx').on(t.tripId, t.createdAt.desc())]
);

/** Recorded peer-to-peer settlements in a group's shared budget. */
export const expenseSettlements = pgTable(
  'expense_settlements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    fromUserId: uuid('from_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    toUserId: uuid('to_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    amountCents: integer('amount_cents').notNull(),
    note: text('note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('expense_settlements_trip_idx').on(t.tripId, t.createdAt.desc())]
);

/** Emergency SOS alerts triggered by travellers on active trips. */
export const sosAlerts = pgTable(
  'sos_alerts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lat: real('lat'),
    lng: real('lng'),
    note: text('note'),
    /** active | acknowledged | resolved */
    status: text('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  },
  (t) => [index('sos_alerts_trip_idx').on(t.tripId, t.createdAt.desc())]
);

/* ── relations ─────────────────────────────────────────────────────────── */

export const groupMembersRelations = relations(groupMembers, ({ one }) => ({
  trip: one(trips, { fields: [groupMembers.tripId], references: [trips.id] }),
  user: one(users, { fields: [groupMembers.userId], references: [users.id] }),
}));

export const joinRequestsRelations = relations(joinRequests, ({ one }) => ({
  trip: one(trips, { fields: [joinRequests.tripId], references: [trips.id] }),
  user: one(users, { fields: [joinRequests.userId], references: [users.id] }),
}));

export const groupMessagesRelations = relations(groupMessages, ({ one }) => ({
  trip: one(trips, { fields: [groupMessages.tripId], references: [trips.id] }),
  author: one(users, { fields: [groupMessages.userId], references: [users.id] }),
}));

export const routeCommentsRelations = relations(routeComments, ({ one }) => ({
  route: one(routes, { fields: [routeComments.routeId], references: [routes.id] }),
  author: one(users, { fields: [routeComments.userId], references: [users.id] }),
}));

export const expensesRelations = relations(expenses, ({ one }) => ({
  trip: one(trips, { fields: [expenses.tripId], references: [trips.id] }),
  payer: one(users, { fields: [expenses.payerId], references: [users.id] }),
}));

export const groupMediaRelations = relations(groupMedia, ({ one }) => ({
  trip: one(trips, { fields: [groupMedia.tripId], references: [trips.id] }),
  uploader: one(users, { fields: [groupMedia.uploaderId], references: [users.id] }),
}));

export const sosAlertsRelations = relations(sosAlerts, ({ one }) => ({
  trip: one(trips, { fields: [sosAlerts.tripId], references: [trips.id] }),
  user: one(users, { fields: [sosAlerts.userId], references: [users.id] }),
}));
