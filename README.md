<p align="center">
  <img src="docs/readme/header.svg" alt="Camino — Volunteer & group travel platform" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/mahmoudteirdev/Comino"><img src="https://img.shields.io/badge/GitHub-mahmoudteirdev%2FComino-181717?style=flat-square&logo=github" alt="GitHub Repository" /></a>
  <a href="https://social-travel-alpha.vercel.app"><img src="https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=flat-square&logo=vercel" alt="Live Demo on Vercel" /></a>
  <img src="https://img.shields.io/badge/Next.js-16.2-000000?style=flat-square&logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/PostgreSQL-Drizzle%20ORM-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL + Drizzle" />
  <img src="https://img.shields.io/badge/Verified-92%20Vitest%20%2B%2046%20Playwright-527B65?style=flat-square" alt="Verified Tests" />
  <img src="https://img.shields.io/badge/License-MIT-C86646?style=flat-square" alt="MIT License" />
</p>

## Table of Contents

- [Visual Preview 📸](#visual-preview-)
- [System Architecture 🗺️](#system-architecture-%EF%B8%8F)
- [About The Project 👨‍💻](#about-the-project-)
- [Tech Stack & Routes Matrix 🧰](#tech-stack--routes-matrix-)
- [Getting Started & Environment Variables 🚀](#getting-started--environment-variables-)
- [Security, Testing & Documentation 🛡️](#security-testing--documentation-%EF%B8%8F)
- [GitHub Stats & License 📈](#github-stats--license-)

---

## Visual Preview 📸

| Desktop Discover & Navigation | Collaborative Group Space | Mobile Responsive |
| :---: | :---: | :---: |
| <img src="docs/screenshots/discover-desktop.png" alt="Desktop Discover View" width="100%" /> | <img src="docs/screenshots/group-space.png" alt="Group Space View" width="100%" /> | <img src="docs/screenshots/mobile-discover.png" alt="Mobile View" width="240" /> |

---

## System Architecture 🗺️

```mermaid
flowchart LR
  User["User / Browser"] --> Proxy["Next.js 16 Proxy & App Router"]
  Proxy --> Cache["Cache Components (use cache)"]
  Proxy --> Actions["Authorized Server Actions"]
  Cache --> DB[("Neon PostgreSQL · Drizzle ORM")]
  Actions --> DB
  Actions --> Cloud["Auth.js · Vercel Blob · Resend Email"]
```

---

## About The Project 👨‍💻

```yaml
project:
  name: Camino
  author: Mahmoud Teir
  github: https://github.com/mahmoudteirdev/Comino
  live_url: https://social-travel-alpha.vercel.app
  purpose: >
    Small-group volunteer and adventure travel platform where travellers discover
    verified partner trips, submit KYC-backed applications, collaborate on routes,
    packing lists, and split budgets, and track real community impact.

architecture:
  framework: Next.js 16.2 (App Router, Cache Components, Turbopack)
  database: Neon PostgreSQL + Drizzle ORM (45 normalized tables)
  auth: Auth.js v5 (Credentials + bcrypt + JWT sessions + password reset tokens)
  storage: Vercel Blob / S3-R2 adapter (/api/upload)
  email: Resend REST API (welcome, reset password, request approval, booking receipts)

key_capabilities:
  - Trip discovery, geospatial coordinate search, interactive Leaflet maps, and Atlas explorer
  - Group Space with live chat polling, route voting & comments, shared album, documents, packing & split budget
  - Simulated booking lifecycle with deposit, balance settlement, refunds, and printable receipts
  - Organization KYC certificate verification, volunteer medical insurance upload, and Admin console
  - Personal referral codes, WhatsApp/clipboard sharing, and dynamic Next.js Open Graph trip cards
```

---

## Tech Stack & Routes Matrix 🧰

<p align="left">
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg" height="34" alt="Next.js" />&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" height="34" alt="React" />&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" height="34" alt="TypeScript" />&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" height="34" alt="PostgreSQL" />&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/playwright/playwright-original.svg" height="34" alt="Playwright" />&nbsp;&nbsp;
  <img src="https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=flat-square&logo=drizzle&logoColor=black" alt="Drizzle ORM" />&nbsp;
  <img src="https://img.shields.io/badge/Resend-000000?style=flat-square&logo=resend&logoColor=white" alt="Resend" />&nbsp;
  <img src="https://img.shields.io/badge/Vercel_Blob-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel Blob" />
</p>

| Route / Module | Purpose | Access |
|---|---|---|
| `/`, `/landing`, `/how-it-works` | Marketing landing & platform onboarding guide | Public |
| `/login`, `/signup`, `/admin/login` | Account registration, password reset, and Auth.js sign-in | Public |
| `/discover`, `/search`, `/explore`, `/saved` | Trip catalogue, geo search, Atlas explorer, saved trips | Authenticated |
| `/trips/[id]` & `/opengraph-image` | Trip detail, gallery, referral share, dynamic OG image card | Authenticated / Public OG |
| `/trips/[id]/request`, `/booking`, `/confirmed` | Join application + insurance upload & simulated checkout | Authenticated |
| `/groups/[id]`, `/roster`, `/live`, `/recap` | Group chat, route voting, album, budget split, check-ins | Group Member |
| `/profile`, `/wallet`, `/inbox`, `/messages`, `/sos` | Profile & referrals, receipts, DMs, SOS alerts | Authenticated |
| `/organizer`, `/organizer/finances`, `/organizer/trips/new` | Approval queue, KYC submission, CSV roster, trip publisher | Organizer / Admin (`RBAC`) |
| `/admin` | Platform KPIs, Kanban listings, review moderation, org KYC approval | Admin (`RBAC`) |

---

## Getting Started & Environment Variables 🚀

### 1. Prerequisites
- **Node.js** `>= 20` and `npm`
- **PostgreSQL 14+** (Neon Serverless Postgres recommended)

### 2. Clone & Install
```bash
git clone https://github.com/mahmoudteirdev/Comino.git
cd Comino
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env.local` and supply your values (never commit `.env.local`):
```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST.neon.tech/camino?sslmode=require
AUTH_SECRET=replace-with-32-byte-base64-secret
AUTH_TRUST_HOST=true

# Cloud media uploads (optional locally; falls back to public/uploads/)
BLOB_READ_WRITE_TOKEN=

# Transactional email notifications via Resend
RESEND_API_KEY=
RESEND_FROM_EMAIL=Camino <onboarding@resend.dev>
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Database Setup & Local Run
```bash
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

### 5. Run Verification Suite
```bash
npm run typecheck
npm run lint -- --max-warnings=0
npm run test
npm run build
npm run test:e2e
```

---

## Security, Testing & Documentation 🛡️

- **Authentication & RBAC**: Auth.js v5 JWT sessions backed by bcrypt hashes; every Server Action and DAL query enforces `traveller` / `member` / `organizer` / `admin` authorization independently of middleware redirects.
- **Validation & Safety**: Strict Zod v4 validation (`src/lib/schemas/index.ts`), MIME/size enforcement in `/api/upload`, safe DOM `textContent` map popups in Leaflet, and self-hosted fonts (`next/font/local`).
- **Detailed Documentation**:
  - [Technical Design & Architecture](docs/TECHNICAL_DESIGN.md)
  - [Backend Persistence Architecture Plan](docs/plans/backend-persistence.md)

---

## GitHub Stats & License 📈

<p align="center">
  <img src="https://github-readme-stats.vercel.app/api?username=mahmoudteirdev&show_icons=true&hide_border=true&bg_color=0C1714&title_color=C86646&icon_color=7DB599&text_color=F5EAD8" alt="Mahmoud Teir GitHub Stats" />
</p>

Licensed under the **MIT License** — Built by **Mahmoud Teir** ([mahmoudteirdev](https://github.com/mahmoudteirdev)).
