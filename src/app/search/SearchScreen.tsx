'use client';

/* Search results. Ported from the prototype's `isSearch` block — query, filter
   chips, a price/effort panel, and a map of every matching trip. */

import { useMemo } from 'react';
import Link from 'next/link';
import type { Trip } from '@/lib/types';
import { FILTERS } from '@/lib/content';
import { useUrlState } from '@/lib/url-state';
import { routes } from '@/lib/routes';
import { Chip } from '@/components/ui/Chip';
import { Photo } from '@/components/ui/Photo';
import { RouteMapLazy } from '@/components/map/RouteMapLazy';
import { TripAssistant } from '@/components/ai/TripAssistant';
import { IconSearch } from '@/components/ui/Icon';
import styles from './SearchScreen.module.css';

const EFFORT_OPTS = ['Any', 'Easy', 'Moderate', 'Challenging'];

interface SearchScreenProps {
  trips: Trip[];
  prices: Record<string, number>;
  efforts: Record<string, string>;
  coords: Record<string, [number, number]>;
}

export function SearchScreen({ trips, prices, efforts, coords }: SearchScreenProps) {
  const ceiling = Math.max(1500, ...Object.values(prices).map((p) => Math.ceil(p / 100) * 100));
  /* Query, category, max price and effort all live in the URL, so a search is a
     shareable, back-button-correct link rather than transient store state. */
  const { get, set } = useUrlState();
  const query = get('q');
  const filter = get('cat', 'all');
  const maxPrice = Number(get('max', String(ceiling)));
  const effort = get('effort', 'Any');

  const q = query.trim().toLowerCase();

  const results = useMemo(
    () =>
      trips
        .filter((t) => !q || `${t.name} ${t.place} ${t.kind}`.toLowerCase().includes(q))
        .filter((t) => filter === 'all' || t.cats.includes(filter))
        .filter((t) => (prices[t.id] ?? 0) <= maxPrice)
        .filter((t) => effort === 'Any' || efforts[t.id] === effort),
    [trips, prices, efforts, q, filter, maxPrice, effort]
  );

  const points = useMemo(
    () => results.map((t) => coords[t.id]).filter(Boolean) as [number, number][],
    [results, coords]
  );
  const names = useMemo(
    () => results.filter((t) => coords[t.id]).map((t) => t.name),
    [results, coords]
  );
  const mapKey = useMemo(() => results.map((r) => r.id).join(','), [results]);

  return (
    <main className={`st-fade ${styles.main}`}>
      <h1 className={styles.h1}>Search volunteer &amp; group trips</h1>
      <div className={styles.searchRow}>
        <div className={`input ${styles.searchField}`}>
          <IconSearch size={18} stroke="var(--color-neutral-500)" />
          <input
            className={styles.searchInput}
            placeholder="Search destinations, causes…"
            aria-label="Search destinations, causes"
            value={query}
            onChange={(e) => set({ q: e.target.value })}
          />
        </div>
      </div>

      <div className={styles.filters}>
        {FILTERS.map((f) => (
          <Chip
            key={f.id}
            active={filter === f.id}
            onClick={() => set({ cat: f.id === 'all' ? null : f.id })}
          >
            {f.label}
          </Chip>
        ))}
      </div>

      <TripAssistant surface="search" />

      <div className={`card ${styles.panel}`}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div className={styles.priceHead}>
            <span style={{ fontWeight: 600 }}>Max contribution</span>
            <span style={{ color: 'var(--color-accent-700)', fontWeight: 700 }}>
              €{maxPrice}
            </span>
          </div>
          <input
            type="range"
            min={200}
            max={ceiling}
            step={20}
            value={maxPrice}
            aria-label="Maximum contribution"
            onChange={(e) => {
              const n = Number(e.target.value);
              set({ max: n === ceiling ? null : n });
            }}
            className={styles.range}
          />
        </div>

        <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Effort</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {EFFORT_OPTS.map((v) => (
              <Chip
                key={v}
                active={effort === v}
                onClick={() => set({ effort: v === 'Any' ? null : v })}
              >
                {v}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.cols}>
        <div>
          <div className={styles.count}>
            {results.length} {results.length === 1 ? 'trip' : 'trips'} found
          </div>

          {results.length === 0 ? (
            <div className="card" style={{ padding: 40, textAlign: 'center' }}>
              <div className={styles.emptyTitle}>No trips match that</div>
              <p style={{ color: 'var(--color-neutral-700)', margin: 0, fontSize: 14 }}>
                Try a broader term, or clear the filters to see everything.
              </p>
            </div>
          ) : (
            <div className={styles.list}>
              {results.map((t) => (
                <article key={t.id} className={`card elev-sm wf-rise ${styles.row}`}>
                  <Link href={routes.trip(t.id)} className={styles.rowLink}>
                    <div className={`washed ${styles.rowMedia}`}>
                      <Photo src={t.img} alt="" />
                    </div>
                    <div className={styles.rowBody}>
                      <div className={styles.rowTags}>
                        <span className={`tag ${t.tagClass}`} style={{ padding: '2px 10px', fontSize: 11 }}>
                          {t.kind}
                        </span>
                        <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>
                          {t.place}
                        </span>
                      </div>
                      <h2 className={styles.rowName}>{t.name}</h2>
                      <p className={styles.rowBlurb}>{t.blurb}</p>
                      <div style={{ fontSize: 13, color: 'var(--color-neutral-700)' }}>
                        {t.spots} · €{prices[t.id]} · {efforts[t.id]}
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className={styles.aside}>
          <div className="card" style={{ padding: 10 }}>
            {points.length > 0 ? (
              <RouteMapLazy key={mapKey} points={points} names={names} height={520} />
            ) : (
              <div className={styles.mapEmpty}>No trips to map</div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
