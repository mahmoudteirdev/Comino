import { beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import {
  getExpenses,
  getGroupMessages,
  getMembers,
  getPackingProgress,
  getPendingRequests,
  getRouteDecision,
  relativeTime,
} from './groups';
import { getNotifications, getReviews } from './social';
import {
  getAnalytics,
  getFlaggedReviews,
  getListings,
  getModerationQueue,
  getOrgKpis,
  getRoster,
} from './organizer';

/* Behaviour tests for the readers whose output is viewer-dependent or derived,
   so strict parity with the prototype constants does not apply. */

const hasDb = Boolean(process.env.DATABASE_URL);
const describeDb = hasDb ? describe : describe.skip;

describeDb('viewer-scoped reads', () => {
  let sam: string;
  let ben: string;

  beforeAll(async () => {
    const rows = await db.select().from(users);
    sam = rows.find((u) => u.email === 'sam@rivera.co')!.id;
    ben = rows.find((u) => u.email === 'ben@example.com')!.id;
  });

  /* The property that matters most once `use cache` is enabled: two viewers must
     not be able to receive each other's view of the same data. If a reader ever
     closes over the session instead of taking it as an argument, this fails. */
  it('marks a different set of messages as "mine" per viewer', async () => {
    const { messages: asSam } = await getGroupMessages('turtle', sam);
    const { messages: asBen } = await getGroupMessages('turtle', ben);

    expect(asSam).toHaveLength(asBen.length);
    expect(asSam.map((m) => m.mine)).not.toEqual(asBen.map((m) => m.mine));

    // Each sees exactly their own message as theirs, labelled "You".
    expect(asSam.filter((m) => m.mine)).toHaveLength(1);
    expect(asBen.filter((m) => m.mine)).toHaveLength(1);
    expect(asSam.find((m) => m.mine)?.who).toBe('You');
    expect(asSam.find((m) => m.mine)?.text).toContain('coastal gets my vote');
    expect(asBen.find((m) => m.mine)?.text).toContain('vaccines');
  });

  it('flags the organizer on their own messages only', async () => {
    const { messages: msgs } = await getGroupMessages('turtle', sam);
    const org = msgs.filter((m) => m.isOrg);
    expect(org).toHaveLength(1);
    expect(org[0].text).toContain('Welcome everyone');
  });

  it('computes each viewer their own expense share', async () => {
    const asSam = await getExpenses('turtle', sam);
    const asBen = await getExpenses('turtle', ben);

    // Group total is viewer-independent; the amount owed is not.
    expect(asSam.totalCents).toBe(57_000);
    expect(asBen.totalCents).toBe(57_000);
    expect(asSam.owedCents).toBe(5_000);
    expect(asBen.owedCents).not.toBe(asSam.owedCents);

    expect(asSam.items.find((e) => e.mine)?.who).toBe('You');
  });

  it('returns only the asking traveller’s packing ticks', async () => {
    const asSam = await getPackingProgress(sam, 'turtle');
    const asBen = await getPackingProgress(ben, 'turtle');

    expect(Object.keys(asSam)).toHaveLength(10);
    expect(Object.values(asSam).filter(Boolean)).toHaveLength(4);
    expect(Object.values(asBen).filter(Boolean)).toHaveLength(0);
  });
});

describeDb('group reads', () => {
  it('lists the seeded roster with the organizer flagged', async () => {
    const members = await getMembers('turtle');
    expect(members).toHaveLength(4);
    expect(members.filter((m) => m.org)).toHaveLength(1);
    expect(members.find((m) => m.org)?.name).toBe('Marta Alonso');
  });

  it('lists the pending join requests including the seeded applicants', async () => {
    const reqs = await getPendingRequests('turtle');
    expect(reqs.length).toBeGreaterThanOrEqual(3);
    expect(reqs.map((r) => r.name)).toContain('Kofi Otieno');
    expect(reqs.find((r) => r.name === 'Kofi Otieno')?.from).toBe('Nairobi');
  });

  it('reports no confirmed route before anyone confirms one', async () => {
    expect(await getRouteDecision('turtle')).toBeNull();
  });
});

describeDb('social reads', () => {
  it('computes the review average and distribution from real rows', async () => {
    const reviews = await getReviews('turtle');
    expect(reviews.count).toBe(2);
    // Both seeded reviews are 5 stars.
    expect(reviews.avg).toBe('5.0');
    expect(reviews.dist.find((d) => d.star === 5)?.pct).toBe(100);
    // FAQ and safety copy still come from content, not the database.
    expect(reviews.faq.length).toBeGreaterThan(0);
    expect(reviews.safety.length).toBeGreaterThan(0);
  });

  it('marks seeded notifications unread where the prototype did', async () => {
    const rows = await db.select().from(users).where(eq(users.email, 'sam@rivera.co'));
    const { items: notifs } = await getNotifications(rows[0].id);
    expect(notifs).toHaveLength(4);
    expect(notifs.filter((n) => n.unread)).toHaveLength(2);
  });
});

describeDb('organizer reads', () => {
  it('derives KPIs from the database rather than authored constants', async () => {
    const kpis = await getOrgKpis('seawatch-ngo');
    expect(kpis).toHaveLength(4);

    const pending = kpis.find((k) => k.label === 'Pending requests');
    const dbPending = await getPendingRequests('turtle');
    expect(Number(pending?.val)).toBeGreaterThanOrEqual(dbPending.length);

    // 9+6+12+8+10+7 seats across 6 trips of 12 = 52/72.
    const seats = kpis.find((k) => k.label === 'Seats filled');
    expect(seats?.val).toBe('52/72');
  });

  it('groups listings by publication status', async () => {
    const listings = await getListings('seawatch-ngo');
    expect(listings).toHaveLength(6);
    // algarve is at capacity, so the seed marked it full.
    expect(listings.find((l) => l.id === 'algarve')?.status).toBe('full');
    expect(listings.find((l) => l.id === 'turtle')?.fill).toBe('9/12');
  });

  it('lists the seeded pending reviews in the moderation queue', async () => {
    const queue = await getModerationQueue();
    // Three pending reviews are seeded for the console (annapurna, mekong, algarve).
    expect(queue).toHaveLength(3);
    expect(queue.map((m) => m.trip)).toContain('Mekong River Cleanup');
    expect(queue.every((m) => typeof m.text === 'string' && m.text.length > 0)).toBe(true);
  });

  it('lists the flagged published reviews', async () => {
    const flagged = await getFlaggedReviews();
    // Two published reviews carry a flag reason (patagonia spam, lisbon report).
    expect(flagged).toHaveLength(2);
    expect(flagged.map((f) => f.reason)).toContain('Spam');
  });

  it('builds the roster with payment state', async () => {
    const roster = await getRoster('turtle');
    expect(roster).toHaveLength(4);
    // Nobody has booked yet, so everyone is unpaid.
    expect(roster.every((r) => r.status === 'Unpaid')).toBe(true);
  });

  it('computes a real conversion funnel', async () => {
    const rows = await getAnalytics('seawatch-ngo');
    expect(rows).toHaveLength(6);

    const turtle = rows.find((r) => r.name === 'Sea Turtle Conservation');
    const reqs = await getPendingRequests('turtle');
    expect(turtle?.requests).toBeGreaterThanOrEqual(reqs.length);
    expect(turtle?.booked).toBe(0);
    // No bookings yet, so conversion is 0% rather than a fabricated number.
    expect(turtle?.conv).toBe('0%');
  });
});

describe('relativeTime', () => {
  const now = new Date('2026-07-24T12:00:00Z');
  const ago = (ms: number) => new Date(now.getTime() - ms);

  it('formats recent times the way the prototype wrote them', () => {
    expect(relativeTime(ago(30 * 1000), now)).toBe('Just now');
    expect(relativeTime(ago(5 * 60_000), now)).toBe('5m ago');
    expect(relativeTime(ago(2 * 3_600_000), now)).toBe('2h ago');
    expect(relativeTime(ago(26 * 3_600_000), now)).toBe('Yesterday');
    expect(relativeTime(ago(3 * 86_400_000), now)).toBe('3d ago');
  });

  it('falls back to a date beyond a week', () => {
    expect(relativeTime(ago(30 * 86_400_000), now)).toMatch(/\d+ \w{3}/);
  });
});
