/* Organizer dashboard and the admin console (CMS, moderation, finance).
   Extracted verbatim from the Claude Design prototype "Social Travel.dc.html" —
   do not hand-edit; regenerate if the design changes. */

import type { NavItem, Kpi, SeriesPoint, Departure, Alert, ActivityItem, Listing, KanbanCol, ModItem, PriceTier, Payout, TeamMember, Org, User, RosterEntry, Booking } from './types';

export const ORG_NAV: NavItem[] = [
  {
    "id": "dash",
    "label": "Dashboard",
    "d": "M3 3h8v8H3zM13 3h8v8h-8zM13 13h8v8h-8zM3 13h8v8H3z"
  },
  {
    "id": "trips",
    "label": "Trips",
    "d": "M9 3 3 5v16l6-2 6 2 6-2V3l-6 2zM9 3v16M15 5v16"
  },
  {
    "id": "media",
    "label": "Media library",
    "d": "M3 4h18v16H3zM3 15l5-5 4 4 4-3 5 4M9 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"
  },
  {
    "id": "atlas",
    "label": "Atlas content",
    "d": "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20"
  },
  {
    "id": "reviews",
    "label": "Reviews",
    "d": "M12 2l3 7 7 .5-5.5 4.5 2 7L12 17l-6.5 4 2-7L2 9.5 9 9z"
  },
  {
    "id": "pricing",
    "label": "Pricing & payouts",
    "d": "M20 12l-8 8-9-9V3h8zM7 7h.01"
  },
  {
    "id": "docs",
    "label": "Documents",
    "d": "M6 2h9l5 5v15H6zM15 2v5h5"
  },
  {
    "id": "team",
    "label": "Team & roles",
    "d": "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8"
  },
  {
    "id": "analytics",
    "label": "Analytics",
    "d": "M3 3v18h18M7 15l3-4 4 3 5-7"
  }
];

export const ADMIN_NAV: NavItem[] = [
  {
    "id": "dash",
    "label": "Overview",
    "d": "M3 3h8v8H3zM13 3h8v8h-8zM13 13h8v8h-8zM3 13h8v8H3z"
  },
  {
    "id": "orgs",
    "label": "Organizations",
    "d": "M3 21V5l9-2v18M3 21h18M12 21V9l9 3v9"
  },
  {
    "id": "alltrips",
    "label": "All trips",
    "d": "M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
  },
  {
    "id": "mod",
    "label": "Moderation",
    "d": "M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5z"
  },
  {
    "id": "users",
    "label": "Users",
    "d": "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8"
  },
  {
    "id": "analytics",
    "label": "Analytics",
    "d": "M3 3v18h18M7 15l3-4 4 3 5-7"
  }
];

export const KPI_ORG: Kpi[] = [
  {
    "label": "Confirmed bookings",
    "val": "38",
    "delta": "+6",
    "up": true,
    "sub": "this month"
  },
  {
    "label": "Revenue",
    "val": "€21.4k",
    "delta": "+18%",
    "up": true,
    "sub": "vs last month"
  },
  {
    "label": "Avg. fill rate",
    "val": "82%",
    "delta": "+4pt",
    "up": true,
    "sub": "across live trips"
  },
  {
    "label": "Pending requests",
    "val": "3",
    "delta": "action",
    "up": false,
    "sub": "awaiting review"
  }
];

export const KPI_ADMIN: Kpi[] = [
  {
    "label": "Active organizations",
    "val": "46",
    "delta": "+3",
    "up": true,
    "sub": "this quarter"
  },
  {
    "label": "Platform GMV",
    "val": "€312k",
    "delta": "+22%",
    "up": true,
    "sub": "this month"
  },
  {
    "label": "Trips live",
    "val": "128",
    "delta": "+11",
    "up": true,
    "sub": "right now"
  },
  {
    "label": "Open reports",
    "val": "7",
    "delta": "review",
    "up": false,
    "sub": "flagged content"
  }
];

export const SERIES_SIGNUPS: number[] = [
  120,
  138,
  132,
  175,
  168,
  210,
  240,
  232,
  268
];

export const SERIES_PAYOUTS: SeriesPoint[] = [
  {
    "l": "Apr",
    "v": 62
  },
  {
    "l": "May",
    "v": 74
  },
  {
    "l": "Jun",
    "v": 58
  },
  {
    "l": "Jul",
    "v": 91
  },
  {
    "l": "Aug",
    "v": 84
  },
  {
    "l": "Sep",
    "v": 103
  }
];

export const DEPARTURES: Departure[] = [
  {
    "name": "Sea Turtle Conservation",
    "when": "in 18 days",
    "fill": "9/12",
    "place": "Costa Rica",
    "pct": 75
  },
  {
    "name": "Patagonia Trails Crew",
    "when": "in 5 weeks",
    "fill": "6/8",
    "place": "Chile",
    "pct": 75
  },
  {
    "name": "Teach English, Lisbon",
    "when": "in 7 weeks",
    "fill": "2/12",
    "place": "Portugal",
    "pct": 17
  }
];

