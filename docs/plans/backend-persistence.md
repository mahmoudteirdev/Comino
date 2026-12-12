# Implementation Plan: Backend & Persistence

## Overview

Camino currently renders 33 screens from static TypeScript imports and keeps every
mutation in a client-side reducer mirrored to `localStorage`. This plan replaces that
with PostgreSQL behind a server-only Data Access Layer: Server Components read through
`use cache`, Server Actions write and invalidate, and the client store shrinks to the
UI state that genuinely belongs on the client.

The end state is an app where two browsers see the same data, a refresh survives a
cleared cache, and an organizer approving a request actually changes something.

## Requirements

- Every value that is user data moves to Postgres; reference data is seeded from the
  existing `src/data/*.ts` so nothing is retyped.
- Reads happen in Server Components. Client components receive data as props.
- Writes happen in Server Actions, never in client handlers.
- The client store keeps only ephemeral UI state (open tab, draft text, toasts).
- Behaviour visible to the user does not change. The port's screens are the spec.
- No secret, connection string, or user record reaches the browser bundle.

## Assumptions & constraints

- **Auth is out of scope** for this plan but must be designed around. Every DAL
  function takes an actor; `getCurrentUser()` initially returns a fixed seeded user.
  Auth.js replaces that one function later without touching call sites.
- **Payments stay mocked.** `payNow` writes a booking row with `status: 'deposit'`;
  no card data is captured or stored. Stripe is a separate plan and depends on this one.
- Single Postgres instance, no read replicas, no multi-tenancy beyond `org_id`.
- Existing behaviour is the acceptance criterion, so characterization tests come
  before the migration of each screen (see Testing Strategy).

## Decision points (confirm before Phase 1)

| Decision | Recommendation | Why |
| --- | --- | --- |
| ORM | **Drizzle** | SQL-shaped, tiny runtime, no engine binary — behaves well under `use cache` and on serverless. Prisma is a defensible alternative if you prefer its migrations and studio. |
| Postgres host | **Neon** (or any managed PG) | Serverless driver + branching makes preview environments cheap. Nothing here depends on the vendor. |
| Atlas storage | **Move to DB** | The console already has an "Atlas content" CMS section implying it is editable. If you would rather it stay a static import, drop Phase 6 and keep `src/lib/atlas.ts` — favourites and planner only store place *ids*, so they work either way. |
| IDs | **Keep the prototype's string ids** (`turtle`, `sj1`, `r1`) as natural primary keys for seeded rows; `uuid` for user-generated rows | Preserves every existing URL (`/trips/turtle`) and the `generateStaticParams` behaviour. |

## Architecture

### Next 16 conventions this plan uses

Verified against `node_modules/next/dist/docs` in this repo, because the caching model
changed and pre-16 habits are wrong here:

- `cacheComponents: true` in `next.config.ts` enables Cache Components.
- `use cache` caches a function's or component's return value.
- `cacheTag(tag)` tags an entry; `cacheLife(profile)` sets its lifetime.
- `revalidateTag(tag)` — stale-while-revalidate. Fine for the trip catalogue.
- `updateTag(tag)` — **immediate expiry, Server Actions only.** This is the one that
  matters here: posting a chat message or approving a request must be visible to its
  author on the next paint, not eventually.
- `params` is a `Promise` and must be awaited (already true across the codebase).

### New surfaces

| Surface | Path | Purpose |
| --- | --- | --- |
| Schema | `src/db/schema/*.ts` | Drizzle table definitions, one file per domain |
| Client | `src/db/index.ts` | Pooled connection, `import 'server-only'` |
| Migrations | `drizzle/` | Generated SQL, committed |
| Seed | `src/db/seed.ts` | Loads `src/data/*.ts` into the DB |
| DAL — reads | `src/lib/dal/*.ts` | `use cache` + `cacheTag`, one module per domain |
| DAL — actor | `src/lib/dal/auth.ts` | `getCurrentUser()` seam for Auth.js |
| Actions | `src/lib/actions/*.ts` | `'use server'`, validation, write, `updateTag` |
| Validation | `src/lib/schemas/*.ts` | Zod schemas shared by actions and forms |
| Cache tags | `src/lib/cache-tags.ts` | Single source of tag strings |

### Data classification

