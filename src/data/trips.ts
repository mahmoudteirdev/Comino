/* Trip catalogue, itineraries and the group-space tabs.
   Extracted verbatim from the Claude Design prototype "Social Travel.dc.html" —
   do not hand-edit; regenerate if the design changes. */

import type { Trip, TripDetail, Filter, Member, Tab, Route, Stop, ItineraryDay, PackingGroup, ScheduleItem, ActivityItem, Doc, Expense } from './types';

export const TRIPS: Trip[] = [
  {
    "id": "turtle",
    "name": "Sea Turtle Conservation",
    "place": "Tortuguero, Costa Rica",
    "kind": "Volunteer",
    "tagClass": "tag-accent-2",
    "cats": [
      "volunteer",
      "family"
    ],
    "spots": "3 spots left",
    "slotId": "st-c1",
    "img": "https://picsum.photos/seed/wf-turtle/640/440",
    "faces": [
      "MA",
      "BI",
      "+9"
    ],
    "blurb": "Night patrols and hatchery shifts on the Caribbean coast."
  },
  {
    "id": "annapurna",
    "name": "Annapurna Circuit Trek",
    "place": "Nepal",
    "kind": "Adventure",
    "tagClass": "tag-accent",
    "cats": [
      "adventure"
    ],
    "spots": "6 spots left",
    "slotId": "st-c2",
    "img": "https://picsum.photos/seed/wf-annapurna/640/440",
    "faces": [
      "CO",
      "+5"
    ],
    "blurb": "Fourteen days over high passes with a tight-knit crew."
  },
  {
    "id": "algarve",
    "name": "Reforest the Algarve",
    "place": "Portugal",
    "kind": "Volunteer",
    "tagClass": "tag-accent-2",
    "cats": [
      "volunteer",
      "seniors",
      "family"
    ],
    "spots": "Waitlist",
    "slotId": "st-c3",
    "img": "https://picsum.photos/seed/wf-algarve/640/440",
    "faces": [
      "DR",
      "+12"
    ],
    "blurb": "Replant native cork oak after the summer wildfires."
  },
  {
    "id": "mekong",
    "name": "Mekong River Cleanup",
    "place": "Vietnam",
    "kind": "Volunteer",
    "tagClass": "tag-accent-2",
    "cats": [
      "volunteer"
    ],
    "spots": "4 spots left",
    "slotId": "st-c4",
    "img": "https://picsum.photos/seed/wf-mekong/640/440",
    "faces": [
      "LT",
      "+7"
    ],
    "blurb": "Community plastic recovery along the delta villages."
  },
  {
    "id": "patagonia",
    "name": "Patagonia Trails Crew",
    "place": "Chile",
    "kind": "Adventure",
    "tagClass": "tag-accent",
    "cats": [
      "adventure",
      "volunteer"
    ],
    "spots": "2 spots left",
    "slotId": "st-c5",
    "img": "https://picsum.photos/seed/wf-patagonia/640/440",
    "faces": [
      "EM",
      "+4"
    ],
    "blurb": "Build and restore hiking trails in Torres del Paine."
  },
  {
    "id": "lisbon",
    "name": "Teach English, Lisbon",
    "place": "Portugal",
    "kind": "Volunteer",
    "tagClass": "tag-accent-2",
    "cats": [
      "volunteer",
      "family",
      "seniors"
    ],
    "spots": "5 spots left",
    "slotId": "st-c6",
    "img": "https://picsum.photos/seed/wf-lisbon/640/440",
    "faces": [
      "JS",
      "+6"
    ],
    "blurb": "Weekday classes for refugee families — families welcome."
  }
];

export const FILTERS: Filter[] = [
  {
    "id": "all",
    "label": "All trips"
  },
  {
    "id": "volunteer",
    "label": "Volunteer"
  },
  {
    "id": "adventure",
    "label": "Adventure"
  },
  {
    "id": "family",
    "label": "Family-friendly"
  },
  {
    "id": "seniors",
    "label": "Seniors"
  }
];

export const TRIP_DETAIL: Record<string, TripDetail> = {
  "turtle": {
    "about1": "Spend two weeks on Costa Rica's Caribbean coast supporting SeaWatch's leatherback nesting program. Days are split between night beach patrols, morning hatchery shifts, and logging nest data alongside marine biologists.",
    "about2": "No experience needed — training happens on day one. Between shifts there is plenty of time to explore Tortuguero’s canals, and the trip closes with free days down the coast in Cahuita.",
    "dates": "Aug 12 – 26 · 14 days",
    "cost": "€640",
    "effort": "Moderate",
    "ages": "18+ · family weeks in July",
    "itinerary": [
      {
        "day": "Day 1",
        "title": "Arrive in San José",
        "body": "Group meet-up, orientation dinner, and travel briefing."
      },
      {
        "day": "Day 2–10",
        "title": "Tortuguero — patrols & hatchery",
        "body": "Rotating night patrols, hatchery care, and data collection with the SeaWatch team."
      },
      {
        "day": "Day 11–14",
        "title": "Free travel — Cahuita",
        "body": "Wind down together on the southern coast before flying home."
      }
    ]
  }
};

