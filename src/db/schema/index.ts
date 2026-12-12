/* The schema barrel drizzle-kit reads and src/db passes to the query builder.

   What is NOT here is deliberate: the prototype's dashboard constants
   (LISTINGS, DEPARTURES, ALERTS, KPI_ORG, KPI_ADMIN, SERIES_*, ATLAS_CONTENT,
   ROSTER, MOD_QUEUE, MOD_FLAGGED) are views over these tables, not storage.
   They become queries in the DAL so the console shows real numbers instead of
   a second copy that can drift. */

export * from './reference';
export * from './atlas';
export * from './users';
export * from './groups';
export * from './social';
