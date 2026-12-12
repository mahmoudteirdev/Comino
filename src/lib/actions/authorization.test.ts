import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { and, eq, inArray, sql } from 'drizzle-orm';

/* Authorization tests.

   The plan's highest-severity risk: an action that forgets its check becomes a
   privilege escalation. So every action gets a pair — the authorized actor
   succeeds, an unauthorized one is rejected — and the rejection half is the one
   that matters. Rejections are also naturally side-effect free, which is why
   they carry most of the weight here.

   `getCurrentUser` is mocked so a test can act as anyone; the real guards
   (assertTripOrganizer / assertTripMember / assertAdmin) run untouched. Mocking
   the guards instead would test nothing. */

vi.mock('@/lib/dal/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/dal/auth')>();
  return { ...actual, getCurrentUser: vi.fn() };
});

/* updateTag/revalidateTag need a Next request context. Stubbed so the real
   expire/refresh call sites still execute and can be asserted on. `expire` is
   read-your-own-writes (updateTag); `refresh` is stale-while-revalidate
   (revalidateTag with the 'max' profile). */
const updateTag = vi.hoisted(() => vi.fn());
const revalidateTag = vi.hoisted(() => vi.fn());
vi.mock('next/cache', () => ({ updateTag, revalidateTag }));

import { db } from '@/db';
import * as schema from '@/db/schema';
import { getCurrentUser, type Actor } from '@/lib/dal/auth';
import { payDeposit, resolveRequest, submitRequest } from './trips';
import {
  addComment,
  checkIn,
  confirmRoute,
  postUpdate,
  sendMessage,
  togglePack,
} from './groups';
import { openDm, sendDm, submitReview, togglePlan } from './social';
import { advanceListing, createTrip, moderateReview, publishTrip } from './organizer';

const hasDb = Boolean(process.env.DATABASE_URL);
const describeDb = hasDb ? describe : describe.skip;

/** People from the seed, in the roles the tests need. */
let sam: Actor; //  member of turtle, traveller
let marta: Actor; // organizer of turtle
let kofi: Actor; //  NOT a member — has a pending request
let admin: Actor; // platform admin

function actAs(actor: Actor) {
  vi.mocked(getCurrentUser).mockResolvedValue(actor);
}

/** Assert a result was rejected for authorization, not some other failure. */
function expectNotAuthorised(result: { ok: boolean; error?: string }) {
  expect(result.ok).toBe(false);
  expect(result.error).toBe('Not authorised');
}

