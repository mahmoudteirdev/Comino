import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getUserProfileData } from '@/lib/dal/social';
import { getTripMeta } from '@/lib/dal/trips';
import { SosScreen } from './SosScreen';

export const metadata: Metadata = { title: 'Emergency help — Camino' };

export default async function SosPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string }>;
}) {
  const { trip } = await searchParams;
  const actor = await getCurrentUser();
  const profile = await getUserProfileData(actor.id);
  const tripId = trip || profile.upcoming[0]?.id || 'turtle';
  const meta = await getTripMeta(tripId);

  return (
    <SosScreen
      tripId={tripId}
      coordinatorName={meta?.organizerName ?? 'Local coordinator'}
      coordinatorInitials={meta?.organizerInitials ?? 'LC'}
      coordinatorPhone={meta?.orgEmergencyPhone ?? '+506 2709 8000'}
    />
  );
}
