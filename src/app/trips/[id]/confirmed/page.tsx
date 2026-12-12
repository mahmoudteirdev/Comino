import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTrip, getTripDetail, getTrips } from '@/lib/dal/trips';
import { ConfirmedScreen } from './ConfirmedScreen';

export async function generateStaticParams() {
  const trips = await getTrips();
  return trips.map((t) => ({ id: t.id }));
}

export const metadata: Metadata = { title: 'You’re going! — Camino' };

export default async function ConfirmedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const trip = await getTrip(id);
  if (!trip) notFound();

  const detail = await getTripDetail(id);

  return <ConfirmedScreen trip={trip} detail={detail} />;
}
