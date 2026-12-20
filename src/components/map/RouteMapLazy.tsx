'use client';

/* Leaflet reaches for `window` at import time, so the map is loaded only in the
   browser and only when its tab is actually shown. */

import dynamic from 'next/dynamic';
import type { RouteMapProps } from './RouteMap';

export const RouteMapLazy = dynamic(() => import('./RouteMap'), {
  ssr: false,
  loading: () => (
    <div
      className="wf-skel"
      role="status"
      style={{ height: 440, borderRadius: 'var(--radius-md)' }}
      aria-label="Loading map"
    />
  ),
}) as React.ComponentType<RouteMapProps>;
