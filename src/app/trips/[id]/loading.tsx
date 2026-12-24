'use client';

import { useState } from 'react';
import { PageLoading } from '@/components/shell/PageLoading';
import { getOpeningTrip, TripMorph } from '@/components/trips/TripMorph';
import { IconChevronLeft } from '@/components/ui/Icon';
import { Photo } from '@/components/ui/Photo';
import styles from './TripScreen.module.css';

/* Coming from a trip card, the name and photo are already known, so they are
   placed where TripScreen will put them while the rest streams in. */
export default function TripLoading() {
  const [trip] = useState(getOpeningTrip);
  if (!trip) return <PageLoading />;

  return (
    <main className={styles.main} aria-busy="true" aria-label="Loading">
      <div
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 16, visibility: 'hidden' }}
      >
        <IconChevronLeft size={18} /> Back to discover
      </div>
      <div className={styles.head}>
        <div className={styles.headText}>
          <h1 className={styles.h1}>{trip.name}</h1>
          <div className={styles.headMeta}>
            {trip.kind} · {trip.place}
            {/* Holds the rating's space so the photo does not shift when it loads. */}
            <span style={{ visibility: 'hidden' }}> · ★ 4.9 (99 reviews)</span>
          </div>
        </div>
        <div className="btn btn-secondary" style={{ visibility: 'hidden' }}>
          Share
        </div>
      </div>
      <div className={styles.gallery}>
        <TripMorph tripId={trip.id}>
          <div className={`washed ${styles.gMain}`}>
            <Photo src={trip.img} alt="" priority />
          </div>
        </TripMorph>
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={`wf-skel ${styles.gCell}`} />
        ))}
      </div>
    </main>
  );
}