export const ALERTS: Alert[] = [
  {
    "kind": "warn",
    "text": "Teach English, Lisbon is only 17% full — 7 weeks out.",
    "cta": "Boost listing"
  },
  {
    "kind": "error",
    "text": "A deposit payment failed for Dana Roux.",
    "cta": "Retry charge"
  },
  {
    "kind": "warn",
    "text": "2 travellers on Turtle Team are missing insurance docs.",
    "cta": "Send reminder"
  }
];

export const ACT_ORG: ActivityItem[] = [
  {
    "initials": "KO",
    "who": "Kofi O.",
    "text": "requested to join Sea Turtle Conservation",
    "when": "2h ago"
  },
  {
    "initials": "BI",
    "who": "Ben Idris",
    "text": "paid the balance for Algarve",
    "when": "5h ago"
  },
  {
    "initials": "PN",
    "who": "Priya N.",
    "text": "left a 5★ review on Annapurna",
    "when": "1d ago"
  },
  {
    "initials": "MA",
    "who": "You",
    "text": "published Reef Watch as a draft",
    "when": "2d ago"
  }
];

export const LISTINGS: Listing[] = [
  {
    "id": "l1",
    "name": "Sea Turtle Conservation",
    "place": "Costa Rica",
    "status": "live",
    "fill": "9/12",
    "seed": "turtle",
    "price": "€640"
  },
  {
    "id": "l5",
    "name": "Patagonia Trails Crew",
    "place": "Chile",
    "status": "live",
    "fill": "6/8",
    "seed": "patagonia",
    "price": "€900"
  },
  {
    "id": "l2",
    "name": "Reforest the Algarve",
    "place": "Portugal",
    "status": "full",
    "fill": "14/14",
    "seed": "algarve",
    "price": "€380"
  },
  {
    "id": "l3",
    "name": "Reef Watch · dry season",
    "place": "Costa Rica",
    "status": "draft",
    "fill": "0/10",
    "seed": "mekong",
    "price": "€520"
  },
  {
    "id": "l6",
    "name": "Teach English, Lisbon",
    "place": "Portugal",
    "status": "draft",
    "fill": "2/12",
    "seed": "lisbon",
    "price": "€300"
  },
  {
    "id": "l4",
    "name": "Annapurna Circuit Trek",
    "place": "Nepal",
    "status": "past",
    "fill": "11/11",
    "seed": "annapurna",
    "price": "€1,200"
  }
];

export const KANBAN_COLS: KanbanCol[] = [
  {
    "id": "draft",
    "label": "Draft"
  },
  {
    "id": "live",
    "label": "Live"
  },
  {
    "id": "full",
    "label": "Full"
  },
  {
    "id": "past",
    "label": "Past"
  }
];

export const WIZ_STEPS: string[] = [
  "Basics",
  "Itinerary",
  "Media",
  "Pricing",
  "Publish"
];

export const MOD_QUEUE: ModItem[] = [
  {
    "id": "m1",
    "who": "Tom H.",
    "trip": "Annapurna 2025",
    "rating": 5,
    "text": "Physically demanding at night but so worth it — watching a nest hatch was unforgettable.",
    "when": "2h ago"
  },
  {
    "id": "m2",
    "who": "Sofia L.",
    "trip": "Algarve 2025",
    "rating": 4,
    "text": "Incredible experience, though the free days felt a little rushed.",
    "when": "6h ago"
  },
  {
    "id": "m3",
    "who": "Marco R.",
    "trip": "Turtle Team 2024",
    "rating": 5,
    "text": "Marta thought of everything. The group became family by week two.",
    "when": "1d ago"
  }
];

export const MOD_FLAGGED: ModItem[] = [
  {
    "id": "f1",
    "who": "Anon",
    "trip": "Comment · Route thread",
    "reason": "Reported as spam",
    "text": "Check out cheaptrips-dot-biz for better deals!!!",
    "when": "3h ago"
  },
  {
    "id": "f2",
    "who": "Lena V.",
    "trip": "Review · Mekong 2025",
    "reason": "Reported: off-topic",
    "text": "The airline lost my bag and nobody helped.",
    "when": "1d ago"
  }
];

export const PRICE_TIERS: PriceTier[] = [
  {
    "name": "Deposit",
    "amount": "€160",
    "note": "Refundable up to 60 days out",
    "pct": 25
  },
  {
    "name": "Balance",
    "amount": "€480",
    "note": "Due 30 days before departure",
    "pct": 75
  },
  {
    "name": "To the project",
    "amount": "€525",
    "note": "82% of every contribution",
    "pct": 82
  }
];

