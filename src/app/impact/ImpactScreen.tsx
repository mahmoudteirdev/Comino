'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Impact } from '@/lib/types';
import { routes } from '@/lib/routes';
import { Photo, img } from '@/components/ui/Photo';
import { ImpactMedalsLazy } from '@/components/three/ImpactMedalsLazy';
import { IconChevronLeft, IconX } from '@/components/ui/Icon';
import styles from './ImpactScreen.module.css';

export function ImpactScreen({
  impact: IMPACT,
  userName = 'Camino Volunteer',
}: {
  impact: Impact;
  userName?: string;
}) {
  const router = useRouter();
  const [certOpen, setCertOpen] = useState(false);

  useEffect(() => {
    if (!certOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCertOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [certOpen]);

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 16 }}
        onClick={() => router.push(routes.profile)}
      >
        <IconChevronLeft size={18} /> Profile
      </button>

      <h1 className={styles.headline}>{IMPACT.headline}</h1>
      <div className="figures" style={{ marginBottom: 40 }}>
        <div>
          <div className="figure-n">{IMPACT.hours}</div>
          <div className="figure-l">volunteer hours</div>
        </div>
        <div>
          <div className="figure-n">{IMPACT.trips}</div>
          <div className="figure-l">trips joined</div>
        </div>
        <div>
          <div className="figure-n">{IMPACT.countries}</div>
          <div className="figure-l">countries</div>
        </div>
      </div>

      <h2 className={styles.h2}>Before &amp; after · Algarve reforestation</h2>
      <div className={styles.beforeAfter}>
        <div className={`washed ${styles.baCell}`}>
          <Photo src={img('before', 600, 380)} alt="The Algarve site before replanting" />
          <span className={styles.baLabelBefore}>Before · 2024</span>
        </div>
        <div className={`washed ${styles.baCell}`}>
          <Photo src={img('after', 600, 380)} alt="The Algarve site after replanting" />
          <span className={styles.baLabelAfter}>After · 2025</span>
        </div>
      </div>

      <h2 className={styles.h2}>Badges</h2>
      <div style={{ marginBottom: 16 }}>
        <ImpactMedalsLazy badges={IMPACT.badges} height={250} />
      </div>
      <ul className={styles.badges}>
        {IMPACT.badges.map((b) => (
          <li key={b.seed} className={b.earned ? styles.earned : undefined}>
            {b.name}
            {!b.earned && ' · not yet earned'}
          </li>
        ))}
      </ul>

      <div className={`card ${styles.certificate}`}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 20 }}>
            Volunteer certificate
          </div>
          <div style={{ fontSize: 14, color: 'var(--color-neutral-700)' }}>
            {IMPACT.hours} verified hours, co-signed by Camino &amp; SeaWatch NGO. Share it or add it
            to LinkedIn.
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setCertOpen(true)}>
          Download PDF
        </button>
      </div>

      {certOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Verified Volunteer Certificate"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 300,
            background: 'rgba(15, 14, 12, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setCertOpen(false)}
        >
          <div
            className="card"
            style={{ maxWidth: 540, width: '100%', padding: 32, position: 'relative', textAlign: 'center' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="btn btn-ghost"
              style={{ position: 'absolute', top: 12, right: 12, padding: 6 }}
              onClick={() => setCertOpen(false)}
              aria-label="Close certificate"
            >
              <IconX size={18} />
            </button>
            <div style={{ fontWeight: 600, marginBottom: 12 }}>Verified Volunteer Certificate</div>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 28, margin: '0 0 8px' }}>
              {userName}
            </h2>
            <p style={{ color: 'var(--color-neutral-700)', fontSize: 16, lineHeight: 1.6, margin: '0 0 22px' }}>
              Has completed <b>{IMPACT.hours} verified volunteer hours</b> across{' '}
              <b>{IMPACT.trips}</b> {IMPACT.trips === 1 ? 'expedition' : 'expeditions'} in{' '}
              <b>{IMPACT.countries}</b> {IMPACT.countries === 1 ? 'country' : 'countries'} with Camino
              verified local partners.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              Print / Save as PDF
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
