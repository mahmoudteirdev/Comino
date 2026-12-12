/* The Explore atlas: continents → countries → cities → places, plus the
   restaurants attached to each city.

   The prototype kept a hand-authored core and merged ATLAS_MORE into it at
   module load. That merge happens once in the seed instead, so these tables
   hold the already-merged result and src/lib/atlas.ts can retire. */

import { relations } from 'drizzle-orm';
import { index, integer, pgTable, real, text } from 'drizzle-orm/pg-core';

export const continents = pgTable('continents', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  blurb: text('blurb').notNull(),
  sort: integer('sort').notNull().default(0),
});

export const countries = pgTable(
  'countries',
  {
    id: text('id').primaryKey(),
    continentId: text('continent_id')
      .notNull()
      .references(() => continents.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    blurb: text('blurb').notNull(),
    language: text('language').notNull(),
    currency: text('currency').notNull(),
    season: text('season').notNull(),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [index('countries_continent_idx').on(t.continentId, t.sort)]
);

export const cities = pgTable(
  'cities',
  {
    id: text('id').primaryKey(),
    countryId: text('country_id')
      .notNull()
      .references(() => countries.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    lat: real('lat'),
    lng: real('lng'),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [index('cities_country_idx').on(t.countryId, t.sort)]
);

export const places = pgTable(
  'places',
  {
    id: text('id').primaryKey(),
    cityId: text('city_id')
      .notNull()
      .references(() => cities.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    /** Landmark, Beach, Market, Nature, Viewpoint… drives the filter chips. */
    cat: text('cat').notNull(),
    blurb: text('blurb').notNull(),
    /** Console CMS state: published rows are the ones Explore shows. */
    status: text('status').notNull().default('published'),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [
    index('places_city_idx').on(t.cityId, t.sort),
    // The category chips filter within a city.
    index('places_city_cat_idx').on(t.cityId, t.cat),
  ]
);

export const restaurants = pgTable(
  'restaurants',
  {
    id: text('id').primaryKey(),
    cityId: text('city_id')
      .notNull()
      .references(() => cities.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    cuisine: text('cuisine').notNull(),
    /** "€" | "€€" | "€€€" as authored. */
    price: text('price').notNull(),
    sort: integer('sort').notNull().default(0),
  },
  (t) => [index('restaurants_city_idx').on(t.cityId, t.sort)]
);

/* ── relations ─────────────────────────────────────────────────────────── */

export const continentsRelations = relations(continents, ({ many }) => ({
  countries: many(countries),
}));

export const countriesRelations = relations(countries, ({ one, many }) => ({
  continent: one(continents, {
    fields: [countries.continentId],
    references: [continents.id],
  }),
  cities: many(cities),
}));

export const citiesRelations = relations(cities, ({ one, many }) => ({
  country: one(countries, { fields: [cities.countryId], references: [countries.id] }),
  places: many(places),
  restaurants: many(restaurants),
}));

export const placesRelations = relations(places, ({ one }) => ({
  city: one(cities, { fields: [places.cityId], references: [cities.id] }),
}));
