import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/dal/auth';
import { getMyRequest } from '@/lib/dal/groups';
import { getTrip, getTripDetail, getTripMeta } from '@/lib/dal/trips';
import { RequestScreen } from './RequestScreen';

/* Per-viewer: reading getCurrentUser() (cookies) makes this a request-time read,
   not a build-time bake of one person's request status. Under Cache Components
   that read is a dynamic hole the route's loading.tsx Suspense-wraps, while the
   static shell prerenders around it. */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const trip = await getTrip(id);
  return { title: trip ? `Request to join ${trip.name} — Camino` : 'Request — Camino' };
}

export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const trip = await getTrip(id);
  if (!trip) notFound();

  const actor = await getCurrentUser();
  const [detail, meta, request] = await Promise.all([
    getTripDetail(id),
    getTripMeta(id),
    getMyRequest(actor.id, id),
  ]);

  return (
    <RequestScreen
      trip={trip}
      detail={detail}
      organizerFirstName={meta?.organizerName.split(' ')[0] ?? 'The organizer'}
      status={request?.status ?? null}
    />
  );
}

export { tripStaticParams as generateStaticParams } from '@/lib/route-params';
