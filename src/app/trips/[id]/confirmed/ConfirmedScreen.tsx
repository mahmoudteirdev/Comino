'use client';

/* The end of the join flow. Ported from the prototype's `isConfirmed` block. */

import Link from 'next/link';
import type { Trip, TripDetail } from '@/lib/types';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { IconCheck } from '@/components/ui/Icon';
import styles from './ConfirmedScreen.module.css';

export function ConfirmedScreen({
  trip,
  detail,
}: {
  trip: Trip;
  detail: TripDetail | null;
}) {

  return (
    <main className={`st-fade ${styles.main}`}>
      <span className={styles.check}>
        <IconCheck size={40} strokeWidth={3} />
      </span>

      <h1 className={styles.h1}>You’re going!</h1>
      <p className={styles.lede}>
        Your spot on <b>{trip.name}</b> is confirmed. We’ve added you to the group chat and emailed
        your itinerary.
      </p>

      <div className={`card ${styles.card}`}>
        <div className={`washed ${styles.thumb}`}>
          <Photo src={trip.img} alt="" />
        </div>
        <div style={{ flex: 1 }}>
          <div className={styles.name}>{trip.name}</div>
          <div className={styles.meta}>
            {trip.place} · {detail?.dates}
          </div>
        </div>
        <span className="tag tag-accent-2">Deposit paid</span>
      </div>

      <div className={styles.actions}>
        <Link href={routes.discover} className="btn btn-secondary">
          Back to discover
        </Link>
        <Link href={routes.tripLive(trip.id)} className="btn btn-secondary">
          View day-by-day
        </Link>
        <Link href={routes.group(trip.id)} className="btn btn-primary">
          Open group chat
        </Link>
      </div>
    </main>
  );
}
