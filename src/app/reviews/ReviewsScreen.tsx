'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReviewSetView } from '@/lib/dal/social';
import { routes } from '@/lib/routes';
import { Photo, img } from '@/components/ui/Photo';
import { IconChevronLeft, IconShield } from '@/components/ui/Icon';
import styles from './ReviewsScreen.module.css';

export function ReviewsScreen({
  reviews: REVIEWS,
  trips = [],
  activeTripId = 'turtle',
}: {
  reviews: ReviewSetView;
  trips?: { id: string; name: string }[];
  activeTripId?: string;
}) {
  const router = useRouter();

  return (
    <main className={`st-fade ${styles.main}`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ paddingLeft: 10 }}
          onClick={() => router.push(routes.discover)}
        >
          <IconChevronLeft size={18} /> Back
        </button>
        <span style={{ flex: 1 }} />
        <Link href={`${routes.writeReview}?trip=${activeTripId}`} className="btn btn-primary">
          Write a review
        </Link>
      </div>

      <h1 className={styles.h1}>Reviews &amp; stories</h1>

      {trips.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
          {trips.map((t) => (
            <Link
              key={t.id}
              href={`${routes.reviews}?trip=${t.id}`}
              className={t.id === activeTripId ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ padding: '6px 14px', fontSize: 13 }}
            >
              {t.name}
            </Link>
          ))}
        </div>
      )}

      <div className={`card ${styles.summary}`}>
        <div style={{ textAlign: 'center' }}>
          <div className={styles.avg}>{REVIEWS.avg}</div>
          <div className={styles.stars}>★★★★★</div>
          <div style={{ fontSize: 13, color: 'var(--color-neutral-600)', marginTop: 4 }}>
            {REVIEWS.count} {REVIEWS.count === 1 ? 'review' : 'reviews'}
          </div>
        </div>

        <div className={styles.dist}>
          {REVIEWS.dist.map((d) => (
            <div key={d.star} className={styles.distRow}>
              <span className={styles.distStar}>{d.star} ★</span>
              <span className={styles.track}>
                <span className={styles.bar} style={{ width: `${d.pct}%` }} />
              </span>
              <span className={styles.distPct}>{d.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {REVIEWS.items.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center', marginBottom: 28 }}>
          <p style={{ color: 'var(--color-neutral-600)', margin: 0, fontSize: 14 }}>
            No published reviews for this trip yet.
          </p>
        </div>
      ) : (
        <div className={styles.list}>
          {REVIEWS.items.map((r) => (
            <article key={r.seed} className="card" style={{ padding: 22 }}>
              <div className={styles.reviewHead}>
                <span className={styles.avatar}>{r.initials}</span>
                <div style={{ flex: 1 }}>
                  <b>{r.who}</b>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
                    {r.trip} · {r.when}
                  </div>
                </div>
                <span className={styles.starsSm} aria-label={`${r.rating} out of 5`}>
                  {'★'.repeat(r.rating)}
                </span>
              </div>
              <p className={styles.text}>{r.text}</p>
              {(r.photoUrls?.length > 0 || r.photos > 0) && (
                <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                  {(r.photoUrls?.length > 0
                    ? r.photoUrls
                    : ['a', 'b'].map((s) => img(`${r.seed}${s}`, 200, 150))
                  ).map((url, idx) => (
                    <div key={`${url}-${idx}`} className={`washed ${styles.photo}`}>
                      <Photo src={url} alt="" />
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <div className={styles.cols}>
        <div>
          <h2 className={styles.h2}>Safety &amp; trust</h2>
          <div className={styles.stack}>
            {REVIEWS.safety.map((s) => (
              <div key={s.t} className={`card ${styles.safetyRow}`}>
                <span style={{ color: 'var(--color-accent-2)', flex: 'none', marginTop: 1 }}>
                  <IconShield size={20} />
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{s.t}</div>
                  <p className={styles.safetyText}>{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className={styles.h2}>Common questions</h2>
          <div className={styles.stack}>
            {REVIEWS.faq.map((f) => (
              <div key={f.q} className="card" style={{ padding: '16px 18px' }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 5 }}>{f.q}</div>
                <p className={styles.faqText}>{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
