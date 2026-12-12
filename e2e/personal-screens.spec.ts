import { expect, test } from '@playwright/test';
import { clickAndPersist, gotoHydrated } from './helpers';

/* The personal read screens (inbox, reviews, saved) and the one that writes
   (settings). Each dropped its static @/data import for a Server Component read.

   Inbox and reviews are asserted read-only against the seed — the unit tests own
   the exact counts (4 notifications / 2 unread; 2 published reviews) so these
   just prove the screen renders that data rather than authored constants. */

test.describe('Notifications (inbox)', () => {
  test('renders the seeded notifications with their unread markers', async ({ page }) => {
    await gotoHydrated(page, '/inbox');

    await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible();
    await expect(page.getByText('Marta approved your request')).toBeVisible();
    await expect(page.getByText('Route decision is live')).toBeVisible();

    // Two of the four seeded notifications are unread; the action is offered.
    await expect(page.getByLabel('Unread')).toHaveCount(2);
    await expect(page.getByRole('button', { name: 'Mark all read' })).toBeEnabled();
  });
});

test.describe('Reviews', () => {
  test('shows the database-derived summary and a published review', async ({ page }) => {
    await gotoHydrated(page, '/reviews');

    await expect(page.getByRole('heading', { name: 'Reviews & stories' })).toBeVisible();

    /* The real count of published rows — two — not the prototype's authored 128.
       Same "the number is real now" change as the group's member count. */
    await expect(page.getByText('2 reviews')).toBeVisible();
    await expect(page.getByText('Priya N.')).toBeVisible();
    await expect(page.getByText(/Genuinely life-changing/)).toBeVisible();
  });
});

test.describe('Saved trips', () => {
  test('lists the fixed selection sourced from the catalogue', async ({ page }) => {
    await gotoHydrated(page, '/saved');

    await expect(page.getByRole('heading', { name: 'Saved trips' })).toBeVisible();
    await expect(page.locator('main article')).toHaveCount(3);
  });
});

test.describe('Wallet', () => {
  test('shows the empty state — the seeded traveller has booked nothing', async ({ page }) => {
    await gotoHydrated(page, '/wallet');

    await expect(page.getByRole('heading', { name: 'Bookings & receipts' })).toBeVisible();
    // Real bookings, and Sam has none yet — not the prototype's authored receipts.
    await expect(page.getByText('No bookings yet')).toBeVisible();
  });
});

test.describe('Impact', () => {
  test('renders the authored figures and badges', async ({ page }) => {
    await gotoHydrated(page, '/impact');

    await expect(page.getByText('volunteer hours')).toBeVisible();
    await expect(page.getByText('First Trip')).toBeVisible();
  });
});

test.describe('Live and recap', () => {
  test('live mode shows the trip and its day schedule', async ({ page }) => {
    await gotoHydrated(page, '/trips/turtle/live');

    await expect(page.getByRole('heading', { name: 'Today’s schedule' })).toBeVisible();
    await expect(page.getByText('Sunrise beach patrol')).toBeVisible();
  });

  test('recap renders for a valid trip id', async ({ page }) => {
    await gotoHydrated(page, '/trips/turtle/recap');

    // The recap always shows the Annapurna trip, as in the prototype; the title
    // is a styled div rather than a heading element.
    await expect(page.getByText('Annapurna Circuit Trek')).toBeVisible();
    await expect(page.getByText('days on the trail')).toBeVisible();
  });
});

/* Settings is Sam's shared user_preferences row. One writer, self-restoring, so
   the toggle it flips does not leak into other specs — the same discipline the
   packing and planner specs use. Teardown resets the switches too. */
test.describe.serial('Settings (shared preferences)', () => {
  const marketing = (page: import('@playwright/test').Page) =>
    page.getByRole('switch', { name: 'Product news & offers' });

  test('a notification toggle persists to the database', async ({ page }) => {
    await gotoHydrated(page, '/settings');
    await expect(marketing(page)).toHaveAttribute('aria-checked', 'false');

    // Wait for the write, not just the optimistic flip; the reload reads the row.
    await clickAndPersist(page, marketing(page), '/settings');
    await expect(marketing(page)).toHaveAttribute('aria-checked', 'true');

    // Survives a reload, because it is a user_preferences row now.
    await gotoHydrated(page, '/settings');
    await expect(marketing(page)).toHaveAttribute('aria-checked', 'true');

    // Restore the seeded default (marketing off) for the rest of the suite.
    await clickAndPersist(page, marketing(page), '/settings');
    await expect(marketing(page)).toHaveAttribute('aria-checked', 'false');
  });
});
