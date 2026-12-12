import type { Metadata } from 'next';
import localFont from 'next/font/local';
import '@/styles/organic.css';
import '@/styles/shell.css';
import { SessionProvider } from 'next-auth/react';
import { CaminoProvider } from '@/lib/state/store';
import { AppShell } from '@/components/shell/AppShell';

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

export const metadata: Metadata = {
  title: 'Camino — volunteer & group travel',
  description:
    'Find volunteer and group trips worth taking, plan them with the people going, and see the impact afterwards.',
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
      </body>
    </html>
  );
}
