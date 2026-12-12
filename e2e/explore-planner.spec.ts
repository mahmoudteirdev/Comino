import { expect, test } from '@playwright/test';
import { clickAndPersist, gotoHydrated } from './helpers';

/* Characterization: the Explore atlas drill-down and the planner.

   The counts below prove the ATLAS_MORE merge is intact — The Americas has five
   hand-authored countries plus nine merged ones. If the seed drops or duplicates
   entries during the migration, these numbers move. The atlas is served from a
   Server Component now rather than a static client import, so these also prove
   the whole tree still reaches the screen. */

const cards = (page: import('@playwright/test').Page) => page.locator('main article');

test.describe('Explore atlas', () => {
  test('drills continents → countries → cities → places', async ({ page }) => {
    await gotoHydrated(page, '/explore');

    await expect(page.getByRole('heading', { name: 'Explore the world' })).toBeVisible();
    await expect(cards(page)).toHaveCount(6);

    await page.getByRole('button', { name: /The Americas/ }).click();
    await expect(page.getByRole('heading', { name: 'Countries' })).toBeVisible();
    await expect(cards(page)).toHaveCount(35);

    // Every country card in The Americas has a unique image source (no repeated pool image).
    const americasSrcs = await cards(page)
      .locator('img')
      .evaluateAll((imgs: HTMLImageElement[]) => imgs.map((i) => i.getAttribute('src') || ''));
    expect(new Set(americasSrcs).size).toBe(americasSrcs.length);

    await page.getByRole('button', { name: /Costa Rica/ }).click();
    await expect(page.getByRole('heading', { name: 'Cities & regions' })).toBeVisible();
    await expect(cards(page)).toHaveCount(3);

    await page.getByRole('button', { name: /San José/ }).click();
    await expect(page.getByRole('heading', { name: 'San José' })).toBeVisible();
    await expect(cards(page)).toHaveCount(2);

    // Breadcrumbs reflect the full path.
    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
    for (const label of ['Explore', 'The Americas', 'Costa Rica', 'San José']) {
      await expect(crumbs.getByRole('button', { name: label })).toBeVisible();
    }
  });

  test('country facts appear at the cities level', async ({ page }) => {
    await gotoHydrated(page, '/explore');
    await page.getByRole('button', { name: /The Americas/ }).click();
    await page.getByRole('button', { name: /Costa Rica/ }).click();

    await expect(page.getByText('Spanish')).toBeVisible();
    await expect(page.getByText('Colón (₡)')).toBeVisible();
  });

  test('Middle East shows Palestine with its cities, unique country images, and no Israel', async ({
    page,
  }) => {
    await gotoHydrated(page, '/explore');
    await page.getByRole('button', { name: /Middle East/ }).click();
    await expect(page.getByRole('heading', { name: 'Countries' })).toBeVisible();
    await expect(cards(page)).toHaveCount(16);
    await expect(page.getByText('Israel')).toHaveCount(0);

    const meSrcs = await cards(page)
      .locator('img')
      .evaluateAll((imgs: HTMLImageElement[]) => imgs.map((i) => i.getAttribute('src') || ''));
    expect(new Set(meSrcs).size).toBe(meSrcs.length);

    await page.getByRole('button', { name: /Palestine/ }).click();
    await expect(cards(page)).toHaveCount(7);
    await expect(page.getByRole('heading', { name: 'Jerusalem' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ramallah' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Gaza' })).toBeVisible();
  });
});

/* The planner is Sam's own rows now, and every actor still resolves to Sam until
   auth. So these two tests share one planner: one asserts it is empty, the other
   fills it. They run serially, empty first, so the writer never moves the count
   the empty assertion depends on — the same one-writer discipline the packing and
   join specs use. Teardown wipes planner_items back to the seeded-empty baseline. */
test.describe.serial('Planner (shared server state)', () => {
  test('is empty for a visitor who has planned nothing', async ({ page }) => {
    await gotoHydrated(page, '/planner');
    await expect(page.getByText('Nothing planned yet')).toBeVisible();
  });

  test('a place shows its restaurants and can be planned', async ({ page }) => {
    await gotoHydrated(page, '/explore');
    await page.getByRole('button', { name: /The Americas/ }).click();
    await page.getByRole('button', { name: /Costa Rica/ }).click();
    await page.getByRole('button', { name: /San José/ }).click();
    await cards(page).filter({ hasText: 'Mercado Central' }).getByRole('button').click();

    await expect(page.getByRole('heading', { name: 'Where to eat nearby' })).toBeVisible();

    /* Add to planner writes a planner_items row; wait for that Server Action to
       commit, not just for the optimistic label, because /planner below reads the
       database. */
    await clickAndPersist(page, page.getByRole('button', { name: 'Add to planner' }), '/explore');
    await expect(page.getByRole('button', { name: 'In your planner ✓' })).toBeVisible();
    await expect(page.getByText('Added to your planner')).toBeVisible();

    // The planner picks it up, bucketed into Day 1. Each planner row renders a
    // thumbnail button and a text button for the same place, so assert on the
    // row rather than a bare accessible name.
    await gotoHydrated(page, '/planner');
    await expect(page.getByRole('heading', { name: 'Day 1' })).toBeVisible();
    await expect(page.getByText('Mercado Central')).toBeVisible();
  });
});
