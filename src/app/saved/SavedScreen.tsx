'use client';

/* Saved trips. Ported from the prototype's `isSaved` block, which showed a
   fixed selection of three. The selection now arrives as props from a Server
   Component read rather than slicing a static import. */

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Trip } from '@/lib/types';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { openTrip, TripMorph } from '@/components/trips/TripMorph';
import { IconBookmark, IconChevronLeft } from '@/components/ui/Icon';
import styles from './SavedScreen.module.css';

export function SavedScreen({ trips: SAVED }: { trips: Trip[] }) {
  const router = useRouter();

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 14 }}
        onClick={() => router.push(routes.discover)}
      >
        <IconChevronLeft size={18} /> Discover
      </button>

      <h1 className={styles.h1}>Saved trips</h1>

      {SAVED.length === 0 ? (
        <div className="card" style={{ padding: 44, textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 20, marginBottom: 6 }}>
            No saved trips yet
          </div>
          <p style={{ color: 'var(--color-neutral-700)', margin: '0 0 16px', fontSize: 14 }}>
            Bookmark trips you’re considering and compare them here.
          </p>
          <Link href={routes.discover} className="btn btn-primary" style={{ alignSelf: 'center' }}>
            Explore trips
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
        {SAVED.map((t) => (
          <article key={t.id} className={styles.card}>
            <Link
              href={routes.trip(t.id)}
              className={styles.link}
              onNavigate={() => openTrip('saved', t)}
            >
              <TripMorph tripId={t.id} list="saved">
                <div className={`washed ${styles.media}`}>
                  <Photo src={t.img} alt="" />
                  <span className={styles.saved}>
                    <IconBookmark
                      size={16}
                      weight="fill"
                      color="var(--color-accent)"
                    />
                  </span>
                </div>
              </TripMorph>
              <div style={{ paddingTop: 12 }}>
                <div style={{ fontSize: 12, color: 'var(--color-neutral-700)', marginBottom: 3 }}>
                  {t.place}
                </div>
                <h3 className={styles.name}>{t.name}</h3>
                <div style={{ fontSize: 14, color: 'var(--color-neutral-700)' }}>{t.spots}</div>
              </div>
            </Link>
          </article>
        ))}
        </div>
      )}
    </main>
  );
}