export const ROUTES: Route[] = [
  {
    "id": "A",
    "name": "Coastal Route",
    "meta": "14 days · 3 stops",
    "desc": "Easier logistics, fewer transfers, more time on the nesting beaches.",
    "comments": 8,
    "likes": 6,
    "slotId": "st-r1",
    "img": "https://picsum.photos/seed/wf-routeA/480/280"
  },
  {
    "id": "B",
    "name": "Rainforest Route",
    "meta": "14 days · 4 stops",
    "desc": "Adds an inland canopy trek — more hiking, a couple of long transfers.",
    "comments": 5,
    "likes": 4,
    "slotId": "st-r2",
    "img": "https://picsum.photos/seed/wf-routeB/480/280"
  },
  {
    "id": "C",
    "name": "Mixed Route",
    "meta": "16 days · 5 stops",
    "desc": "The scenic maximum: coast plus highlands. Two extra days and higher cost.",
    "comments": 2,
    "likes": 1,
    "slotId": "st-r3",
    "img": "https://picsum.photos/seed/wf-routeC/480/280"
  }
];

export const STOPS: Stop[] = [
  {
    "n": "1",
    "name": "San José",
    "days": "Day 1",
    "note": "Arrival, orientation and group dinner."
  },
  {
    "n": "2",
    "name": "Tortuguero",
    "days": "Day 2–10",
    "note": "The volunteer base — patrols and hatchery shifts."
  },
  {
    "n": "3",
    "name": "Cahuita",
    "days": "Day 11–14",
    "note": "Free coastal days before departure."
  }
];

export const MEMBERS: Member[] = [
  {
    "name": "Marta Alonso",
    "initials": "MA",
    "role": "SeaWatch NGO · Organizer",
    "org": true
  },
  {
    "name": "Ben Idris",
    "initials": "BI",
    "role": "Berlin · 2nd trip"
  },
  {
    "name": "Priya N.",
    "initials": "PN",
    "role": "Mumbai · 1st trip"
  },
  {
    "name": "You (Sam Rivera)",
    "initials": "SR",
    "role": "Lisbon · member"
  }
];

export const TABS: Tab[] = [
  {
    "id": "chat",
    "label": "Chat",
    "icon": "<svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/></svg>"
  },
  {
    "id": "map",
    "label": "Map",
    "icon": "<svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3zM9 3v15M15 6v15\"/></svg>"
  },
  {
    "id": "route",
    "label": "Route",
    "icon": "<svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z\"/></svg>"
  },
  {
    "id": "media",
    "label": "Media",
    "icon": "<svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"4\"/><circle cx=\"9\" cy=\"9\" r=\"1.5\"/><path d=\"m21 15-5-5L5 21\"/></svg>"
  },
  {
    "id": "details",
    "label": "Details",
    "icon": "<svg width=\"17\" height=\"17\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4M12 8h.01\"/></svg>"
  }
];

export const PRICES: Record<string, number> = {
  "turtle": 640,
  "annapurna": 1200,
  "algarve": 380,
  "mekong": 520,
  "patagonia": 900,
  "lisbon": 300
};

export const EFFORTS: Record<string, string> = {
  "turtle": "Moderate",
  "annapurna": "Challenging",
  "algarve": "Easy",
  "mekong": "Easy",
  "patagonia": "Challenging",
  "lisbon": "Easy"
};

export const COORDS: Record<string, [number, number]> = {
  "turtle": [
    10.54,
    -83.5
  ],
  "annapurna": [
    28.6,
    83.8
  ],
  "algarve": [
    37.1,
    -8.2
  ],
  "mekong": [
    10,
    105.8
  ],
  "patagonia": [
    -51,
    -73
  ],
  "lisbon": [
    38.72,
    -9.14
  ]
};

export const ITINERARY_FULL: ItineraryDay[] = [
  {
    "day": "Day 1",
    "date": "Aug 12",
    "title": "Arrive in San José",
    "body": "Airport pickup, welcome dinner, and a safety + turtle-handling briefing.",
    "tag": "Travel",
    "tagClass": "tag-neutral"
  },
  {
    "day": "Day 2",
    "date": "Aug 13",
    "title": "Boat transfer to Tortuguero",
    "body": "Scenic canal boat to the research station. Settle into shared lodges.",
    "tag": "Travel",
    "tagClass": "tag-neutral"
  },
  {
    "day": "Day 3–9",
    "date": "Aug 14–20",
    "title": "Patrols & hatchery shifts",
    "body": "Rotating night patrols, morning hatchery care, and nest data logging.",
    "tag": "Volunteer",
    "tagClass": "tag-accent-2"
  },
  {
    "day": "Day 10",
    "date": "Aug 21",
    "title": "Community day",
    "body": "Beach cleanup and a school visit with the SeaWatch education team.",
    "tag": "Community",
    "tagClass": "tag-accent-2"
  },
  {
    "day": "Day 11–13",
    "date": "Aug 22–24",
    "title": "Free travel — Cahuita",
    "body": "Unwind on the southern coast: reef snorkel, jungle walks, rest.",
    "tag": "Free",
    "tagClass": "tag-outline"
  },
  {
    "day": "Day 14",
    "date": "Aug 25",
    "title": "Departure",
    "body": "Transfer back to San José for evening flights home.",
    "tag": "Travel",
    "tagClass": "tag-neutral"
  }
];

