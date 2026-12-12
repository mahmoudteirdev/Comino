import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { and, eq } from 'drizzle-orm';

vi.mock('next-auth', () => ({ AuthError: class AuthError extends Error {} }));
vi.mock('@/auth', () => ({ signIn: vi.fn(), signOut: vi.fn(), auth: vi.fn() }));

vi.mock('@/lib/dal/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/dal/auth')>();
  return { ...actual, getCurrentUser: vi.fn() };
});

const updateTag = vi.hoisted(() => vi.fn());
const revalidateTag = vi.hoisted(() => vi.fn());
vi.mock('next/cache', () => ({ updateTag, revalidateTag }));

import { db } from '@/db';
import * as schema from '@/db/schema';
import { getCurrentUser, type Actor } from '@/lib/dal/auth';
import { toggleSaveTrip } from './social';
import { addExpense, toggleRouteVote, triggerSos } from './groups';
import { createPlace, submitOrgKyc, updateOrgStatus } from './organizer';
import { resetPasswordWithToken } from './auth';

const hasDb = Boolean(process.env.DATABASE_URL);
const describeDb = hasDb ? describe : describe.skip;

let sam: Actor;
let kofi: Actor;
let admin: Actor;

function actAs(actor: Actor) {
  vi.mocked(getCurrentUser).mockResolvedValue(actor);
}

describeDb('Production actions & authorization', () => {
  const createdPlaceIds: string[] = [];

  beforeAll(async () => {
    const rows = await db.select().from(schema.users);
    const find = (email: string): Actor => {
      const u = rows.find((r) => r.email === email);
      if (!u) throw new Error(`missing seed user ${email}`);
      return { id: u.id, name: u.name, initials: u.initials, email: u.email, home: u.home, role: u.role };
    };
    sam = find('sam@rivera.co');
    kofi = find('kofi@example.com');
    admin = find('admin@camino.app');
  });

  afterEach(async () => {
    await db
      .delete(schema.savedTrips)
      .where(and(eq(schema.savedTrips.userId, sam.id), eq(schema.savedTrips.tripId, 'mekong')));
    await db.delete(schema.expenses).where(eq(schema.expenses.label, 'test-shared-supplies'));
    await db.delete(schema.sosAlerts).where(eq(schema.sosAlerts.note, 'test-sos-drill'));
    for (const id of createdPlaceIds.splice(0)) {
      await db.delete(schema.places).where(eq(schema.places.id, id));
    }
    updateTag.mockClear();
    revalidateTag.mockClear();
  });

  it('toggles saved trips for the current user cleanly', async () => {
    actAs(sam);
    const before = await db.query.savedTrips.findFirst({
      where: and(eq(schema.savedTrips.userId, sam.id), eq(schema.savedTrips.tripId, 'mekong')),
    });
    const first = await toggleSaveTrip({ tripId: 'mekong' });
    expect(first.ok).toBe(true);
    expect(first.ok && first.data.saved).toBe(!before);

    // Restore original state
    const second = await toggleSaveTrip({ tripId: 'mekong' });
    expect(second.ok).toBe(true);
    expect(second.ok && second.data.saved).toBe(Boolean(before));
  });

  it('allows trip members to add shared expenses and rejects non-members', async () => {
    actAs(kofi);
    const rejected = await addExpense({
      tripId: 'turtle',
      label: 'test-shared-supplies',
      amountEuros: 24,
    });
    expect(rejected.ok).toBe(false);
    expect(rejected.ok === false && rejected.error).toBe('Not authorised');

    actAs(sam);
    const added = await addExpense({
      tripId: 'turtle',
      label: 'test-shared-supplies',
      amountEuros: 24,
    });
    expect(added.ok).toBe(true);
    expect(updateTag).toHaveBeenCalledWith('group:turtle:expenses');
  });

  it('allows members to vote on a route option and restores vote on toggle', async () => {
    actAs(kofi);
    const rej = await toggleRouteVote({ routeId: 'turtle-b' });
    expect(rej.ok).toBe(false);

    actAs(sam);
    const v1 = await toggleRouteVote({ routeId: 'turtle-b' });
    expect(v1.ok).toBe(true);
    const v2 = await toggleRouteVote({ routeId: 'turtle-b' });
    expect(v2.ok).toBe(true);
  });

  it('gates SOS escalation to trip members and records alert on trigger', async () => {
    actAs(kofi);
    const rej = await triggerSos({ tripId: 'turtle', note: 'test-sos-drill' });
    expect(rej.ok).toBe(false);

    actAs(sam);
    const okRes = await triggerSos({ tripId: 'turtle', note: 'test-sos-drill' });
    expect(okRes.ok).toBe(true);
  });

  it('allows admin to create an atlas place and update org status, rejecting travellers', async () => {
    actAs(sam);
    expect((await createPlace({ cityId: 'tort', name: 'Test Reef', cat: 'Nature', blurb: 'Test reef patrol lookout.' })).ok).toBe(false);
    expect((await updateOrgStatus({ orgId: 'seawatch-ngo', status: 'Review' })).ok).toBe(false);

    actAs(admin);
    const created = await createPlace({
      cityId: 'tort',
      name: 'Test Reef',
      cat: 'Nature',
      blurb: 'Test reef patrol lookout.',
    });
    expect(created.ok).toBe(true);
    if (created.ok) createdPlaceIds.push(created.data.id);

    const rev = await updateOrgStatus({ orgId: 'seawatch-ngo', status: 'Review' });
    expect(rev.ok).toBe(true);
    const restore = await updateOrgStatus({ orgId: 'seawatch-ngo', status: 'Verified' });
    expect(restore.ok).toBe(true);
  });

  it('validates organizer KYC authorization and password reset token checks', async () => {
    actAs(sam);
    expect(
      (
        await submitOrgKyc({
          orgId: 'seawatch-ngo',
          registrationNumber: 'CR-NGO-48219',
          registrationDocUrl: '/images/ngo/seawatch.jpg',
        })
      ).ok
    ).toBe(false);

    actAs(admin);
    expect(
      (
        await submitOrgKyc({
          orgId: 'seawatch-ngo',
          registrationNumber: 'CR-NGO-48219',
          registrationDocUrl: '/images/ngo/seawatch.jpg',
        })
      ).ok
    ).toBe(true);

    const badReset = await resetPasswordWithToken({
      token: 'nonexistent-token-0000000000000000',
      newPassword: 'newpassword123',
    });
    expect(badReset.ok).toBe(false);
  });
});
