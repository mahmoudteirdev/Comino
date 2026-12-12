'use client';

/* The sticky trip card beside the request form. */

import type { Trip, TripDetail } from '@/lib/types';
import { Photo } from '@/components/ui/Photo';
import styles from './TripSummaryAside.module.css';

export function TripSummaryAside({ trip, detail }: { trip: Trip; detail: TripDetail | null }) {
  return (
    <aside className={`card ${styles.aside}`}>
      <div className={`washed ${styles.media}`}>
        <Photo src={trip.img} alt="" />
      </div>
      <div className={styles.body}>
        <span className={`tag ${trip.tagClass}`} style={{ marginBottom: 8, display: 'inline-block' }}>
          {trip.kind}
        </span>
        <div className={styles.name}>{trip.name}</div>
        <div className={styles.meta}>
          {trip.place} · {detail?.dates}
        </div>
        <div className={styles.row}>
          <span style={{ color: 'var(--color-neutral-600)' }}>Contribution</span>
          <b>{detail?.cost}</b>
        </div>
      </div>
    </aside>
  );
}
