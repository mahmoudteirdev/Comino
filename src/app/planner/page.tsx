import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getFavorites, getPlanner, getUserProfileData } from '@/lib/dal/social';
import { PlannerScreen } from './PlannerScreen';

export const metadata: Metadata = { title: 'Your planner — Camino' };

export default async function PlannerPage() {
  const actor = await getCurrentUser();
  const [plannerItems, favItems, profile] = await Promise.all([
    getPlanner(actor.id),
    getFavorites(actor.id),
    getUserProfileData(actor.id),
  ]);

  return (
    <PlannerScreen
      plannerItems={plannerItems}
      favItems={favItems}
      groups={profile.upcoming.map((u) => ({ id: u.id, name: u.name }))}
    />
  );
}
