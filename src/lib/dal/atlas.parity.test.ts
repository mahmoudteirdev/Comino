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

  it('gives The Americas all 35 countries and Middle East includes Palestine without il', async () => {
    expect(await getCountries('americas')).toHaveLength(35);
    const me = await getCountries('middleeast');
    expect(me.some((c) => c.id === 'il')).toBe(false);
    expect(me.some((c) => c.id === 'ps' && c.name === 'Palestine')).toBe(true);
    expect(await getCities('ps')).toHaveLength(7);
  });

  it('reproduces the merged city list per country', async () => {
    const entries = Object.entries(ATLAS_CITIES);
    for (let i = 0; i < entries.length; i += 25) {
      await Promise.all(
        entries.slice(i, i + 25).map(async ([countryId, expected]) => {
          expect(await getCities(countryId), `country ${countryId}`).toEqual(expected);
        })
      );
    }
  }, 30_000);

  it('reproduces places for all world cities', async () => {
    const cities = Object.values(ATLAS_CITIES).flat().map((c) => c.id);
    for (let i = 0; i < cities.length; i += 25) {
      await Promise.all(
        cities.slice(i, i + 25).map(async (cityId) => {
          const expected = ATLAS_PLACES[cityId] ?? [];
          if (expected.length === 0) return;
          expect(await getPlaces(cityId), `city ${cityId}`).toEqual(expected);
        })
      );
    }
  }, 45_000);

  it('reproduces restaurants for all world cities', async () => {
    const cities = Object.values(ATLAS_CITIES).flat().map((c) => c.id);
    for (let i = 0; i < cities.length; i += 25) {
      await Promise.all(
        cities.slice(i, i + 25).map(async (cityId) => {
          const expected = ATLAS_RESTAURANTS[cityId] ?? [];
          if (expected.length === 0) return;
          expect(await getRestaurants(cityId), `city ${cityId}`).toEqual(expected);
        })
      );
    }
  }, 45_000);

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
