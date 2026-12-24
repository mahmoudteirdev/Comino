'use client';

import type { GroupData } from '../types';
import styles from './Tabs.module.css';

export function ItineraryTab({ itinerary }: GroupData) {
  return (
    <div style={{ maxWidth: 760 }}>
      <h2 className={styles.h2} style={{ marginBottom: 18 }}>
        Day by day
      </h2>

      <div className="rows">
        {itinerary.map((d) => (
          <div key={d.day} className={styles.dayRow}>
            <span className={styles.dayWhen}>
              {d.day} · {d.date}
            </span>
            <div>
              <h3 className={styles.dayTitle}>{d.title}</h3>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--color-neutral-700)', lineHeight: 1.5 }}>
                {d.body}
              </p>
            </div>
            {d.tag && <span className={`tag ${d.tagClass}`}>{d.tag}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
