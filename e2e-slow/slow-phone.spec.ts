import { expect, test, type Browser } from '@playwright/test';

/* Google rates a largest contentful paint over 4 s, or a layout shift over 0.1,
   as needing work or worse. */
const MAX_LCP_MS = 4000;
const MAX_CLS = 0.1;
const RUNS = 3;

declare global {
  interface Window {
    vitals: { lcp: number; cls: number };
  }
}

async function measure(browser: Browser, path: string) {
  // A fresh context per run, so nothing is cached.
  const page = await browser.newPage();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 1_600_000 / 8,
    uploadThroughput: 750_000 / 8,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  await page.addInitScript(() => {
    window.vitals = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.vitals.lcp = e.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]) {
        if (!e.hadRecentInput) window.vitals.cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  await page.goto(path);
  await expect(page.locator('.app-root[data-hydrated="true"]')).toBeVisible({ timeout: 20_000 });
  // Leave time for a late image or shift to be recorded.
  await page.waitForTimeout(1500);
  const vitals = await page.evaluate(() => window.vitals);
  await page.close();
  return vitals;
}

for (const path of ['/', '/discover', '/explore', '/trips/turtle']) {
  test(`${path} loads quickly on a slow phone`, async ({ browser }) => {
    const runs = [];
    for (let i = 0; i < RUNS; i++) runs.push(await measure(browser, path));

    // The middle run, so one hiccup does not fail the test.
    const lcp = runs.map((r) => r.lcp).sort((a, b) => a - b)[Math.floor(RUNS / 2)];
    const cls = Math.max(...runs.map((r) => r.cls));
    console.log(`${path}: LCP ${Math.round(lcp)} ms, CLS ${cls.toFixed(3)}`);

    expect(lcp).toBeGreaterThan(0);
    expect(lcp).toBeLessThan(MAX_LCP_MS);
    expect(cls).toBeLessThan(MAX_CLS);
  });
}
