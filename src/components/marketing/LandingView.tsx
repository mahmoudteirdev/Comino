import Link from 'next/link';
import { getAtlasTree, getContinents } from '@/lib/dal/atlas';
import { getTrips } from '@/lib/dal/trips';
import { COORDS, STATS, TESTIMONIALS } from '@/lib/content';
import { routes } from '@/lib/routes';
import { Photo, img } from '@/components/ui/Photo';
import { buildGlobePins } from '@/components/three/globe-pins';
import { LandingGlobeBanner } from './LandingGlobeBanner';
import { HeroQuickSearch } from './HeroQuickSearch';
import styles from '@/app/landing/Landing.module.css';

/* Crisp duotone feature badges styled in Camino's warm terracotta & sage palette. */
function IconPurpose() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="10.5" fill="#FFE1D0" stroke="#B2622D" strokeWidth="2" />
      <ellipse cx="14" cy="14" rx="5" ry="10.5" stroke="#B2622D" strokeWidth="1.6" />
      <path d="M4 14h20" stroke="#B2622D" strokeWidth="1.6" />
      <path d="M17.2 10.8 15.1 15.1 10.8 17.2 12.9 12.9Z" fill="#C67139" stroke="#8C491A" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

function IconSmallGroups() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="9" cy="10.5" r="3" fill="#CCDBB2" stroke="#56633F" strokeWidth="1.8" />
      <circle cx="19" cy="10.5" r="3" fill="#CCDBB2" stroke="#56633F" strokeWidth="1.8" />
      <circle cx="14" cy="9" r="3.6" fill="#7A8A5E" stroke="#3D472B" strokeWidth="1.8" />
      <path
        d="M4.5 22c0-2.8 2-4.8 4.5-4.8M23.5 22c0-2.8-2-4.8-4.5-4.8"
        stroke="#56633F"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M8 22.5c0-3.3 2.7-5.7 6-5.7s6 2.4 6 5.7"
        fill="#E1EECC"
        stroke="#3D472B"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconVerifiedSafe() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M14 3.5 22.5 6.8v6.7c0 5.6-3.6 9.9-8.5 11.4C9.1 23.4 5.5 19.1 5.5 13.5V6.8L14 3.5Z"
        fill="#FFE1D0"
        stroke="#B2622D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M10.4 14.3 12.9 16.8 18 11.5"
        stroke="#8C491A"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const FEATURES = [
  {
    Icon: IconPurpose,
    sage: false,
    title: 'Trips with a purpose',
    body: 'Conservation, teaching, trail-building and more: vetted projects that genuinely need hands.',
  },
  {
    Icon: IconSmallGroups,
    sage: true,
    title: 'Small, real groups',
    body: 'Capped at 12. Chat, plan the route, and split costs together before you even land.',
  },
  {
    Icon: IconVerifiedSafe,
    sage: false,
    title: 'Verified & safe',
    body: 'Every partner is audited in person, with 24/7 in-country support and refundable deposits.',
  },
];

const HERO_AVATARS = [
  { seed: 'dana', alt: 'Dana, volunteer traveller' },
  { seed: 'marta', alt: 'Marta, trip leader' },
  { seed: 'priya', alt: 'Priya, volunteer traveller' },
];

/* Shared marketing landing view rendered on `/` for guests and `/landing`. */
export async function LandingView() {
  const [allTrips, continents, atlas] = await Promise.all([
    getTrips(),
    getContinents(),
    getAtlasTree(),
  ]);
  const featured = allTrips.slice(0, 6);
  const globePins = buildGlobePins(atlas, allTrips, COORDS);
  const cityCount = Object.keys(atlas.cityCoordsById).length;
  const tripCount = globePins.filter((p) => p.kind === 'trip').length;

  return (
    <main className="st-fade">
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
            matters with a verified local partner.
          </p>

          <HeroQuickSearch />

          <div className={styles.ctas}>
            <Link href={routes.discover} className={`btn btn-primary ${styles.bigBtn}`}>
              Browse open trips
            </Link>
            <Link href={routes.signup} className={`btn btn-secondary ${styles.bigBtn}`}>
              Get started free
            </Link>
          </div>
          <div className={styles.social}>
            <span className={styles.avatarStack}>
              {HERO_AVATARS.map((a, i) => (
                <span key={a.seed} className={styles.avatarDot} style={{ zIndex: 3 - i }}>
                  <Photo src={img(a.seed, 120, 120)} alt={a.alt} priority />
                </span>
              ))}
            </span>
            <span>
              <span style={{ color: 'var(--color-accent)', letterSpacing: 1 }}>★</span> 4.9 · loved
              by 12,000 travellers
            </span>
          </div>
        </div>

        <div className={`washed ${styles.heroMedia}`}>
          <Photo
            src={img('hero', 900, 680)}
            alt="Volunteers walking along a sunrise coastline"
            priority
          />
        </div>
      </section>

      <section className={styles.features}>
        <div className={styles.featureGrid}>
          {FEATURES.map((f) => (
            <div key={f.title} className="card" style={{ padding: 26 }}>
              <span className={f.sage ? styles.featIconSage : styles.featIconClay}>
                <f.Icon />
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
          <Link href={routes.discover} className="btn btn-ghost">
            See all <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className={styles.tripGrid}>
          {featured.map((t) => (
            <article key={t.id} className={`card elev-sm ${styles.tripCard}`}>
              <Link href={routes.trip(t.id)} className={styles.tripLink}>
                <div className={`washed ${styles.tripMedia}`}>
                  <Photo src={t.img} alt={t.name} />
                  <span className={`tag ${t.tagClass} ${styles.tripTag}`}>{t.kind}</span>
                </div>
                <div className={styles.tripBody}>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-700)', marginBottom: 3 }}>
                    {t.place}
                  </div>
                  <h3 className={styles.tripName}>{t.name}</h3>
                  <div className={styles.tripMetaRow}>
                    <span>{t.spots}</span>
                    <span>
                      View route <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.loved}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 18 }}>
          <h2 className={styles.h2}>Explore the Atlas</h2>
          <Link href={routes.explore} className="btn btn-ghost">
            Open map <span aria-hidden="true">→</span>
          </Link>
        </div>
        <LandingGlobeBanner pins={globePins} cityCount={cityCount} tripCount={tripCount} />
        <div className={styles.atlasGrid}>
          {continents.map((c) => (
            <Link
              key={c.id}
              href={`${routes.explore}?level=countries&cont=${encodeURIComponent(c.id)}`}
              className={`card elev-sm ${styles.atlasCard}`}
            >
              <div className={`washed ${styles.atlasMedia}`}>
                <Photo src={img(`cont-${c.id}`)} alt={c.name} />
              </div>
              <div className={styles.atlasBody}>
                <div className={styles.atlasName}>{c.name}</div>
                <div className={styles.atlasBlurb}>{c.blurb}</div>
              </div>
            </Link>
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
          Browse open groups freely, or sign in with Google in one click to save spots and join a route.
        </p>
        <div className={styles.closerCtas}>
          <Link href={routes.discover} className={`btn btn-primary ${styles.bigBtn}`}>
            Explore open trips
          </Link>
          <Link href={routes.signup} className={`btn btn-secondary ${styles.bigBtn}`}>
            Create free account
          </Link>
        </div>
      </section>
    </main>
  );
}