Deciding this up front is the whole plan; everything else follows from it.

**Reference data — seeded, read-mostly.** Trips, trip details, itineraries, routes,
stops, packing templates, docs, price tiers, orgs, and the atlas. Sourced from
`src/data/*.ts`, which stays in the repo as the seed input.

**User data — written at runtime.** Derived from the 18 `PERSIST_KEYS`:

| Current state key | Becomes |
| --- | --- |
| `requested`, `pendingReqs` | `join_requests` (one table; the two views are just status filters) |
| `requestSent`, `requestApproved` | *deleted* — derived from `join_requests.status` |
| `routeConfirmed` | `route_decisions` |
| `messages` | `group_messages` |
| `comments` | `route_comments` |
| `orgUpdates` | `group_updates` |
| `dmThreads` | `dm_threads` + `dm_messages` |
| `packChecked` | `packing_progress` (user × item) |
| `checkedIn` | `trip_checkins` |
| `favorites` | `favorites` (user × place) |
| `planner`, `plannerDays` | `planner_items` |
| `proposedRoute` | `proposed_itineraries` + items |
| `obInterests`, `obAge`, `obType` | `user_preferences` |
| `notifPrefs` | `user_preferences` |
| `role`, `loggedIn` | session (auth phase) |

**Client-only UI state — stays in the store.** `tab`, `filter`, `searchQuery`,
`newMsg`, `newComment`, `orgUpdate`, `dmInput`, `reviewText`, `reviewRating`,
`fMaxPrice`, `fEffort`, `toast`, `searching`, `tourOn`, `tourStep`, `tourCaption`,
`exLevel`, `exCont`, `exCountry`, `exCity`, `exPlace`, `exCat`, `exMap`,
`consoleMode`, `consoleSec`, `wizStep`, `modTab`, `anaRange`, `createStep`.

> Note: `filter`, `fMaxPrice`, `fEffort` and the `ex*` drill-down are arguably URL
> state (shareable, back-button-correct). That is a real improvement but it is scope
> creep here — logged in "Deferred" below.

### Cache tag scheme

```
trip:<id>            trips:all           atlas:all
group:<id>:messages  group:<id>:updates  group:<id>:requests
route:<id>:comments  trip:<id>:route
user:<id>:planner    user:<id>:favorites user:<id>:packing
user:<id>:prefs      dm:<threadId>       reviews:<tripId>
moderation:queue     org:<id>:listings
```

---

## Implementation Steps

### Phase 0 — Groundwork (3 files, no behaviour change)

1. **Remove the dead dependency** (`package.json`)
   - Action: `npm uninstall react-leaflet`. It was installed during the port and never
     imported; the maps use raw `leaflet` through `next/dynamic`.
   - Why: it misleads the next reader about how maps are built.
   - Dependencies: none · Risk: **Low**

2. **Add test infrastructure** (`vitest.config.ts`, `playwright.config.ts`, `package.json`)
   - Action: Vitest + Testing Library for units; Playwright for flows. Add
     `test`, `test:e2e`, `verify` scripts.
   - Why: every later phase is a behaviour-preserving migration. Without tests, "it
     still works" is an opinion. This is the single most important step in the plan.
   - Dependencies: none · Risk: **Low**

3. **Characterization E2E suite** (`e2e/*.spec.ts`)
   - Action: encode the flows already verified by hand — join flow end to end,
     group tab switching + packing counter + route confirm, atlas drill-down
     (6 → 14 → 3 → 2) + planner toggle, console kanban move + moderation approve.
     Assert against the **current** localStorage behaviour.
   - Why: these become the regression net for Phases 3–7. A test written after the
     migration proves nothing about whether the migration changed behaviour.
   - Dependencies: step 2 · Risk: **Low**

### Phase 1 — Database foundation (8 files)

4. **Install and configure Drizzle** (`drizzle.config.ts`, `src/db/index.ts`)
   - Action: `drizzle-orm`, `drizzle-kit`, `pg` driver. `src/db/index.ts` starts with
     `import 'server-only'` and reads `DATABASE_URL`.
   - Why: `server-only` makes it a build error, not a runtime leak, if a client
     component ever imports the DB.
   - Dependencies: none · Risk: **Low**

