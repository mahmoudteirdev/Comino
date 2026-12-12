import { expect, test } from '@playwright/test';
import { clickAndPersist, gotoHydrated, stubMapTiles } from './helpers';
import { E2E_MARKER } from './global-teardown';

/* The group space, now server-backed.

   Two assertions changed because the behaviour did:

   1. Route confirmation is the organizer's. Sam is an ordinary member, so the
      control is not rendered for him at all — and the Server Action would
      reject it even if it were. The organizer path is covered by the
      authorization unit tests, where both actors exist.
   2. The member count is real. The prototype hard-coded "12 members" while
      naming four; the header now shows what the database holds. */

test.describe('Group space', () => {
  test('opens on chat with the seeded conversation', async ({ page }) => {
    await gotoHydrated(page, '/groups/turtle');

    await expect(page.getByRole('heading', { name: 'Costa Rica Turtle Team' })).toBeVisible();
    await expect(page.getByText('Welcome everyone!')).toBeVisible();
    await expect(page.getByText('organizer', { exact: true })).toBeVisible();

    // Four seeded members, not the prototype's authored twelve.
    await expect(page.getByText(/4 members · Organized by Marta/)).toBeVisible();
  });

  test('sending a message persists and is attributed to the sender', async ({ page }) => {
    const body = `Bringing a spare headlamp ${E2E_MARKER}`;

    await gotoHydrated(page, '/groups/turtle');
    await page.getByLabel('Message the group').fill(body);
    /* Wait for the send to commit, not just to render optimistically — the
       reload below reads the database, and the optimistic frame precedes the
       write. */
    await clickAndPersist(page, page.getByRole('button', { name: 'Send' }), '/groups/turtle');

    await expect(page.getByText(body)).toBeVisible();

    // Survives a reload, because it is in Postgres rather than the store.
    await gotoHydrated(page, '/groups/turtle');
    await expect(page.getByText(body)).toBeVisible();
  });

  test('does not offer the organizer’s request queue to an ordinary member', async ({ page }) => {
    await gotoHydrated(page, '/groups/turtle');
    /* Sam is a traveller. The queue is not rendered, and the page never sends
       the pending-request data to his browser in the first place. */
    await expect(page.getByText('Join requests · organizer')).toHaveCount(0);
  });

  /* The suite's only packing writer, deliberately.

     Progress is one aggregate per traveller, and every actor still resolves to
     Sam until auth lands, so a second spec toggling in a parallel worker would
     move the count this one asserts. The storage-wipe proof that used to live in
     persistence.spec.ts is folded in here for that reason. */
  test('packing ticks are server state, not browser state', async ({ page }) => {
    /* Named, not positional. The first version ticked `[aria-pressed="false"]`
       first and restored `[aria-pressed="true"]` last — a *different* item — so
       the seeded four drifted row by row until the reader test asserting exactly
       four ticks failed. Naming the item makes the restore exact. */
    const headlamp = () => page.getByRole('button', { name: 'Red-filter headlamp', exact: true });

    await gotoHydrated(page, '/groups/turtle');
    await page.getByRole('tab', { name: 'Packing' }).click();

    await expect(page.getByText('4 / 10 packed')).toBeVisible();
    await expect(headlamp()).toHaveAttribute('aria-pressed', 'false');

    // Wait for the tick to persist; the count updates optimistically first.
    await clickAndPersist(page, headlamp(), '/groups/turtle');
    await expect(page.getByText('5 / 10 packed')).toBeVisible();

    /* The inversion. This is where the prototype's limitation showed: a tick
       lived in localStorage, so wiping it lost the tick. It is a
       packing_progress row now, scoped to this traveller, and the browser holds
       no copy that matters. */
    await page.evaluate(() => localStorage.clear());
    await gotoHydrated(page, '/groups/turtle');
    await page.getByRole('tab', { name: 'Packing' }).click();
    await expect(page.getByText('5 / 10 packed')).toBeVisible();
    await expect(headlamp()).toHaveAttribute('aria-pressed', 'true');

    // Put the same item back — and let that write land too, so the seeded 4 / 10
    // holds in the database for everything else, not just on screen.
    await clickAndPersist(page, headlamp(), '/groups/turtle');
    await expect(page.getByText('4 / 10 packed')).toBeVisible();
  });

  test('budget totals are computed from the expense rows', async ({ page }) => {
    await gotoHydrated(page, '/groups/turtle');
    await page.getByRole('tab', { name: 'Budget' }).click();

    // €570 group total; €50 is Sam's share of what everyone else paid.
    await expect(page.getByText('€570')).toBeVisible();
    await expect(page.getByText('You owe the group')).toBeVisible();
    await expect(page.locator('aside').getByText('€50').first()).toBeVisible();
  });

  test('route confirmation is not offered to an ordinary member', async ({ page }) => {
    await gotoHydrated(page, '/groups/turtle');
    await page.getByRole('tab', { name: 'Route' }).click();

    await expect(page.getByText('Decision pending · Marta decides Fri')).toBeVisible();
    await expect(page.getByRole('button', { name: /^Confirm / })).toHaveCount(0);
  });

  test('posting a route comment persists', async ({ page }) => {
    const body = `Rest day near Tortuguero, please ${E2E_MARKER}`;

    await gotoHydrated(page, '/groups/turtle');
    await page.getByRole('tab', { name: 'Route' }).click();

    await page.getByLabel('Add a comment').fill(body);
    await clickAndPersist(page, page.getByRole('button', { name: 'Post' }), '/groups/turtle');

    await expect(page.getByText(body)).toBeVisible();

    await gotoHydrated(page, '/groups/turtle');
    await page.getByRole('tab', { name: 'Route' }).click();
    await expect(page.getByText(body)).toBeVisible();
  });

  test('members tab lists the real roster', async ({ page }) => {
    await gotoHydrated(page, '/groups/turtle');
    await page.getByRole('tab', { name: 'Details' }).click();

    await expect(page.getByRole('heading', { name: 'Members · 4' })).toBeVisible();
    await expect(page.getByText('Marta Alonso')).toBeVisible();
  });

  test('the map tab plots the stops from the database', async ({ page }) => {
    await stubMapTiles(page);
    await gotoHydrated(page, '/groups/turtle');
    await page.getByRole('tab', { name: 'Map' }).click();

    await expect(page.locator('.leaflet-marker-icon')).toHaveCount(3);
    await expect(page.locator('.leaflet-overlay-pane path')).toHaveCount(1);
    await expect(page.locator('.leaflet-tile')).not.toHaveCount(0);

    for (const stop of ['San José', 'Tortuguero', 'Cahuita']) {
      await expect(page.getByRole('button', { name: new RegExp(stop) })).toBeVisible();
    }
  });
});
