import type { Metadata } from 'next';
import { getSessionUser } from '@/lib/dal/auth';
import { getAtlasTree } from '@/lib/dal/atlas';
import { getFavoriteIds, getPlannerIds } from '@/lib/dal/social';
import { ExploreScreen } from './ExploreScreen';

export const metadata: Metadata = {
  title: 'Explore — Camino',
  description: 'An atlas of continents, countries, cities and the places worth going.',
};

/* Uses optional session read (getSessionUser) so both guests and signed-in
   travellers can interactively explore the Atlas and map; personal favourite
   hearts and planner actions prompt sign-in when unauthenticated. */

export default async function ExplorePage() {
  const actor = await getSessionUser();
  const [atlas, favoriteIds, plannerIds] = await Promise.all([
    getAtlasTree(),
    actor ? getFavoriteIds(actor.id) : Promise.resolve([]),
    actor ? getPlannerIds(actor.id) : Promise.resolve([]),
  ]);

  return (
    <ExploreScreen
      atlas={atlas}
      favoriteIds={favoriteIds}
      plannerIds={plannerIds}
      isGuest={!actor}
    />
  );
}
