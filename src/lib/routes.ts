/* The prototype switched the whole UI off a single `state.screen` string.
   This is that mapping made explicit: every screen name in the source has one
   URL here, so navigation is real routing and each screen is linkable. */

export const routes = {
  /* marketing + auth */
  landing: '/landing',
  login: '/login',
  signup: '/signup',
  howItWorks: '/how-it-works',

  /* discovery */
  discover: '/discover',
  search: '/search',
  explore: '/explore',
  planner: '/planner',
  saved: '/saved',

  /* a trip */
  trip: (id: string) => `/trips/${id}`,
  tripRequest: (id: string) => `/trips/${id}/request`,
  tripBooking: (id: string) => `/trips/${id}/booking`,
  tripConfirmed: (id: string) => `/trips/${id}/confirmed`,
  tripLive: (id: string) => `/trips/${id}/live`,
  tripRecap: (id: string) => `/trips/${id}/recap`,

  /* the group space */
  group: (id: string) => `/groups/${id}`,
  groupTab: (id: string, tab: string) => `/groups/${id}?tab=${tab}`,
  roster: (id: string) => `/groups/${id}/roster`,

  /* social */
  reviews: '/reviews',
  writeReview: '/reviews/new',
  impact: '/impact',
  ngo: (id: string) => `/ngo/${id}`,

  /* the signed-in traveller */
  profile: '/profile',
  inbox: '/inbox',
  messages: '/messages',
  dm: (name: string) => `/messages/${encodeURIComponent(name)}`,
  settings: '/settings',
  wallet: '/wallet',
  sos: '/sos',

  /* organizer */
  organizer: '/organizer',
  organizerFinances: '/organizer/finances',
  createTrip: '/organizer/trips/new',

  /* admin console */
  adminLogin: '/admin/login',
  admin: '/admin',
} as const;

/** Screen ids used by the guided tour, mapped to the URL each step targets. */
export function tourHref(screen: string, activeTrip = 'turtle', tab?: string): string {
  switch (screen) {
    case 'home':
      return routes.discover;
    case 'search':
      return routes.search;
    case 'trip':
      return routes.trip(activeTrip);
    case 'group':
      return tab ? routes.groupTab(activeTrip, tab) : routes.group(activeTrip);
    case 'request':
      return routes.tripRequest(activeTrip);
    case 'booking':
      return routes.tripBooking(activeTrip);
    case 'confirmed':
      return routes.tripConfirmed(activeTrip);
    case 'live':
      return routes.tripLive(activeTrip);
    case 'recap':
      return routes.tripRecap(activeTrip);
    case 'dashboard':
      return routes.organizer;
    case 'impact':
      return routes.impact;
    case 'reviews':
      return routes.reviews;
    case 'explore':
      return routes.explore;
    case 'planner':
      return routes.planner;
    default:
      return routes.discover;
  }
}
