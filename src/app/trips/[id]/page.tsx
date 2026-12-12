import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/dal/auth';
import { getMyTripStandings } from '@/lib/dal/groups';
import { getReviews, getSavedTripIds, getUserProfileData } from '@/lib/dal/social';
import { getTrip, getTripDetail, getTripMeta } from '@/lib/dal/trips';
import { tripGallery } from '@/lib/media';
import { TripScreen } from './TripScreen';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const trip = await getTrip(id);
  if (!trip) return { title: 'Trip not found — Camino' };
  return {
    title: `${trip.name} — Camino`,
    description: trip.blurb,
    openGraph: {
      title: `${trip.name} · ${trip.place}`,
      description: trip.blurb,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${trip.name} — Camino`,
      description: trip.blurb,
    },
  };
}

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const trip = await getTrip(id);
  if (!trip) notFound();

  const actor = await getCurrentUser();
  const [detail, meta, reviews, standings, savedIds, profile] = await Promise.all([
    getTripDetail(id),
    getTripMeta(id),
    getReviews(id),
    getMyTripStandings(actor.id),
    getSavedTripIds(actor.id),
    getUserProfileData(actor.id),
  ]);

  return (
    <TripScreen
      trip={trip}
      detail={detail}
      meta={meta}
      gallery={tripGallery(id)}
      reviews={reviews}
      standing={standings[id]}
      saved={savedIds.includes(id)}
      viewerReferralCode={profile.referralCode}
    />
  );
}

export { tripStaticParams as generateStaticParams } from '@/lib/route-params';
