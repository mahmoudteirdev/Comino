import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCurrentUser, assertTripOrganizer } from '@/lib/dal/auth';
import { getTrip } from '@/lib/dal/trips';
import { getRoster } from '@/lib/dal/organizer';
import { RosterScreen } from './RosterScreen';

export const metadata: Metadata = { title: 'Roster — Camino' };

/* The roster carries payment status, so it is the organizer's to see. Reads on
   demand and gates with assertTripOrganizer. */

export default async function RosterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await getTrip(id))) notFound();

  const actor = await getCurrentUser();
  await assertTripOrganizer(actor, id);

  const roster = await getRoster(id);
  return <RosterScreen roster={roster} />;
}

export { tripStaticParams as generateStaticParams } from '@/lib/route-params';
