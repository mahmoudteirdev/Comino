import type { Metadata } from 'next';
import { ChromeOff } from '@/components/shell/ChromeOff';
import { OnboardScreen } from './OnboardScreen';

export const metadata: Metadata = {
  title: 'Create your account — Camino',
  description: 'Tell us what moves you and we’ll match you to a group and a trip.',
};

export default function SignupPage() {
  const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  return (
    <>
      <ChromeOff />
      <OnboardScreen googleEnabled={googleEnabled} />
    </>
  );
}
