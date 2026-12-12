'use client';

/* The bottom bar that replaces the header below 760px. */

import Link from 'next/link';
import { routes } from '@/lib/routes';
import {
  IconBell,
  IconHome,
  IconSearch,
  IconUser,
  IconUsers,
} from '@/components/ui/Icon';
import { useClientPathname } from './useClientPathname';

const TABS = [
  { href: routes.discover, label: 'Home', Icon: IconHome },
  { href: routes.search, label: 'Search', Icon: IconSearch },
  { href: routes.group('turtle'), label: 'Groups', Icon: IconUsers },
  { href: routes.inbox, label: 'Inbox', Icon: IconBell },
  { href: routes.profile, label: 'You', Icon: IconUser },
];

export function MobileTabbar() {
  const pathname = useClientPathname();

  return (
    <nav className="mobile-tabbar" aria-label="Primary">
      {TABS.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? 'page' : undefined}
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
