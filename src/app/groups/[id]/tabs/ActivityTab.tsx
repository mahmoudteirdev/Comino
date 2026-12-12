'use client';

import type { GroupData } from '../types';
import styles from './Tabs.module.css';

/* The prototype's ACTIVITY was an authored list of things that had supposedly
   happened. Real activity is the group's own updates, newest first — the same
   kind of events, actually recorded. */
export function ActivityTab({ updates }: GroupData) {
  return (
    <div style={{ maxWidth: 640 }}>
      <h2 className={styles.h2} style={{ marginBottom: 18 }}>
        Group activity
      </h2>

      {updates.length === 0 ? (
        <div className="card" style={{ padding: 34, textAlign: 'center' }}>
          <p style={{ color: 'var(--color-neutral-600)', margin: 0, fontSize: 14 }}>
            Nothing posted yet. Organizer updates appear here.
          </p>
        </div>
      ) : (
        <div className={styles.timeline}>
          <span className={styles.actRule} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {updates.map((a, i) => (
              <div key={i} className={styles.actRow}>
                <span className={styles.actAvatar}>{a.initials}</span>
                <div className={`card ${styles.actCard}`}>
                  <div style={{ flex: 1, fontSize: 14, lineHeight: 1.4 }}>
                    <b>{a.who}</b> {a.text}
                    <div style={{ fontSize: 12, color: 'var(--color-neutral-500)', marginTop: 2 }}>
                      {a.when}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