describeDb('Server Action authorization', () => {
  beforeAll(async () => {
    const rows = await db.select().from(schema.users);
    const find = (email: string): Actor => {
      const u = rows.find((r) => r.email === email);
      if (!u) throw new Error(`seed missing ${email} — run npm run db:seed`);
      return { id: u.id, name: u.name, initials: u.initials, email: u.email, home: u.home, role: u.role };
    };
    sam = find('sam@rivera.co');
    marta = find('marta@seawatch.org');
    kofi = find('kofi@example.com');
    admin = find('admin@camino.app');
  });

  afterEach(async () => {
    /* Undo anything a happy path wrote. Tests must not depend on each other's
       leftovers, and the E2E suite reads this same database. */
    await db.delete(schema.groupMessages).where(eq(schema.groupMessages.body, 'test-message'));
    await db.delete(schema.routeComments).where(eq(schema.routeComments.body, 'test-comment'));
    await db.delete(schema.groupUpdates).where(eq(schema.groupUpdates.body, 'test-update'));
    await db.delete(schema.dmMessages).where(eq(schema.dmMessages.body, 'test-dm'));
    updateTag.mockClear();
    revalidateTag.mockClear();
  });

  /* ── membership-gated writes ───────────────────────────────────────── */

  describe('sendMessage', () => {
    it('accepts a member of the trip', async () => {
      actAs(sam);
      const result = await sendMessage({ tripId: 'turtle', body: 'test-message' });
      expect(result.ok).toBe(true);
      // The author must see their own message immediately.
      expect(updateTag).toHaveBeenCalledWith('group:turtle:messages');
    });

    it('rejects someone who is not on the trip', async () => {
      actAs(kofi);
      expectNotAuthorised(await sendMessage({ tripId: 'turtle', body: 'test-message' }));
    });

    it('never writes when rejected', async () => {
      actAs(kofi);
      await sendMessage({ tripId: 'turtle', body: 'test-message' });
      const rows = await db
        .select()
        .from(schema.groupMessages)
        .where(eq(schema.groupMessages.body, 'test-message'));
      expect(rows).toHaveLength(0);
    });
  });

  describe('addComment', () => {
    it('accepts a member', async () => {
      actAs(sam);
      expect((await addComment({ routeId: 'turtle-a', body: 'test-comment' })).ok).toBe(true);
    });

    it('rejects a non-member', async () => {
      actAs(kofi);
      expectNotAuthorised(await addComment({ routeId: 'turtle-a', body: 'test-comment' }));
    });
  });

  describe('togglePack', () => {
    it('accepts a member and touches only their own row', async () => {
      actAs(sam);
      expect((await togglePack({ itemId: 'p2', checked: true })).ok).toBe(true);

      const mine = await db.query.packingProgress.findFirst({
        where: and(
          eq(schema.packingProgress.userId, sam.id),
          eq(schema.packingProgress.itemId, 'p2')
        ),
      });
      expect(mine?.checked).toBe(true);

      // Nobody else gained a tick.
      const others = await db
        .select()
        .from(schema.packingProgress)
        .where(
          and(
            eq(schema.packingProgress.itemId, 'p2'),
            sql`${schema.packingProgress.userId} <> ${sam.id}`
          )
        );
      expect(others).toHaveLength(0);

      // Restore the seeded 4/10.
      await db
        .delete(schema.packingProgress)
        .where(
          and(
            eq(schema.packingProgress.userId, sam.id),
            eq(schema.packingProgress.itemId, 'p2')
          )
        );
    });

    it('rejects a non-member', async () => {
      actAs(kofi);
      expectNotAuthorised(await togglePack({ itemId: 'p2', checked: true }));
    });
  });

  describe('checkIn', () => {
    it('rejects a non-member', async () => {
      actAs(kofi);
      expectNotAuthorised(await checkIn({ tripId: 'turtle', day: 3 }));
    });

    it('accepts a member once per day', async () => {
      actAs(sam);
      expect((await checkIn({ tripId: 'turtle', day: 3 })).ok).toBe(true);

      const second = await checkIn({ tripId: 'turtle', day: 3 });
      expect(second.ok).toBe(false);
      expect(second.ok === false && second.error).toMatch(/already checked in/i);

      await db
        .delete(schema.tripCheckins)
        .where(
          and(eq(schema.tripCheckins.userId, sam.id), eq(schema.tripCheckins.day, 3))
        );
    });
  });

  /* ── organizer-gated writes ────────────────────────────────────────── */

  describe('postUpdate', () => {
    it('accepts the trip organizer', async () => {
      actAs(marta);
      expect((await postUpdate({ tripId: 'turtle', body: 'test-update' })).ok).toBe(true);
    });

    it('rejects an ordinary member — hiding the form is not access control', async () => {
      actAs(sam);
      expectNotAuthorised(await postUpdate({ tripId: 'turtle', body: 'test-update' }));
    });

    it('rejects a stranger', async () => {
      actAs(kofi);
      expectNotAuthorised(await postUpdate({ tripId: 'turtle', body: 'test-update' }));
    });
  });

  describe('confirmRoute', () => {
    it('rejects an ordinary member', async () => {
      actAs(sam);
      expectNotAuthorised(await confirmRoute({ tripId: 'turtle', routeId: 'turtle-a' }));
    });

    it('accepts the organizer and records the decision', async () => {
      /* Capture what already exists so cleanup removes only what this test
         creates. Deleting by kind='route' also destroyed the seeded
         notification, which then broke an unrelated reader test. */
      const before = new Set(
        (await db.select({ id: schema.notifications.id }).from(schema.notifications)).map(
          (r) => r.id
        )
      );

      actAs(marta);
      const result = await confirmRoute({ tripId: 'turtle', routeId: 'turtle-a' });
      expect(result.ok).toBe(true);

      const decision = await db.query.routeDecisions.findFirst({
        where: eq(schema.routeDecisions.tripId, 'turtle'),
      });
      expect(decision?.routeId).toBe('turtle-a');

      // Every other member was notified; the actor was not.
      const created = (
        await db.select().from(schema.notifications)
      ).filter((n) => !before.has(n.id));
      expect(created.length).toBeGreaterThan(0);
      expect(created.every((n) => n.userId !== marta.id)).toBe(true);

      await db.delete(schema.routeDecisions).where(eq(schema.routeDecisions.tripId, 'turtle'));
      await db
        .delete(schema.groupUpdates)
        .where(sql`${schema.groupUpdates.body} like 'Route confirmed%'`);
      await db
        .delete(schema.notifications)
        .where(inArray(schema.notifications.id, created.map((n) => n.id)));
    });

    it('refuses a route from a different trip', async () => {
      actAs(marta);
      const result = await confirmRoute({ tripId: 'turtle', routeId: 'not-a-route' });
      expect(result.ok).toBe(false);
    });
  });

  describe('resolveRequest', () => {
    it('rejects an ordinary member approving someone in', async () => {
      const request = await db.query.joinRequests.findFirst({
        where: eq(schema.joinRequests.status, 'pending'),
      });
      actAs(sam);
      expectNotAuthorised(await resolveRequest({ requestId: request!.id, approved: true }));
    });

    it('leaves the request pending when rejected', async () => {
      const request = await db.query.joinRequests.findFirst({
        where: eq(schema.joinRequests.status, 'pending'),
      });
      actAs(kofi);
      await resolveRequest({ requestId: request!.id, approved: true });

      const after = await db.query.joinRequests.findFirst({
        where: eq(schema.joinRequests.id, request!.id),
      });
      expect(after?.status).toBe('pending');
    });
  });

  describe('advanceListing / publishTrip', () => {
    it('rejects a non-organizer advancing a listing', async () => {
      actAs(sam);
      expectNotAuthorised(await advanceListing({ tripId: 'turtle' }));
    });

    it('rejects a non-organizer publishing', async () => {
      actAs(kofi);
      expectNotAuthorised(await publishTrip({ tripId: 'turtle' }));
    });

    it('accepts the organizer and moves one column', async () => {
      actAs(marta);
      const result = await advanceListing({ tripId: 'turtle' });
      expect(result.ok).toBe(true);
      expect(result.ok === true && result.data.status).toBe('full');

      await db.update(schema.trips).set({ status: 'live' }).where(eq(schema.trips.id, 'turtle'));
    });
  });

  describe('createTrip', () => {
    const draft = {
      title: 'Unit Test Reef Survey',
      destination: 'Testville',
      type: 'Volunteer',
      days: 7,
      groupSize: 10,
      contribution: 500,
      description: 'A unit-test trip that is cleaned up immediately afterwards.',
    };

    it('rejects a traveller with no organizer role', async () => {
      actAs(sam);
      expectNotAuthorised(await createTrip(draft));
    });

    it('lets an organizer create a draft in their org', async () => {
      actAs(marta);
      const result = await createTrip(draft);
      expect(result.ok).toBe(true);
      if (result.ok === true) {
        const trip = await db.query.trips.findFirst({
          where: eq(schema.trips.id, result.data.tripId),
        });
        expect(trip?.status).toBe('draft');
        expect(trip?.orgId).toBe('seawatch-ngo');
        // Clean up so getListings still counts six.
        await db.delete(schema.trips).where(eq(schema.trips.id, result.data.tripId));
      }
    });
  });

  /* ── admin-gated writes ────────────────────────────────────────────── */

  describe('moderateReview', () => {
    it('rejects an ordinary traveller', async () => {
      // A turtle published review (no flag), so 'keep' is a no-op that cannot
      // disturb the seeded moderation queue or flagged set on other trips.
      const review = await db.query.reviews.findFirst({
        where: and(eq(schema.reviews.tripId, 'turtle'), eq(schema.reviews.status, 'published')),
      });
      actAs(sam);
      expectNotAuthorised(await moderateReview({ reviewId: review!.id, action: 'remove' }));
    });

    it('rejects a trip organizer — moderation is platform-level', async () => {
      // A turtle published review (no flag), so 'keep' is a no-op that cannot
      // disturb the seeded moderation queue or flagged set on other trips.
      const review = await db.query.reviews.findFirst({
        where: and(eq(schema.reviews.tripId, 'turtle'), eq(schema.reviews.status, 'published')),
      });
      actAs(marta);
      expectNotAuthorised(await moderateReview({ reviewId: review!.id, action: 'remove' }));
    });

    it('accepts an admin and records the decision', async () => {
      // A turtle published review (no flag), so 'keep' is a no-op that cannot
      // disturb the seeded moderation queue or flagged set on other trips.
      const review = await db.query.reviews.findFirst({
        where: and(eq(schema.reviews.tripId, 'turtle'), eq(schema.reviews.status, 'published')),
      });
      actAs(admin);
      expect((await moderateReview({ reviewId: review!.id, action: 'keep' })).ok).toBe(true);

      const trail = await db.query.moderationActions.findMany({
        where: eq(schema.moderationActions.reviewId, review!.id),
      });
      expect(trail).toHaveLength(1);
      expect(trail[0].moderatorId).toBe(admin.id);

      await db
        .delete(schema.moderationActions)
        .where(eq(schema.moderationActions.reviewId, review!.id));
    });

    it('leaves the review untouched when rejected', async () => {
      // A turtle published review (no flag), so 'keep' is a no-op that cannot
      // disturb the seeded moderation queue or flagged set on other trips.
      const review = await db.query.reviews.findFirst({
        where: and(eq(schema.reviews.tripId, 'turtle'), eq(schema.reviews.status, 'published')),
      });
      const before = review!.status;
      actAs(sam);
      await moderateReview({ reviewId: review!.id, action: 'remove' });

      const after = await db.query.reviews.findFirst({
        where: eq(schema.reviews.id, review!.id),
      });
      expect(after?.status).toBe(before);
    });
  });

  /* ── ownership-scoped writes ───────────────────────────────────────── */

  describe('sendDm', () => {
    it('rejects a third party posting into a conversation', async () => {
      actAs(sam);
      /* admin, deliberately: sam↔marta, sam↔priya and sam↔kofi are *seeded* DM
         threads, so openDm would return one of those and the cleanup below would
         then delete a seeded conversation (and cascade its messages). sam↔admin
         has no seed, so this creates and removes an ephemeral thread. Do not seed
         a sam↔admin conversation. */
      const opened = await openDm({ withUserId: admin.id });
      expect(opened.ok).toBe(true);
      const threadId = opened.ok === true ? opened.data.threadId : '';

      // Kofi is in neither seat of that pair.
      actAs(kofi);
      const result = await sendDm({ threadId, body: 'test-dm' });
      expect(result.ok).toBe(false);
      // Reported as not-found rather than not-authorised: confirming the thread
      // exists would leak that these two people are talking.
      expect(result.ok === false && result.error).toMatch(/no longer exists/i);

      const rows = await db
        .select()
        .from(schema.dmMessages)
        .where(eq(schema.dmMessages.body, 'test-dm'));
      expect(rows).toHaveLength(0);

      await db.delete(schema.dmThreads).where(eq(schema.dmThreads.id, threadId));
    });

    it('accepts a participant', async () => {
      actAs(sam);
      // admin, not marta — see the sibling test: avoid deleting a seeded thread.
      const opened = await openDm({ withUserId: admin.id });
      const threadId = opened.ok === true ? opened.data.threadId : '';

      expect((await sendDm({ threadId, body: 'test-dm' })).ok).toBe(true);

      await db.delete(schema.dmMessages).where(eq(schema.dmMessages.threadId, threadId));
      await db.delete(schema.dmThreads).where(eq(schema.dmThreads.id, threadId));
    });
  });

  describe('submitReview', () => {
    it('rejects someone who never went on the trip', async () => {
      actAs(kofi);
      expectNotAuthorised(
        await submitReview({ tripId: 'turtle', rating: 5, body: 'Great trip' })
      );
    });
  });

  describe('payDeposit', () => {
    it('refuses to book without an approved request', async () => {
      actAs(kofi);
      const result = await payDeposit({ tripId: 'turtle' });
      expect(result.ok).toBe(false);
      expect(result.ok === false && result.error).toMatch(/approved request/i);

      const rows = await db
        .select()
        .from(schema.bookings)
        .where(eq(schema.bookings.userId, kofi.id));
      expect(rows).toHaveLength(0);
    });
  });

  describe('submitRequest', () => {
    it('refuses a second open request for the same trip', async () => {
      actAs(kofi);
      const result = await submitRequest({
        tripId: 'turtle',
        note: 'Please let me in',
        acceptedSafetyNotes: true,
      });
      expect(result.ok).toBe(false);
      expect(result.ok === false && result.error).toMatch(/already have a request/i);
    });

    it('refuses a request from someone already on the trip', async () => {
      actAs(sam);
      const result = await submitRequest({
        tripId: 'turtle',
        note: 'Let me in again',
        acceptedSafetyNotes: true,
      });
      expect(result.ok).toBe(false);
      expect(result.ok === false && result.error).toMatch(/already on this trip/i);
    });
  });

  describe('togglePlan', () => {
    it('writes only to the actor’s own planner', async () => {
      actAs(sam);
      expect((await togglePlan({ placeId: 'sj1' })).ok).toBe(true);

      const rows = await db
        .select()
        .from(schema.plannerItems)
        .where(eq(schema.plannerItems.placeId, 'sj1'));
      expect(rows).toHaveLength(1);
      expect(rows[0].userId).toBe(sam.id);

      // Toggling again removes it, restoring an empty planner.
      expect((await togglePlan({ placeId: 'sj1' })).ok).toBe(true);
      const after = await db
        .select()
        .from(schema.plannerItems)
        .where(eq(schema.plannerItems.placeId, 'sj1'));
      expect(after).toHaveLength(0);
    });
  });
});

