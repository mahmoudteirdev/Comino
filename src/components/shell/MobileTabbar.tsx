'use client';

/* Bottom mobile navigation bar rendered below 760px for authenticated users. */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { routes } from '@/lib/routes';
import {
  IconBell,
  IconHome,
  IconSearch,
  IconUser,
  IconUsers,
} from '@/components/ui/Icon';
import { useClientPathname } from './useClientPathname';

const PUBLIC_PATHS = new Set(['/', '/landing', '/how-it-works', '/login', '/signup', '/admin/login']);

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

  const isPublic = !pathname || PUBLIC_PATHS.has(pathname);
  const isAuthed = authedFromApi || status === 'authenticated' || !isPublic;
  if (!isAuthed) return null;

  const tabs = [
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
