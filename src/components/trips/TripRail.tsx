'use client';

/* The horizontal snap rails on Discover — "Starting soon", "Near you", "Saved".
   Same card in each, differing only by the badge in the top corner. */

import { useId } from 'react';
import Link from 'next/link';
import type { Trip } from '@/lib/types';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { IconBookmark } from '@/components/ui/Icon';
import { openTrip, TripMorph } from './TripMorph';
import styles from './TripRail.module.css';

export interface RailItem {
  trip: Trip;
  /** Text badge shown top-left, e.g. "Starts in 9 days" or "12 km from Lisbon". */
  badge?: string;
  badgeClass?: string;
  /** Shows the saved bookmark in the top-right instead of a text badge. */
  saved?: boolean;
}

export function TripRail({ items, width = 300 }: { items: RailItem[]; width?: number }) {
  const list = useId();

  return (
    <div className={styles.rail}>
      {items.map(({ trip, badge, badgeClass = 'tag-accent', saved }) => (
        <article key={trip.id} className={styles.card} style={{ flexBasis: width }}>
          <Link
            href={routes.trip(trip.id)}
            className={styles.link}
            onNavigate={() => openTrip(list, trip)}
          >
            <TripMorph tripId={trip.id} list={list}>
              <div className={`washed ${styles.media}`} style={{ height: width >= 300 ? 150 : 130 }}>
                <Photo src={trip.img} alt={`${trip.place} — ${trip.name}`} />
                {badge && <span className={`tag ${badgeClass} ${styles.badge}`}>{badge}</span>}
                {saved && (
                  <span className={styles.saved}>
                    <IconBookmark
                      size={16}
                      weight="fill"
                      color="var(--color-accent)"
                    />
                  </span>
                )}
              </div>
            </TripMorph>
            <div className={styles.body}>
              <div className={styles.place}>{trip.place}</div>
              <h3 className={styles.title}>{trip.name}</h3>
              <div className={styles.spots}>{trip.spots}</div>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
