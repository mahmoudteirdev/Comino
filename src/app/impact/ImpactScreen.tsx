'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Impact } from '@/lib/types';
import { routes } from '@/lib/routes';
import { Photo, img } from '@/components/ui/Photo';
import { ImpactMedalsLazy } from '@/components/three/ImpactMedalsLazy';
import { IconChevronLeft, IconX } from '@/components/ui/Icon';
import styles from './ImpactScreen.module.css';

function IconBadge() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="8" r="6" />
      <path d="M8.5 13 7 22l5-3 5 3-1.5-9" />
    </svg>
  );
}

function IconCertificate() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="4" width="18" height="14" rx="2" />
      <path d="M8 21h8M12 18v3" />
    </svg>
  );
}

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

      <div className={`card elev-md ${styles.hero}`}>
        <div style={{ padding: '34px 36px' }}>
          <div className={styles.kicker}>Your impact so far</div>
          <div className={styles.headline}>
            {IMPACT.hours} hours across {IMPACT.trips} {IMPACT.trips === 1 ? 'trip' : 'trips'} —<br />
            {IMPACT.headline}.
          </div>
          <div className={styles.figures}>
            <div>
              <div className={styles.fig}>{IMPACT.hours}</div>
              <div className={styles.figLabel}>volunteer hours</div>
            </div>
            <div>
              <div className={styles.fig}>{IMPACT.trips}</div>
              <div className={styles.figLabel}>trips joined</div>
            </div>
            <div>
              <div className={styles.fig}>{IMPACT.countries}</div>
              <div className={styles.figLabel}>countries</div>
            </div>
          </div>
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
      <div className={styles.badges}>
        {IMPACT.badges.map((b) => (
          <div
            key={b.seed}
            className={`card ${styles.badge}`}
            style={{ opacity: b.earned ? 1 : 0.45 }}
          >
            <span className={styles.badgeIcon}>
              <IconBadge />
            </span>
            <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>{b.name}</div>
          </div>
        ))}
      </div>

      <div className={`card ${styles.certificate}`}>
        <span className={styles.certIcon}>
          <IconCertificate />
        </span>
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
            <span className="tag tag-accent-2" style={{ marginBottom: 12, display: 'inline-block' }}>
              Verified Volunteer Certificate
            </span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 28, margin: '0 0 8px' }}>
              {userName}
            </h2>
            <p style={{ color: 'var(--color-neutral-700)', fontSize: 15, lineHeight: 1.6, margin: '0 0 22px' }}>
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
