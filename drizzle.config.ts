import { defineConfig } from 'drizzle-kit';

/* drizzle-kit runs outside Next, so it reads .env.local itself rather than
   going through src/env.ts (which is server-only and would pull in Next). */
import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
  // Fail loudly on a destructive diff rather than silently dropping a column.
  strict: true,
  verbose: true,
});
