import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getNotifications } from '@/lib/dal/social';
import { InboxScreen } from './InboxScreen';

export const metadata: Metadata = { title: 'Notifications — Camino' };

/* Per-viewer: the notifications are the actor's own. */

export default async function InboxPage() {
  const actor = await getCurrentUser();
  const notifications = await getNotifications(actor.id);
  return <InboxScreen notifications={notifications} />;
}
