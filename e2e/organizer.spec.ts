import { expect, test } from '@playwright/test';
import { clickAndPersist, gotoHydrated } from './helpers';
import { E2E_MARKER } from './global-teardown';

/* The organizer dashboard, server-backed and gated. Runs as Marta, the turtle
   trip's organizer. Approve/decline mutate the seeded pending requests and the
   roster, so that path is left to the authorization unit tests; here we assert
   the real reads and the one non-destructive write (posting an update). */
test.use({ storageState: './e2e/.auth/marta.json' });

test.describe('Organizer dashboard', () => {
  test('shows KPIs computed from the trip', async ({ page }) => {
    await gotoHydrated(page, '/organizer');

    await expect(page.getByRole('heading', { name: 'SeaWatch NGO' })).toBeVisible();
    await expect(page.getByText('spots filled')).toBeVisible();
    // 9 confirmed seats × €640 contribution — computed, not the authored constant.
    await expect(page.getByText('€5,760')).toBeVisible();
  });

  test('lists the real pending join requests', async ({ page }) => {
    await gotoHydrated(page, '/organizer');

    for (const name of ['Kofi Otieno', 'Lena Vogt', 'Marco Reis']) {
      await expect(page.getByText(name)).toBeVisible();
    }
  });

  test('posting an update persists to the group', async ({ page }) => {
    const body = `Vaccination paperwork due Friday ${E2E_MARKER}`;

    await gotoHydrated(page, '/organizer');
    await page.getByLabel('Post an update to the group').fill(body);
    await clickAndPersist(page, page.getByRole('button', { name: 'Post to group' }), '/organizer');

    await expect(page.getByText(body)).toBeVisible();

    await gotoHydrated(page, '/organizer');
    await expect(page.getByText(body)).toBeVisible();
  });

  test('a traveller is redirected away from the console', async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: './e2e/.auth/sam.json' });
    const page = await ctx.newPage();
    await page.goto('/organizer');
    // proxy.ts sends a non-organizer to /discover.
    await expect(page).toHaveURL(/\/discover/);
    await ctx.close();
  });

  test('finances shows the org’s real figures and payouts', async ({ page }) => {
    await gotoHydrated(page, '/organizer/finances');

    await expect(page.getByRole('heading', { name: 'Finances' })).toBeVisible();
    await expect(page.getByText('committed', { exact: true })).toBeVisible();
    await expect(page.getByText('paid out to the project')).toBeVisible();
    // Real payout transactions (the two paid payouts), not the authored feed.
    await expect(page.getByText(/Payout to SeaWatch NGO/).first()).toBeVisible();
  });

  test('creating a trip saves a draft that shows in the console', async ({ page }) => {
    const title = `Reef Survey ${E2E_MARKER}`;

    await gotoHydrated(page, '/organizer/trips/new');
    await page.getByLabel('Trip title').fill(title);
    await page.getByLabel('Destination').fill('Bonaire');
    await page.getByLabel('Type').fill('Volunteer');
    await page.getByLabel('Days').fill('10');
    await page.getByLabel('Group size').fill('12');
    await page.getByLabel('Contribution (€)').fill('700');
    await page
      .getByLabel('Description')
      .fill('A coral reef monitoring placement for certified divers.');
    await page.getByRole('button', { name: 'Publish trip' }).click();

    // createTrip redirects to the console; the draft is in the Draft column.
    await page.waitForURL('**/admin');
    await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible();
    await page
      .getByRole('navigation', { name: 'Console sections' })
      .getByRole('button', { name: 'Trips' })
      .click();
    await expect(page.getByText(title)).toBeVisible();
  });
});
