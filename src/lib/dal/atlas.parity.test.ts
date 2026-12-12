import { describe, expect, it } from 'vitest';
import {
  ATLAS_CITIES,
  ATLAS_COUNTRIES,
  ATLAS_PLACES,
  ATLAS_RESTAURANTS,
  CONTINENTS as MERGED_CONTINENTS,
} from '@/db/atlas-source';
import {
  cityName,
  countryOfCity,
  findPlace,
  getCities,
  getContinents,
  getCountries,
  getPlaceCategories,
  getPlaces,
  getRestaurants,
  tripsForCity,
} from './atlas';

/* Parity for the atlas: the database, read back through the DAL, must reproduce
   the merged atlas that src/db/atlas-source.ts builds from ATLAS_MORE — the same
   thing the seed inserts. These counts are the ones the Explore E2E spec asserts
   through the UI, so a seed or reader regression shows up here first with a much
   clearer message. */

const hasDb = Boolean(process.env.DATABASE_URL);
const describeDb = hasDb ? describe : describe.skip;

describeDb('atlas parity with the merged in-memory atlas', () => {
  it('returns every continent in order', async () => {
    const rows = await getContinents();
    expect(rows).toEqual(MERGED_CONTINENTS);
  });

  it('reproduces the merged country list per continent', async () => {
    for (const [continentId, expected] of Object.entries(ATLAS_COUNTRIES)) {
      const rows = await getCountries(continentId);
      expect(rows, `continent ${continentId}`).toHaveLength(expected.length);
      // Order is the seed's, so compare as sets of ids plus full field parity.
      expect(new Set(rows.map((r) => r.id))).toEqual(new Set(expected.map((e) => e.id)));
      for (const e of expected) {
        expect(rows.find((r) => r.id === e.id)).toEqual(e);
      }
    }
  });

  it('gives The Americas its 5 authored + 9 merged countries', async () => {
    expect(await getCountries('americas')).toHaveLength(14);
  });

  it('reproduces the merged city list per country', async () => {
    // Parallel: this is 25 round-trips to a remote database, and issuing them
    // sequentially takes longer than the test timeout for no benefit.
    await Promise.all(
      Object.entries(ATLAS_CITIES).map(async ([countryId, expected]) => {
        expect(await getCities(countryId), `country ${countryId}`).toEqual(expected);
      })
    );
  });

  it('reproduces places for all 89 cities', async () => {
    const cities = Object.values(ATLAS_CITIES).flat().map((c) => c.id);
    await Promise.all(
      cities.map(async (cityId) => {
        const expected = ATLAS_PLACES[cityId] ?? [];
        if (expected.length === 0) return;
        expect(await getPlaces(cityId), `city ${cityId}`).toEqual(expected);
      })
    );
  });

  it('reproduces restaurants for all 89 cities', async () => {
    const cities = Object.values(ATLAS_CITIES).flat().map((c) => c.id);
    await Promise.all(
      cities.map(async (cityId) => {
        const expected = ATLAS_RESTAURANTS[cityId] ?? [];
        if (expected.length === 0) return;
        expect(await getRestaurants(cityId), `city ${cityId}`).toEqual(expected);
      })
    );
  });

  it('resolves a place back to its city', async () => {
    expect(await findPlace('sj1')).toMatchObject({
      name: 'Mercado Central',
      cityId: 'sj',
    });
    expect(await findPlace('nope')).toBeNull();
    expect(await findPlace(null)).toBeNull();
  });

  it('resolves city names and their country', async () => {
    expect(await cityName('tort')).toBe('Tortuguero');
    expect(await cityName('nope')).toBe('');
    expect(await countryOfCity('sj')).toMatchObject({ id: 'cr', name: 'Costa Rica' });
    expect(await countryOfCity('nope')).toBeNull();
  });

  it('builds the category chips for a city, All first', async () => {
    const cats = await getPlaceCategories('sj');
    expect(cats[0]).toBe('All');
    expect(cats).toContain('Market');
  });

  it('maps a city to the trips that visit it', async () => {
    expect((await tripsForCity('tort')).map((t) => t.id)).toEqual(['turtle']);
    expect(await tripsForCity('nope')).toEqual([]);
    expect(await tripsForCity(null)).toEqual([]);
  });
});
