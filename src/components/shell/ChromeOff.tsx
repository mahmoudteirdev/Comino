'use client';

/* Marker that hides the account chrome (header + mobile tab bar) on chromeless
   auth and admin console routes. Because Next.js 16 + React 19 may keep a
   visited route segment offscreen in Activity cache after soft navigation,
   we gate the attribute on the active pathname once hydrated so logging in
   never leaves [data-chrome-off] hiding TopNav on /discover. */

import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';

const CHROME_OFF_PREFIXES = ['/login', '/signup', '/admin'];
const subscribe = () => () => {};

export function ChromeOff() {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const active = !mounted || CHROME_OFF_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  return active ? <div data-chrome-off hidden /> : null;
}
