import type { Metadata } from 'next';
import { ChromeOff } from '@/components/shell/ChromeOff';
import { LoginScreen } from './LoginScreen';

export const metadata: Metadata = { title: 'Sign in — Camino' };

export default function LoginPage() {
  const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  return (
    <>
      <ChromeOff />
      <LoginScreen googleEnabled={googleEnabled} />
    </>
  );
}
