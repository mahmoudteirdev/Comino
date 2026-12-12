import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getAtlasTree } from '@/lib/dal/atlas';
import { getFavoriteIds, getPlannerIds } from '@/lib/dal/social';
import { ExploreScreen } from './ExploreScreen';

export const metadata: Metadata = {
  title: 'Explore — Camino',
  description: 'An atlas of continents, countries, cities and the places worth going.',
};

/* Per-viewer: the favourite hearts and planner state are the actor's own, so
   getCurrentUser() makes this a request-time read behind the route's loading.tsx
   Suspense. The atlas itself is reference data (`use cache`) and rides the same
   request rather than being fetched twice. */

export default async function ExplorePage() {
  const actor = await getCurrentUser();
  const [atlas, favoriteIds, plannerIds] = await Promise.all([
    getAtlasTree(),
    getFavoriteIds(actor.id),
    getPlannerIds(actor.id),
  ]);

  return <ExploreScreen atlas={atlas} favoriteIds={favoriteIds} plannerIds={plannerIds} />;
}