5. **Environment validation** (`src/env.ts`)
   - Action: Zod-parse `process.env` at module load; fail the build on a missing
     `DATABASE_URL`. Never export it to client code.
   - Why: a missing connection string should break CI, not production traffic.
   - Dependencies: step 4 · Risk: **Low**

6. **Reference schema** (`src/db/schema/trips.ts`, `orgs.ts`, `atlas.ts`)
   - Action: tables for `trips`, `trip_details`, `itinerary_days`, `routes`, `stops`,
     `packing_items`, `trip_docs`, `price_tiers`, `orgs`; atlas tables for
     `continents`, `countries`, `cities`, `places`, `restaurants`, `city_trips`.
     Money as `integer` cents (`price_cents`), never float.
   - Why: mirrors `src/data/types.ts` so the seed is close to a straight copy.
   - Dependencies: step 4 · Risk: **Low**

7. **User-data schema** (`src/db/schema/users.ts`, `groups.ts`, `social.ts`)
   - Action: `users`, `user_preferences`, `group_members`, `join_requests`, `bookings`,
     `group_messages`, `route_comments`, `route_decisions`, `group_updates`,
     `dm_threads`, `dm_messages`, `packing_progress`, `trip_checkins`, `favorites`,
     `planner_items`, `proposed_itineraries(+_items)`, `reviews`, `review_photos`,
     `moderation_actions`, `notifications`, `expenses`, `payouts`.
   - Indexes, chosen from the queries the screens actually issue:
     - `group_messages (trip_id, created_at DESC)` — chat pagination
     - `join_requests (trip_id, status)` — organizer pending list
     - `join_requests (user_id, trip_id)` unique where status ≠ declined — stops
       double-requesting the same trip
     - `planner_items (user_id, day)` — planner day buckets
     - `favorites (user_id, place_id)` composite PK
     - `packing_progress (user_id, packing_item_id)` composite PK
     - `reviews (trip_id, status)` — published reviews per trip
   - Why: every index here backs a query a screen makes; none are speculative.
   - Dependencies: step 6 · Risk: **Medium** — the schema is the expensive thing to
     change later. Review before generating the first migration.

8. **First migration + seed** (`drizzle/0000_*.sql`, `src/db/seed.ts`)
   - Action: `drizzle-kit generate`, then a seed that imports `src/data/*.ts` and
     `src/lib/atlas.ts` (which already merges `ATLAS_MORE`) and inserts everything,
     plus the demo users — Sam Rivera, Marta Alonso, Ben Idris, Priya N., Kofi
     Otieno, Lena Vogt, Marco Reis — and the turtle group's membership.
   - Why: reuses the generated data as the fixture, so the seeded DB is byte-faithful
     to the prototype and the E2E suite from step 3 still passes.
   - Dependencies: steps 6, 7 · Risk: **Medium** — seed must be idempotent
     (`onConflictDoNothing`) so it can re-run against a dirty dev DB.

### Phase 2 — Data Access Layer (7 files)

9. **Cache tags + actor seam** (`src/lib/cache-tags.ts`, `src/lib/dal/auth.ts`)
   - Action: tag builders (`tripTag(id)`, `groupMessagesTag(id)`, …) in one module.
     `getCurrentUser()` returns the seeded Sam Rivera row, marked with a `TODO(auth)`.
   - Why: tag strings scattered across actions drift and silently stop invalidating.
   - Dependencies: step 8 · Risk: **Low**

10. **Read modules** (`src/lib/dal/trips.ts`, `groups.ts`, `atlas.ts`, `social.ts`, `organizer.ts`)
    - Action: `import 'server-only'` at the top of each. Every exported reader is
      `async`, opens with `use cache`, calls `cacheTag(...)`, and returns a plain
      serialisable shape matching today's props.
      - `getTrips()`, `getTrip(id)`, `getTripDetail(id)`
      - `getGroupMessages(tripId)`, `getGroupUpdates(tripId)`, `getPendingRequests(tripId)`
      - `getRouteComments(routeId)`, `getRouteDecision(tripId)`
      - `getPackingForUser(userId, tripId)`, `getPlanner(userId)`, `getFavorites(userId)`
      - `getDmThreads(userId)`, `getDmMessages(threadId)`
      - `getReviews(tripId)`, `getModerationQueue()`
      - `getAtlas()` / `getPlaces(cityId)` / `getPlace(id)`
      - `getOrgKpis(orgId)`, `getListings(orgId)`, `getAnalytics(orgId, range)`
    - Why: `use cache` at the data level means a screen can be a Server Component
      without every render hitting Postgres. `server-only` guarantees the client
      bundle cannot pull the DB in transitively.
    - Dependencies: step 9 · Risk: **Medium** — cached functions must not close over
      request-specific values that are not in the cache key; pass `userId` explicitly
      as an argument so it becomes part of the key.

