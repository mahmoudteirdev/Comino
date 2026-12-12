import 'server-only';

import { env } from '@/env';
import { createDb, type Db } from './client';

/* One pooled client per process.

   Next's dev server re-evaluates modules on every hot reload, which would open a
   new pool each time and exhaust Postgres connections within minutes. Cache the
   client on globalThis so reloads reuse it; production gets a single module
   instance anyway. */

const globalForDb = globalThis as unknown as {
  caminoDb?: ReturnType<typeof createDb>;
};

/* A larger pool than the scripts' default: the console reads fan out to ~30
   queries per load (getConsoleData, with getAnalytics querying per trip), and
   they share this one pool with every other in-flight request. 20 keeps that
   burst from starving other requests against Neon's pooler. */
const instance = globalForDb.caminoDb ?? createDb(env.DATABASE_URL, { max: 20 });

if (env.NODE_ENV !== 'production') globalForDb.caminoDb = instance;

export const db = instance.db;
export type { Db };
