'use client';

/* Sticky top navigation bar supporting both public visitors (browsing /,
   /discover, /explore, /search, /trips/[id], /ngo/[id], /how-it-works) and
   authenticated travellers, organizers, and admins. */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { routes } from '@/lib/routes';
import { IconBell, IconBrand } from '@/components/ui/Icon';
import { Photo } from '@/components/ui/Photo';
import styles from './TopNav.module.css';
import { useClientPathname } from './useClientPathname';

function initialsOf(name: string | null | undefined): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '··';
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

const PROTECTED_PREFIXES = [
  '/groups',
  '/inbox',
  '/profile',
  '/settings',
  '/wallet',
  '/saved',
  '/sos',
  '/organizer',
  '/admin',
];

interface NavStatePayload {
  authenticated: boolean;
  role: string | null;
  name: string | null;
  initials: string;
  unreadCount: number;
  primaryGroupId: string | null;
  avatarUrl: string | null;
}

export function TopNav() {
  const pathname = useClientPathname();
  const { data: session, status } = useSession();
  const [navState, setNavState] = useState<NavStatePayload>({
    authenticated: false,
    role: null,
    name: null,
    initials: '··',
    unreadCount: 0,
    primaryGroupId: null,
    avatarUrl: null,
  });

  useEffect(() => {
    let active = true;
    fetch('/api/nav-state', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: NavStatePayload | null) => {
        if (active && d) setNavState(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session?.user?.id, pathname]);

  const onProtectedRoute = Boolean(
    pathname &&
      !pathname.startsWith('/admin/login') &&
      (PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
        /\/trips\/[^/]+\/(request|live|review)$/.test(pathname))
  );

  const isAuthed =
    navState.authenticated ||
    (status === 'authenticated' && Boolean(session?.user?.id)) ||
    onProtectedRoute;
  const role = navState.role ?? session?.user?.role ?? null;
  const initials =
    navState.initials !== '··' ? navState.initials : initialsOf(session?.user?.name);

  const groupHref = navState.primaryGroupId ? routes.group(navState.primaryGroupId) : routes.discover;
  const authLinks: { href: string; label: string; match: (p: string) => boolean }[] = [
    { href: routes.discover, label: 'Discover', match: (p) => p === routes.discover },
    { href: groupHref, label: 'My Groups', match: (p) => p.startsWith('/groups') },
    { href: routes.explore, label: 'Explore', match: (p) => p.startsWith(routes.explore) },
    { href: routes.howItWorks, label: 'How it works', match: (p) => p === routes.howItWorks },
  ];
  if (role === 'organizer') {
    authLinks.push({
      href: routes.organizer,
      label: 'Organizer',
      match: (p) => p.startsWith('/organizer'),
    });
  } else if (role === 'admin') {
    authLinks.push({
      href: routes.admin,
      label: 'Console',
      match: (p) => p.startsWith('/admin'),
    });
  }

  const publicLinks: { href: string; label: string; match: (p: string) => boolean }[] = [
    {
      href: routes.discover,
      label: 'Discover',
      match: (p) => p === routes.discover || p.startsWith('/trips'),
    },
    { href: routes.explore, label: 'Explore', match: (p) => p.startsWith(routes.explore) },
    { href: routes.search, label: 'Search', match: (p) => p.startsWith(routes.search) },
    { href: routes.howItWorks, label: 'How it works', match: (p) => p === routes.howItWorks },
  ];

  const links = isAuthed ? authLinks : publicLinks;
  const hasUnread = isAuthed && navState.unreadCount > 0;

  return (
    <nav className={`nav ${styles.nav}`} aria-label="Main navigation">
      <Link href={isAuthed ? routes.discover : '/'} className={styles.brand}>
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
            aria-current={pathname && l.match(pathname) ? 'page' : undefined}
          >
            {l.label}
          </Link>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      {isAuthed ? (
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
              {navState.avatarUrl ? <Photo src={navState.avatarUrl} alt="" /> : initials}
            </span>
          </Link>
        </div>
      ) : (
        <div className={styles.right}>
          <Link href={routes.login} className="btn btn-ghost" style={{ padding: '7px 14px' }}>
            Sign in
          </Link>
          <Link href={routes.signup} className="btn btn-primary" style={{ padding: '7px 16px' }}>
            Get started
          </Link>
        </div>
      )}
    </nav>
  );
}
