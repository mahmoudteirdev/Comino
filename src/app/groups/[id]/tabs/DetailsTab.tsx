'use client';

import Link from 'next/link';
import { routes as appRoutes } from '@/lib/routes';
import type { GroupData } from '../types';
import styles from './Tabs.module.css';

export function DetailsTab({
  members,
  aboutText,
  datesLabel,
  tripPlace,
  costLabel,
  effortLabel,
}: GroupData) {
  const facts = [
    { k: 'Dates', v: datesLabel },
    { k: 'Location', v: tripPlace },
    { k: 'Contribution', v: costLabel },
    { k: 'Effort', v: effortLabel },
  ];

  return (
    <div className={styles.wide}>
      <div className="card" style={{ padding: 24 }}>
        <h2 className={styles.h2} style={{ marginBottom: 12 }}>
          About the group
        </h2>
        <p
          style={{
            fontSize: 15,
            lineHeight: 1.6,
            color: 'var(--color-neutral-800)',
            margin: '0 0 20px',
          }}
        >
          {aboutText}
        </p>
        <div className={styles.factGrid}>
          {facts.map((f) => (
            <div key={f.k}>
              <div className="card-kicker">{f.k}</div>
              <div style={{ fontWeight: 600 }}>{f.v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <h2 className={styles.h2} style={{ marginBottom: 14 }}>
          Members · {members.length}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {members.map((m) => (
            <div key={m.id} className={styles.memberRow}>
              <span className={styles.memberAvatar}>{m.initials}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{m.name}</div>
                <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{m.role}</div>
              </div>
              {m.org && (
                <span className="tag tag-accent" style={{ padding: '2px 9px', fontSize: 11 }}>
                  Organizer
                </span>
              )}
              <Link
                href={appRoutes.dm(m.name)}
                className="btn btn-ghost"
                style={{ padding: '5px 10px', fontSize: 12 }}
              >
                Message
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
