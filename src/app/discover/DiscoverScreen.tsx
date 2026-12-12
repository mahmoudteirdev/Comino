'use client';

/* Home / Discover. Ported from the prototype's `isHome` block. */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Trip } from '@/lib/types';
import { FILTERS } from '@/lib/content';
import { STATS, TESTIMONIALS } from '@/lib/content';
import type { TripStanding } from '@/lib/dal/groups';
import { useUrlState } from '@/lib/url-state';
import { routes } from '@/lib/routes';
import { TripCard } from '@/components/trips/TripCard';
import { TripRail } from '@/components/trips/TripRail';
import { Photo, img } from '@/components/ui/Photo';
import { IconSearch } from '@/components/ui/Icon';
import styles from './DiscoverScreen.module.css';

/* The prototype hard-codes these rail selections and their badges. */
const SOON_LABELS = [
  'Starts in 9 days',
  'Starts in 3 weeks',
  'Starts in 5 weeks',
  'Starts in 6 weeks',
];
const NEAR_LABELS = ['12 km from Lisbon', '4 km from Lisbon'];

interface DiscoverScreenProps {
  trips: Trip[];
  standings: Record<string, TripStanding>;
  savedTrips: Trip[];
  savedIds: string[];
  userHome: string;
  isGuest?: boolean;
}

export function DiscoverScreen({
  trips,
  standings,
  savedTrips,
  savedIds,
  userHome,
  isGuest = false,
}: DiscoverScreenProps) {
  const savedSet = new Set(savedIds);
  const { get, set } = useUrlState();
  const router = useRouter();
  const [searchDraft, setSearchDraft] = useState('');
  const filter = get('cat', 'all');

  const shownTrips =
    filter === 'all' ? trips : trips.filter((t) => t.cats.includes(filter));

  const soon = trips.slice(0, 4).map((trip, i) => ({ trip, badge: SOON_LABELS[i] }));
  const cityToken = userHome.split(',')[0]?.trim().toLowerCase() ?? '';
  const homeMatches = cityToken
    ? trips.filter(
        (t) =>
          t.place.toLowerCase().includes(cityToken) ||
          (cityToken === 'lisbon' && t.place.toLowerCase().includes('portugal'))
      )
    : [];
  const nearSource = homeMatches.length > 0 ? homeMatches : [trips[2], trips[5]].filter(Boolean);
  const nearYou = nearSource.map((trip, i) => ({
    trip,
    badge: NEAR_LABELS[i] ?? trip.place,
    badgeClass: 'tag-neutral',
  }));
  const saved = savedTrips.map((trip) => ({ trip, saved: true }));

  return (
    <main className={`st-fade ${styles.main}`}>
      <section className={styles.hero}>
        <div>
          <span className="tag tag-accent-2" style={{ marginBottom: 16, display: 'inline-block' }}>
            Volunteer &amp; group travel
          </span>
          <h1 className={styles.h1}>
            Travel together.
            <br />
            Leave it better.
          </h1>
          <p className={styles.lede}>
            Join a small group, pick your route together, and spend two weeks doing something that
            matters.
          </p>

          <form
            className={styles.searchRow}
            onSubmit={(e) => {
              e.preventDefault();
              const q = searchDraft.trim();
              router.push(q ? `${routes.search}?q=${encodeURIComponent(q)}` : routes.search);
            }}
          >
            <div className={`input ${styles.searchField}`}>
              <IconSearch size={18} stroke="var(--color-neutral-500)" />
              <input
                className={styles.searchInput}
                placeholder="Where do you want to help?"
                aria-label="Where do you want to help?"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </form>
        </div>

        <div className={`washed ${styles.heroMedia}`}>
          <Photo src={img('hero', 900, 680)} alt="Volunteers on a coastal trip at sunrise" />
        </div>
      </section>

      <div className={styles.sectionHead}>
        <h2 className={styles.h2}>Open groups looking for you</h2>
        <div className={styles.filters} role="group" aria-label="Filter trips">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => set({ cat: f.id === 'all' ? null : f.id })}
                className={active ? styles.chipOn : styles.chipOff}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={`wf-grid ${styles.grid}`}>
        {shownTrips.map((trip) => (
          <TripCard
            key={trip.id}
            trip={trip}
            standing={standings[trip.id]}
            saved={savedSet.has(trip.id)}
            isGuest={isGuest}
          />
        ))}
      </div>

      <section className={styles.section}>
        <div className={styles.railHead}>
          <h2 className={styles.h2}>Starting soon</h2>
          <span className={styles.railNote}>Groups still taking requests</span>
        </div>
        <TripRail items={soon} width={240} />
      </section>

      <section className={styles.section}>
        <div className={styles.railHead}>
          <h2 className={styles.h2}>Near you</h2>
          <span className={styles.railNote}>Based in {userHome.split(',')[0] || 'your area'}</span>
        </div>
        <TripRail items={nearYou} />
      </section>

      {saved.length > 0 && (
        <section className={styles.section}>
          <div className={styles.railHead}>
            <h2 className={styles.h2}>Saved</h2>
            <Link href={routes.saved} className="btn btn-ghost" style={{ padding: '6px 12px' }}>
              See all →
            </Link>
          </div>
          <TripRail items={saved} />
        </section>
      )}

      <section className={styles.proof}>
        <div className={styles.stats}>
          {STATS.map((s) => (
            <div key={s.l}>
              <div className={styles.statN}>{s.n}</div>
              <div className={styles.statL}>{s.l}</div>
            </div>
          ))}
        </div>
        <div className={styles.quotes}>
          {TESTIMONIALS.map((t) => (
            <figure key={t.seed} className={styles.quote}>
              <blockquote className={styles.quoteText}>“{t.q}”</blockquote>
              <figcaption className={styles.quoteWho}>
                <span className={styles.quoteAvatar}>
                  <Photo src={img(t.seed, 80, 80)} alt="" />
                </span>
                <div style={{ fontSize: 13 }}>
                  <b>{t.who}</b>
                  <div style={{ opacity: 0.8 }}>{t.trip}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
}
