/* Connection factory, deliberately free of the `server-only` marker.

   Application code must import `@/db` instead — that module carries the marker
   so a client component importing it is a build error. This file exists so
   one-shot scripts (seed, reset) can open a connection outside the React
   Server Component runtime, where `server-only` throws by design. */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export function createDb(url: string, options?: { max?: number }) {
  const sql = postgres(url, {
    max: options?.max ?? 10,
    idle_timeout: 20,
    max_lifetime: 300,
    connect_timeout: 30,
    onnotice: () => {},
  });
  return { sql, db: drizzle(sql, { schema }) };
}

export type Db = ReturnType<typeof createDb>['db'];
