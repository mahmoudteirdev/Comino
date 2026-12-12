/* The client store, ported from the prototype's single `state` object.

   After the backend migration it holds only ephemeral UI state — which tab or
   console section is open, draft filter and composer values, the guided-tour
   position, a toast. Everything that was user data (requests, messages, packing,
   favourites, the planner, identity, preferences) now lives in Postgres and is
   read through the DAL, so none of it is here and nothing is persisted. */

export interface CaminoState {
  /* discovery + trip context */
  tab: string;
  activeTrip: string;

  /* review composer draft */
  reviewText: string;
  reviewRating: number;

  /* transient UI */
  toast: string;
  searching: boolean;
  tourOn: boolean;
  tourStep: number;
  tourCaption: string;

  /* organizer console UI */
  consoleSec: string;
  wizStep: number;
  modTab: string;
  anaRange: string;
  createStep: number;
}

export type Patch = Partial<CaminoState>;
