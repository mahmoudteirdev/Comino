'use client';

/* Bottom mobile navigation bar rendered below 760px for both guests and signed-in users. */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { routes } from '@/lib/routes';
import {
  IconBell,
  IconHome,
  IconMap,
  IconSearch,
  IconUser,
  IconUsers,
} from '@/components/ui/Icon';
import { useClientPathname } from './useClientPathname';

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

export function MobileTabbar() {
  const pathname = useClientPathname();
  const { status } = useSession();
  const [groupId, setGroupId] = useState<string | null>(null);
  const [authedFromApi, setAuthedFromApi] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/nav-state', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { authenticated?: boolean; primaryGroupId?: string | null } | null) => {
        if (!active || !d) return;
        setAuthedFromApi(Boolean(d.authenticated));
        if (d.primaryGroupId) setGroupId(d.primaryGroupId);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const onProtectedRoute = Boolean(
    pathname &&
      !pathname.startsWith('/admin/login') &&
      (PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
        /\/trips\/[^/]+\/(request|live|review)$/.test(pathname))
  );

  const isAuthed = authedFromApi || status === 'authenticated' || onProtectedRoute;

  const authedTabs = [
    { href: routes.discover, label: 'Home', Icon: IconHome, match: (p: string) => p === routes.discover },
    { href: routes.search, label: 'Search', Icon: IconSearch, match: (p: string) => p.startsWith(routes.search) },
    {
      href: groupId ? routes.group(groupId) : routes.discover,
      label: 'Groups',
      Icon: IconUsers,
      match: (p: string) => p.startsWith('/groups'),
    },
    { href: routes.inbox, label: 'Inbox', Icon: IconBell, match: (p: string) => p === routes.inbox },
    { href: routes.profile, label: 'You', Icon: IconUser, match: (p: string) => p === routes.profile },
  ];

  const guestTabs = [
    {
      href: routes.discover,
      label: 'Discover',
      Icon: IconHome,
      match: (p: string) => p === '/' || p === routes.discover || p === routes.landing,
    },
    { href: routes.explore, label: 'Explore', Icon: IconMap, match: (p: string) => p.startsWith(routes.explore) },
    { href: routes.search, label: 'Search', Icon: IconSearch, match: (p: string) => p.startsWith(routes.search) },
    { href: routes.login, label: 'Sign in', Icon: IconUser, match: (p: string) => p === routes.login },
  ];

  const tabs = isAuthed ? authedTabs : guestTabs;

  return (
    <nav className="mobile-tabbar" aria-label="Primary">
      {tabs.map(({ href, label, Icon, match }) => (
        <Link
          key={label}
          href={href}
          aria-current={pathname && match(pathname) ? 'page' : undefined}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            color: 'inherit',
            fontSize: 10,
            fontWeight: 600,
            padding: '4px 10px',
          }}
        >
          <Icon size={22} strokeWidth={2.5} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
