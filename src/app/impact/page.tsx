import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/dal/auth';
import { getUserImpact } from '@/lib/dal/social';
import { PageLoading } from '@/components/shell/PageLoading';
import { ImpactScreen } from './ImpactScreen';

export const metadata: Metadata = { title: 'Your impact — Camino' };

async function ImpactContent() {
  const actor = await getCurrentUser();
  const impact = await getUserImpact(actor.id);
  return <ImpactScreen impact={impact} userName={actor.name} />;
}

export default function ImpactPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ImpactContent />
    </Suspense>
  );
}
