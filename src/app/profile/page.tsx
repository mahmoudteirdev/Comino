import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getUserProfileData } from '@/lib/dal/social';
import { ProfileScreen } from './ProfileScreen';

export const metadata: Metadata = {
  title: 'Your profile — Camino',
};

export default async function ProfilePage() {
  const actor = await getCurrentUser();
  const profile = await getUserProfileData(actor.id);
  return <ProfileScreen profile={profile} />;
}
