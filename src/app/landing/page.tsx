import type { Metadata } from 'next';
import { LandingView } from '@/components/marketing/LandingView';

export const metadata: Metadata = {
  title: 'Camino — travel together, leave it better',
  description:
    'Join a small group, choose your route together, and spend two weeks doing something that matters — with a verified local partner.',
};

export default function LandingPage() {
  return <LandingView />;
}
