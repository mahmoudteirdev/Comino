'use client';

/* The trip card used across Discover and Search. */

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Trip } from '@/lib/types';
import type { TripStanding } from '@/lib/dal/groups';
import { toggleSaveTrip } from '@/lib/actions/social';
import { useCaminoActions } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { IconBookmark } from '@/components/ui/Icon';
import { openTrip, TripMorph } from './TripMorph';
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
  priority = false,
}: {
  trip: Trip;
  standing?: TripStanding;
  saved?: boolean;
  isGuest?: boolean;
  /** Load the photo first: for the card visible on arrival. */
  priority?: boolean;
}) {
  const router = useRouter();
  const { showToast } = useCaminoActions();
  const [, startTransition] = useTransition();
  const [optimisticSaved, setOptimisticSaved] = useState<boolean | null>(null);
  const isSaved = optimisticSaved ?? saved;

  async function onToggleSave(e: React.MouseEvent) {
    e.stopPropagation();
    if (isGuest) {
      router.push(
        `${routes.login}?redirectTo=${encodeURIComponent(routes.trip(trip.id))}&reason=save`
      );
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
      className={styles.card}
      onClick={() => {
        openTrip('grid', trip);
        router.push(routes.trip(trip.id));
      }}
    >
      <TripMorph tripId={trip.id} list="grid">
        <div className={`washed ${styles.media}`}>
          <Photo src={trip.img} alt={`${trip.place} — ${trip.name}`} priority={priority} />
          <span className={`tag ${trip.tagClass} ${styles.kind}`}>{trip.kind}</span>
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove from saved' : 'Save trip'}
            aria-pressed={isSaved}
            className={`${styles.save} ${optimisticSaved ? 'pop' : ''}`}
          >
            <IconBookmark
              size={15}
              weight={isSaved ? 'fill' : 'bold'}
              color={isSaved ? 'var(--color-accent)' : 'var(--color-neutral-700)'}
            />
          </button>
        </div>
      </TripMorph>

      <div className={styles.body}>
        <div className={styles.place}>{trip.place}</div>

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
            onClick={(e) => e.stopPropagation()}
          >
            {ctaLabel(standing)}
          </Link>
        </div>
      </div>
    </article>
  );
}
