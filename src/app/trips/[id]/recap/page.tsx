import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getGroupMedia, getMembers } from '@/lib/dal/groups';
import { getTrip, getTripMeta, getTrips } from '@/lib/dal/trips';
import { tripGallery } from '@/lib/media';
import { RecapScreen } from './RecapScreen';

export const metadata: Metadata = { title: 'Trip recap — Camino' };

export default async function RecapPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = await getTrip(id);
  if (!trip) notFound();

  const [meta, members, media, allTrips] = await Promise.all([
    getTripMeta(id),
    getMembers(id),
    getGroupMedia(id),
    getTrips(),
  ]);

  const starts = meta?.startsOn ? new Date(meta.startsOn) : null;
  const ends = meta?.endsOn ? new Date(meta.endsOn) : null;
  const days =
    starts && ends
      ? Math.max(1, Math.round((ends.getTime() - starts.getTime()) / 86_400_000))
      : 14;

  const photos =
    media.length > 0 ? media.slice(0, 6).map((m) => m.url) : tripGallery(id).slice(0, 3);
  const nextTrip = allTrips.find((t) => t.id !== id && t.spots !== 'Waitlist') ?? allTrips[0] ?? null;

  return (
    <RecapScreen
      trip={trip}
      days={days}
      friendsCount={Math.max(1, members.length - 1)}
      photos={photos}
      nextTrip={nextTrip}
    />
  );
}

export { tripStaticParams as generateStaticParams } from '@/lib/route-params';
