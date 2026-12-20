'use client';

/* Dynamic SSR-off loader for CaminoGlobe3D so Three.js (~150 KB gz) loads
   exclusively in the browser when a 3D globe surface is rendered. */

import dynamic from 'next/dynamic';
import type { CaminoGlobeProps } from './CaminoGlobe3D';

export const CaminoGlobeLazy = dynamic(() => import('./CaminoGlobe3D'), {
  ssr: false,
  loading: () => (
    <div
      className="wf-skel"
      role="status"
      style={{ height: 460, borderRadius: 'var(--radius-lg)' }}
      aria-label="Loading 3D globe"
    />
  ),
}) as React.ComponentType<CaminoGlobeProps>;
