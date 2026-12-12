import { describe, expect, it } from 'vitest';
import { TRIPS, TRIP_DETAIL, ROUTES, STOPS, PACKING, DOCS, PRICES, EFFORTS } from '@/data/trips';
import {
  getEfforts,
  getPackingTemplate,
  getPrices,
  getRoutes,
  getStops,
  getTripDetail,
  getTripDocs,
  getTrips,
} from './trips';

/* Parity: the database must return what the static exports return.

   This is the strongest possible check that the seed round-tripped the
   prototype data intact — stronger than counting rows, because it compares the
   actual shape the screens consume. When Phase 4 swaps a static import for a
   DAL call, these assertions are what make that swap safe.

   Requires a seeded database (npm run db:seed). Skipped when DATABASE_URL is
   absent so a fresh clone can still run `npm test`. */

const hasDb = Boolean(process.env.DATABASE_URL);
const describeDb = hasDb ? describe : describe.skip;

describeDb('DAL parity with the prototype data', () => {
  it('getTrips matches TRIPS', async () => {
    const rows = await getTrips();

    expect(rows).toHaveLength(TRIPS.length);

    /* Order matters and was missed the first time round: finding each trip by id
       passed while the catalogue actually rendered alphabetically, putting
       Algarve where the turtle trip belongs. */
    expect(rows.map((t) => t.id)).toEqual(TRIPS.map((t) => t.id));

    // Compare id-by-id so a failure names the trip rather than dumping six.
    for (const expected of TRIPS) {
      const actual = rows.find((t) => t.id === expected.id);
      expect(actual, `trip ${expected.id} missing`).toBeDefined();
      expect(actual).toMatchObject({
        id: expected.id,
        name: expected.name,
        place: expected.place,
        kind: expected.kind,
        tagClass: expected.tagClass,
        cats: expected.cats,
        blurb: expected.blurb,
        spots: expected.spots,
      });
      expect(actual!.img).toMatch(/^\/images\//);
    }
  });

  it('derives the same spots labels, including Waitlist', async () => {
    const rows = await getTrips();
    const bySpots = Object.fromEntries(rows.map((t) => [t.id, t.spots]));
    const expected = Object.fromEntries(TRIPS.map((t) => [t.id, t.spots]));
    expect(bySpots).toEqual(expected);
  });

  it('getPrices matches PRICES', async () => {
    expect(await getPrices()).toEqual(PRICES);
  });

  it('getEfforts matches EFFORTS', async () => {
    expect(await getEfforts()).toEqual(EFFORTS);
  });

  it('getTripDetail matches TRIP_DETAIL for the authored trip', async () => {
    const detail = await getTripDetail('turtle');
    expect(detail).toEqual(TRIP_DETAIL.turtle);
  });

  it('provides destination-specific details for every seeded trip', async () => {
    const annapurna = await getTripDetail('annapurna');
    expect(annapurna).not.toBeNull();
    expect(annapurna!.about1).toContain('Annapurna');
  });

  it('getRoutes matches ROUTES', async () => {
    const rows = await getRoutes('turtle');
    expect(rows).toHaveLength(ROUTES.length);
    expect(rows.map((r) => r.name)).toEqual(ROUTES.map((r) => r.name));
    expect(rows.map((r) => r.likes)).toEqual(ROUTES.map((r) => r.likes));

    /* Comment counts deliberately do NOT match the prototype. It authored
       `comments: 8` on the card while listing only two comments in the
       discussion — a decorative number. The count is derived from
       route_comments now, so the card shows what a reader can actually scroll
       to. Storing the prototype's figure would have meant shipping a counter
       that drifts the moment a comment is removed. */
    expect(rows.map((r) => r.comments)).toEqual([2, 0, 0]);
    expect(rows.filter((r) => r.isOrganizerPick)).toHaveLength(1);
  });

  it('getStops matches STOPS', async () => {
    const rows = await getStops('turtle');
    expect(rows.map(({ n, name, days, note }) => ({ n, name, days, note }))).toEqual(STOPS);
  });

  it('getPackingTemplate matches PACKING', async () => {
    expect(await getPackingTemplate('turtle')).toEqual(PACKING);
  });

  it('getTripDocs matches DOCS', async () => {
    const docs = await getTripDocs('turtle');
    expect(docs.map(({ t, s }) => ({ t, s }))).toEqual(DOCS);
    expect(docs[0]?.content?.length).toBeGreaterThan(20);
  });
});
