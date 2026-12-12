import path from 'node:path';
import { test as setup, expect } from '@playwright/test';
import { DEMO_PASSWORD } from '../src/lib/demo-credentials';

/* Sign in once per role and save the session, so the specs run authenticated
   without each re-entering the sign-in flow. getCurrentUser reads the Auth.js
   session now, so an unauthenticated request is redirected to /login — every
   spec needs one of these storage states.

   Sam (traveller) is the default the chromium project loads; admin is loaded
   explicitly by the console spec, which needs a privileged role to reach
   /admin. */

export const STORAGE = {
  sam: path.join(__dirname, '.auth', 'sam.json'),
  marta: path.join(__dirname, '.auth', 'marta.json'),
  admin: path.join(__dirname, '.auth', 'admin.json'),
};

async function signIn(page: import('@playwright/test').Page, email: string, file: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(DEMO_PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();

  // A successful credentials sign-in redirects to /discover; the redirect is the
  // proof the session was set.
  await page.waitForURL('**/discover');
  await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible();

  await page.context().storageState({ path: file });
}

setup('authenticate as Sam (traveller)', async ({ page }) => {
  await signIn(page, 'sam@rivera.co', STORAGE.sam);
});

setup('authenticate as Marta (organizer)', async ({ page }) => {
  await signIn(page, 'marta@seawatch.org', STORAGE.marta);
});

setup('authenticate as the platform admin', async ({ page }) => {
  await signIn(page, 'admin@camino.app', STORAGE.admin);
});
