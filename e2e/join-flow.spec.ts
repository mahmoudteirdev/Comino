import { expect, test } from '@playwright/test';
import { clickSticky, gotoHydrated } from './helpers';
import { E2E_MARKER } from './global-teardown';

/* The traveller join flow, now server-backed.

   Rewritten from the original characterization specs, which asserted the
   prototype's client-state behaviour. Three things legitimately changed and the
   assertions had to follow:

   1. "Simulate approval →" is gone. It flipped a client flag so a demo could
      walk the whole flow; a traveller cannot approve their own request, and a
      server-side shortcut that let them would be a real hole. Approval is the
      organizer's, and lives in the authorization unit tests where both actors
      can be exercised.
   2. There is no "fresh visitor". Until auth lands every session is the seeded
      Sam, who is already a member of the turtle trip — so a trip he is NOT on
      (annapurna) is what exercises the request path.
   3. State comes from join_requests.status rather than localStorage. */

test.describe('Discover', () => {
  test('lists every trip in the authored order and filters by category', async ({ page }) => {
    await gotoHydrated(page, '/discover');

    const grid = page.locator('main > div').filter({ has: page.locator('article') }).first();
    await expect(grid.locator('article')).toHaveCount(6);

    /* Order is the catalogue's, not alphabetical. Ordering by id put Algarve
       where the turtle trip belongs, and the first version of this spec did not
       notice because it only counted. */
    await expect(grid.locator('article h3').first()).toHaveText('Sea Turtle Conservation');

    await page.getByRole('button', { name: 'Adventure', exact: true }).click();
    await expect(grid.locator('article')).toHaveCount(2);
    await expect(grid.getByRole('link', { name: 'Annapurna Circuit Trek' })).toBeVisible();

    await page.getByRole('button', { name: 'All trips' }).click();
    await expect(grid.locator('article')).toHaveCount(6);
  });

  test('reflects real membership on the cards', async ({ page }) => {
    await gotoHydrated(page, '/discover');
    const grid = page.locator('main > div').filter({ has: page.locator('article') }).first();

    // Sam is a seeded member of the turtle trip and of nothing else.
    const turtle = grid.locator('article').filter({ hasText: 'Sea Turtle Conservation' });
    await expect(turtle.getByRole('link', { name: 'Joined ✓' })).toBeVisible();

    const annapurna = grid.locator('article').filter({ hasText: 'Annapurna Circuit Trek' });
    await expect(annapurna.getByRole('link', { name: 'Request' })).toBeVisible();
  });
});

test.describe('Join flow', () => {
  test('a trip the traveller is already on links to the group', async ({ page }) => {
    await gotoHydrated(page, '/trips/turtle');
    await expect(page.getByRole('heading', { name: 'Sea Turtle Conservation' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'You’re in — open group' })).toBeVisible();
  });

  test('requesting a trip persists to the database and survives a reload', async ({ page }) => {
    await gotoHydrated(page, '/trips/annapurna');
    await clickSticky(page.getByRole('link', { name: 'Request to join' }));
    await expect(page).toHaveURL(/\/trips\/annapurna\/request$/);

    /* Consent gates submission. The design system hides the native checkbox, so
       `required` would block on a control the browser cannot focus to report;
       the button is disabled instead, which is visible. The Server Action
       re-checks it regardless. */
    const submit = page.getByRole('button', { name: 'Submit request' });
    await expect(submit).toBeDisabled();

    await page
      .getByLabel('Why do you want to join this trip?')
      .fill(`Keen to help on the trail ${E2E_MARKER}`);
    await page.getByText('I understand this is a physical volunteer placement').click();
    await expect(submit).toBeEnabled();
    await submit.click();

    await expect(page.getByRole('heading', { name: 'Request submitted' })).toBeVisible({
      timeout: 20_000,
    });

    // The server holds it now: a reload re-reads join_requests.status.
    await gotoHydrated(page, '/trips/annapurna/request');
    await expect(page.getByRole('heading', { name: 'Request submitted' })).toBeVisible({
      timeout: 20_000,
    });

    // And the trip page reflects it.
    await gotoHydrated(page, '/trips/annapurna');
    await expect(page.getByRole('link', { name: 'Request pending' })).toBeVisible();
  });

  test('rejects an empty request rather than writing a blank row', async ({ page }) => {
    await gotoHydrated(page, '/trips/lisbon/request');

    await page.getByText('I understand this is a physical volunteer placement').click();
    await page.getByRole('button', { name: 'Submit request' }).click();

    // Zod rejects the empty note; the screen stays on the form.
    await expect(page.getByRole('heading', { name: 'Request to join' })).toBeVisible();
    await expect(page.locator('#rq-why-error')).toHaveText('Cannot be empty');
  });
});
