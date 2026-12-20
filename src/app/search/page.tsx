import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getEfforts, getPrices, getTripCoords, getTrips } from '@/lib/dal/trips';
import { SearchScreen } from './SearchScreen';
import styles from './SearchScreen.module.css';

export const metadata: Metadata = {
  title: 'Search trips — Camino',
  description:
    'Search volunteer and group trips by destination, cause, contribution ceiling, and effort level, or ask Camino AI.',
  alternates: { canonical: '/search' },
  openGraph: {
    title: 'Search trips — Camino',
    description:
      'Search volunteer and group trips by destination, cause, contribution ceiling, and effort level, or ask Camino AI.',
    url: '/search',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Search trips — Camino',
    description:
      'Search volunteer and group trips by destination, cause, contribution ceiling, and effort level, or ask Camino AI.',
  },
};

/* Reads the catalogue and its price/effort/coordinate maps; search and filtering
   happen on the client over this data, so the screen stays interactive. */

export default async function SearchPage() {
  const [trips, prices, efforts, coords] = await Promise.all([
    getTrips(),
    getPrices(),
    getEfforts(),
    getTripCoords(),
  ]);
  return (
    <main className={`st-fade ${styles.main}`}>
      <h1 className={styles.h1}>Search volunteer &amp; group trips</h1>
      <Suspense fallback={null}>
        <SearchScreen trips={trips} prices={prices} efforts={efforts} coords={coords} />
      </Suspense>
    </main>
  );
}