11. **Set `cacheLife` per read** (same files)
    - Action: catalogue and atlas get a long profile; chat, requests and moderation get
      a short one or none.
    - Why: a 5-minute-stale trip catalogue is fine; a 5-minute-stale group chat is a bug.
    - Dependencies: step 10 · Risk: **Low**

### Phase 3 — Server Actions (6 files)

12. **Zod schemas** (`src/lib/schemas/*.ts`)
    - Action: one schema per action input — `submitRequestSchema`, `sendMessageSchema`,
      `addCommentSchema`, `postUpdateSchema`, `submitReviewSchema`, `plannerItemSchema`.
      Reused by the client form for inline validation.
    - Why: a Server Action is a public HTTP endpoint. Its arguments are untrusted no
      matter how the UI calls it.
    - Dependencies: step 8 · Risk: **Low**

13. **Write actions** (`src/lib/actions/trips.ts`, `groups.ts`, `social.ts`, `organizer.ts`)
    - Action: `'use server'` modules. Each action: resolve actor → validate with Zod →
      authorize → write → `updateTag(...)` → return a typed result. The ~20 actions
      map one-to-one onto the current handlers in `src/lib/state/actions.ts`:
      `submitRequest`, `resolveRequest`, `payNow`, `sendMessage`, `addComment`,
      `confirmRoute`, `postUpdate`, `togglePack`, `toggleCheckIn`, `sendDm`,
      `openDm`, `toggleFavorite`, `togglePlan`, `movePlanDay`, `proposeToGroup`,
      `submitReview`, `moderateReview`, `updatePreferences`, `advanceListing`,
      `publishTrip`.
    - Authorization rules, explicitly:
      - `resolveRequest`, `postUpdate`, `confirmRoute`, `advanceListing`,
        `publishTrip` → organizer of that trip only
      - `moderateReview` → platform admin only
      - `sendMessage`, `togglePack`, `toggleCheckIn` → confirmed member of that trip
      - `togglePlan`, `toggleFavorite`, `updatePreferences` → the actor's own rows only
    - Why: `/organizer` and `/admin` are currently reachable by anyone who types the
      URL. Server-side checks are the real gate — hiding a nav item is not access control.
    - Dependencies: steps 10, 12 · Risk: **High** — this is where a missing check
      becomes a privilege escalation. Every action needs a test that a non-owner is
      rejected.
    - Use `updateTag`, not `revalidateTag`, for anything the actor sees immediately
      (their own message, their own approval). `revalidateTag` is correct only for
      the catalogue.

14. **Error and result contract** (`src/lib/actions/result.ts`)
    - Action: a `ActionResult<T> = { ok: true; data: T } | { ok: false; error: string }`
      helper; actions never throw raw DB errors across the boundary.
    - Why: a Postgres constraint message must not reach the user, and the client needs
      a discriminable shape for error states.
    - Dependencies: step 13 · Risk: **Low**

### Phase 4 — Rewire the traveller screens (14 files)

The mechanical pattern, applied per screen:

```
page.tsx        (server)  await params → DAL read → pass props
XScreen.tsx     (client)  props in, useActionState for writes, no data imports
```

15. **Discover, Search, Saved** (`src/app/discover|search|saved/*`)
    - Action: `page.tsx` reads `getTrips()`; the screen takes `trips: Trip[]`.
      Filter/price/effort stay client-side over the passed array (the catalogue is
      small enough that server round-trips per keystroke would be worse).
    - Dependencies: step 10 · Risk: **Low**

