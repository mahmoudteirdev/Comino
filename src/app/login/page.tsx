import type { Metadata } from 'next';
import { ChromeOff } from '@/components/shell/ChromeOff';
import { LoginScreen } from './LoginScreen';

export const metadata: Metadata = { title: 'Sign in — Camino' };

export default function LoginPage() {
  return (
    <>
      <ChromeOff />
      <LoginScreen />
    </>
  );
}
