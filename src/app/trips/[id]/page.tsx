import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSessionUser } from '@/lib/dal/auth';
import { getMyTripStandings, type TripStanding } from '@/lib/dal/groups';
import { getReviews, getSavedTripIds, getUserProfileData } from '@/lib/dal/social';
import { getPriceTiers, getRoutes, getStops, getTrip, getTripDetail, getTripMeta } from '@/lib/dal/trips';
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
    alternates: { canonical: `/trips/${id}` },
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

  const actor = await getSessionUser();
  const [detail, meta, reviews, priceTiers, tripRoutes, stops, standings, savedIds, profile] =
    await Promise.all([
      getTripDetail(id),
      getTripMeta(id),
      getReviews(id),
      getPriceTiers(id),
      getRoutes(id),
      getStops(id),
      actor ? getMyTripStandings(actor.id) : Promise.resolve({} as Record<string, TripStanding>),
      actor ? getSavedTripIds(actor.id) : Promise.resolve([]),
      actor ? getUserProfileData(actor.id) : Promise.resolve(null),
    ]);

  return (
    <TripScreen
      trip={trip}
      detail={detail}
      meta={meta}
      gallery={tripGallery(id)}
      reviews={reviews}
      priceTiers={priceTiers}
      tripRoutes={tripRoutes}
      stops={stops}
      standing={standings[id]}
      saved={savedIds.includes(id)}
      viewerReferralCode={profile?.referralCode}
      isGuest={!actor}
    />
  );
}

export { tripStaticParams as generateStaticParams } from '@/lib/route-params';
