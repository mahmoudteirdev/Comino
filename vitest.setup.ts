import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

/* The DAL readers carry `use cache` + cacheTag/cacheLife, and the actions call
   updateTag/revalidateTag. Those next/cache functions throw outside Next's
   `cacheComponents` runtime, which Vitest doesn't provide — the `use cache`
   directive itself is just an inert string here. Stub them to no-ops so the
   readers run and return data exactly as before caching was added. */
vi.mock('next/cache', () => ({
  cacheTag: () => {},
  cacheLife: () => {},
  revalidateTag: () => {},
  updateTag: () => {},
}));

afterEach(() => {
  cleanup();
  // Node ships its own partial localStorage that can shadow jsdom's and lacks
  // clear(); only call it when it is actually there.
  if (typeof localStorage !== 'undefined' && typeof localStorage.clear === 'function') {
    localStorage.clear();
  }
});

/* jsdom has no matchMedia; the design system's reduced-motion query needs it. */
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
});
