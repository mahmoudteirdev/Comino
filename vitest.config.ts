import path from 'node:path';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

/* Tests that touch the database need DATABASE_URL from .env.local. Vite's own
   loader reads it; the '' prefix filter means unprefixed keys come through, not
   just VITE_*. */
const fileEnv = loadEnv('development', process.cwd(), '');

export default defineConfig({
  plugins: [react()],
  // Vite resolves the "@/*" paths from tsconfig natively; the vite-tsconfig-paths
  // plugin is no longer needed for this.
  resolve: {
    tsconfigPaths: true,
    alias: {
      /* `server-only` throws unless resolved under the react-server condition,
         which Vitest does not set. Point it at the same empty module Next uses
         so DAL modules can be imported directly by tests. The build-time
         protection is unaffected — that comes from Next's own resolution. */
      'server-only': path.resolve(__dirname, 'node_modules/server-only/empty.js'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
    /* One shared database, so test files run one at a time. In parallel the
       action tests' writes were visible to the reader tests mid-flight, which
       failed assertions about seeded counts. */
    fileParallelism: false,
    // Remote database round-trips; the 5s default is too tight for a suite
    // that walks 89 cities.
    testTimeout: 30_000,
    hookTimeout: 30_000,
    /* Vitest runs tests in worker processes that do not inherit whatever the
       config process loaded, so pass the database URL through explicitly.
       Parity tests skip themselves when it is absent. */
    env: {
      ...(fileEnv.DATABASE_URL ? { DATABASE_URL: fileEnv.DATABASE_URL } : {}),
      // env.ts requires AUTH_SECRET now (the DAL imports it through @/db);
      // forward it, with a throwaway fallback so DB-less runs still import.
      AUTH_SECRET: fileEnv.AUTH_SECRET || 'test-secret-not-used-for-signing',
    },
    // Playwright specs live in e2e/ and are run by `npm run test:e2e`.
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      // The migration's risk sits in the data and mutation layers; UI is
      // covered by the E2E suite rather than chased for unit coverage.
      include: ['src/lib/**'],
      thresholds: { lines: 80, functions: 80, branches: 70, statements: 80 },
    },
  },
});
