import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPriceTiers, getTrip, getTripDetail, getTrips } from '@/lib/dal/trips';
import { BookingScreen } from './BookingScreen';

export async function generateStaticParams() {
  const trips = await getTrips();
  return trips.map((t) => ({ id: t.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const trip = await getTrip(id);
  return { title: trip ? `Secure your spot — ${trip.name}` : 'Booking — Camino' };
}

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const trip = await getTrip(id);
  if (!trip) notFound();

  const [detail, tiers] = await Promise.all([
    getTripDetail(id),
    getPriceTiers(id),
  ]);

  /* Deposit and balance come from the trip's price tiers rather than being
     hard-coded in the component, so changing the split is a data edit. */
  const deposit = tiers.find((t) => /deposit/i.test(t.name))?.amount ?? '—';
  const balance = tiers.find((t) => /balance/i.test(t.name))?.amount ?? '—';

  return (
    <BookingScreen
      tripId={trip.id}
      tripName={trip.name}
      cost={detail?.cost ?? '—'}
      deposit={deposit}
      balance={balance}
    />
  );
}
