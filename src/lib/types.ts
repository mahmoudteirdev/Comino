/* Shared data-shape types.

   These describe the shapes the DAL returns and the screens consume. They are
   defined in src/data/types (alongside the seed data they also describe), but the
   app imports them through here so that nothing under src/app or src/components
   references src/data directly. Type-only, so nothing ships to the client. */

export type * from '@/data/types';
