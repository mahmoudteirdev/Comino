import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/dal/auth';
import { routes } from '@/lib/routes';
import { LandingView } from '@/components/marketing/LandingView';
import { PageLoading } from '@/components/shell/PageLoading';

async function RootContent() {
  const user = await getSessionUser();
  if (user) {
    redirect(routes.discover);
  }
  return <LandingView />;
}

export default function RootPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <RootContent />
    </Suspense>
  );
}
