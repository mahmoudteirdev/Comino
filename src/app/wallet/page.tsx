import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getBookings } from '@/lib/dal/social';
import { WalletScreen } from './WalletScreen';

export const metadata: Metadata = { title: 'Bookings & receipts — Camino' };

/* Per-viewer: the receipts are the actor's own bookings. */

export default async function WalletPage() {
  const actor = await getCurrentUser();
  const bookings = await getBookings(actor.id);
  return <WalletScreen bookings={bookings} />;
}
