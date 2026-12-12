/* Direct messages, saved places, the planner, reviews and moderation. */

import { relations, sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { places } from './atlas';
import { orgs, trips } from './reference';
import { users } from './users';

/* One thread per pair. `userA < userB` is enforced so a pair cannot end up with
   two threads depending on who opened it first — the action orders the ids
   before inserting. */
export const dmThreads = pgTable(
  'dm_threads',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userA: uuid('user_a')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    userB: uuid('user_b')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('dm_threads_pair_key').on(t.userA, t.userB),
    check('dm_threads_ordered', sql`${t.userA} < ${t.userB}`),
  ]
);

export const dmMessages = pgTable(
  'dm_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    threadId: uuid('thread_id')
      .notNull()
      .references(() => dmThreads.id, { onDelete: 'cascade' }),
    senderId: uuid('sender_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('dm_messages_thread_idx').on(t.threadId, t.createdAt)]
);

export const favorites = pgTable(
  'favorites',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    placeId: text('place_id')
      .notNull()
      .references(() => places.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.placeId] })]
);

export const plannerItems = pgTable(
  'planner_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    placeId: text('place_id')
      .notNull()
      .references(() => places.id, { onDelete: 'cascade' }),
    /** Day bucket 1–4, as the planner UI allows. */
    day: integer('day').notNull().default(1),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [
    index('planner_items_user_day_idx').on(t.userId, t.day, t.sort),
    uniqueIndex('planner_items_user_place_key').on(t.userId, t.placeId),
    check('planner_items_day_range', sql`${t.day} between 1 and 4`),
  ]
);

/** A planner pushed to a group as a suggested itinerary. */
export const routeProposals = pgTable(
  'route_proposals',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('route_proposals_trip_idx').on(t.tripId, t.createdAt.desc())]
);

export const routeProposalItems = pgTable(
  'route_proposal_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    proposalId: uuid('proposal_id')
      .notNull()
      .references(() => routeProposals.id, { onDelete: 'cascade' }),
    placeId: text('place_id')
      .notNull()
      .references(() => places.id, { onDelete: 'cascade' }),
    day: integer('day').notNull().default(1),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [index('route_proposal_items_idx').on(t.proposalId, t.day, t.sort)]
);

export const reviews = pgTable(
  'reviews',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    body: text('body').notNull(),
    /** pending | published | removed — the console queue works this column. */
    status: text('status').notNull().default('pending'),
    /** Set when a reviewer's account flags it or a moderator escalates. */
    flagReason: text('flag_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // Trip pages read published reviews; the console reads the pending queue.
    index('reviews_trip_status_idx').on(t.tripId, t.status),
    index('reviews_status_idx').on(t.status),
    uniqueIndex('reviews_trip_user_key').on(t.tripId, t.userId),
    check('reviews_rating_range', sql`${t.rating} between 1 and 5`),
  ]
);

export const reviewPhotos = pgTable(
  'review_photos',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reviewId: uuid('review_id')
      .notNull()
      .references(() => reviews.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [index('review_photos_review_idx').on(t.reviewId, t.sort)]
);

/** An audit trail: who moderated what, and why. Append-only. */
export const moderationActions = pgTable(
  'moderation_actions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reviewId: uuid('review_id')
      .notNull()
      .references(() => reviews.id, { onDelete: 'cascade' }),
    moderatorId: uuid('moderator_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    /** approve | remove | keep | feature. */
    action: text('action').notNull(),
    reason: text('reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('moderation_actions_review_idx').on(t.reviewId, t.createdAt.desc())]
);

export const payouts = pgTable(
  'payouts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orgId: text('org_id')
      .notNull()
      .references(() => orgs.id, { onDelete: 'restrict' }),
    amountCents: integer('amount_cents').notNull(),
    /** scheduled | paid | failed. */
    status: text('status').notNull().default('scheduled'),
    scheduledFor: timestamp('scheduled_for', { withTimezone: true }),
    paidAt: timestamp('paid_at', { withTimezone: true }),
  },
  (t) => [index('payouts_org_idx').on(t.orgId, t.scheduledFor.desc())]
);

/* ── relations ─────────────────────────────────────────────────────────── */

export const dmThreadsRelations = relations(dmThreads, ({ many }) => ({
  messages: many(dmMessages),
}));

export const dmMessagesRelations = relations(dmMessages, ({ one }) => ({
  thread: one(dmThreads, { fields: [dmMessages.threadId], references: [dmThreads.id] }),
  sender: one(users, { fields: [dmMessages.senderId], references: [users.id] }),
}));

export const plannerItemsRelations = relations(plannerItems, ({ one }) => ({
  place: one(places, { fields: [plannerItems.placeId], references: [places.id] }),
  user: one(users, { fields: [plannerItems.userId], references: [users.id] }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  place: one(places, { fields: [favorites.placeId], references: [places.id] }),
  user: one(users, { fields: [favorites.userId], references: [users.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one, many }) => ({
  trip: one(trips, { fields: [reviews.tripId], references: [trips.id] }),
  author: one(users, { fields: [reviews.userId], references: [users.id] }),
  photos: many(reviewPhotos),
}));

/* Drizzle needs both sides of a one-to-many declared, or `with: { photos: true }`
   fails at query time with "not enough information to infer relation". */
export const reviewPhotosRelations = relations(reviewPhotos, ({ one }) => ({
  review: one(reviews, { fields: [reviewPhotos.reviewId], references: [reviews.id] }),
}));
