'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { getContactableUsers, getDmThreads } from '@/lib/dal/social';
import { routes } from '@/lib/routes';
import { IconChevronRight } from '@/components/ui/Icon';
import styles from './MessagesScreen.module.css';

type Threads = Awaited<ReturnType<typeof getDmThreads>>;
type Contacts = Awaited<ReturnType<typeof getContactableUsers>>;

export function MessagesScreen({
  threads,
  contacts = [],
}: {
  threads: Threads;
  contacts?: Contacts;
}) {
  const router = useRouter();
  const [showNew, setShowNew] = useState(false);

  return (
    <main className={`st-fade ${styles.main}`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <h1 className={styles.h1} style={{ flex: 1, marginBottom: 0 }}>
          Messages
        </h1>
        {contacts.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowNew((v) => !v)}
          >
            {showNew ? 'Close' : '＋ New message'}
          </button>
        )}
      </div>

      {showNew && (
        <div className="card" style={{ padding: 14, marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Start a conversation</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {contacts.map((c) => (
              <button
                key={c.id}
                type="button"
                className="btn btn-ghost"
                style={{ padding: '6px 12px', fontSize: 13 }}
                onClick={() => router.push(routes.dm(c.name))}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {threads.length === 0 ? (
        <div className="card" style={{ padding: 38, textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 20, marginBottom: 6 }}>
            No conversations yet
          </div>
          <p style={{ color: 'var(--color-neutral-600)', margin: 0, fontSize: 14 }}>
            Message an organizer or groupmate to coordinate travel plans.
          </p>
        </div>
      ) : (
        <div className="card" style={{ padding: 6 }}>
          {threads.map((t) => (
            <button
              key={t.id}
              type="button"
              className={styles.row}
              onClick={() => router.push(routes.dm(t.name))}
            >
              <span className={styles.avatar}>{t.initials}</span>
              <span className={styles.body}>
                <span className={styles.name}>{t.name}</span>
                <span className={styles.last}>{t.last}</span>
              </span>
              <IconChevronRight size={18} strokeWidth={2.5} stroke="var(--color-neutral-400)" />
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
