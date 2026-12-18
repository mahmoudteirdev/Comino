import { describe, expect, it } from 'vitest';
import type { AtlasTree } from '@/lib/dal/atlas';
import {
  buildLocalConciergeReply,
  matchAtlasDestinations,
  matchCatalogTrips,
} from './catalog-concierge';
import type { Trip } from '@/data/types';

const SAMPLE_TRIPS: Trip[] = [
  {
    id: 'turtle',
    name: 'Sea Turtle Conservation',
    place: 'Tortuguero, Costa Rica',
    kind: 'Volunteer',
    tagClass: 'tag-accent-2',
    cats: ['volunteer', 'family'],
    spots: '3 spots left',
    slotId: 'st-turtle',
    img: '/images/trips/turtle.jpg',
    faces: ['MA', 'BI', '+7'],
    blurb: 'Night patrols and hatchery shifts on the Caribbean coast.',
  },
  {
    id: 'annapurna',
    name: 'Annapurna Circuit Trek',
    place: 'Nepal',
    kind: 'Adventure',
    tagClass: 'tag-accent',
    cats: ['adventure'],
    spots: '6 spots left',
    slotId: 'st-annapurna',
    img: '/images/trips/annapurna.jpg',
    faces: ['CO', '+5'],
    blurb: 'Fourteen days over high Himalayan passes.',
  },
];

const PRICES = { turtle: 820, annapurna: 1290 };
const EFFORTS = { turtle: 'Easy', annapurna: 'Challenging' };

const SAMPLE_ATLAS: AtlasTree = {
  continents: [{ id: 'middleeast', name: 'Middle East', blurb: 'Mediterranean crossroads' }],
  countriesByContinent: {
    middleeast: [
      {
        id: 'ps',
        name: 'Palestine',
        blurb: 'Historic olive hills and warm hospitality.',
        lang: 'Arabic',
        cur: 'ILS / JOD',
        season: 'Mar–May, Sep–Nov',
      },
    ],
  },
  citiesByCountry: {
    ps: [{ id: 'jrs', name: 'Jerusalem' }, { id: 'bth', name: 'Bethlehem' }],
  },
  placesByCity: {
    jrs: [{ id: 'p1', name: 'Old City Markets', cat: 'Culture', blurb: 'Historic limestone alleys.' }],
  },
  restaurantsByCity: {},
  cityCoordsById: { jrs: [31.78, 35.23], bth: [31.7, 35.2] },
  cityNameById: { jrs: 'Jerusalem', bth: 'Bethlehem' },
  countryByCityId: {
    jrs: {
      id: 'ps',
      name: 'Palestine',
      blurb: 'Historic olive hills and warm hospitality.',
      lang: 'Arabic',
      cur: 'ILS / JOD',
      season: 'Mar–May, Sep–Nov',
    },
    bth: {
      id: 'ps',
      name: 'Palestine',
      blurb: 'Historic olive hills and warm hospitality.',
      lang: 'Arabic',
      cur: 'ILS / JOD',
      season: 'Mar–May, Sep–Nov',
    },
  },
  tripsByCity: {},
};

describe('catalog-concierge', () => {
  it('filters active trips by category, max budget, and effort', () => {
    const res = matchCatalogTrips(SAMPLE_TRIPS, PRICES, EFFORTS, {
      category: 'volunteer',
      maxPriceEur: 900,
      effort: 'Easy',
    });
    expect(res).toHaveLength(1);
    expect(res[0]?.id).toBe('turtle');
  });

  it('matches destinations across World Atlas countries and cities', () => {
    const res = matchAtlasDestinations(SAMPLE_ATLAS, 'Palestine');
    expect(res.map((d) => d.cityId)).toContain('jrs');
    expect(res.map((d) => d.countryId)).toContain('ps');
  });

  it('builds actionable concierge replies with internal trip & explore links', () => {
    const reply = buildLocalConciergeReply(
      'Volunteer trip under €900 or cities in Palestine',
      SAMPLE_TRIPS,
      PRICES,
      EFFORTS,
      SAMPLE_ATLAS
    );
    expect(reply).toContain('/trips/turtle');
    expect(reply).toContain('/explore?level=places&cont=middleeast&country=ps&city=jrs');
  });
});
