import { expect, test } from '@playwright/test';
import { gotoHydrated } from './helpers';
import { E2E_MARKER } from './global-teardown';

/* Persistence, mid-migration.

   The original version of this file asserted the prototype's localStorage
   behaviour and ended with the limitation the migration exists to remove:
   "a second browser context sees none of the first one's writes."

   Both assertions have now inverted — for the join flow here, and for packing in
   group-space.spec.ts, which owns that proof because packing progress is a
   single shared aggregate and only one spec may write to it. Screens still on
   the client store (explore, planner, the organizer console) have no persistence
   assertions here yet; they get them when their slice lands. */

const STORAGE_KEY = 'camino.state.v1';

test.describe('server-backed (migrated)', () => {
  test('a join survives clearing localStorage entirely', async ({ page }) => {
    await gotoHydrated(page, '/trips/patagonia/request');

    await page
      .getByLabel('Why do you want to join this trip?')
      .fill(`Storage-independent ${E2E_MARKER}`);
    await page.getByText('I understand this is a physical volunteer placement').click();
    await page.getByRole('button', { name: 'Submit request' }).click();
    await expect(page.getByRole('heading', { name: 'Request submitted' })).toBeVisible();

    // Nothing about the join is in local storage any more.
    const stored = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key) ?? '{}'),
      STORAGE_KEY
    );
    expect(stored.requested ?? {}).toEqual({});

    // Wipe it anyway; the request is in Postgres.
    await page.evaluate(() => localStorage.clear());
    await gotoHydrated(page, '/trips/patagonia/request');
    await expect(page.getByRole('heading', { name: 'Request submitted' })).toBeVisible();
  });

  test('a second browser context sees the first one’s join', async ({ browser }) => {
    /* The inversion. In the prototype this assertion was `toHaveCount(0)` and
       documented the limitation being fixed. Both contexts are signed in as the
       same user (Sam), so they resolve to one server-side identity — exactly the
       shared state the migration set out to produce, and what localStorage never
       could. */
    const storageState = './e2e/.auth/sam.json';
    const a = await browser.newContext({ storageState });
    const b = await browser.newContext({ storageState });

    const pageA = await a.newPage();
    await gotoHydrated(pageA, '/trips/mekong/request');
    await pageA
      .getByLabel('Why do you want to join this trip?')
      .fill(`Visible across sessions ${E2E_MARKER}`);
    await pageA.getByText('I understand this is a physical volunteer placement').click();
    await pageA.getByRole('button', { name: 'Submit request' }).click();
    await expect(pageA.getByRole('heading', { name: 'Request submitted' })).toBeVisible();

    const pageB = await b.newPage();
    await gotoHydrated(pageB, '/trips/mekong/request');
    await expect(pageB.getByRole('heading', { name: 'Request submitted' })).toBeVisible();

    await a.close();
    await b.close();
  });
});