16. **Trip detail, Request, Booking, Confirmed** (`src/app/trips/[id]/**`)
    - Action: read `getTrip`, `getTripDetail`, `getReviews`, and the actor's
      `join_request` for this trip. **Delete `requestSent`/`requestApproved` from the
      store** — the three states of the request screen become a switch on
      `request?.status` (`undefined` → form, `pending`, `approved`).
    - Why: two sources of truth for "has this person been approved" is exactly the bug
      class this migration exists to remove.
    - Dependencies: steps 10, 13 · Risk: **Medium** — the request screen's three-state
      logic is the most behaviour-sensitive part of the port. Covered by the Phase 0 test.

17. **Group space + 9 tabs** (`src/app/groups/[id]/**`)
    - Action: `page.tsx` reads messages, updates, pending requests, route decision,
      packing progress, expenses, roster. Tabs stay client (tab selection is UI state)
      but receive server data. Chat composer moves to `useActionState` + `sendMessage`.
    - Why: the largest screen and the one with the most writes.
    - Dependencies: steps 10, 13 · Risk: **Medium** — chat needs an optimistic update
      (`useOptimistic`) or the send will feel laggy versus today's instant local write.

18. **Explore, Planner** (`src/app/explore|planner/*`)
    - Action: atlas from `getAtlas()`; favourites and planner from the actor's rows.
      `togglePlan`/`movePlanDay`/`toggleFavorite` become actions with optimistic UI.
    - Dependencies: steps 10, 13 · Risk: **Medium** — the 68 KB atlas currently ships
      to every client that loads Explore. Serving it from a Server Component removes
      that from the bundle, which is a real win worth measuring before/after.

19. **Messages, DM, Inbox, Profile, Impact, Settings, Wallet, Reviews, Write-review, Live, Recap, SOS**
    - Action: same pattern; each reads its slice and drops its static import.
      Settings' notification switches write `user_preferences`.
    - Dependencies: steps 10, 13 · Risk: **Low** — mostly display screens.

### Phase 5 — Rewire the organizer & console (4 files)

20. **Organizer dashboard, Finances, Create-trip** (`src/app/organizer/**`)
    - Action: real KPIs and pending requests from the DB; approve/decline call
      `resolveRequest`. Create-trip posts through `publishTrip`.
    - Dependencies: step 13 · Risk: **Medium**

21. **Admin console** (`src/app/admin/**`)
    - Action: kanban `advanceListing`, moderation `moderateReview`, analytics from
      `getAnalytics(orgId, range)`. **Replace the fabricated analytics numbers**
      (`2400 - i * 310`) with real aggregates — that placeholder arithmetic is fine in
      a prototype and misleading in an app.
    - Dependencies: step 13 · Risk: **Medium**

22. **Route protection** (`src/middleware.ts` + per-action checks)
    - Action: middleware redirects unauthenticated users away from `/organizer` and
      `/admin`. Middleware is defence in depth only — the authoritative checks are the
      per-action ones from step 13.
    - Why: middleware can be bypassed; a Server Action check cannot.
    - Dependencies: step 13 · Risk: **Medium**

### Phase 6 — Atlas to the database (2 files)

23. **Atlas seed + DAL swap** (`src/lib/dal/atlas.ts`, delete `src/lib/atlas.ts`)
    - Action: move the `ATLAS_MORE` merge into the seed so it happens once at write
      time rather than at every module load. Console "Atlas content" becomes editable.
    - Why: sequenced last because it is read-only in practice and nothing blocks on it.
    - Dependencies: steps 8, 18 · Risk: **Low**

### Phase 7 — Shrink the client store (3 files)

24. **Prune the store** (`src/lib/state/{store.tsx,types.ts,initial.ts,actions.ts}`)
    - Action: delete every migrated key and its handler; keep only the UI state listed
      in the Data classification section. `PERSIST_KEYS` shrinks to UI preferences that
      are genuinely local, or disappears entirely.
    - Why: leaving a dead reducer branch alongside a DB write is how the two drift.
    - Dependencies: Phases 4–6 complete · Risk: **Medium** — do this *after* all
      screens are migrated, in one commit, so the compiler finds every stale reference.

25. **Delete `src/data/*.ts` from the runtime path** (keep as seed input)
    - Action: move to `src/db/seed-data/` and confirm nothing under `src/app` or
      `src/components` imports them. `grep -rn "@/data" src/app src/components` must
      return nothing.
    - Why: proves the migration is actually complete rather than partially shadowed.
    - Dependencies: step 24 · Risk: **Low**

