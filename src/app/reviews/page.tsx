import type { Metadata } from 'next';
import { getReviews } from '@/lib/dal/social';
import { getTrips } from '@/lib/dal/trips';
import { ReviewsScreen } from './ReviewsScreen';

export const metadata: Metadata = {
  title: 'Reviews & stories — Camino',
  description: 'What travellers said, plus how Camino vets its partners.',
};

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string }>;
}) {
  const { trip } = await searchParams;
  const trips = await getTrips();
  const activeTripId = trip && trips.some((t) => t.id === trip) ? trip : 'turtle';
  const reviews = await getReviews(activeTripId);

  return (
    <ReviewsScreen
      reviews={reviews}
      trips={trips.map((t) => ({ id: t.id, name: t.name }))}
      activeTripId={activeTripId}
    />
  );
}
