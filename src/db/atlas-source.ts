/* The merged atlas, as the seed's input.

   Combines the core authored atlas (`src/data/atlas.ts`) with full global
   coverage (`src/data/world-expansion.ts`, including all Palestinian cities and
   every sovereign UN nation without Israel `il`). */

import {
  ATLAS_MORE,
  CITIES,
  CITY_COORDS,
  CONTINENTS,
  COUNTRIES,
  PLACES,
  RESTAURANTS,
} from '@/data/atlas';
import { EXTRA_CITIES_BY_COUNTRY, WORLD_EXPANSION } from '@/data/world-expansion';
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

  for (const [countryId, extraCities] of Object.entries(EXTRA_CITIES_BY_COUNTRY)) {
    for (const c of extraCities) {
      (cities[countryId] ??= []).push({ id: c.id, name: c.name });
      coords[c.id] = [c.coords[0], c.coords[1]];
      places[c.id] = c.places.map(([id, name, cat, blurb]) => ({ id, name, cat, blurb }));
      restaurants[c.id] = c.eats.map(([n, cuisine, price]) => ({ n, c: cuisine, p: price }));
    }
  }

  for (const entry of WORLD_EXPANSION) {
    (countries[entry.cont] ??= []).push({
      id: entry.id,
      name: entry.name,
      blurb: entry.blurb,
      lang: entry.lang,
      cur: entry.cur,
      season: entry.season,
    });

    for (const c of entry.cities) {
      (cities[entry.id] ??= []).push({ id: c.id, name: c.name });
      coords[c.id] = [c.coords[0], c.coords[1]];
      places[c.id] = c.places.map(([id, name, cat, blurb]) => ({ id, name, cat, blurb }));
      restaurants[c.id] = c.eats.map(([n, cuisine, price]) => ({ n, c: cuisine, p: price }));
    }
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
