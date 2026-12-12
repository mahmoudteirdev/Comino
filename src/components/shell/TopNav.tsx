'use client';

/* The sticky header. Ported from the prototype's <nav class="nav">, with its
   `onClick={{ goX }}` handlers replaced by real links. */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { routes } from '@/lib/routes';
import { IconBell, IconBrand } from '@/components/ui/Icon';
import { Photo } from '@/components/ui/Photo';
import styles from './TopNav.module.css';
import { useClientPathname } from './useClientPathname';

/* First initials of the signed-in persona's name (Sam Rivera → "SR"). Falls back
   to a neutral glyph while the session is still loading client-side. */
function initialsOf(name: string | null | undefined): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '··';
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

/* The header only renders on signed-in pages (AppShell hides it on the public
   landing/auth screens), so it always shows the account nav. Which persona is
   signed in — and the role-based views — come from the session now, not the
   prototype's client-side role toggle, which is gone. */
export function TopNav() {
  const pathname = useClientPathname();
  const { data: session } = useSession();
  const initials = initialsOf(session?.user?.name);
  const [navState, setNavState] = useState<{
    unreadCount: number;
    primaryGroupId: string | null;
    avatarUrl: string | null;
  }>({ unreadCount: 0, primaryGroupId: null, avatarUrl: null });

  useEffect(() => {
    if (!session?.user?.id) return;
    let active = true;
    fetch('/api/nav-state')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setNavState(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session?.user?.id, pathname]);

  const groupHref = navState.primaryGroupId ? routes.group(navState.primaryGroupId) : routes.discover;
  const links = [
    { href: routes.discover, label: 'Discover' },
    { href: groupHref, label: 'My Groups' },
    { href: routes.howItWorks, label: 'How it works' },
    { href: routes.explore, label: 'Explore' },
  ];
  const hasUnread = navState.unreadCount > 0;

  return (
    <nav className={`nav ${styles.nav}`}>
      <Link href={routes.discover} className={`nav-brand ${styles.brand}`}>
        <span className={styles.mark}>
          <IconBrand size={17} />
        </span>
        Camino
      </Link>

      <div className={`desktop-only ${styles.links}`}>
        {links.map((l) => (
          <Link
            key={l.label}
            href={l.href}
            className="btn btn-ghost"
            style={{ borderRadius: 999 }}
            aria-current={pathname === l.href ? 'page' : undefined}
          >
            {l.label}
          </Link>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      <div className={styles.right}>
        <Link
          href={routes.inbox}
          className="btn btn-icon"
          style={{ borderRadius: 999, position: 'relative' }}
          aria-label="Notifications"
        >
          <IconBell size={19} />
          {hasUnread && <span className={styles.dot} />}
        </Link>

        <Link href={routes.profile} className={styles.avatarBtn} aria-label="Your profile">
          <span className={styles.avatar} style={{ overflow: 'hidden' }}>
            {navState.avatarUrl ? (
              <Photo src={navState.avatarUrl} alt="" />
            ) : (
              initials
            )}
          </span>
        </Link>
      </div>
    </nav>
  );
}
