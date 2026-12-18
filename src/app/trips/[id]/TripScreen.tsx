'use client';

import { useEffect, useState, useSyncExternalStore, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Trip, TripDetail } from '@/lib/types';
import type { TripStanding } from '@/lib/dal/groups';
import type { ReviewSetView } from '@/lib/dal/social';
import type { getTripMeta } from '@/lib/dal/trips';
import { toggleSaveTrip } from '@/lib/actions/social';
import { useCamino } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { TripTerrainLazy } from '@/components/three/TripTerrainLazy';
import type { TerrainStop } from '@/components/three/TripTerrain3D';
import { IconBookmark, IconChevronLeft, IconPlay, IconX } from '@/components/ui/Icon';
import styles from './TripScreen.module.css';

interface TripScreenProps {
  trip: Trip;
  detail: TripDetail | null;
  meta: Awaited<ReturnType<typeof getTripMeta>>;
  gallery: string[];
  reviews: ReviewSetView;
  priceTiers?: { name: string; amount: string; note: string; pct: number }[];
  tripRoutes?: { id: string; name: string; meta: string; desc: string }[];
  stops?: TerrainStop[];
  standing?: TripStanding;
  saved?: boolean;
  viewerReferralCode?: string;
  isGuest?: boolean;
}

export function TripScreen({
  trip,
  detail,
  meta,
  gallery,
  reviews,
  priceTiers = [],
  tripRoutes = [],
  stops = [],
  standing,
  saved = false,
  viewerReferralCode,
  isGuest = false,
}: TripScreenProps) {
  const router = useRouter();
  const { showToast } = useCamino();
  const [, startTransition] = useTransition();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [optimisticSaved, setOptimisticSaved] = useState<boolean | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      window.sessionStorage.setItem('camino:ref', ref);
    }
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex]);

  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => 'https://social-travel-alpha.vercel.app'
  );
  const shareUrl = `${origin}${routes.trip(trip.id)}${viewerReferralCode ? `?ref=${encodeURIComponent(viewerReferralCode)}` : ''}`;

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Invite link copied!');
    } catch {
      showToast('Copy failed — select the link manually');
    }
  }

  const isSaved = optimisticSaved ?? saved;
  const joined = standing === 'member';
  const orgName = meta?.orgName ?? 'Camino Partner';
  const organizerName = meta?.organizerName ?? 'Trip Organizer';
  const organizerInitials = meta?.organizerInitials ?? 'TO';

  async function onToggleSave() {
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
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 16 }}
        onClick={() => router.push(routes.discover)}
      >
        <IconChevronLeft size={18} /> Back to discover
      </button>

      <header className={styles.head}>
        <h1 className={styles.h1}>{trip.name}</h1>
        <span className={`tag ${trip.tagClass}`}>{trip.kind}</span>
        <span className="tag tag-outline">{trip.place}</span>
        <Link
          href={`${routes.reviews}?trip=${trip.id}`}
          className="btn btn-ghost"
          style={{ padding: '6px 12px' }}
        >
          <span className={styles.star}>★</span> {reviews.avg} · {reviews.count} reviews
        </Link>
        <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '6px 12px' }}
            onClick={() => setShareOpen((v) => !v)}
          >
            Share
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '6px 12px' }}
            onClick={onToggleSave}
            aria-pressed={isSaved}
          >
            <IconBookmark
              size={15}
              fill={isSaved ? 'var(--color-accent)' : 'none'}
              stroke={isSaved ? 'var(--color-accent)' : 'currentColor'}
            />
            <span style={{ marginLeft: 6 }}>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </header>

      {shareOpen && (
        <div
          className="card"
          style={{
            padding: 16,
            marginBottom: 18,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Invite friends to {trip.name}</div>
            <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
              Share your personal referral link — previews automatically with a live trip card.
            </div>
          </div>
          <input
            readOnly
            className="input"
            aria-label="Referral share link"
            value={shareUrl}
            style={{ maxWidth: 290, fontSize: 12 }}
            onClick={(e) => e.currentTarget.select()}
          />
          <button type="button" className="btn btn-primary" onClick={copyShareLink}>
            Copy link
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Join me on ${trip.name} in ${trip.place}: ${shareUrl}`)}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
          >
            WhatsApp
          </a>
        </div>
      )}

      <div className={styles.gallery}>
        <button
          type="button"
          className={`washed ${styles.gMain}`}
          style={{ border: 'none', padding: 0, cursor: 'pointer' }}
          onClick={() => setLightboxIndex(0)}
          aria-label="Open trip photo gallery"
        >
          <Photo src={gallery[0] ?? trip.img} alt={`${trip.name} — main photo`} priority />
        </button>
        {[1, 2, 3, 4].map((idx) => (
          <button
            key={idx}
            type="button"
            className={`washed ${styles.gCell}`}
            style={{ border: 'none', padding: 0, cursor: 'pointer' }}
            onClick={() => setLightboxIndex(idx)}
            aria-label={`View photo ${idx + 1}`}
          >
            <Photo src={gallery[idx] ?? trip.img} alt="" />
            {idx === 2 && (
              <span className={styles.playWrap}>
                <span className={styles.play}>
                  <IconPlay size={18} />
                </span>
              </span>
            )}
            {idx === 4 && <span className={styles.more}>View all</span>}
          </button>
        ))}
      </div>

      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Trip photos"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 300,
            background: 'rgba(15, 14, 12, 0.85)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            style={{ maxWidth: 920, width: '100%', position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="btn btn-secondary"
              style={{ position: 'absolute', top: 12, right: 12, zIndex: 2 }}
              onClick={() => setLightboxIndex(null)}
              aria-label="Close gallery"
            >
              <IconX size={18} />
            </button>
            <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', maxHeight: '72vh' }}>
              <Photo
                src={gallery[lightboxIndex] ?? trip.img}
                alt={`${trip.name} photo ${lightboxIndex + 1}`}
              />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
              {gallery.map((g, i) => (
                <button
                  key={`${g}-${i}`}
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  style={{
                    width: 64,
                    height: 48,
                    padding: 0,
                    borderRadius: 8,
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: i === lightboxIndex ? '2px solid var(--color-accent)' : '2px solid transparent',
                  }}
                >
                  <Photo src={g} alt="" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className={styles.cols}>
        <div>
          <h2 className={styles.h2}>About this trip</h2>
          <p className={styles.body}>{detail?.about1 ?? trip.blurb}</p>
          {detail?.about2 && (
            <p className={styles.body} style={{ marginBottom: 30 }}>
              {detail.about2}
            </p>
          )}

          {stops.length > 0 && (
            <div style={{ marginBottom: 30 }}>
              <h2 className={styles.h2} style={{ marginBottom: 12 }}>
                3D route terrain
              </h2>
              <TripTerrainLazy tripId={trip.id} tripName={trip.name} stops={stops} height={360} />
            </div>
          )}

          {detail && detail.itinerary.length > 0 && (
            <>
              <h2 className={styles.h2} style={{ marginBottom: 16 }}>
                Itinerary
              </h2>
              <div className={styles.stack}>
                {detail.itinerary.map((d) => (
                  <div key={d.day} className={`card ${styles.dayCard}`}>
                    <span className="tag tag-accent" style={{ whiteSpace: 'nowrap', marginTop: 2 }}>
                      {d.day}
                    </span>
                    <div>
                      <h3 className={styles.dayTitle}>{d.title}</h3>
                      <p className={styles.dayBody}>{d.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tripRoutes.length > 0 && (
            <>
              <h2 className={styles.h2} style={{ marginTop: 28, marginBottom: 14 }}>
                Route options
              </h2>
              <div className={styles.stack} style={{ marginBottom: 28 }}>
                {tripRoutes.map((r) => (
                  <div key={r.id} className="card" style={{ padding: 16 }}>
                    <div style={{ fontWeight: 700, marginBottom: 2 }}>{r.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-neutral-600)', marginBottom: 6 }}>
                      {r.meta}
                    </div>
                    <div style={{ fontSize: 14, color: 'var(--color-neutral-700)' }}>{r.desc}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {priceTiers.length > 0 && (
            <>
              <h2 className={styles.h2} style={{ marginTop: 12, marginBottom: 14 }}>
                Where your contribution goes
              </h2>
              <div className="card" style={{ padding: 18, marginBottom: 28, display: 'grid', gap: 10 }}>
                {priceTiers.map((tier) => (
                  <div key={tier.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                      <span>{tier.name}</span>
                      <span>
                        {tier.amount} ({tier.pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: 7,
                        borderRadius: 999,
                        background: 'var(--color-neutral-100)',
                        overflow: 'hidden',
                        marginTop: 5,
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(100, Math.max(0, tier.pct))}%`,
                          height: '100%',
                          background: 'var(--color-accent)',
                          borderRadius: 999,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className={styles.reviewHead}>
            <h2 className={styles.h2} style={{ margin: 0 }}>
              <span className={styles.star}>★</span>
              {reviews.avg}
            </h2>
            <span style={{ color: 'var(--color-neutral-600)' }}>
              from {reviews.count} {reviews.count === 1 ? 'traveller' : 'travellers'}
            </span>
            <span style={{ flex: 1 }} />
            <Link
              href={`${routes.reviews}?trip=${trip.id}`}
              className="btn btn-ghost"
              style={{ padding: '6px 12px' }}
            >
              Read all reviews →
            </Link>
          </div>

          {reviews.items.length === 0 ? (
            <div className="card" style={{ padding: 20, color: 'var(--color-neutral-600)', fontSize: 14 }}>
              No published reviews for this trip yet.
            </div>
          ) : (
            <div className={styles.stack}>
              {reviews.items.slice(0, 2).map((r) => (
                <article key={r.seed} className={`card ${styles.review}`}>
                  <div className={styles.reviewTop}>
                    <span className={styles.reviewAvatar}>{r.initials}</span>
                    <b style={{ fontSize: 14, flex: 1 }}>{r.who}</b>
                    <span className={styles.stars} aria-label={`${r.rating} out of 5`}>
                      {'★'.repeat(r.rating)}
                    </span>
                  </div>
                  <p className={styles.reviewText}>{r.text}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className={styles.aside}>
          <div className={`card elev-md ${styles.book}`}>
            <div className={styles.dates}>{detail?.dates ?? 'Dates TBC'}</div>
            <dl className={styles.facts}>
              <div className={styles.fact}>
                <dt>Contribution</dt>
                <dd>{detail?.cost ?? '—'}</dd>
              </div>
              <div className={styles.fact}>
                <dt>Effort</dt>
                <dd>{detail?.effort ?? 'Moderate'}</dd>
              </div>
              <div className={styles.fact}>
                <dt>Ages</dt>
                <dd>{detail?.ages ?? '18+'}</dd>
              </div>
              <div className={styles.fact}>
                <dt>Spots left</dt>
                <dd>{trip.spots}</dd>
              </div>
            </dl>

            {joined ? (
              <Link href={routes.group(trip.id)} className="btn btn-primary btn-block">
                You’re in — open group
              </Link>
            ) : isGuest ? (
              <Link
                href={`${routes.login}?redirectTo=${encodeURIComponent(routes.tripRequest(trip.id))}`}
                className="btn btn-primary btn-block"
              >
                Sign in to request spot
              </Link>
            ) : (
              <Link
                href={routes.tripRequest(trip.id)}
                className="btn btn-primary btn-block"
              >
                {standing === 'pending'
                  ? 'Request pending'
                  : standing === 'approved'
                    ? 'Confirm & pay deposit'
                    : 'Request to join'}
              </Link>
            )}

            <p className={styles.note}>An organizer reviews every request within 48h.</p>
          </div>

          <div className={`card ${styles.organizer}`}>
            <span className={styles.orgAvatar}>{organizerInitials}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>{organizerName}</div>
              <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>
                {meta?.orgId ? (
                  <Link href={routes.ngo(meta.orgId)} style={{ color: 'inherit', textDecoration: 'underline' }}>
                    {orgName}
                  </Link>
                ) : (
                  orgName
                )}{' '}
                · Organizer
              </div>
            </div>
            <Link
              href={
                isGuest
                  ? `${routes.login}?redirectTo=${encodeURIComponent(
                      meta?.organizerName ? routes.dm(meta.organizerName) : routes.messages
                    )}`
                  : meta?.organizerName
                    ? routes.dm(meta.organizerName)
                    : routes.messages
              }
              className="btn btn-secondary"
              style={{ padding: '8px 12px' }}
            >
              Message
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
