'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { getNgoProfile } from '@/lib/dal/organizer';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { IconCheck, IconChevronLeft, IconShield } from '@/components/ui/Icon';
import styles from './NgoScreen.module.css';

type NgoData = NonNullable<Awaited<ReturnType<typeof getNgoProfile>>>;

export function NgoScreen({ ngo }: { ngo: NgoData }) {
  const router = useRouter();

  const figures = [
    { n: String(ngo.yearsActive), l: 'years active' },
    { n: ngo.rating, l: 'avg rating' },
    { n: ngo.volunteersHosted.toLocaleString('en-IE'), l: 'volunteers hosted' },
    { n: String(ngo.tripsCount), l: 'active trips' },
  ];

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 16 }}
        onClick={() => router.push(routes.discover)}
      >
        <IconChevronLeft size={18} /> Back
      </button>

      <div className={`card elev-sm ${styles.header}`}>
        <div className={`washed ${styles.cover}`}>
          <Photo src={ngo.cover} alt={ngo.name} />
        </div>
        <div className={styles.headerBody}>
          <span className={styles.logo}>
            <Photo src={ngo.logo} alt="" />
          </span>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h1 className={styles.h1}>{ngo.name}</h1>
              {ngo.status === 'Verified' && (
                <span className={styles.verified}>
                  <IconCheck size={13} strokeWidth={3} /> Verified partner
                </span>
              )}
            </div>
            <div style={{ fontSize: 14, color: 'var(--color-neutral-600)', marginTop: 2 }}>
              {ngo.country} · since {ngo.since}
              {ngo.registrationNumber ? ` · Reg. ${ngo.registrationNumber}` : ''}
            </div>
          </div>
          <Link href={routes.dm(ngo.contactName)} className="btn btn-primary">
            Contact
          </Link>
        </div>
      </div>

      <div className={styles.cols}>
        <div>
          <h2 className={styles.h2}>Our mission</h2>
          <p className={styles.body}>{ngo.mission}</p>
          <p className={styles.body} style={{ marginBottom: 28 }}>
            Every Camino trip we run is small-group and capped so local teams and volunteers can work
            meaningfully together.
          </p>

          <h2 className={styles.h2}>How we’re verified</h2>
          <div className={styles.stack}>
            {ngo.safety.map((s) => (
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

        <aside className={styles.aside}>
          <div className="card" style={{ padding: 22 }}>
            <div className={styles.figures}>
              {figures.map((f) => (
                <div key={f.l}>
                  <div className={styles.fig}>{f.n}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{f.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 12 }}>Trips they run</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ngo.trips.map((t) => (
                <Link
                  key={t.id}
                  href={routes.trip(t.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'inherit' }}
                >
                  <span className={styles.tripThumb}>
                    <Photo src={t.img} alt="" />
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
                      {t.place} · {t.spots}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
