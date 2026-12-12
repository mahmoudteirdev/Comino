import 'server-only';

import { db } from '@/db';
import { getTrips } from '@/lib/dal/trips';

/* Shared `generateStaticParams` for the `[id]` routes keyed by a trip id
   (the trip detail and its sub-routes, and a group space).

   Under Cache Components these are otherwise fully dynamic — they read the
   session — but declaring their known params lets Next prerender each one's
   static shell, and that is also what resolves the chrome's `usePathname` on a
   dynamic-param route (without `generateStaticParams` the deferred read still
   bails the shell out; with it, it's allowed). `dynamicParams` stays at its
   default, so a trip added later still renders on demand. */
export async function tripStaticParams() {
  const trips = await getTrips();
  return trips.map((t) => ({ id: t.id }));
}

/* The DM route is keyed by the correspondent's name; the same prerender/usePathname
   reasoning applies. Names are returned raw — Next encodes them for the URL and the
   page decodes on the way back. */
export async function userNameStaticParams() {
  const users = await db.query.users.findMany({ columns: { name: true } });
  return users.map((u) => ({ name: u.name }));
}
