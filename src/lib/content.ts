/* Authored UI content — filter chips, marketing stats and quotes, onboarding
   interests, the guided-tour script, and the NGO safety copy.

   This is content the interface renders, not data the database owns, so it does
   not belong in the DAL. It still lives physically in the generated src/data
   modules (the design is its source), but the app imports it through here so that
   nothing under src/app or src/components reaches into src/data directly —
   src/data is now purely the database seed's input. */

import { REVIEWS } from '@/data/social';

export { FILTERS } from '@/data/trips';
/* Per-trip map coordinates for the Search map. Authored — the trips table has no
   coordinates of its own — so it stays UI content rather than a DAL read. */
export { COORDS } from '@/data/trips';
export { STATS, TESTIMONIALS, OB_INTERESTS, TOUR } from '@/data/social';

/** The "how we're verified" list shown on an NGO partner profile. */
export const SAFETY = REVIEWS.safety;
