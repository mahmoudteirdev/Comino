/* Cache tag builders, in one place.

   Tag strings scattered across readers and actions drift, and a mistyped tag
   fails silently: the write succeeds, the cache is never invalidated, and the
   user sees stale data with no error. Building them from these helpers means a
   rename is a compile error instead.

   Used by `cacheTag()` in the DAL and `updateTag()`/`revalidateTag()` in the
   actions once cacheComponents is enabled (see next.config.ts). */

export const tags = {
  /* reference data */
  trips: 'trips:all',
  trip: (id: string) => `trip:${id}`,
  atlas: 'atlas:all',
  place: (id: string) => `place:${id}`,

  /* a trip's group */
  groupMessages: (tripId: string) => `group:${tripId}:messages`,
  groupUpdates: (tripId: string) => `group:${tripId}:updates`,
  groupRequests: (tripId: string) => `group:${tripId}:requests`,
  groupMembers: (tripId: string) => `group:${tripId}:members`,
  groupExpenses: (tripId: string) => `group:${tripId}:expenses`,
  groupMedia: (tripId: string) => `group:${tripId}:media`,
  routeComments: (routeId: string) => `route:${routeId}:comments`,
  routeDecision: (tripId: string) => `trip:${tripId}:route`,
  routeProposals: (tripId: string) => `group:${tripId}:proposals`,

  /* per-user */
  userPlanner: (userId: string) => `user:${userId}:planner`,
  userFavorites: (userId: string) => `user:${userId}:favorites`,
  userSaved: (userId: string) => `user:${userId}:saved`,
  userPacking: (userId: string, tripId: string) => `user:${userId}:packing:${tripId}`,
  userPrefs: (userId: string) => `user:${userId}:prefs`,
  userBookings: (userId: string) => `user:${userId}:bookings`,
  userNotifications: (userId: string) => `user:${userId}:notifications`,
  userRequest: (userId: string, tripId: string) => `user:${userId}:request:${tripId}`,
  userProfile: (userId: string) => `user:${userId}:profile`,

  /* messaging */
  dmThreads: (userId: string) => `user:${userId}:dm`,
  dmMessages: (threadId: string) => `dm:${threadId}`,

  /* social + console */
  reviews: (tripId: string) => `reviews:${tripId}`,
  moderationQueue: 'moderation:queue',
  orgListings: (orgId: string) => `org:${orgId}:listings`,
  orgFinance: (orgId: string) => `org:${orgId}:finance`,
  orgsAll: 'orgs:all',
} as const;
