'use client';

import dynamic from 'next/dynamic';
import type { TripTerrainProps } from './TripTerrain3D';

export const TripTerrainLazy = dynamic<TripTerrainProps>(
  () => import('./TripTerrain3D'),
  {
    ssr: false,
    loading: () => (
      <div
        className="card"
        style={{
          height: 360,
          display: 'grid',
          placeItems: 'center',
          background: 'var(--color-surface-sunken)',
          color: 'var(--color-neutral-600)',
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        Loading 3D terrain route…
      </div>
    ),
  }
);
