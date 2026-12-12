'use client';

/* The trip card used across Discover and Search. */

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Trip } from '@/lib/types';
import type { TripStanding } from '@/lib/dal/groups';
import { toggleSaveTrip } from '@/lib/actions/social';
import { useCamino } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { IconBookmark, IconMapPin } from '@/components/ui/Icon';
import styles from './TripCard.module.css';

function ctaLabel(standing: TripStanding | undefined): string {
  switch (standing) {
    case 'member':
      return 'Joined ✓';
    case 'pending':
      return 'Requested';
    case 'approved':
      return 'Pay deposit';
    default:
      return 'Request';
  }
}

export function TripCard({
  trip,
  standing,
  saved = false,
  isGuest = false,
}: {
  trip: Trip;
  standing?: TripStanding;
  saved?: boolean;
  isGuest?: boolean;
}) {
  const router = useRouter();
  const { showToast } = useCamino();
  const [, startTransition] = useTransition();
  const [optimisticSaved, setOptimisticSaved] = useState<boolean | null>(null);
  const isSaved = optimisticSaved ?? saved;

  async function onToggleSave(e: React.MouseEvent) {
    e.stopPropagation();
    if (isGuest) {
      showToast('Sign in to save trips to your list');
      router.push(`${routes.login}?redirectTo=${encodeURIComponent(routes.trip(trip.id))}`);
      return;
    }
    const next = !isSaved;
    setOptimisticSaved(next);
    const res = await toggleSaveTrip({ tripId: trip.id });
    if (!res.ok) {
      setOptimisticSaved(null);
      showToast(res.error);
      return;
    }
    showToast(next ? 'Saved to your trips' : 'Removed from saved');
    startTransition(() => router.refresh());
  }

  return (
    <article
      className={`card elev-sm ${styles.card}`}
      onClick={() => router.push(routes.trip(trip.id))}
    >
      <div className={`washed ${styles.media}`}>
        <Photo src={trip.img} alt={`${trip.place} — ${trip.name}`} />
        <span className={`tag ${trip.tagClass} ${styles.kind}`}>{trip.kind}</span>
        <button
          type="button"
          onClick={onToggleSave}
          aria-label={isSaved ? 'Remove from saved' : 'Save trip'}
          aria-pressed={isSaved}
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 32,
            height: 32,
            borderRadius: 999,
            border: 'none',
            background: 'rgba(255, 255, 255, 0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.14)',
          }}
        >
          <IconBookmark
            size={15}
            strokeWidth={2.2}
            fill={isSaved ? 'var(--color-accent)' : 'none'}
            stroke={isSaved ? 'var(--color-accent)' : 'var(--color-neutral-700)'}
          />
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.place}>
          <IconMapPin size={14} />
          {trip.place}
        </div>

        <h3 className={styles.title}>
          <Link href={routes.trip(trip.id)} className={styles.titleLink}>
            {trip.name}
          </Link>
        </h3>

        <p className={styles.blurb}>{trip.blurb}</p>

        <div className={styles.footer}>
          <span className={styles.faces}>
            {trip.faces.map((face) => (
              <span key={face} className={styles.face}>
                {face}
              </span>
            ))}
          </span>
          <span className={styles.spots}>{trip.spots}</span>
          <Link
            href={standing === 'member' ? routes.group(trip.id) : routes.tripRequest(trip.id)}
            className="btn btn-secondary"
            style={{ padding: '7px 14px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {ctaLabel(standing)}
          </Link>
        </div>
      </div>
    </article>
  );
}
