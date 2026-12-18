import { expect, test } from '@playwright/test';

/* Unauthenticated visitor flows: hero social avatars, complete public TopNav
   and MobileTabbar, open browsing of /discover, /explore, /search, and
   /trips/[id], protected route redirect enforcement, and Google OAuth UI. */

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Public visitor experience & Google Sign-In', () => {
  test('landing renders 3 loaded hero avatars, full public navbar, and Atlas strip', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible();

    // All 3 social proof avatars must be real loaded images, not blank dots.
    const avatarImgs = page.locator('main img[alt*="traveller"], main img[alt*="leader"]');
    await expect(avatarImgs).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      await expect
        .poll(() =>
          avatarImgs.nth(i).evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)
        )
        .toBe(true);
    }

    // TopNav shows all 4 browsing links plus Sign in / Get started.
    const nav = page.locator('nav[aria-label="Main navigation"]');
    await expect(nav.getByRole('link', { name: 'Discover' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Explore' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Search' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'How it works' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Explore the Atlas' })).toBeVisible();

    // Hovering primary Get started link-button must preserve white text contrast.
    const getStartedNav = nav.getByRole('link', { name: 'Get started' });
    await getStartedNav.hover();
    const primaryHoverColor = await getStartedNav.evaluate((el) => getComputedStyle(el).color);
    expect(primaryHoverColor).toBe('rgb(255, 255, 255)');

    const heroCta = page.getByRole('link', { name: 'Get started free' });
    await heroCta.hover();
    const secondaryHoverColor = await heroCta.evaluate((el) => getComputedStyle(el).color);
    expect(secondaryHoverColor).toBe('rgb(32, 30, 29)');
  });

  test('guests can browse discover, explore, search, and trip details without redirect', async ({
    page,
  }) => {
    await page.goto('/discover');
    await expect(page).toHaveURL(/\/discover/);
    await expect(page.getByRole('heading', { name: 'Open groups looking for you' })).toBeVisible();

    await page.goto('/explore');
    await expect(page).toHaveURL(/\/explore/);
    await expect(page.getByRole('heading', { name: 'Explore the world' })).toBeVisible();

    await page.goto('/search');
    await expect(page).toHaveURL(/\/search/);

    await page.goto('/trips/turtle');
    await expect(page).toHaveURL(/\/trips\/turtle/);
    await expect(page.getByRole('heading', { name: 'Sea Turtle Conservation' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign in to request spot' })).toBeVisible();
  });

  test('private routes still redirect unauthenticated visitors to login', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/trips/turtle/request');
    await expect(page).toHaveURL(/\/login/);
  });

  test('login and signup display Continue with Google button', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();

    await page.goto('/signup');
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
  });

  test('mobile guest viewport renders mobile tabbar cleanly with zero overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/discover');
    await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible();

    const tabbar = page.locator('nav.mobile-tabbar');
    await expect(tabbar).toBeVisible();
    await expect(tabbar.getByRole('link')).toHaveCount(4);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('toast and guided tour bars remain centered after stFade animation and guest save shows inline login note', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/trips/turtle');
    await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible();

    await page.getByRole('button', { name: 'Share' }).click();
    await page.getByRole('button', { name: 'Copy link' }).click();
    const toast = page.locator('[role="status"]');
    await expect(toast).toBeVisible();
    await page.waitForTimeout(350);

    const toastCenterDiff = await toast.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return Math.abs(r.left + r.width / 2 - window.innerWidth / 2);
    });
    expect(toastCenterDiff).toBeLessThanOrEqual(2);

    // Dismiss toast on click.
    await toast.click();
    await expect(toast).toHaveCount(0);

    // Clicking Save as a guest routes cleanly to /login with contextual note (no bottom toast).
    await page.getByRole('button', { name: /Save/ }).click();
    await expect(page).toHaveURL(/\/login\?redirectTo=.*reason=save/);
    await expect(page.getByRole('note')).toHaveText('Sign in to save trips and spots to your list.');
    await expect(page.locator('[role="status"]')).toHaveCount(0);
  });

  test('Three.js 3D Globe and Trip Terrain render or fall back cleanly without runtime errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible();
    await expect(page.getByText('Interactive 3D World Atlas')).toBeVisible();
    await expect(
      page
        .locator('canvas[aria-label="Interactive 3D Camino world atlas globe"]')
        .or(page.locator('canvas[aria-label="Interactive Camino world atlas globe (2D)"]'))
    ).toBeVisible();

    await page.goto('/explore');
    await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible();
    await page.getByRole('button', { name: '3D Globe' }).click();
    await expect(page).toHaveURL(/globe=1/);
    const globeCanvas = page
      .locator('canvas[aria-label="Interactive 3D Camino world atlas globe"]')
      .or(page.locator('canvas[aria-label="Interactive Camino world atlas globe (2D)"]'));
    await expect(globeCanvas).toBeVisible();
    await page.getByRole('button', { name: 'Americas', exact: true }).click();
    await page.getByRole('button', { name: 'Asia', exact: true }).click();
    await page.getByRole('button', { name: 'Europe', exact: true }).click();

    // Quick country/city search bar flies straight to a destination and shows Open button.
    const finder = page.getByPlaceholder('Find country or city…');
    await finder.fill('Jerusalem');
    await page.getByRole('option', { name: /Jerusalem/i }).first().click();
    await expect(page.getByRole('button', { name: /Open Jerusalem/i })).toBeVisible();

    await page.getByRole('button', { name: 'Cards' }).click();

    await page.goto('/trips/turtle');
    await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible();
    await expect(page.getByRole('heading', { name: '3D route terrain' })).toBeVisible();
    await expect(
      page
        .locator('canvas[aria-label*="Interactive 3D terrain route"]')
        .or(page.getByText(/WebGL 3D relief is unavailable/i))
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('LCP hero priority, security headers, skip link, and Ask Camino AI concierge work cleanly', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const res = await page.goto('/');
    expect(res?.headers()['x-content-type-options']).toBe('nosniff');
    expect(res?.headers()['content-security-policy-report-only']).toContain("default-src 'self'");

    await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible();
    await expect(page.locator('a.skip-link[href="#main-content"]')).toBeAttached();

    const heroImg = page.locator('img[alt="Volunteers walking along a sunrise coastline"]');
    await expect(heroImg).toHaveAttribute('loading', 'eager');
    await expect(heroImg).toHaveAttribute('fetchpriority', 'high');

    await page.goto('/search');
    await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible();
    const concierge = page.getByLabel('Camino AI Trip Concierge');
    await concierge.getByRole('button', { name: 'Ask Camino AI' }).click();
    await concierge.getByRole('button', { name: 'Volunteer coastal trip under €900' }).click();
    await expect(concierge.locator('a[href^="/trips/"]').first()).toBeVisible({ timeout: 15_000 });

    expect(errors).toEqual([]);
  });
});
