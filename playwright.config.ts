import { defineConfig, devices } from '@playwright/test';

/* E2E runs against a production build on its own port, not the dev server.

   Compile-on-demand made the suite flaky: `next build` invalidates the dev
   server's cache, so running the build and then the specs — which `npm run
   verify` does — left four parallel workers racing first-hit route compiles.
   A separate port also means a dev server on 3000 is never disturbed. */
const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  /* Keep concurrency gentle on the shared transatlantic Neon Postgres pool. */
  workers: process.env.CI ? 2 : 2,
  forbidOnly: Boolean(process.env.CI),
  /* One local retry too: the first Server Action against a cold Neon connection
     under parallel load occasionally exceeds even the raised expect timeout. A
     retry that then passes is the signal it was that cold-start flake, not a
     regression — and it warms up on the second attempt. */
  retries: process.env.CI ? 2 : 1,
  reporter: process.env.CI ? 'github' : [['list']],

  /* The suite runs against a remote (often transatlantic) Neon database, so an
     assertion that waits on a Server Action + router.refresh() waits on real
     network latency — a write, a re-read, and the RSC round-trip. Playwright's
     5s default is tuned for local rendering; a cold first submit under parallel
     load can exceed it even though the action succeeds. 10s absorbs that without
     masking a genuine failure, which still fails — just a few seconds later. */
  expect: { timeout: 10_000 },

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    ...(process.env.CI ? {} : { channel: 'chromium' }),
  },

  projects: [
    // Signs in once per role and writes the storage states the specs load.
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Every spec runs as Sam unless it overrides this (the console spec does).
        storageState: './e2e/.auth/sam.json',
      },
      dependencies: ['setup'],
    },
  ],

  /* The suite writes to the same database the seed and unit tests use, so
     anything it creates is removed afterwards. */
  globalSetup: './e2e/global-teardown.ts',
  globalTeardown: './e2e/global-teardown.ts',

  webServer: {
    command: 'npm run build && npm run start:e2e',
    url: BASE_URL,
    // Its own build directory, so a dev server writing .next cannot corrupt it.
    env: { NEXT_DIST_DIR: '.next-e2e' },
    // Safe to reuse locally: it is a production server, so nothing compiles
    // lazily. CI always builds fresh.
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
