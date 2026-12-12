'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Trip } from '@/lib/types';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { IconChevronLeft } from '@/components/ui/Icon';
import styles from './RecapScreen.module.css';

function IconShare() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6, verticalAlign: -2 }} aria-hidden>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}

export function RecapScreen({
  trip,
  days,
  friendsCount,
  photos,
  nextTrip,
}: {
  trip: Trip;
  days: number;
  friendsCount: number;
  photos: string[];
  nextTrip: Trip | null;
}) {
  const router = useRouter();

  const figures = [
    { n: String(days), l: 'days on the trail' },
    { n: `${days * 2}`, l: 'volunteer shifts' },
    { n: String(friendsCount), l: 'new friends' },
    { n: trip.kind, l: trip.place.split(',').pop()?.trim() || trip.place },
  ];

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 14 }}
        onClick={() => router.push(routes.profile)}
      >
        <IconChevronLeft size={18} /> Profile
      </button>

      <div className={`card elev-md ${styles.hero}`}>
        <div className={`washed ${styles.heroMedia}`}>
          <Photo src={trip.img} alt={trip.name} />
          <div className={styles.heroOverlay}>
            <div className={styles.kicker}>Trip recap</div>
            <div className={styles.heroTitle}>{trip.name}</div>
          </div>
        </div>
        <div className={styles.figures}>
          {figures.map((f) => (
            <div key={f.l}>
              <div className={styles.fig}>{f.n}</div>
              <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{f.l}</div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.cols}>
        <div>
          <h2 className={styles.h2}>Your photos</h2>
          <div className={styles.photos}>
            {photos.map((url, idx) => (
              <div key={`${url}-${idx}`} className={`washed ${styles.photo}`}>
                <Photo src={url} alt="" />
              </div>
            ))}
          </div>
        </div>

        <aside className={styles.aside}>
          <div className={`card ${styles.cta}`}>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: 18, marginBottom: 4 }}>
              Loved it?
            </div>
            <p style={{ fontSize: 13, color: 'var(--color-neutral-700)', margin: '0 0 12px' }}>
              Leave a review to help the next group.
            </p>
            <Link href={`${routes.writeReview}?trip=${trip.id}`} className="btn btn-primary btn-block">
              Write a review
            </Link>
          </div>

          {nextTrip && (
            <div className="card" style={{ padding: 20 }}>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>Ready for the next one?</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className={`washed ${styles.nextThumb}`}>
                  <Photo src={nextTrip.img} alt="" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{nextTrip.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
                    {nextTrip.place} · {nextTrip.spots}
                  </div>
                </div>
              </div>
              <Link
                href={routes.trip(nextTrip.id)}
                className="btn btn-secondary btn-block"
                style={{ marginTop: 12 }}
              >
                View trip
              </Link>
            </div>
          )}

          <Link href={routes.impact} className="btn btn-ghost btn-block">
            <IconShare />
            Share impact card
          </Link>
        </aside>
      </div>
    </main>
  );
}
