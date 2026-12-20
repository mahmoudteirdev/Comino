import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/dal/auth';
import { routes } from '@/lib/routes';
import { LandingView } from '@/components/marketing/LandingView';
import { PageLoading } from '@/components/shell/PageLoading';

export const metadata: Metadata = {
  title: 'Camino — volunteer & group travel',
  description:
    'Join a small group, choose your route together, and spend two weeks doing something that matters with a verified local partner.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Camino — volunteer & group travel',
    description:
      'Join a small group, choose your route together, and spend two weeks doing something that matters with a verified local partner.',
    url: '/',
    type: 'website',
    images: [{ url: '/images/hero/coastal-volunteers.jpg', width: 1200, height: 900, alt: 'Camino volunteers walking along a sunrise coastline' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Camino — volunteer & group travel',
    description:
      'Join a small group, choose your route together, and spend two weeks doing something that matters with a verified local partner.',
    images: ['/images/hero/coastal-volunteers.jpg'],
  },
};

const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL || 'https://social-travel-alpha.vercel.app';

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'Camino',
      url: SITE_URL,
      description:
        'Small-group volunteer and adventure travel platform partnering with verified local organizations.',
    },
    {
      '@type': 'WebSite',
      name: 'Camino',
      url: SITE_URL,
    },
  ],
};

async function RootContent() {
  const user = await getSessionUser();
  if (user) {
    redirect(routes.discover);
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <LandingView />
    </>
  );
}

export default function RootPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <RootContent />
    </Suspense>
  );
}
