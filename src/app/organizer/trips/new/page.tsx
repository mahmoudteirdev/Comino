import type { Metadata } from 'next';
import { getCurrentUser, assertTripOrganizer } from '@/lib/dal/auth';
import { getOrgForActor } from '@/lib/dal/organizer';
import { CreateTripScreen } from './CreateTripScreen';

export const metadata: Metadata = { title: 'Create a trip — Camino' };

export default async function CreateTripPage() {
  const actor = await getCurrentUser();
  if (actor.role !== 'admin') {
    const { tripId } = await getOrgForActor(actor.id);
    await assertTripOrganizer(actor, tripId);
  }

  return <CreateTripScreen />;
}
