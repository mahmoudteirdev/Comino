/* People and their account-level settings.

   Auth.js signs travellers in against `passwordHash` (bcrypt) via the
   Credentials provider. The JWT session strategy means no accounts/sessions
   tables are needed; the stable claims (id, role) ride in the token. */

import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { trips } from './reference';

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    /** Two-letter monogram the UI shows in place of an avatar. */
    initials: text('initials').notNull(),
    avatarUrl: text('avatar_url'),
    bio: text('bio'),
    home: text('home'),
    /** Platform role: traveller | organizer | admin. */
    role: text('role').notNull().default('traveller'),
    /** bcrypt hash of the account password. Null until a password is set. */
    passwordHash: text('password_hash'),
    referralCode: text('referral_code'),
    referredByCode: text('referred_by_code'),
    status: text('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('users_email_key').on(t.email),
    uniqueIndex('users_referral_code_key').on(t.referralCode),
  ]
);

export const userPreferences = pgTable('user_preferences', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  /** Onboarding answers. */
  interests: text('interests').array().notNull().default([]),
  ageBand: text('age_band'),
  tripType: text('trip_type'),
  /** Notification switches from the settings screen. */
  notifyRequests: boolean('notify_requests').notNull().default(true),
  notifyMessages: boolean('notify_messages').notNull().default(true),
  notifyRoute: boolean('notify_route').notNull().default(true),
  notifyMarketing: boolean('notify_marketing').notNull().default(false),
});

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** approved | route | message | system — drives the leading dot colour. */
    kind: text('kind').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // The inbox lists newest first and badges the unread count.
    index('notifications_user_idx').on(t.userId, t.createdAt.desc()),
  ]
);

export const savedTrips = pgTable(
  'saved_trips',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tripId: text('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.tripId] })]
);

export const passwordResetTokens = pgTable(
  'password_reset_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('password_reset_token_hash_key').on(t.tokenHash)]
);

/* ── relations ─────────────────────────────────────────────────────────── */

export const usersRelations = relations(users, ({ one, many }) => ({
  preferences: one(userPreferences, {
    fields: [users.id],
    references: [userPreferences.userId],
  }),
  notifications: many(notifications),
}));