export const PACKING: PackingGroup[] = [
  {
    "group": "Essentials",
    "items": [
      {
        "id": "p0",
        "t": "Passport + 2 copies"
      },
      {
        "id": "p1",
        "t": "Travel insurance docs"
      },
      {
        "id": "p2",
        "t": "Red-filter headlamp"
      },
      {
        "id": "p3",
        "t": "Reef-safe sunscreen"
      }
    ]
  },
  {
    "group": "Clothing",
    "items": [
      {
        "id": "p4",
        "t": "Quick-dry long sleeves"
      },
      {
        "id": "p5",
        "t": "Sturdy sandals + trainers"
      },
      {
        "id": "p6",
        "t": "Rain shell"
      }
    ]
  },
  {
    "group": "Gear",
    "items": [
      {
        "id": "p7",
        "t": "Refillable water bottle"
      },
      {
        "id": "p8",
        "t": "Dry bag for electronics"
      },
      {
        "id": "p9",
        "t": "Insect repellent (DEET-free)"
      }
    ]
  }
];

export const SCHEDULE: ScheduleItem[] = [
  {
    "time": "07:00",
    "title": "Sunrise beach patrol",
    "tag": "Volunteer",
    "tagClass": "tag-accent-2",
    "done": true
  },
  {
    "time": "10:00",
    "title": "Hatchery shift & data logging",
    "tag": "Volunteer",
    "tagClass": "tag-accent-2",
    "done": true
  },
  {
    "time": "13:00",
    "title": "Lunch at the station",
    "tag": "Meal",
    "tagClass": "tag-neutral",
    "done": false
  },
  {
    "time": "16:00",
    "title": "Free time — canal kayak",
    "tag": "Free",
    "tagClass": "tag-outline",
    "done": false
  },
  {
    "time": "20:00",
    "title": "Night patrol · Group B",
    "tag": "Volunteer",
    "tagClass": "tag-accent-2",
    "done": false
  }
];

export const ACTIVITY: ActivityItem[] = [
  {
    "initials": "MA",
    "who": "Marta",
    "text": "confirmed the Coastal Route",
    "when": "2 days ago",
    "tag": "Route",
    "tagClass": "tag-accent"
  },
  {
    "initials": "KO",
    "who": "Kofi O.",
    "text": "joined the group",
    "when": "3 days ago",
    "tag": "Member",
    "tagClass": "tag-accent-2"
  },
  {
    "initials": "PN",
    "who": "Priya N.",
    "text": "added 4 photos to the album",
    "when": "4 days ago",
    "tag": "Media",
    "tagClass": "tag-neutral"
  },
  {
    "initials": "MA",
    "who": "Marta",
    "text": "posted an update about the packing list",
    "when": "5 days ago",
    "tag": "Update",
    "tagClass": "tag-accent"
  },
  {
    "initials": "SR",
    "who": "You",
    "text": "logged a shared expense — €60",
    "when": "6 days ago",
    "tag": "Budget",
    "tagClass": "tag-accent-2"
  },
  {
    "initials": "BI",
    "who": "Ben Idris",
    "text": "joined the group",
    "when": "1 week ago",
    "tag": "Member",
    "tagClass": "tag-accent-2"
  }
];

export const DOCS: Doc[] = [
  {
    "t": "Packing list.pdf",
    "s": "2 pages"
  },
  {
    "t": "Safety briefing.pdf",
    "s": "5 pages"
  },
  {
    "t": "Insurance requirements.pdf",
    "s": "1 page"
  },
  {
    "t": "Route map & stops.pdf",
    "s": "3 pages"
  }
];

export const EXPENSES: Expense[] = [
  {
    "who": "Marta",
    "initials": "MA",
    "what": "Boat transfer (group)",
    "amount": 288,
    "per": 24,
    "when": "Aug 13"
  },
  {
    "who": "Ben",
    "initials": "BI",
    "what": "Group dinner — San José",
    "amount": 132,
    "per": 11,
    "when": "Aug 12"
  },
  {
    "who": "You",
    "initials": "SR",
    "what": "Shared cooler + supplies",
    "amount": 60,
    "per": 5,
    "mine": true,
    "when": "Aug 14"
  },
  {
    "who": "Priya",
    "initials": "PN",
    "what": "Kayak rental (6)",
    "amount": 90,
    "per": 15,
    "when": "Aug 18"
  }
];
