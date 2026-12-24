import Link from 'next/link';
import { getAtlasTree, getContinents } from '@/lib/dal/atlas';
import { getTrips } from '@/lib/dal/trips';
import { COORDS, FILTERS, TESTIMONIALS } from '@/lib/content';
import { routes } from '@/lib/routes';
import { Photo, img } from '@/components/ui/Photo';
import { buildGlobePins } from '@/components/three/globe-pins';
import { LandingGlobeBanner } from './LandingGlobeBanner';
import { HeroQuickSearch } from './HeroQuickSearch';
import styles from '@/app/landing/Landing.module.css';

const FEATURES = [
  {
    title: 'Trips with a purpose',
    body: 'Conservation, teaching, trail-building and more: vetted projects that genuinely need hands.',
  },
  {
    title: 'Small, real groups',
    body: 'Capped at 12. Chat, plan the route, and split costs together before you even land.',
  },
  {
    title: 'Verified & safe',
    body: 'Every partner is audited in person, with 24/7 in-country support and refundable deposits.',
  },
];

const TRAVELLERS = [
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
        <h1 className={styles.h1}>
          Travel together.
          <br />
          Leave it better.
        </h1>
        <div className={styles.intro}>
          <p className={styles.lede}>
            Join a small group, choose your route together, and spend two weeks doing something that
            matters with a verified local partner.
          </p>
          <HeroQuickSearch />
          <Link href={routes.signup} className="btn btn-secondary">
            Get started free
          </Link>
        </div>
        <div className={`washed ${styles.heroMedia}`}>
          <Photo
            src={img('hero', 900, 680)}
            alt="Volunteers walking along a sunrise coastline"
            priority
          />
        </div>
      </section>

      <section className={styles.loved}>
        <div className={styles.sectionHead}>
          <h2 className={styles.h2}>Trips people love</h2>
          <nav className={styles.causes} aria-label="Browse by cause">
            {FILTERS.map((f) => (
              <Link
                key={f.id}
                href={
                  f.id === 'all'
                    ? routes.discover
                    : `${routes.discover}?cat=${encodeURIComponent(f.id)}`
                }
                className="chip"
              >
                {f.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className={styles.tripGrid}>
          {featured.map((t) => (
            <article key={t.id} className={styles.tripCard}>
              <Link href={routes.trip(t.id)} className={styles.tripLink}>
                <div className={`washed ${styles.tripMedia}`}>
                  <Photo src={t.img} alt={t.name} />
                  <span className={`tag ${t.tagClass} ${styles.tripTag}`}>{t.kind}</span>
                </div>
                <div className={styles.tripBody}>
                  <h3 className={styles.tripName}>{t.name}</h3>
                  <div className={styles.tripMeta}>
                    {t.place} · {t.spots}
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.features}>
        {FEATURES.map((f) => (
          <div key={f.title}>
            <h2 className={styles.featTitle}>{f.title}</h2>
            <p className={styles.featBody}>{f.body}</p>
          </div>
        ))}
        <div className={styles.people}>
          {TRAVELLERS.map((a) => (
            <span key={a.seed} className={styles.person}>
              <Photo src={img(a.seed, 120, 120)} alt={a.alt} />
            </span>
          ))}
        </div>
      </section>

      <section className={styles.loved}>
        <div className={styles.sectionHead}>
          <h2 className={styles.h2}>Explore the Atlas</h2>
          <Link href={`${routes.explore}?globe=1`} className="btn btn-secondary">
            Open the Atlas
          </Link>
        </div>
        <LandingGlobeBanner pins={globePins} cityCount={cityCount} tripCount={tripCount} />
        <div className={styles.atlasGrid}>
          {continents.map((c) => (
            <Link
              key={c.id}
              href={`${routes.explore}?level=countries&cont=${encodeURIComponent(c.id)}`}
              className={styles.atlasCard}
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
          <div className={styles.quotes}>
            {TESTIMONIALS.map((t) => (
              <figure key={t.seed} className={styles.quote}>
                <blockquote className={styles.quoteText}>“{t.q}”</blockquote>
                <figcaption>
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
        <div className={styles.closerCtas}>
          <Link href={routes.discover} className="btn btn-primary">
            Explore open trips
          </Link>
          <Link href={routes.signup} className="btn btn-secondary">
            Create free account
          </Link>
        </div>
      </section>
    </main>
  );
}
