'use client';

/* The organizer / platform-admin console. Ported from the prototype's
   `isConsole` block: a fixed sidebar and one section at a time.

   The mode is the signed-in user's role now, not a client toggle — an admin gets
   the platform nav, an organizer their org's. Which section is open stays client
   UI state (consoleSec); the data for every section is read once on the server
   and handed down. */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCamino } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { IconBell, IconBrand, IconSearch } from '@/components/ui/Icon';
import { ConsoleSection } from './sections/ConsoleSection';
import type { ConsoleData } from './types';
import styles from './ConsoleScreen.module.css';

export function ConsoleScreen({
  isAdmin,
  actorInitials,
  data,
}: {
  isAdmin: boolean;
  actorInitials?: string;
  data: ConsoleData;
}) {
  const { state, set } = useCamino();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.mark}>
            <IconBrand size={17} />
          </span>
          {data.title}
        </div>

        <nav className={styles.nav} aria-label="Console sections">
          {data.nav.map((n) => (
            <button
              key={n.id}
              type="button"
              aria-current={state.consoleSec === n.id ? 'page' : undefined}
              onClick={() => set({ consoleSec: n.id })}
              className={state.consoleSec === n.id ? styles.navOn : styles.navOff}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d={n.d} />
              </svg>
              {n.label}
            </button>
          ))}
        </nav>

        <div style={{ flex: 1 }} />

        <button type="button" className={styles.exit} onClick={() => router.push(routes.discover)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          Exit console
        </button>
      </aside>

      <div className={styles.body}>
        <header className={styles.header}>
          <div className={`input ${styles.search}`}>
            <IconSearch size={17} stroke="var(--color-neutral-500)" />
            <input
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search trips, people, content…"
              aria-label="Search the console"
            />
          </div>
          <div style={{ flex: 1 }} />
          <button
            type="button"
            className="btn btn-icon"
            style={{ borderRadius: 999 }}
            aria-label="Notifications"
            onClick={() => router.push(routes.inbox)}
          >
            <IconBell size={19} />
          </button>
          <span className={styles.avatar}>{actorInitials ?? (isAdmin ? 'CA' : 'MA')}</span>
        </header>

        <div className={styles.content}>
          <ConsoleSection section={state.consoleSec} data={data} query={searchQuery} />
        </div>
      </div>
    </div>
  );
}
