'use client';

/* Shared deduplicated /api/nav-state store so TopNav and MobileTabbar share a
   single request per navigation or sign-in change instead of double-fetching. */

import { useEffect, useSyncExternalStore } from 'react';
import { useSession } from 'next-auth/react';
import { useClientPathname } from './useClientPathname';

export interface NavStatePayload {
  authenticated: boolean;
  role: string | null;
  name: string | null;
  initials: string;
  unreadCount: number;
  primaryGroupId: string | null;
  avatarUrl: string | null;
}

const DEFAULT_STATE: NavStatePayload = {
  authenticated: false,
  role: null,
  name: null,
  initials: '··',
  unreadCount: 0,
  primaryGroupId: null,
  avatarUrl: null,
};

let cachedState: NavStatePayload = DEFAULT_STATE;
let lastPath = '';
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/* Always asks afresh: an answer still on its way may predate a sign-in, so only
   the newest request is allowed to update the store. */
function refreshNavState(): void {
  const request = fetch('/api/nav-state', { cache: 'no-store' })
    .then((r) => (r.ok ? (r.json() as Promise<NavStatePayload>) : null))
    .catch(() => null)
    .then((d) => {
      if (inFlight !== request) return;
      inFlight = null;
      if (d) {
        cachedState = d;
        listeners.forEach((fn) => fn());
      }
    });
  inFlight = request;
}

export function useNavState(): NavStatePayload {
  const pathname = useClientPathname();
  const { status } = useSession();
  const state = useSyncExternalStore(
    subscribe,
    () => cachedState,
    () => DEFAULT_STATE
  );

  /* The path is empty until hydration, and every consumer runs this effect, so
     only the first one to see a new path asks. */
  useEffect(() => {
    if (!pathname || pathname === lastPath) return;
    lastPath = pathname;
    refreshNavState();
  }, [pathname]);

  /* Signing in or out without changing page: ask again only if the answer we
     have disagrees with the session. */
  useEffect(() => {
    if (status === 'loading') return;
    void (async () => {
      await inFlight;
      if (!inFlight && cachedState.authenticated !== (status === 'authenticated')) {
        refreshNavState();
      }
    })();
  }, [status]);

  return state;
}
