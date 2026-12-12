import type { Metadata } from 'next';
import { getEfforts, getPrices, getTripCoords, getTrips } from '@/lib/dal/trips';
import { SearchScreen } from './SearchScreen';

export const metadata: Metadata = {
  title: 'Search trips — Camino',
  description: 'Search volunteer and group trips by destination, cause, price and effort.',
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
  return <SearchScreen trips={trips} prices={prices} efforts={efforts} coords={coords} />;
}
