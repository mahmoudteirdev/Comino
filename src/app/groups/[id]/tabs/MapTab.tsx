'use client';

import { useCaminoActions } from '@/lib/state/store';
import { RouteMapLazy } from '@/components/map/RouteMapLazy';
import type { GroupData } from '../types';
import styles from './Tabs.module.css';

export function MapTab({ stops, confirmedRouteId, routes }: GroupData) {
  const { set } = useCaminoActions();

  /* Coordinates come from the stops table now, not a hard-coded array — a trip
     with different stops maps correctly instead of always plotting Costa Rica. */
  const plotted = stops.filter((s) => s.lat != null && s.lng != null);
  const points = plotted.map((s) => [s.lat!, s.lng!] as [number, number]);
  const names = plotted.map((s) => s.name);

  const confirmed = routes.find((r) => r.id === confirmedRouteId);

  return (
    <div className={styles.split}>
      <div>
        {points.length > 0 ? (
          <RouteMapLazy points={points} names={names} />
        ) : (
          <div className={styles.mapEmpty}>No mapped stops on this route yet</div>
        )}
      </div>

      <aside className={styles.stack}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {confirmed ? (
            <span className="tag tag-accent-2">{confirmed.name} — confirmed</span>
          ) : (
            <span className="tag tag-neutral">Showing the proposed route</span>
          )}
        </div>

        <h3 className={styles.h3}>Stops on this route</h3>

        <div className="rows">
          {stops.map((s) => (
            <button
              key={s.n}
              type="button"
              className={styles.stop}
              onClick={() => set({ tab: 'media' })}
            >
              <div className={styles.stopHead}>
                <span className={styles.stopNum}>{s.n}</span>
                <b style={{ flex: 1 }}>{s.name}</b>
                <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{s.days}</span>
              </div>
              <p className={styles.stopNote}>{s.note}</p>
              <span className={styles.stopLink}>View photos &amp; food →</span>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
