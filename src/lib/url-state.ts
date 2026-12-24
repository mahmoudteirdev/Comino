'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

/* View preferences in the URL instead of the client store.

   A filtered discover grid or a drilled-in explore view is a preference, not
   data — but keeping it in the URL rather than the store makes it shareable and
   back-button-correct: paste the link and see the same view, press Back and the
   previous filter returns. `get` reads a param (with a fallback), `set` writes a
   patch of params. Writes use router.replace so filtering does not pile up
   history entries, and keep the scroll position.

   Callers must render inside a Suspense boundary — every screen that uses this
   has a loading.tsx — because useSearchParams is request-time data that would
   otherwise bail the route out of its static shell under Cache Components. */
export function useUrlState() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const get = useCallback(
    (key: string, fallback = '') => searchParams.get(key) ?? fallback,
    [searchParams]
  );

  const hrefWith = useCallback(
    (patch: Record<string, string | number | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === '') next.delete(key);
        else next.set(key, String(value));
      }
      const qs = next.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [searchParams, pathname]
  );

  const set = useCallback(
    (patch: Record<string, string | number | null>) =>
      router.replace(hrefWith(patch), { scroll: false }),
    [router, hrefWith]
  );

  /** Like `set`, without asking the server: for params only the client reads. */
  const setLocal = useCallback(
    (patch: Record<string, string | number | null>) =>
      window.history.replaceState(null, '', hrefWith(patch)),
    [hrefWith]
  );

  return { get, set, setLocal };
}
