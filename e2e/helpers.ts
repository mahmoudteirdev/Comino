import type { Locator, Page } from '@playwright/test';

/* Navigate and wait for React to hydrate.

   Every interactive control in this app is a client component, so clicking
   before hydration lands on server HTML and does nothing. `AppShell` sets
   `data-hydrated` once the store has mounted; waiting on it makes these specs
   deterministic instead of racing the bundle. */
export async function gotoHydrated(page: Page, path: string) {
  await page.goto(path);
  await page.waitForSelector('.app-root[data-hydrated="true"]', { timeout: 15_000 });
}

/* Serve map tiles locally.

   The Leaflet screens pull raster tiles from tile.openstreetmap.org. Letting the
   suite hit a third-party host makes it slow, flaky under parallel workers, and
   dependent on someone else's uptime — so fulfil the requests with a 1×1 PNG.
   The tile layer is still exercised; only the pixels are fake. */
const TRANSPARENT_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

export async function stubMapTiles(page: Page) {
  await page.route('**/tile.openstreetmap.org/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: TRANSPARENT_PNG })
  );
}

/* Click a control that lives inside a `position: sticky` container.

   Scrolling a sticky element into view keeps it moving relative to the page, and
   Playwright's actionability check never settles — the click hangs until the test
   times out. Scrolling first, then clicking, is stable. A real user is unaffected:
   the button is stationary under their cursor. */
export async function clickSticky(locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  await locator.click();
}

/* Click a control backed by a Server Action, then wait for the write to land.

   A Server Action POSTs to the current route path, and that response resolves
   only once the action — including its database write — has finished;
   `router.refresh()` re-reads afterwards via a separate `?_rsc=` GET. The screens
   that render optimistically (chat, route comments, packing) show the result on
   the client before either completes, so a test that reloads on the optimistic
   frame can beat the write to the database and then read stale data. Waiting for
   the POST is what makes a persistence assertion test persistence rather than
   race it. Actions whose assertion already waits on the refreshed server state —
   the join flow's "Request submitted" — do not need this. */
export async function clickAndPersist(page: Page, control: Locator, routePath: string) {
  const written = page.waitForResponse(
    (r) => r.request().method() === 'POST' && new URL(r.url()).pathname === routePath
  );
  await control.click();
  await written;
}