export const PAYOUTS: Payout[] = [
  {
    "date": "Jul 20",
    "to": "SeaWatch NGO",
    "amount": "€2,100",
    "status": "Scheduled",
    "cls": "tag-neutral"
  },
  {
    "date": "Jun 20",
    "to": "SeaWatch NGO",
    "amount": "€1,860",
    "status": "Paid",
    "cls": "tag-accent-2"
  },
  {
    "date": "May 20",
    "to": "SeaWatch NGO",
    "amount": "€2,340",
    "status": "Paid",
    "cls": "tag-accent-2"
  }
];

export const TEAM: TeamMember[] = [
  {
    "name": "Marta Alonso",
    "initials": "MA",
    "role": "Owner",
    "email": "marta@seawatch.org"
  },
  {
    "name": "Diego Cruz",
    "initials": "DC",
    "role": "Organizer",
    "email": "diego@seawatch.org"
  },
  {
    "name": "Ana Vidal",
    "initials": "AV",
    "role": "Editor",
    "email": "ana@seawatch.org"
  },
  {
    "name": "Sam Rivera",
    "initials": "SR",
    "role": "Viewer",
    "email": "sam@rivera.co"
  }
];

export const ORGS: Org[] = [
  {
    "name": "SeaWatch NGO",
    "country": "Costa Rica",
    "trips": 4,
    "rating": "4.9",
    "status": "Verified",
    "cls": "tag-accent-2"
  },
  {
    "name": "Cork Coast Trust",
    "country": "Portugal",
    "trips": 3,
    "rating": "4.7",
    "status": "Verified",
    "cls": "tag-accent-2"
  },
  {
    "name": "Himalaya Trails Co.",
    "country": "Nepal",
    "trips": 6,
    "rating": "4.8",
    "status": "Verified",
    "cls": "tag-accent-2"
  },
  {
    "name": "Delta Clean Collective",
    "country": "Vietnam",
    "trips": 2,
    "rating": "4.5",
    "status": "Review",
    "cls": "tag-neutral"
  },
  {
    "name": "Andes Trail Society",
    "country": "Chile",
    "trips": 3,
    "rating": "4.6",
    "status": "Verified",
    "cls": "tag-accent-2"
  }
];

export const USERS: User[] = [
  {
    "name": "Sam Rivera",
    "initials": "SR",
    "role": "Traveller",
    "trips": 4,
    "joined": "2024",
    "status": "Active"
  },
  {
    "name": "Marta Alonso",
    "initials": "MA",
    "role": "Organizer",
    "trips": 12,
    "joined": "2019",
    "status": "Active"
  },
  {
    "name": "Ben Idris",
    "initials": "BI",
    "role": "Traveller",
    "trips": 2,
    "joined": "2023",
    "status": "Active"
  },
  {
    "name": "Lena Vogt",
    "initials": "LV",
    "role": "Traveller",
    "trips": 0,
    "joined": "2026",
    "status": "Pending"
  },
  {
    "name": "Diego Cruz",
    "initials": "DC",
    "role": "Organizer",
    "trips": 5,
    "joined": "2021",
    "status": "Active"
  }
];

export const ROSTER: RosterEntry[] = [
  {
    "name": "Marta Alonso",
    "initials": "MA",
    "role": "Organizer",
    "status": "Host",
    "statusClass": "tag-accent"
  },
  {
    "name": "Ben Idris",
    "initials": "BI",
    "role": "Berlin",
    "status": "Paid",
    "statusClass": "tag-accent-2"
  },
  {
    "name": "Priya N.",
    "initials": "PN",
    "role": "Mumbai",
    "status": "Paid",
    "statusClass": "tag-accent-2"
  },
  {
    "name": "Sam Rivera",
    "initials": "SR",
    "role": "Lisbon",
    "status": "Deposit",
    "statusClass": "tag-neutral"
  },
  {
    "name": "Dana Roux",
    "initials": "DR",
    "role": "Porto",
    "status": "Paid",
    "statusClass": "tag-accent-2"
  },
  {
    "name": "Tom Hale",
    "initials": "TH",
    "role": "Bristol",
    "status": "Deposit",
    "statusClass": "tag-neutral"
  }
];

export const BOOKINGS: Booking[] = [
  {
    "id": "bk1",
    "name": "Sea Turtle Conservation",
    "place": "Costa Rica",
    "when": "Aug 12–26, 2026",
    "paid": "€160",
    "total": "€640",
    "status": "Deposit paid",
    "statusClass": "tag-neutral",
    "seed": "turtle"
  },
  {
    "id": "bk2",
    "name": "Reforest the Algarve",
    "place": "Portugal",
    "when": "May 3–15, 2025",
    "paid": "€380",
    "total": "€380",
    "status": "Paid in full",
    "statusClass": "tag-accent-2",
    "seed": "algarve"
  },
  {
    "id": "bk3",
    "name": "Annapurna Circuit Trek",
    "place": "Nepal",
    "when": "Oct 2025",
    "paid": "€1,200",
    "total": "€1,200",
    "status": "Completed",
    "statusClass": "tag-accent-2",
    "seed": "annapurna"
  }
];
