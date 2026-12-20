import type { Metadata } from 'next';
import { ChromeOff } from '@/components/shell/ChromeOff';
import { LoginScreen } from './LoginScreen';

export const metadata: Metadata = {
  title: 'Sign in — Camino',
  description: 'Sign in to your Camino account to save trips, join small travel groups, and coordinate routes.',
  alternates: { canonical: '/login' },
  openGraph: {
    title: 'Sign in — Camino',
    description: 'Sign in to your Camino account to save trips, join small travel groups, and coordinate routes.',
    url: '/login',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sign in — Camino',
    description: 'Sign in to your Camino account to save trips, join small travel groups, and coordinate routes.',
  },
};

export default function LoginPage() {
  const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  return (
    <>
      <ChromeOff />
      <LoginScreen googleEnabled={googleEnabled} />
    </>
  );
}
