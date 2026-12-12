/* The merged atlas, as the seed's input.

   The prototype kept a hand-written core (COUNTRIES/CITIES/PLACES/RESTAURANTS)
   and folded ATLAS_MORE into it at runtime. That merge now happens here, once, as
   seed input — the database holds the already-merged result and the running app
   reads it through the DAL (src/lib/dal/atlas.ts), never this.

   Imported only by the seed and the atlas parity test; nothing under src/app or
   src/lib/dal depends on it. The former src/lib/atlas.ts also carried lookup
   helpers (findPlace/cityName/…) — those are gone, replaced by DB queries. */

import {
  ATLAS_MORE,
  CITIES,
  CITY_COORDS,
  CONTINENTS,
  COUNTRIES,
  PLACES,
  RESTAURANTS,
} from '@/data/atlas';
import type { City, Country, Place, Restaurant } from '@/data/types';

function buildAtlas() {
  const countries: Record<string, Country[]> = {};
  for (const [k, v] of Object.entries(COUNTRIES)) countries[k] = [...v];

  const cities: Record<string, City[]> = {};
  for (const [k, v] of Object.entries(CITIES)) cities[k] = [...v];

  const places: Record<string, Place[]> = { ...PLACES };
  const restaurants: Record<string, Restaurant[]> = { ...RESTAURANTS };
  const coords: Record<string, [number, number]> = { ...CITY_COORDS };

  for (const entry of ATLAS_MORE) {
    (countries[entry.cont] ??= []).push({
      id: entry.id,
      name: entry.name,
      blurb: entry.blurb,
      lang: entry.lang,
      cur: entry.cur,
      season: entry.season,
    });

    const c = entry.city;
    (cities[entry.id] ??= []).push({ id: c.id, name: c.name });
    coords[c.id] = c.coords;
    places[c.id] = c.places.map(([id, name, cat, blurb]) => ({ id, name, cat, blurb }));
    restaurants[c.id] = c.eats.map(([n, cuisine, price]) => ({ n, c: cuisine, p: price }));
  }

  return { countries, cities, places, restaurants, coords };
}

const atlas = buildAtlas();

export const ATLAS_COUNTRIES = atlas.countries;
export const ATLAS_CITIES = atlas.cities;
export const ATLAS_PLACES = atlas.places;
export const ATLAS_RESTAURANTS = atlas.restaurants;
export const ATLAS_CITY_COORDS = atlas.coords;
export { CONTINENTS };
