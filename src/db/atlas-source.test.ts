import { describe, expect, it } from 'vitest';
import {
  ATLAS_CITIES,
  ATLAS_COUNTRIES,
  ATLAS_PLACES,
  ATLAS_RESTAURANTS,
  CONTINENTS,
} from './atlas-source';
import { ATLAS_MORE, COUNTRIES } from '@/data/atlas';
import { EXTRA_CITIES_BY_COUNTRY, WORLD_EXPANSION } from '@/data/world-expansion';

/* The atlas merge is the one piece of derived reference data in the app; the
   seed inserts its result and the DAL reads it back. These assertions pin the
   shape the seed reproduces — the atlas parity test checks the database matches
   it, and the lookup helpers this module used to carry are gone, replaced by DB
   queries (covered in atlas.parity.test.ts). */

describe('atlas merge', () => {
  it('keeps every continent', () => {
    expect(CONTINENTS).toHaveLength(6);
  });

  it('folds ATLAS_MORE and WORLD_EXPANSION into the hand-authored countries', () => {
    const merged = Object.values(ATLAS_COUNTRIES).flat().length;
    const base = Object.values(COUNTRIES).flat().length;
    expect(merged).toBe(base + ATLAS_MORE.length + WORLD_EXPANSION.length);
  });

  it('gives The Americas all 35 countries', () => {
    expect(ATLAS_COUNTRIES.americas).toHaveLength(35);
    // Authored entries keep their order and stay ahead of the merged ones.
    expect(ATLAS_COUNTRIES.americas[0].id).toBe('cr');
  });

  it('does not mutate the imported source data', () => {
    // buildAtlas() must copy, or re-importing elsewhere would see a growing list.
    expect(COUNTRIES.americas).toHaveLength(5);
    expect(Object.values(COUNTRIES).flat()).toHaveLength(25);
  });

  it('adds each merged country its seed cities (plus extra Palestinian cities)', () => {
    for (const entry of ATLAS_MORE) {
      const extraCount = EXTRA_CITIES_BY_COUNTRY[entry.id]?.length ?? 0;
      expect(ATLAS_CITIES[entry.id]).toHaveLength(1 + extraCount);
      expect(ATLAS_CITIES[entry.id][0].id).toBe(entry.city.id);
    }
  });

  it('expands the merged tuple places into objects', () => {
    const [first] = ATLAS_MORE;
    const places = ATLAS_PLACES[first.city.id];
    expect(places).toHaveLength(first.city.places.length);
    expect(places[0]).toEqual({
      id: first.city.places[0][0],
      name: first.city.places[0][1],
      cat: first.city.places[0][2],
      blurb: first.city.places[0][3],
    });
  });

  it('expands the merged tuple restaurants into objects', () => {
    const [first] = ATLAS_MORE;
    const eats = ATLAS_RESTAURANTS[first.city.id];
    expect(eats[0]).toEqual({
      n: first.city.eats[0][0],
      c: first.city.eats[0][1],
      p: first.city.eats[0][2],
    });
  });
});
