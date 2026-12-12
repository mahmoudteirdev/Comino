# Camino — Technical Design Document

## 1. System Architecture Overview

```mermaid
flowchart LR
  Browser["Browser (Desktop & Mobile)"] --> Proxy["Next.js 16 Proxy Middleware"]
  Proxy --> Pages["App Router RSC + Client Screens"]
  Pages --> Actions["Authorized Server Actions"]
  Pages --> DAL["Cached Server DAL (use cache)"]
  DAL --> DB[("Neon PostgreSQL + Drizzle ORM")]
  Actions --> DB
  Actions --> Blob["Vercel Blob / S3 Cloud Storage"]
  Actions --> Email["Resend Transactional Email"]
```

---

## 2. Critical User Flow: Join Request, KYC, Approval & Booking

```mermaid
sequenceDiagram
  actor Traveller
  participant UI as Next.js App Router
  participant Action as Server Action (trips.ts)
  participant DB as PostgreSQL (Drizzle)
  participant Upload as /api/upload (Vercel Blob)
  participant Resend as Resend Email API
  actor Organizer

  Traveller->>Upload: Upload medical insurance PDF/image
  Upload-->>Traveller: Return public Blob URL
  Traveller->>Action: submitRequest(tripId, note, insuranceDocUrl, referralCode)
  Action->>DB: Insert join_requests (status: pending)
  Organizer->>Action: resolveRequest(requestId, approved: true)
  Action->>DB: Transaction: approve + add group_members + increment seatsTaken + notify
  Action->>Resend: Send approval email to traveller
  Traveller->>Action: payDeposit(tripId)
  Action->>DB: Insert bookings (status: deposit, ref: SIM-...)
  Action->>Resend: Send deposit confirmation receipt
```

---

## 3. Core Database Schema (`erDiagram`)

```mermaid
erDiagram
  USERS ||--o{ JOIN_REQUESTS : submits
  USERS ||--o{ GROUP_MEMBERS : participates
  USERS ||--o{ BOOKINGS : pays
  USERS ||--o{ SAVED_TRIPS : bookmarks
  USERS ||--o{ PASSWORD_RESET_TOKENS : requests
  ORGS ||--o{ ORG_MEMBERS : staffs
  ORGS ||--o{ TRIPS : organizes
  TRIPS ||--o{ JOIN_REQUESTS : receives
  TRIPS ||--o{ GROUP_MEMBERS : contains
  TRIPS ||--o{ BOOKINGS : tracks
  TRIPS ||--o{ ROUTES : offers
  ROUTES ||--o{ ROUTE_VOTES : collects
  TRIPS ||--o{ EXPENSES : splits
  TRIPS ||--o{ GROUP_MEDIA : stores
  TRIPS ||--o{ SOS_ALERTS : escalates
  TRIPS ||--o{ REVIEWS : earns
  CONTINENTS ||--o{ COUNTRIES : contains
  COUNTRIES ||--o{ CITIES : contains
  CITIES ||--o{ PLACES : features
```

---

## 4. Security & Authorization Guarantees

- **Server-Side Gatekeeping**: Every mutation runs through `guard()` in `src/lib/actions/result.ts` calling `getCurrentUser()`, `assertTripMember()`, `assertTripOrganizer()`, or `assertAdmin()` before writing to PostgreSQL.
- **Input Validation**: All Server Actions validate payloads with strict `zod` v4 schemas (`src/lib/schemas/index.ts`), enforcing slug/UUID formats, numeric bounds, and required acknowledgements.
- **Cache Components Isolation (`use cache`)**: Cached DAL functions accept viewer identity (`userId`) explicitly as cache-key arguments and invalidate affected cache tags via `updateTag()` / `revalidateTag()`.
- **Media & XSS Protection**: Uploaded files undergo MIME allowlisting and 8 MB caps in `/api/upload`; Leaflet map popups construct DOM nodes with `textContent` rather than HTML string interpolation.
