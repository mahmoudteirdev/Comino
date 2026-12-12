/* Drops and recreates the public schema. Development only — destroys all data.

   Standalone, like the seed: reads .env.local directly rather than importing
   @/env, which carries the `server-only` marker and throws outside the React
   Server Component runtime.

   Usage: npm run db:reset && npm run db:migrate && npm run db:seed */

import { loadEnvConfig } from '@next/env';
import postgres from 'postgres';

loadEnvConfig(process.cwd());

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

if (process.env.NODE_ENV === 'production') {
  throw new Error('db:reset refuses to run with NODE_ENV=production');
}

async function reset() {
  const sql = postgres(url!, { onnotice: () => {} });
  await sql`drop schema public cascade`;
  await sql`create schema public`;
  await sql`drop schema if exists drizzle cascade`;
  await sql.end();
  console.log('schema dropped and recreated — run db:migrate next');
}

reset().catch((err) => {
  console.error('reset failed:', err);
  process.exit(1);
});
