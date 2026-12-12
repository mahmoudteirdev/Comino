import type { Metadata } from 'next';
import { getTrips } from '@/lib/dal/trips';
import { getMyTripStandings } from '@/lib/dal/groups';
import { getSavedTripIds, getSavedTrips } from '@/lib/dal/social';
import { getCurrentUser } from '@/lib/dal/auth';
import { DiscoverScreen } from './DiscoverScreen';

export const metadata: Metadata = {
  title: 'Discover — Camino',
  description: 'Open volunteer and group trips still taking requests.',
};

export default async function DiscoverPage() {
  const actor = await getCurrentUser();
  const [trips, standings, savedTrips, savedIds] = await Promise.all([
    getTrips(),
    getMyTripStandings(actor.id),
    getSavedTrips(actor.id),
    getSavedTripIds(actor.id),
  ]);

  return (
    <DiscoverScreen
      trips={trips}
      standings={standings}
      savedTrips={savedTrips}
      savedIds={savedIds}
      userHome={actor.home ?? 'Lisbon, Portugal'}
    />
  );
}