---

## Testing Strategy

**Characterization first (Phase 0).** The Playwright specs written in step 3 run
unchanged against every later phase. If one fails after a migration, the migration
changed behaviour — that is the entire point.

**Unit (Vitest)**
- `src/lib/dal/*` — each reader against a test database, asserting shape parity with
  the old static export (`expect(await getTrips()).toEqual(TRIPS)` during Phase 2,
  which is the strongest possible seed-fidelity check).
- `src/lib/schemas/*` — Zod rejects malformed input, accepts the happy path.
- `src/lib/actions/result.ts` — errors do not leak DB text.

**Integration**
- Every action in step 13 gets two tests: the authorized path succeeds, and an
  unauthorized actor is rejected. The second is non-negotiable — it is the test that
  would have caught `/organizer` being world-readable.
- Cache invalidation: write via an action, re-read via the DAL, assert the new value
  appears (proves the `updateTag` call is present and correctly tagged).

**E2E (Playwright)**
- The four flows from step 3, plus: two concurrent sessions see each other's group
  messages (the thing localStorage could never do, and the clearest proof the
  migration worked).

**Coverage target:** 80%+ on `src/lib/dal` and `src/lib/actions`. UI components
are covered by E2E rather than chased for unit coverage.

## Risks & Mitigations

- **Risk: schema churn after Phase 1.** Changing tables once screens depend on them is
  expensive.
  - Mitigation: review step 7 before generating the migration. The write surface is
    already fully enumerated from `PERSIST_KEYS`, so there should be no surprises.

- **Risk: a missing authorization check ships.** The highest-severity outcome in this plan.
  - Mitigation: the paired allow/deny test per action in step 13; middleware as a
    second layer; a review pass over `src/lib/actions/**` before merge.

- **Risk: perceived slowdown.** Chat, packing checkboxes and planner reordering are
  currently instant local writes; a server round-trip will feel worse.
  - Mitigation: `useOptimistic` on those three specifically. Measure before/after.

- **Risk: cache key mistakes leak one user's data to another.** A `use cache` function
  that closes over a user id instead of taking it as an argument caches per-render,
  not per-user.
  - Mitigation: every user-scoped reader takes `userId` as an explicit first argument.
    Add a test that two different users get different results from the same reader.

- **Risk: the migration stalls half-done**, with some screens on the DB and some on
  localStorage, and the two disagreeing.
  - Mitigation: phases 4 and 5 are ordered so each screen is fully migrated before the
    next starts. Phase 7 is the forcing function — the app will not compile with a
    stale reference once the store is pruned.

- **Risk: `src/data/*.ts` is edited by hand after seeding**, silently diverging from the DB.
  - Mitigation: step 25 moves it out of the runtime path; the files already carry a
    do-not-hand-edit header.

## Success Criteria

- [ ] Two browsers, two users: one posts to the group chat, the other sees it on reload.
- [ ] An organizer approving a join request changes the traveller's trip page.
- [ ] `grep -rn "@/data" src/app src/components` returns nothing.
- [ ] `grep -rln "^'use client'" src | wc -l` is materially below 55.
- [ ] Every Server Action rejects an unauthorized actor, proven by test.
- [ ] Clearing `localStorage` loses no user data.
- [ ] The Phase 0 characterization suite passes unchanged.
- [ ] `npx tsc --noEmit && npx eslint src --max-warnings=0 && npx next build` clean.
- [ ] 80%+ coverage on `src/lib/dal` and `src/lib/actions`.
- [ ] Explore's first-load JS drops (the 68 KB atlas no longer ships to the client).

## Deferred (explicitly not in this plan)

- **Auth.js integration** — designed around via `getCurrentUser()`, implemented separately.
- **Stripe** — `payNow` writes a booking row only. Card capture needs hosted elements
  and webhook-driven state; it depends on this plan and on auth.
- **URL state for filters and the explore drill-down** — a real improvement
  (shareable, back-button-correct) but orthogonal to persistence.
- **Realtime chat** — this plan gives request/response freshness. WebSockets or SSE
  for live group chat is a separate decision.
- **Image storage** — photos remain seeded picsum URLs; user uploads need object
  storage and a separate upload/validation plan.
