'use client';

import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';

/* usePathname is request-time data. With Cache Components enabled, reading it
   while a route prerenders bails the whole route out of its static shell (the
   `blocking-route` insight), because the pathname of a dynamic-param route is
   not known until the request.

   The chrome lives in the root layout, so it prerenders as part of every route's
   shell. Deferring the value to after mount keeps that shell static: the prerender
   and the server render report a neutral empty path, and the real pathname takes
   over once the client mounts. This is only used for cosmetics the shell can
   resolve on the client — the active-link highlight and the demo launcher's
   console check — not for anything the server HTML must get right on first paint.

   `useSyncExternalStore` gives the mounted flag without a setState-in-effect: its
   server snapshot is `false` and its client snapshot is `true`, so the value
   flips exactly once, on hydration. */
const subscribe = () => () => {};

export function useClientPathname(): string {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  return mounted ? pathname : '';
}
