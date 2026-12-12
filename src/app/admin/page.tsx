import type { Metadata } from 'next';
import { getCurrentUser, assertTripOrganizer } from '@/lib/dal/auth';
import { getConsoleData, getOrgForActor } from '@/lib/dal/organizer';
import { ChromeOff } from '@/components/shell/ChromeOff';
import { ConsoleScreen } from './ConsoleScreen';

export const metadata: Metadata = {
  title: 'Console — Camino',
  robots: { index: false, follow: false },
};

/* Role decides the console: admins get the platform view, organizers their org's.
   proxy.ts already keeps travellers out; the gate here is authoritative — an
   admin passes, an organizer is checked against their org trip, anyone else is
   refused rather than shown the console. */

export default async function AdminPage() {
  const actor = await getCurrentUser();
  const isAdmin = actor.role === 'admin';
  const { orgId, tripId } = await getOrgForActor(actor.id);
  if (!isAdmin) await assertTripOrganizer(actor, tripId);

  const data = await getConsoleData(isAdmin, orgId);

  return (
    <>
      <ChromeOff />
      <ConsoleScreen isAdmin={isAdmin} actorInitials={actor.initials} data={data} />
    </>
  );
}
