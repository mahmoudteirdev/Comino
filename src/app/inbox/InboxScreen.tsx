'use client';

/* Notifications. Ported from the prototype's `isInbox` block.

   Server-backed: the list is the actor's own notification rows, and "Mark all
   read" is a Server Action that clears the unread flags and reconciles on
   router.refresh() rather than only muting a client badge. */

import { useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { getNotifications } from '@/lib/dal/social';
import { markNotificationsRead } from '@/lib/actions/social';
import { routes } from '@/lib/routes';
import styles from './InboxScreen.module.css';

/* The prototype tinted the leading dot by notification kind. */
const DOT: Record<string, string> = {
  approved: 'var(--color-accent-2)',
  route: 'var(--color-accent)',
  message: 'var(--color-accent-2-400)',
  system: 'var(--color-neutral-400)',
};

type Notifications = Awaited<ReturnType<typeof getNotifications>>;

export function InboxScreen({ notifications }: { notifications: Notifications }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const anyUnread = notifications.some((n) => n.unread);

  function markAllRead() {
    startTransition(async () => {
      await markNotificationsRead();
      router.refresh();
    });
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <header className={styles.head}>
        <h1 className={styles.h1}>Notifications</h1>
        <Link href={routes.messages} className="btn btn-secondary" style={{ padding: '6px 14px' }}>
          Messages
        </Link>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ padding: '6px 12px' }}
          onClick={markAllRead}
          disabled={pending || !anyUnread}
        >
          Mark all read
        </button>
      </header>

      {notifications.length === 0 ? (
        <div className="card" style={{ padding: 38, textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 20, marginBottom: 6 }}>
            All caught up
          </div>
          <p style={{ color: 'var(--color-neutral-600)', margin: 0, fontSize: 14 }}>
            Trip approvals, route decisions, and messages appear here.
          </p>
        </div>
      ) : (
        <ul className={styles.list}>
          {notifications.map((n) => (
            <li key={n.id} className={`card ${styles.row}`}>
              <span
                className={styles.dot}
                style={{ background: DOT[n.kind] ?? 'var(--color-neutral-400)' }}
                aria-hidden
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <b style={{ fontSize: 15, flex: 1 }}>{n.title}</b>
                  <span style={{ fontSize: 12, color: 'var(--color-neutral-500)' }}>{n.when}</span>
                </div>
                <p className={styles.body}>{n.body}</p>
              </div>
              {n.unread && <span className={styles.unread} aria-label="Unread" />}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
