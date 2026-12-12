/* The store's opening UI state. Everything the prototype seeded here that was
   user data (messages, requests, packing, favourites, onboarding, identity) now
   comes from the database; only ephemeral UI defaults remain. */

import type { CaminoState } from './types';

export const INITIAL_STATE: CaminoState = {
  tab: 'chat',
  activeTrip: 'turtle',

  reviewText: '',
  reviewRating: 5,

  toast: '',
  searching: false,
  tourOn: false,
  tourStep: 0,
  tourCaption: '',

  consoleSec: 'dash',
  wizStep: 0,
  modTab: 'queue',
  anaRange: '30d',
  createStep: 0,
};
