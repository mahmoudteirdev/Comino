import type { Metadata } from 'next';
import { getCurrentUser, assertTripOrganizer } from '@/lib/dal/auth';
import { getPendingRequests, getGroupUpdates } from '@/lib/dal/groups';
import { getNgoProfile, getOrgForActor, getOrgTrips, getRoster, getTripKpis } from '@/lib/dal/organizer';
import { getTripDocs } from '@/lib/dal/trips';
import { OrganizerScreen } from './OrganizerScreen';

export const metadata: Metadata = { title: 'Organizer dashboard — Camino' };

export default async function OrganizerPage({
  searchParams,
}: {
  searchParams: Promise<{ trip?: string }>;
}) {
  const { trip: requestedTrip } = await searchParams;
  const actor = await getCurrentUser();
  const { orgId, tripId: defaultTripId } = await getOrgForActor(actor.id);
  const orgTrips = await getOrgTrips(orgId);
  const tripId =
    requestedTrip && orgTrips.some((t) => t.id === requestedTrip)
      ? requestedTrip
      : defaultTripId;

  await assertTripOrganizer(actor, tripId);

  const [org, kpis, pending, roster, updates, docs] = await Promise.all([
    getNgoProfile(orgId),
    getTripKpis(tripId),
    getPendingRequests(tripId),
    getRoster(tripId),
    getGroupUpdates(tripId),
    getTripDocs(tripId),
  ]);

  const activeTrip = orgTrips.find((t) => t.id === tripId);

  return (
    <OrganizerScreen
      tripId={tripId}
      tripName={activeTrip?.name ?? 'Your trip'}
      orgId={orgId}
      orgName={org?.name ?? 'Camino Partner'}
      orgLogo={org?.logo ?? '/images/ngo/seawatch.jpg'}
      orgStatus={org?.status ?? 'Pending'}
      orgRegistrationNumber={org?.registrationNumber ?? null}
      orgRegistrationDocUrl={org?.registrationDocUrl ?? null}
      orgTrips={orgTrips}
      kpis={kpis!}
      pending={pending}
      roster={roster}
      updates={updates}
      docs={docs.map((d) => d.t)}
    />
  );
}
