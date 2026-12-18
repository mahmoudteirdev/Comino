'use client';

/* Shared deduplicated /api/nav-state store so TopNav and MobileTabbar share a
   single request per navigation or session change instead of double-fetching. */

import { useEffect, useState } from 'react';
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
let lastKey = '';
let inFlight: Promise<NavStatePayload | null> | null = null;
const listeners = new Set<(next: NavStatePayload) => void>();

function fetchSharedNavState(key: string): Promise<NavStatePayload | null> {
  if (inFlight && key === lastKey) return inFlight;
  lastKey = key;
  inFlight = fetch('/api/nav-state', { cache: 'no-store' })
    .then((r) => (r.ok ? (r.json() as Promise<NavStatePayload>) : null))
    .then((d) => {
      if (d) {
        cachedState = d;
        listeners.forEach((fn) => fn(d));
      }
      return d;
    })
    .catch(() => null)
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

export function useNavState(): NavStatePayload {
  const pathname = useClientPathname();
  const { data: session } = useSession();
  const [state, setState] = useState<NavStatePayload>(cachedState);

  useEffect(() => {
    listeners.add(setState);
    const key = `${session?.user?.id ?? 'anon'}:${pathname ?? ''}`;
    void fetchSharedNavState(key);
    return () => {
      listeners.delete(setState);
    };
  }, [session?.user?.id, pathname]);

  return state;
}
