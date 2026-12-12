import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getNgoProfile } from '@/lib/dal/organizer';
import { NgoScreen } from './NgoScreen';
import { PageLoading } from '@/components/shell/PageLoading';

export function generateStaticParams() {
  return [{ id: 'seawatch' }, { id: 'seawatch-ngo' }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const ngo = await getNgoProfile(id);
  return {
    title: ngo ? `${ngo.name} — Camino` : 'Partner — Camino',
    description: ngo?.mission ?? 'Verified local partner on Camino.',
  };
}

async function NgoContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ngo = await getNgoProfile(id);
  if (!ngo) notFound();
  return <NgoScreen ngo={ngo} />;
}

export default function NgoPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <NgoContent params={params} />
    </Suspense>
  );
}
