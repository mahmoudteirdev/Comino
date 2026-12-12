import { expect, test } from '@playwright/test';
import { clickAndPersist, gotoHydrated } from './helpers';
import { E2E_MARKER } from './global-teardown';

/* Direct messages, server-backed.

   The three seeded threads are Sam's; opening one shows its real messages, and a
   new message is a dm_messages row that survives a reload. The DM route is keyed
   by the correspondent's name, so the Server Action POSTs to that path. */

test.describe('Messages', () => {
  test('lists the seeded threads', async ({ page }) => {
    await gotoHydrated(page, '/messages');

    await expect(page.getByRole('heading', { name: 'Messages' })).toBeVisible();
    for (const name of ['Marta Alonso', 'Priya N.', 'Kofi Otieno']) {
      await expect(page.getByRole('button', { name: new RegExp(name) })).toBeVisible();
    }
  });

  test('opens a thread and shows its seeded conversation', async ({ page }) => {
    await gotoHydrated(page, '/messages');
    await page.getByRole('button', { name: /Marta Alonso/ }).click();

    await expect(page).toHaveURL(/\/messages\/Marta/);
    /* Cache Components keeps the /messages list mounted (hidden) during the
       client-side nav, so its thread previews still match by text. Scope to the
       visible conversation — the last message also shows as a sidebar preview. */
    const convo = page.locator('main:visible');
    await expect(convo.getByText('Any dietary needs I should flag to the station?')).toBeVisible();
    await expect(convo.getByText('None at all — thanks for checking!')).toBeVisible();
  });

  test('sending a message persists and survives a reload', async ({ page }) => {
    const body = `See you at the station ${E2E_MARKER}`;
    const dmPath = `/messages/${encodeURIComponent('Marta Alonso')}`;

    await gotoHydrated(page, dmPath);
    await page.getByLabel('Message Marta Alonso').fill(body);

    /* Wait for the send to commit, not just render optimistically; the reload
       reads dm_messages. */
    await clickAndPersist(page, page.getByRole('button', { name: 'Send' }), dmPath);
    await expect(page.getByText(body)).toBeVisible();

    await gotoHydrated(page, dmPath);
    await expect(page.getByText(body)).toBeVisible();
  });
});
