'use client';

import type { GroupData } from '../types';
import styles from './Tabs.module.css';

export function ItineraryTab({ itinerary }: GroupData) {
  return (
    <div style={{ maxWidth: 760 }}>
      <h2 className={styles.h2} style={{ marginBottom: 18 }}>
        Day by day
      </h2>

      <div className={styles.timeline}>
        <span className={styles.timelineRule} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {itinerary.map((d) => (
            <div key={d.day} style={{ position: 'relative' }}>
              <span className={styles.timelineDot} />
              <div className="card" style={{ padding: '16px 18px' }}>
                <div className={styles.dayHead}>
                  <b style={{ fontFamily: 'var(--font-heading)', fontSize: 17 }}>{d.title}</b>
                  <span style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
                    {d.day} · {d.date}
                  </span>
                  <span style={{ flex: 1 }} />
                  {d.tag && (
                    <span
                      className={`tag ${d.tagClass}`}
                      style={{ padding: '2px 10px', fontSize: 11 }}
                    >
                      {d.tag}
                    </span>
                  )}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 14,
                    color: 'var(--color-neutral-700)',
                    lineHeight: 1.5,
                  }}
                >
                  {d.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
