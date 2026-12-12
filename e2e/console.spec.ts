import { expect, test } from '@playwright/test';
import { gotoHydrated } from './helpers';

/* The admin console, server-backed and gated. Runs as the platform admin.

   Advancing a listing and moderating a review mutate shared state (trip status,
   review status), so those writes are left to the authorization unit tests; here
   we assert the console renders real database rows — real KPIs, the real trip
   kanban, the seeded moderation queue, real analytics — rather than the
   prototype's authored constants. */
test.use({ storageState: './e2e/.auth/admin.json' });

const nav = (page: import('@playwright/test').Page) =>
  page.getByRole('navigation', { name: 'Console sections' });

test.describe('Admin console', () => {
  test('opens on the dashboard with computed KPIs and the sparkline', async ({ page }) => {
    await gotoHydrated(page, '/admin');

    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    // The admin nav — six sections, not the organizer's nine.
    await expect(nav(page).getByRole('button')).toHaveCount(6);
    await expect(nav(page).getByRole('button', { name: 'Analytics' })).toBeVisible();

    // Sparkline renders from the real join-request series.
    await expect(page.locator('svg polyline')).toHaveCount(1);
    // A platform KPI computed from the database, not the authored "46".
    await expect(page.getByText('Partner organizations')).toBeVisible();
  });

  test('the trips kanban groups real listings by status', async ({ page }) => {
    await gotoHydrated(page, '/admin');
    await nav(page).getByRole('button', { name: 'All trips' }).click();

    await expect(page.getByRole('heading', { name: 'All trips' })).toBeVisible();
    // The listing name from the trips table (not the group name).
    await expect(page.getByText('Sea Turtle Conservation')).toBeVisible();
    // Real statuses: Algarve is full, the rest live — the Full column is present.
    await expect(page.locator('b').filter({ hasText: /^Full$/ })).toBeVisible();
  });

  test('moderation shows the seeded queue and flagged tabs', async ({ page }) => {
    await gotoHydrated(page, '/admin');
    await nav(page).getByRole('button', { name: 'Moderation' }).click();

    await expect(page.getByRole('tab', { name: 'Queue (3)' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Flagged (2)' })).toBeVisible();
    // A seeded pending review is in the queue.
    await expect(page.getByText(/cleanup work felt genuinely useful/)).toBeVisible();

    await page.getByRole('tab', { name: 'Flagged (2)' }).click();
    await expect(page.getByText('Spam')).toBeVisible();
  });

  test('analytics shows the real per-trip funnel without the fabricated views', async ({ page }) => {
    await gotoHydrated(page, '/admin');
    await nav(page).getByRole('button', { name: 'Analytics' }).click();

    await expect(page.getByRole('heading', { name: 'Analytics' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Conv.' })).toBeVisible();
    // The prototype's fabricated "Views" column (2400 − i·310) is gone.
    await expect(page.getByRole('columnheader', { name: 'Views' })).toHaveCount(0);
  });

  test('users lists real platform accounts', async ({ page }) => {
    await gotoHydrated(page, '/admin');
    await nav(page).getByRole('button', { name: 'Users' }).click();

    await expect(page.getByRole('cell', { name: 'Sam Rivera' })).toBeVisible();
  });

  test('a traveller is redirected away from the console', async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: './e2e/.auth/sam.json' });
    const page = await ctx.newPage();
    await page.goto('/admin');
    // proxy.ts sends a non-admin/non-organizer to /discover.
    await expect(page).toHaveURL(/\/discover/);
    await ctx.close();
  });
});
