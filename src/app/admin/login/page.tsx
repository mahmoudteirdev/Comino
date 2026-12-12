import type { Metadata } from 'next';
import { AdminLoginScreen } from './AdminLoginScreen';

export const metadata: Metadata = { title: 'Team sign-in — Camino' };

export default function AdminLoginPage() {
  return <AdminLoginScreen />;
}