/* ── validation, independent of the database ────────────────────────────── */

describeDb('input validation', () => {
  beforeAll(async () => {
    const rows = await db.select().from(schema.users);
    const u = rows.find((r) => r.email === 'sam@rivera.co')!;
    sam = { id: u.id, name: u.name, initials: u.initials, email: u.email, home: u.home, role: u.role };
  });

  it('rejects an empty message body', async () => {
    actAs(sam);
    const result = await sendMessage({ tripId: 'turtle', body: '   ' });
    expect(result.ok).toBe(false);
    expect(result.ok === false && result.fieldErrors?.body).toBeDefined();
  });

  it('rejects a message over the length cap', async () => {
    actAs(sam);
    const result = await sendMessage({ tripId: 'turtle', body: 'x'.repeat(4001) });
    expect(result.ok).toBe(false);
  });

  it('rejects a malformed trip id rather than querying with it', async () => {
    actAs(sam);
    const result = await sendMessage({ tripId: "turtle'; drop table trips;--", body: 'hi' });
    expect(result.ok).toBe(false);
    expect(result.ok === false && result.error).toMatch(/not a valid id/i);

    // The table is still there.
    const trips = await db.select().from(schema.trips);
    expect(trips.length).toBeGreaterThan(0);
  });

  it('rejects a review rating outside 1–5', async () => {
    actAs(sam);
    expect((await submitReview({ tripId: 'turtle', rating: 9, body: 'ok' })).ok).toBe(false);
    expect((await submitReview({ tripId: 'turtle', rating: 0, body: 'ok' })).ok).toBe(false);
  });

  it('requires the safety-notes acknowledgement server-side', async () => {
    actAs(sam);
    const result = await submitRequest({
      tripId: 'annapurna',
      note: 'Keen to join',
      acceptedSafetyNotes: false,
    });
    expect(result.ok).toBe(false);
    expect(result.ok === false && result.fieldErrors?.acceptedSafetyNotes).toBeDefined();
  });

  it('rejects a non-uuid request id', async () => {
    actAs(sam);
    expect((await resolveRequest({ requestId: 'not-a-uuid', approved: true })).ok).toBe(false);
  });
});

/* Cleanup for rows the validation block may have created. */
afterEach(async () => {
  if (!hasDb) return;
  await db
    .delete(schema.joinRequests)
    .where(
      and(
        inArray(schema.joinRequests.tripId, ['annapurna']),
        eq(schema.joinRequests.status, 'pending')
      )
    );
});
