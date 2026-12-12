import 'server-only';

import { asc, eq, inArray } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { tags } from '@/lib/cache-tags';
import type { City, Continent, Country, Place, Restaurant, Trip } from '@/data/types';
import { resolvePhotoUrl } from '@/lib/media';

/* The Explore atlas, read from the database.

   Replaces src/lib/atlas.ts, which merged ATLAS_MORE at module load on every
   request. The seed does that merge once, so these readers just query.

   The atlas is seeded reference data that no Server Action mutates, so every
   reader is cached with `'use cache'`, `cacheLife('max')`, and `tags.atlas` — it
   stays cached until the next deploy. The two readers that surface trip cards
   (`tripsForCity`, `getAtlasTree`) also carry `tags.trips`, so an organizer's
   edit to a trip refreshes the cards that quote it. `getPlaceCategories` needs no
   directive: it composes the already-cached `getPlaces`. */

export async function getContinents(): Promise<Continent[]> {
  'use cache';
  cacheTag(tags.atlas);
  cacheLife('max');
  const rows = await db.query.continents.findMany({ orderBy: (c) => asc(c.sort) });
  return rows.map((c) => ({ id: c.id, name: c.name, blurb: c.blurb }));
}

export async function getCountries(continentId: string): Promise<Country[]> {
  'use cache';
  cacheTag(tags.atlas);
  cacheLife('max');
  const rows = await db.query.countries.findMany({
    where: eq(schema.countries.continentId, continentId),
    orderBy: (c) => asc(c.sort),
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    blurb: c.blurb,
    lang: c.language,
    cur: c.currency,
    season: c.season,
  }));
}

export async function getCountry(id: string): Promise<Country | null> {
  'use cache';
  cacheTag(tags.atlas);
  cacheLife('max');
  const c = await db.query.countries.findFirst({ where: eq(schema.countries.id, id) });
  if (!c) return null;
  return {
    id: c.id,
    name: c.name,
    blurb: c.blurb,
    lang: c.language,
    cur: c.currency,
    season: c.season,
  };
}

export async function getCities(countryId: string): Promise<City[]> {
  'use cache';
  cacheTag(tags.atlas);
  cacheLife('max');
  const rows = await db.query.cities.findMany({
    where: eq(schema.cities.countryId, countryId),
    orderBy: (c) => asc(c.sort),
  });
  return rows.map((c) => ({ id: c.id, name: c.name }));
}

export async function getPlaces(cityId: string): Promise<Place[]> {
  'use cache';
  cacheTag(tags.atlas);
  cacheLife('max');
  const rows = await db.query.places.findMany({
    where: (p, { and, eq: e }) => and(e(p.cityId, cityId), e(p.status, 'published')),
    orderBy: (p) => asc(p.sort),
  });
  return rows.map((p) => ({ id: p.id, name: p.name, cat: p.cat, blurb: p.blurb }));
}

export interface FoundPlace extends Place {
  cityId: string;
}

export async function findPlace(id: string | null): Promise<FoundPlace | null> {
  'use cache';
  cacheTag(tags.atlas);
  cacheLife('max');
  if (!id) return null;
  const p = await db.query.places.findFirst({ where: eq(schema.places.id, id) });
  if (!p) return null;
  return { id: p.id, name: p.name, cat: p.cat, blurb: p.blurb, cityId: p.cityId };
}

export async function getRestaurants(cityId: string): Promise<Restaurant[]> {
  'use cache';
  cacheTag(tags.atlas);
  cacheLife('max');
  const rows = await db.query.restaurants.findMany({
    where: eq(schema.restaurants.cityId, cityId),
    orderBy: (r) => asc(r.sort),
  });
  return rows.map((r) => ({ n: r.name, c: r.cuisine, p: r.price }));
}

export async function cityName(id: string | null): Promise<string> {
  'use cache';
  cacheTag(tags.atlas);
  cacheLife('max');
  if (!id) return '';
  const c = await db.query.cities.findFirst({ where: eq(schema.cities.id, id) });
  return c?.name ?? '';
}

export async function countryOfCity(cityId: string | null): Promise<Country | null> {
  'use cache';
  cacheTag(tags.atlas);
  cacheLife('max');
  if (!cityId) return null;
  const c = await db.query.cities.findFirst({ where: eq(schema.cities.id, cityId) });
  return c ? getCountry(c.countryId) : null;
}

/** The categories present in a city, for the filter chips. */
export async function getPlaceCategories(cityId: string): Promise<string[]> {
  const rows = await getPlaces(cityId);
  return ['All', ...Array.from(new Set(rows.map((p) => p.cat)))];
}

/** Coordinates for a country's cities, for the Explore map toggle. */
export async function getCityCoords(countryId: string) {
  'use cache';
  cacheTag(tags.atlas);
  cacheLife('max');
  const rows = await db.query.cities.findMany({
    where: eq(schema.cities.countryId, countryId),
    orderBy: (c) => asc(c.sort),
  });
  return rows
    .filter((c) => c.lat != null && c.lng != null)
    .map((c) => ({ id: c.id, name: c.name, coords: [c.lat!, c.lng!] as [number, number] }));
}

/* Shaped like the catalogue cards the place view renders. `faces` is not read
   there, so it stays empty rather than costing a membership join. */
