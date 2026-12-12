import type { Metadata } from 'next';
import Link from 'next/link';
import { getTrips } from '@/lib/dal/trips';
import { STATS, TESTIMONIALS } from '@/lib/content';
import { routes } from '@/lib/routes';
import { Photo, img } from '@/components/ui/Photo';
import { IconSearch, IconShield, IconUsers } from '@/components/ui/Icon';
import { ChromeOff } from '@/components/shell/ChromeOff';
import styles from './Landing.module.css';

export const metadata: Metadata = {
  title: 'Camino — travel together, leave it better',
  description:
    'Join a small group, choose your route together, and spend two weeks doing something that matters — with a verified local partner.',
};

const FEATURES = [
  {
    Icon: IconSearch,
    sage: false,
    title: 'Trips with a purpose',
    body: 'Conservation, teaching, trail-building and more — vetted projects that genuinely need hands.',
  },
  {
    Icon: IconUsers,
    sage: true,
    title: 'Small, real groups',
    body: 'Capped at 12. Chat, plan the route, and split costs together — before you even land.',
  },
  {
    Icon: IconShield,
    sage: false,
    title: 'Verified & safe',
    body: 'Every partner is audited in person, with 24/7 in-country support and refundable deposits.',
  },
];

/* Marketing landing. Server component; the three featured trips are read from
   the catalogue (prerendered at build), the rest is authored copy. */
export default async function LandingPage() {
  const featured = (await getTrips()).slice(0, 3);

  return (
    <main className="st-fade">
      <ChromeOff />
      <section className={styles.hero}>
        <div>
          <span className="tag tag-accent-2" style={{ marginBottom: 18, display: 'inline-block' }}>
            Volunteer &amp; group travel
          </span>
          <h1 className={styles.h1}>
            Travel together.
            <br />
            Leave it better.
          </h1>
          <p className={styles.lede}>
            Join a small group, choose your route together, and spend two weeks doing something that
            matters — with a verified local partner.
          </p>
          <div className={styles.ctas}>
            <Link href={routes.signup} className={`btn btn-primary ${styles.bigBtn}`}>
              Get started
            </Link>
            <Link href={routes.login} className={`btn btn-secondary ${styles.bigBtn}`}>
              Sign in
            </Link>
          </div>
          <div className={styles.social}>
            <span style={{ display: 'flex' }}>
              <span className={styles.dot1} />
              <span className={styles.dot2} />
              <span className={styles.dot3} />
            </span>
            <span>
              <span style={{ color: 'var(--color-accent)', letterSpacing: 1 }}>★</span> 4.9 · loved
              by 12,000 travellers
            </span>
          </div>
        </div>

        <div className={`washed ${styles.heroMedia}`}>
          <Photo src={img('hero', 900, 680)} alt="" />
        </div>
      </section>

      <section className={styles.features}>
        <div className={styles.featureGrid}>
          {FEATURES.map((f) => (
            <div key={f.title} className="card" style={{ padding: 26 }}>
              <span className={f.sage ? styles.featIconSage : styles.featIconClay}>
                <f.Icon size={22} strokeWidth={2.5} />
              </span>
              <h2 className={styles.featTitle}>{f.title}</h2>
              <p className={styles.featBody}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.loved}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 18 }}>
          <h2 className={styles.h2}>Trips people love</h2>
          <Link href={routes.signup} className="btn btn-ghost">
            See all →
          </Link>
        </div>
        <div className={styles.tripGrid}>
          {featured.map((t) => (
            <article key={t.id} className={`card elev-sm ${styles.tripCard}`}>
              <Link href={routes.signup} className={styles.tripLink}>
                <div className={`washed ${styles.tripMedia}`}>
                  <Photo src={t.img} alt="" />
                  <span className={`tag ${t.tagClass} ${styles.tripTag}`}>{t.kind}</span>
                </div>
                <div style={{ padding: '16px 18px' }}>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-600)', marginBottom: 3 }}>
                    {t.place}
                  </div>
                  <h3 className={styles.tripName}>{t.name}</h3>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.proof}>
        <div className={styles.proofInner}>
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
                <figcaption style={{ fontSize: 13 }}>
                  <b>{t.who}</b> · {t.trip}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.closer}>
        <h2 className={styles.closerH2}>
          Your next trip could
          <br />
          actually mean something.
        </h2>
        <p style={{ color: 'var(--color-neutral-700)', fontSize: 17, margin: '0 0 26px' }}>
          Create an account and browse groups leaving in the next few weeks.
        </p>
        <div className={styles.closerCtas}>
          <Link href={routes.signup} className={`btn btn-primary ${styles.bigBtn}`}>
            Get started free
          </Link>
          <Link href={routes.howItWorks} className={`btn btn-secondary ${styles.bigBtn}`}>
            How it works
          </Link>
        </div>
      </section>
    </main>
  );
}
