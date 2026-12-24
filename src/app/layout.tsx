import type { Metadata } from 'next';
import localFont from 'next/font/local';
import '@/styles/organic.css';
import '@/styles/shell.css';
import { SessionProvider } from 'next-auth/react';
import { CaminoProvider } from '@/lib/state/store';
import { AppShell } from '@/components/shell/AppShell';
import { SpeedMonitor } from '@/components/shell/SpeedMonitor';

/* The design system pairs Caprasimo headings with Figtree body text, bundled
   locally so builds never fail when external Google Font servers flake. */
const caprasimo = localFont({
  src: './fonts/caprasimo.woff2',
  variable: '--font-caprasimo',
  weight: '400',
  display: 'swap',
});

const figtree = localFont({
  src: './fonts/figtree.woff2',
  variable: '--font-figtree',
  weight: '400 800',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://social-travel-alpha.vercel.app');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Camino — volunteer & group travel',
  description:
    'Find volunteer and group trips worth taking, plan them with the people going, and see the impact afterwards.',
  openGraph: {
    title: 'Camino — volunteer & group travel',
    description:
      'Find volunteer and group trips worth taking, plan them with the people going, and see the impact afterwards.',
    siteName: 'Camino',
    type: 'website',
    images: [{ url: '/images/hero/coastal-volunteers.jpg', width: 1200, height: 900, alt: 'Camino volunteers walking along a sunrise coastline' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Camino — volunteer & group travel',
    description:
      'Find volunteer and group trips worth taking, plan them with the people going, and see the impact afterwards.',
    images: ['/images/hero/coastal-volunteers.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${caprasimo.variable} ${figtree.variable}`}>
      <body>
        <SessionProvider>
          <CaminoProvider>
            <AppShell>{children}</AppShell>
          </CaminoProvider>
        </SessionProvider>
        {/* The script it loads is only served by Vercel. */}
        {process.env.VERCEL && <SpeedMonitor />}
      </body>
    </html>
  );
}
