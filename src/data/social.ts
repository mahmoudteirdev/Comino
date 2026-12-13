/* Reviews, impact figures, marketing copy, notifications and the guided tour.
   Extracted verbatim from the Claude Design prototype "Social Travel.dc.html" —
   do not hand-edit; regenerate if the design changes. */

import type { ReviewSet, Impact, Stat, Testimonial, Notif, TourStep } from './types';

export const REVIEWS: ReviewSet = {
  "avg": "4.9",
  "count": 128,
  "dist": [
    {
      "star": 5,
      "pct": 88
    },
    {
      "star": 4,
      "pct": 9
    },
    {
      "star": 3,
      "pct": 2
    },
    {
      "star": 2,
      "pct": 1
    },
    {
      "star": 1,
      "pct": 0
    }
  ],
  "items": [
    {
      "who": "Priya N.",
      "initials": "PN",
      "when": "Aug 2025",
      "trip": "Turtle Team 2025",
      "rating": 5,
      "text": "Genuinely life-changing. The NGO was organised, the work mattered, and the group became family by week two. Marta thought of everything.",
      "seed": "r-priya",
      "photos": 2
    },
    {
      "who": "Tom H.",
      "initials": "TH",
      "when": "Jul 2025",
      "trip": "Turtle Team 2025",
      "rating": 5,
      "text": "Physically demanding at night but so worth it. Watching a nest hatch after two weeks of patrols — nothing like it.",
      "seed": "r-tom",
      "photos": 3
    },
    {
      "who": "Sofia L.",
      "initials": "SL",
      "when": "Aug 2024",
      "trip": "Turtle Team 2024",
      "rating": 4,
      "text": "Incredible experience. Only note: the free days felt rushed — I’d build in one more.",
      "seed": "r-sofia",
      "photos": 0
    }
  ],
  "faq": [
    {
      "q": "Do I need volunteering experience?",
      "a": "No — full training happens on day one. Reliability and a two-week commitment matter more than experience."
    },
    {
      "q": "How physically demanding is it?",
      "a": "Moderate. Expect night patrols on soft sand and early starts. You should be comfortable walking 5–8 km on uneven ground."
    },
    {
      "q": "Where does my contribution go?",
      "a": "82% funds the SeaWatch hatchery and local wages; the rest covers your lodging and meals. A full breakdown is in your dashboard."
    }
  ],
  "safety": [
    {
      "t": "Verified NGO partner",
      "d": "SeaWatch is a registered conservation nonprofit, audited annually. Camino visits every partner in person."
    },
    {
      "t": "24/7 in-country support",
      "d": "A local coordinator and an emergency line are reachable from the app throughout your trip."
    },
    {
      "t": "Insurance & refunds",
      "d": "Travel insurance is required and deposits are fully refundable up to 60 days out."
    }
  ]
};

export const IMPACT: Impact = {
  "hours": 120,
  "trips": 4,
  "countries": 3,
  "headline": "1 nesting beach protected",
  "badges": [
    {
      "name": "First Trip",
      "earned": true,
      "seed": "b1"
    },
    {
      "name": "Night Owl · 20 patrols",
      "earned": true,
      "seed": "b2"
    },
    {
      "name": "100 Hours",
      "earned": true,
      "seed": "b3"
    },
    {
      "name": "Reforester",
      "earned": true,
      "seed": "b4"
    },
    {
      "name": "Trip Leader",
      "earned": false,
      "seed": "b5"
    },
    {
      "name": "250 Hours",
      "earned": false,
      "seed": "b6"
    }
  ]
};

export const STATS: Stat[] = [
  {
    "n": "12,400",
    "l": "volunteer hours logged"
  },
  {
    "n": "38",
    "l": "trips run in 2025"
  },
  {
    "n": "195",
    "l": "countries"
  },
  {
    "n": "96%",
    "l": "would travel again"
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    "q": "I arrived not knowing anyone and left with eleven friends and a reason to come back.",
    "who": "Ben, Berlin",
    "trip": "Annapurna 2025",
    "seed": "ben"
  },
  {
    "q": "The organiser handled every detail — we just showed up and did the work that mattered.",
    "who": "Dana, Porto",
    "trip": "Algarve 2025",
    "seed": "dana"
  }
];

export const NOTIFS: Notif[] = [
  {
    "id": "n1",
    "kind": "approved",
    "title": "Marta approved your request",
    "body": "You’re in for the Costa Rica Turtle Team. Pay your deposit to lock your spot.",
    "when": "2h ago",
    "unread": true
  },
  {
    "id": "n2",
    "kind": "route",
    "title": "Route decision is live",
    "body": "The Coastal Route was confirmed — check the updated map and itinerary.",
    "when": "1d ago",
    "unread": true
  },
  {
    "id": "n3",
    "kind": "message",
    "title": "Priya N. mentioned you",
    "body": "“@Sam are you on the Tuesday night patrol too?”",
    "when": "1d ago",
    "unread": false
  },
  {
    "id": "n4",
    "kind": "system",
    "title": "Balance due in 30 days",
    "body": "€480 will be charged automatically on Jul 13. Update your card any time.",
    "when": "3d ago",
    "unread": false
  }
];

export const TOUR: TourStep[] = [
  {
    "screen": "home",
    "caption": "Discover volunteer & group trips, matched to what moves you."
  },
  {
    "screen": "search",
    "caption": "Search and filter — every trip mapped by destination."
  },
  {
    "screen": "trip",
    "activeTrip": "turtle",
    "caption": "Each trip: photos, day-by-day itinerary, and real reviews."
  },
  {
    "screen": "request",
    "caption": "Request to join — the organiser reviews every applicant."
  },
  {
    "screen": "booking",
    "caption": "Approved? Lock your spot with a refundable deposit."
  },
  {
    "screen": "confirmed",
    "caption": "You’re in — and added straight to the group."
  },
  {
    "screen": "group",
    "tab": "chat",
    "caption": "A group chat, shared map, and route voting."
  },
  {
    "screen": "group",
    "tab": "budget",
    "caption": "Split shared costs fairly, right in the group."
  },
  {
    "screen": "live",
    "caption": "On the ground: live schedule, check-ins, and SOS."
  },
  {
    "screen": "impact",
    "caption": "Come home with tracked hours, badges, and a certificate."
  },
  {
    "screen": "home",
    "caption": "That’s Camino — travel together, leave it better."
  }
];

export const OB_INTERESTS: string[] = [
  "Conservation",
  "Teaching",
  "Construction",
  "Trekking",
  "Community",
  "Wildlife"
];
