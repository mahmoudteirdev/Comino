import { defineConfig, devices } from '@playwright/test';

/* Loading speed on a slow phone, run with `npm run test:slow`.

   Separate from playwright.config.ts because that suite's global setup deletes
   rows from the database. This one only opens public pages as a guest. */
const PORT = 3101;

export default defineConfig({
  testDir: './e2e-slow',
  // One at a time: parallel pages would compete for the CPU being measured.
  workers: 1,
  reporter: [['list']],
  timeout: 90_000,
  use: {
    ...devices['Pixel 7'],
    baseURL: `http://localhost:${PORT}`,
    channel: 'chromium',
  },
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { NEXT_DIST_DIR: '.next-e2e' },
    timeout: 180_000,
  },
});
