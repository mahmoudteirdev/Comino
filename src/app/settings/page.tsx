import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getPreferences } from '@/lib/dal/social';
import { SettingsScreen } from './SettingsScreen';

export const metadata: Metadata = { title: 'Settings — Camino' };

/* Per-viewer: the notification switches are the actor's own preferences. */

export default async function SettingsPage() {
  const actor = await getCurrentUser();
  const prefs = await getPreferences(actor.id);
  return <SettingsScreen prefs={prefs} />;
}
