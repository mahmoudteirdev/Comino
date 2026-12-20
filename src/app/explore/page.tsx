import type { Metadata } from 'next';
import { getSessionUser } from '@/lib/dal/auth';
import { getAtlasTree } from '@/lib/dal/atlas';
import { getFavoriteIds, getPlannerIds } from '@/lib/dal/social';
import { getTrips } from '@/lib/dal/trips';
import { COORDS } from '@/lib/content';
import { ExploreScreen } from './ExploreScreen';

export const metadata: Metadata = {
  title: 'Explore — Camino',
  description:
    'Explore an interactive 3D atlas of continents, countries, cities, and verified volunteer travel destinations worldwide.',
  alternates: { canonical: '/explore' },
  openGraph: {
    title: 'Explore — Camino',
    description:
      'Explore an interactive 3D atlas of continents, countries, cities, and verified volunteer travel destinations worldwide.',
    url: '/explore',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Explore — Camino',
    description:
      'Explore an interactive 3D atlas of continents, countries, cities, and verified volunteer travel destinations worldwide.',
  },
};

/* Uses optional session read (getSessionUser) so both guests and signed-in
   travellers can interactively explore the Atlas and map; personal favourite
   hearts and planner actions prompt sign-in when unauthenticated. */

export default async function ExplorePage() {
  const actor = await getSessionUser();
  const [atlas, favoriteIds, plannerIds, trips] = await Promise.all([
    getAtlasTree(),
    actor ? getFavoriteIds(actor.id) : Promise.resolve([]),
    actor ? getPlannerIds(actor.id) : Promise.resolve([]),
    getTrips(),
  ]);

  const tripPins = trips
    .filter((t) => COORDS[t.id])
    .map((t) => ({ id: t.id, name: t.name, place: t.place, kind: t.kind, coords: COORDS[t.id] }));

  return (
    <ExploreScreen
      atlas={atlas}
      favoriteIds={favoriteIds}
      plannerIds={plannerIds}
      tripPins={tripPins}
      isGuest={!actor}
    />
  );
}
