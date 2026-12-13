'use client';

import dynamic from 'next/dynamic';
import type { ImpactMedalsProps } from './ImpactMedals3D';

export const ImpactMedalsLazy = dynamic<ImpactMedalsProps>(
  () => import('./ImpactMedals3D'),
  {
    ssr: false,
    loading: () => (
      <div
        className="card"
        style={{
          height: 250,
          display: 'grid',
          placeItems: 'center',
          background: 'var(--color-surface-sunken)',
          color: 'var(--color-neutral-600)',
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        Loading 3D medallions…
      </div>
    ),
  }
);
