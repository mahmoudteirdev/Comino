import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getContactableUsers, getDmThreads } from '@/lib/dal/social';
import { MessagesScreen } from './MessagesScreen';

export const metadata: Metadata = { title: 'Messages — Camino' };

export default async function MessagesPage() {
  const actor = await getCurrentUser();
  const [threads, contacts] = await Promise.all([
    getDmThreads(actor.id),
    getContactableUsers(actor.id),
  ]);
  return <MessagesScreen threads={threads} contacts={contacts} />;
}
