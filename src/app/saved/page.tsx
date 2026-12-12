import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getSavedTrips } from '@/lib/dal/social';
import { PageLoading } from '@/components/shell/PageLoading';
import { SavedScreen } from './SavedScreen';

export const metadata: Metadata = { title: 'Saved trips — Camino' };

async function SavedContent() {
  const actor = await getCurrentUser();
  const saved = await getSavedTrips(actor.id);
  return <SavedScreen trips={saved} />;
}

export default function SavedPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <SavedContent />
    </Suspense>
  );
}
