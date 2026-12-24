import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getNotifications } from '@/lib/dal/social';
import { shownCount } from '@/lib/paging';
import { InboxScreen } from './InboxScreen';

export const metadata: Metadata = { title: 'Notifications — Camino' };

/* Per-viewer: the notifications are the actor's own. */

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string | string[] }>;
}) {
  const { show } = await searchParams;
  const actor = await getCurrentUser();
  const { items, hasOlder } = await getNotifications(actor.id, shownCount(show));
  return <InboxScreen notifications={items} hasOlder={hasOlder} />;
}