type TripRow = typeof schema.trips.$inferSelect;
function tripCard(t: TripRow): Trip {
  return {
    id: t.id,
    name: t.name,
    place: t.place,
    kind: t.kind,
    tagClass: t.tagClass,
    cats: t.cats,
    spots: t.capacity - t.seatsTaken <= 0 ? 'Waitlist' : `${t.capacity - t.seatsTaken} spots left`,
    slotId: `st-${t.id}`,
    img: resolvePhotoUrl(t.imgSeed),
    faces: [],
    blurb: t.blurb,
  };
}

function toCountry(c: typeof schema.countries.$inferSelect): Country {
  return {
    id: c.id,
    name: c.name,
    blurb: c.blurb,
    lang: c.language,
    cur: c.currency,
    season: c.season,
  };
}

export async function tripsForCity(cityId: string | null): Promise<Trip[]> {
  'use cache';
  cacheTag(tags.atlas, tags.trips);
  cacheLife('max');
  if (!cityId) return [];

  const links = await db.query.cityTrips.findMany({
    where: eq(schema.cityTrips.cityId, cityId),
  });
  if (links.length === 0) return [];

  const rows = await db.query.trips.findMany({
    where: inArray(
      schema.trips.id,
      links.map((l) => l.tripId)
    ),
  });

  return rows.map(tripCard);
}

/* The whole atlas, assembled once for the Explore drill-down.

   Explore navigates continents → countries → cities → places → place entirely on
   the client, so it needs the full tree in hand. Serving it from this Server
   Component read — rather than the old static `@/lib/atlas` import baked into the
   client bundle — is what keeps the ~68 KB atlas out of the first-load JS; it
   travels as data in the RSC payload for this one route instead. The shape is
   deliberately the record-of-arrays the screen indexes by level, so the client
   stays a thin renderer over it.

   A handful of full-table reads (the atlas is small and read-mostly) in
   parallel, then one keyed pass each to bucket them — no per-level round-trips. */
export interface AtlasTree {
  continents: Continent[];
  countriesByContinent: Record<string, Country[]>;
  citiesByCountry: Record<string, City[]>;
  placesByCity: Record<string, Place[]>;
  restaurantsByCity: Record<string, Restaurant[]>;
  /** cityId → [lat, lng], only for cities that have coordinates. */
  cityCoordsById: Record<string, [number, number]>;
  cityNameById: Record<string, string>;
  /** cityId → its country, so the place view can show the season. */
  countryByCityId: Record<string, Country>;
  /** cityId → the trips that visit it, for "trips that go here". */
  tripsByCity: Record<string, Trip[]>;
}

export async function getAtlasTree(): Promise<AtlasTree> {
  'use cache';
  cacheTag(tags.atlas, tags.trips);
  cacheLife('max');
  const [continentRows, countryRows, cityRows, placeRows, restaurantRows, cityTripRows] =
    await Promise.all([
      db.query.continents.findMany({ orderBy: (c) => asc(c.sort) }),
      db.query.countries.findMany({ orderBy: (c) => asc(c.sort) }),
      db.query.cities.findMany({ orderBy: (c) => asc(c.sort) }),
      db.query.places.findMany({
        where: (p, { eq: e }) => e(p.status, 'published'),
        orderBy: (p) => asc(p.sort),
      }),
      db.query.restaurants.findMany({ orderBy: (r) => asc(r.sort) }),
      db.query.cityTrips.findMany(),
    ]);

  const tripIds = [...new Set(cityTripRows.map((l) => l.tripId))];
  const tripRows = tripIds.length
    ? await db.query.trips.findMany({ where: inArray(schema.trips.id, tripIds) })
    : [];
  const tripById = new Map(tripRows.map((t) => [t.id, t]));

  const continents: Continent[] = continentRows.map((c) => ({
    id: c.id,
    name: c.name,
    blurb: c.blurb,
  }));

  const countriesByContinent: Record<string, Country[]> = {};
  const countryById = new Map<string, Country>();
  for (const c of countryRows) {
    const country = toCountry(c);
    (countriesByContinent[c.continentId] ??= []).push(country);
    countryById.set(c.id, country);
  }

  const citiesByCountry: Record<string, City[]> = {};
  const cityNameById: Record<string, string> = {};
  const cityCoordsById: Record<string, [number, number]> = {};
  const countryByCityId: Record<string, Country> = {};
  for (const c of cityRows) {
    (citiesByCountry[c.countryId] ??= []).push({ id: c.id, name: c.name });
    cityNameById[c.id] = c.name;
    if (c.lat != null && c.lng != null) cityCoordsById[c.id] = [c.lat, c.lng];
    const country = countryById.get(c.countryId);
    if (country) countryByCityId[c.id] = country;
  }

  const placesByCity: Record<string, Place[]> = {};
  for (const p of placeRows) {
    (placesByCity[p.cityId] ??= []).push({ id: p.id, name: p.name, cat: p.cat, blurb: p.blurb });
  }

  const restaurantsByCity: Record<string, Restaurant[]> = {};
  for (const r of restaurantRows) {
    (restaurantsByCity[r.cityId] ??= []).push({ n: r.name, c: r.cuisine, p: r.price });
  }

  const tripsByCity: Record<string, Trip[]> = {};
  for (const l of cityTripRows) {
    const t = tripById.get(l.tripId);
    if (t) (tripsByCity[l.cityId] ??= []).push(tripCard(t));
  }

  return {
    continents,
    countriesByContinent,
    citiesByCountry,
    placesByCity,
    restaurantsByCity,
    cityCoordsById,
    cityNameById,
    countryByCityId,
    tripsByCity,
  };
}
