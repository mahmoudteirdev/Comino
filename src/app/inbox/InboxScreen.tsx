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
import { PAGE_SIZE } from '@/lib/paging';
import { routes } from '@/lib/routes';
import { useUrlState } from '@/lib/url-state';
import styles from './InboxScreen.module.css';

type Notifications = Awaited<ReturnType<typeof getNotifications>>['items'];

export function InboxScreen({
  notifications,
  hasOlder,
}: {
  notifications: Notifications;
  hasOlder: boolean;
}) {
  const router = useRouter();
  const { set: setUrl } = useUrlState();
  const [pending, startTransition] = useTransition();

  // Older notifications that are not loaded may still be unread.
  const anyUnread = hasOlder || notifications.some((n) => n.unread);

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
          <p style={{ color: 'var(--color-neutral-700)', margin: 0, fontSize: 14 }}>
            Trip approvals, route decisions, and messages appear here.
          </p>
        </div>
      ) : (
        <ul className={`rows ${styles.list}`}>
          {notifications.map((n) => (
            <li key={n.id} className={styles.row}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <b style={{ fontSize: 16, flex: 1 }}>{n.title}</b>
                  <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{n.when}</span>
                </div>
                <p className={styles.body}>{n.body}</p>
              </div>
              {n.unread && <span className={styles.unread} aria-label="Unread" />}
            </li>
          ))}
        </ul>
      )}
      {hasOlder && (
        <button
          type="button"
          className="btn btn-ghost"
          style={{ display: 'block', margin: '14px auto 0' }}
          onClick={() => setUrl({ show: notifications.length + PAGE_SIZE })}
        >
          Load older
        </button>
      )}
    </main>
  );
}
