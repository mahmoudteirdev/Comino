import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getUserProfileData } from '@/lib/dal/social';
import { WriteReviewScreen } from './WriteReviewScreen';

export const metadata: Metadata = { title: 'Write a review — Camino' };

export default async function WriteReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string }>;
}) {
  const { trip } = await searchParams;
  const actor = await getCurrentUser();
  const profile = await getUserProfileData(actor.id);
  const trips = [
    ...profile.upcoming.map((u) => ({ id: u.id, name: u.name })),
    ...profile.past.map((p) => ({ id: p.id, name: p.name })),
  ];
  const initialTripId =
    trip && trips.some((t) => t.id === trip) ? trip : trips[0]?.id ?? '';

  return <WriteReviewScreen trips={trips} initialTripId={initialTripId} />;
}
