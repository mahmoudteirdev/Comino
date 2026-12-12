import type { Metadata } from 'next';
import { getTrips } from '@/lib/dal/trips';
import { getMyTripStandings, type TripStanding } from '@/lib/dal/groups';
import { getSavedTripIds, getSavedTrips } from '@/lib/dal/social';
import { getSessionUser } from '@/lib/dal/auth';
import { DiscoverScreen } from './DiscoverScreen';

export const metadata: Metadata = {
  title: 'Discover — Camino',
  description: 'Open volunteer and group trips still taking requests.',
};

export default async function DiscoverPage() {
  const actor = await getSessionUser();
  const [trips, standings, savedTrips, savedIds] = await Promise.all([
    getTrips(),
    actor ? getMyTripStandings(actor.id) : Promise.resolve({} as Record<string, TripStanding>),
    actor ? getSavedTrips(actor.id) : Promise.resolve([]),
    actor ? getSavedTripIds(actor.id) : Promise.resolve([]),
  ]);

  return (
    <DiscoverScreen
      trips={trips}
      standings={standings}
      savedTrips={savedTrips}
      savedIds={savedIds}
      userHome={actor?.home ?? 'Lisbon, Portugal'}
      isGuest={!actor}
    />
  );
}
