import type { Metadata } from 'next';
import { getCurrentUser, assertTripOrganizer } from '@/lib/dal/auth';
import { getFinances } from '@/lib/dal/organizer';
import { FinancesScreen } from './FinancesScreen';

export const metadata: Metadata = { title: 'Finances — Camino' };

/* Organizer-only, and live. proxy.ts keeps travellers out; assertTripOrganizer
   is the authoritative gate. */

const ORG = 'seawatch-ngo';

export default async function FinancesPage() {
  const actor = await getCurrentUser();
  if (actor.role !== 'admin') await assertTripOrganizer(actor, 'turtle');

  const finances = await getFinances(ORG);
  return <FinancesScreen finances={finances} />;
}
