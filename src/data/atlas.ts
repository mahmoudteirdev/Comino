/* The Explore atlas: continents down to places, plus map coordinates.
   Extracted verbatim from the Claude Design prototype "Social Travel.dc.html" —
   do not hand-edit; regenerate if the design changes. */

import type { Continent, Country, City, Place, Restaurant, AtlasEntry, AtlasContent } from './types';

export const CONTINENTS: Continent[] = [
  {
    "id": "americas",
    "name": "The Americas",
    "blurb": "Rainforests, Andean peaks and turtle coasts."
  },
  {
    "id": "europe",
    "name": "Europe",
    "blurb": "Old cities, wild coasts and alpine light."
  },
  {
    "id": "asia",
    "name": "Asia",
    "blurb": "Himalayan trails and lantern-lit river towns."
  },
  {
    "id": "africa",
    "name": "Africa",
    "blurb": "Savannah, souks and the great migration."
  },
  {
    "id": "oceania",
    "name": "Oceania",
    "blurb": "Reefs, fjords and the endless open road."
  },
  {
    "id": "middleeast",
    "name": "Middle East",
    "blurb": "Desert canyons, ancient stone and warm seas."
  }
];

export const COUNTRIES: Record<string, Country[]> = {
  "americas": [
    {
      "id": "cr",
      "name": "Costa Rica",
      "blurb": "Pura vida — two coasts, cloud forest, turtles.",
      "lang": "Spanish",
      "cur": "Colón (₡)",
      "season": "Dec–Apr"
    },
    {
      "id": "cl",
      "name": "Chile",
      "blurb": "Desert to glacier down a long spine.",
      "lang": "Spanish",
      "cur": "Peso ($)",
      "season": "Nov–Mar"
    },
    {
      "id": "pe",
      "name": "Peru",
      "blurb": "Inca trails, high deserts and ceviche.",
      "lang": "Spanish",
      "cur": "Sol (S/)",
      "season": "May–Sep"
    },
    {
      "id": "mx",
      "name": "Mexico",
      "blurb": "Ruins, reefs and relentless flavour.",
      "lang": "Spanish",
      "cur": "Peso ($)",
      "season": "Oct–Apr"
    },
    {
      "id": "br",
      "name": "Brazil",
      "blurb": "Amazon, Atlantic forest and beach cities.",
      "lang": "Portuguese",
      "cur": "Real (R$)",
      "season": "May–Sep"
    }
  ],
  "europe": [
    {
      "id": "pt",
      "name": "Portugal",
      "blurb": "Tiles, trams and cork oak by the Atlantic.",
      "lang": "Portuguese",
      "cur": "Euro (€)",
      "season": "May–Sep"
    },
    {
      "id": "is",
      "name": "Iceland",
      "blurb": "Fire, ice and gloriously empty roads.",
      "lang": "Icelandic",
      "cur": "Króna (kr)",
      "season": "Jun–Aug"
    },
    {
      "id": "es",
      "name": "Spain",
      "blurb": "Sun, tapas and Moorish palaces.",
      "lang": "Spanish",
      "cur": "Euro (€)",
      "season": "Apr–Jun"
    },
    {
      "id": "it",
      "name": "Italy",
      "blurb": "Art cities, lakes and volcanic coasts.",
      "lang": "Italian",
      "cur": "Euro (€)",
      "season": "Apr–Jun"
    },
    {
      "id": "gr",
      "name": "Greece",
      "blurb": "Whitewashed isles and ancient stone.",
      "lang": "Greek",
      "cur": "Euro (€)",
      "season": "May–Sep"
    }
  ],
  "asia": [
    {
      "id": "np",
      "name": "Nepal",
      "blurb": "The roof of the world, trail after trail.",
      "lang": "Nepali",
      "cur": "Rupee (₨)",
      "season": "Oct–Nov"
    },
    {
      "id": "vn",
      "name": "Vietnam",
      "blurb": "Rivers, rice terraces and lantern towns.",
      "lang": "Vietnamese",
      "cur": "Đồng (₫)",
      "season": "Feb–Apr"
    },
    {
      "id": "jp",
      "name": "Japan",
      "blurb": "Temples, neon and bullet trains.",
      "lang": "Japanese",
      "cur": "Yen (¥)",
      "season": "Mar–May"
    },
    {
      "id": "th",
      "name": "Thailand",
      "blurb": "Beaches, street food and gilded temples.",
      "lang": "Thai",
      "cur": "Baht (฿)",
      "season": "Nov–Feb"
    },
    {
      "id": "id",
      "name": "Indonesia",
      "blurb": "Volcanoes, reefs and rice terraces.",
      "lang": "Indonesian",
      "cur": "Rupiah (Rp)",
      "season": "May–Sep"
    }
  ],
  "africa": [
    {
      "id": "ke",
      "name": "Kenya",
      "blurb": "Savannah, the Rift and the Mara.",
      "lang": "Swahili",
      "cur": "Shilling (KSh)",
      "season": "Jun–Oct"
    },
    {
      "id": "tz",
      "name": "Tanzania",
      "blurb": "Kilimanjaro, Serengeti and Zanzibar.",
      "lang": "Swahili",
      "cur": "Shilling (TSh)",
      "season": "Jun–Oct"
    },
    {
      "id": "za",
      "name": "South Africa",
      "blurb": "Cape coasts, winelands and safari.",
      "lang": "English",
      "cur": "Rand (R)",
      "season": "Sep–Apr"
    },
    {
      "id": "ma",
      "name": "Morocco",
      "blurb": "Medinas, mountains and the Sahara.",
      "lang": "Arabic",
      "cur": "Dirham (د.م.)",
      "season": "Mar–May"
    }
  ],
  "oceania": [
    {
      "id": "au",
      "name": "Australia",
      "blurb": "Reef, red centre and surf coasts.",
      "lang": "English",
      "cur": "Dollar (A$)",
      "season": "Sep–Nov"
    },
    {
      "id": "nz",
      "name": "New Zealand",
      "blurb": "Fjords, volcanoes and green valleys.",
      "lang": "English",
      "cur": "Dollar (NZ$)",
      "season": "Nov–Apr"
    },
    {
      "id": "fj",
      "name": "Fiji",
      "blurb": "Barefoot islands and coral gardens.",
      "lang": "English",
      "cur": "Dollar (FJ$)",
      "season": "May–Oct"
    }
  ],
  "middleeast": [
    {
      "id": "jo",
      "name": "Jordan",
      "blurb": "Petra, desert canyons and the Dead Sea.",
      "lang": "Arabic",
      "cur": "Dinar (JD)",
      "season": "Mar–May"
    },
    {
      "id": "tr",
      "name": "Türkiye",
      "blurb": "Bazaars, ruins and balloon-filled skies.",
      "lang": "Turkish",
      "cur": "Lira (₺)",
      "season": "Apr–Jun"
    },
    {
      "id": "om",
      "name": "Oman",
      "blurb": "Wadis, dunes and old sea forts.",
      "lang": "Arabic",
      "cur": "Rial (﷼)",
      "season": "Oct–Mar"
    }
  ]
};

export const CITIES: Record<string, City[]> = {
  "cr": [
    {
      "id": "sj",
      "name": "San José"
    },
    {
      "id": "tort",
      "name": "Tortuguero"
    },
    {
      "id": "cah",
      "name": "Cahuita"
    }
  ],
  "cl": [
    {
      "id": "stgo",
      "name": "Santiago"
    },
    {
      "id": "tdp",
      "name": "Torres del Paine"
    }
  ],
  "pe": [
    {
      "id": "cus",
      "name": "Cusco"
    },
    {
      "id": "lim",
      "name": "Lima"
    }
  ],
  "mx": [
    {
      "id": "cdmx",
      "name": "Mexico City"
    },
    {
      "id": "oax",
      "name": "Oaxaca"
    }
  ],
  "br": [
    {
      "id": "rio",
      "name": "Rio de Janeiro"
    },
    {
      "id": "man",
      "name": "Manaus"
    }
  ],
  "pt": [
    {
      "id": "lis",
      "name": "Lisbon"
    },
    {
      "id": "faro",
      "name": "Faro & the Algarve"
    }
  ],
  "is": [
    {
      "id": "rvk",
      "name": "Reykjavík"
    },
    {
      "id": "vik",
      "name": "Vík"
    }
  ],
  "es": [
    {
      "id": "bcn",
      "name": "Barcelona"
    },
    {
      "id": "grx",
      "name": "Granada"
    }
  ],
  "it": [
    {
      "id": "rom",
      "name": "Rome"
    },
    {
      "id": "nap",
      "name": "Naples"
    }
  ],
  "gr": [
    {
      "id": "ath",
      "name": "Athens"
    },
    {
      "id": "san",
      "name": "Santorini"
    }
  ],
  "np": [
    {
      "id": "ktm",
      "name": "Kathmandu"
    },
    {
      "id": "pkr",
      "name": "Pokhara"
    }
  ],
  "vn": [
    {
      "id": "han",
      "name": "Hanoi"
    },
    {
      "id": "hoi",
      "name": "Hoi An"
    }
  ],
  "jp": [
    {
      "id": "tok",
      "name": "Tokyo"
    },
    {
      "id": "kyo",
      "name": "Kyoto"
    }
  ],
  "th": [
    {
      "id": "bkk",
      "name": "Bangkok"
    },
    {
      "id": "cnx",
      "name": "Chiang Mai"
    }
  ],
  "id": [
    {
      "id": "bali",
      "name": "Bali & Ubud"
    },
    {
      "id": "yog",
      "name": "Yogyakarta"
    }
  ],
  "ke": [
    {
      "id": "nbo",
      "name": "Nairobi"
    },
    {
      "id": "mara",
      "name": "Maasai Mara"
    }
  ],
  "tz": [
    {
      "id": "arz",
      "name": "Arusha"
    },
    {
      "id": "znz",
      "name": "Zanzibar"
    }
  ],
  "za": [
    {
      "id": "cpt",
      "name": "Cape Town"
    },
    {
      "id": "kru",
      "name": "Kruger"
    }
  ],
  "ma": [
    {
      "id": "mrk",
      "name": "Marrakesh"
    },
    {
      "id": "fes",
      "name": "Fès"
    }
  ],
  "au": [
    {
      "id": "syd",
      "name": "Sydney"
    },
    {
      "id": "cns",
      "name": "Cairns"
    }
  ],
  "nz": [
    {
      "id": "akl",
      "name": "Auckland"
    },
    {
      "id": "qtn",
      "name": "Queenstown"
    }
  ],
  "fj": [
    {
      "id": "nan",
      "name": "Nadi"
    }
  ],
  "jo": [
    {
      "id": "amm",
      "name": "Amman"
    },
    {
      "id": "pet",
      "name": "Petra"
    }
  ],
  "tr": [
    {
      "id": "ist",
      "name": "Istanbul"
    },
    {
      "id": "cap",
      "name": "Cappadocia"
    }
  ],
  "om": [
    {
      "id": "mct",
      "name": "Muscat"
    }
  ]
};

export const PLACES: Record<string, Place[]> = {
  "sj": [
    {
      "id": "sj1",
      "name": "Mercado Central",
      "cat": "Market",
      "blurb": "A century-old warren of sodas and spice."
    },
    {
      "id": "sj2",
      "name": "Teatro Nacional",
      "cat": "Landmark",
      "blurb": "Belle-époque grandeur in the capital."
    }
  ],
  "tort": [
    {
      "id": "tort1",
      "name": "Tortuguero National Park",
      "cat": "Nature",
      "blurb": "Jungle canals alive with wildlife."
    },
    {
      "id": "tort2",
      "name": "Tortuguero Beach",
      "cat": "Beach",
      "blurb": "21 km of protected nesting sand."
    }
  ],
  "cah": [
    {
      "id": "cah1",
      "name": "Cahuita National Park",
      "cat": "Nature",
      "blurb": "Reef, rainforest and sloths on the trail."
    },
    {
      "id": "cah2",
      "name": "Playa Negra",
      "cat": "Beach",
      "blurb": "Black-sand calm on the Caribbean."
    }
  ],
  "stgo": [
    {
      "id": "stgo1",
      "name": "Cerro San Cristóbal",
      "cat": "Viewpoint",
      "blurb": "The whole city under the Andes."
    },
    {
      "id": "stgo2",
      "name": "Barrio Lastarria",
      "cat": "Landmark",
      "blurb": "Cafés, galleries and old façades."
    }
  ],
  "tdp": [
    {
      "id": "tdp1",
      "name": "Base of the Towers",
      "cat": "Nature",
      "blurb": "The iconic granite-spire trek."
    },
    {
      "id": "tdp2",
      "name": "Grey Glacier",
      "cat": "Nature",
      "blurb": "Blue ice calving into the lake."
    }
  ],
  "cus": [
    {
      "id": "cus1",
      "name": "Sacsayhuamán",
      "cat": "Nature",
      "blurb": "Cyclopean Inca stonework above town."
    },
    {
      "id": "cus2",
      "name": "San Pedro Market",
      "cat": "Market",
      "blurb": "Andean produce and juice stalls."
    }
  ],
  "lim": [
    {
      "id": "lim1",
      "name": "Barranco",
      "cat": "Landmark",
      "blurb": "Bohemian cliffs and street art."
    },
    {
      "id": "lim2",
      "name": "Miraflores Boardwalk",
      "cat": "Viewpoint",
      "blurb": "Pacific bluffs and paragliders."
    }
  ],
  "cdmx": [
    {
      "id": "cdmx1",
      "name": "Zócalo",
      "cat": "Landmark",
      "blurb": "The vast Aztec-to-colonial heart."
    },
    {
      "id": "cdmx2",
      "name": "Frida Kahlo Museum",
      "cat": "Museum",
      "blurb": "La Casa Azul in Coyoacán."
    }
  ],
  "oax": [
    {
      "id": "oax1",
      "name": "Monte Albán",
      "cat": "Nature",
      "blurb": "Zapotec ruins on a hilltop."
    },
    {
      "id": "oax2",
      "name": "Mercado 20 de Noviembre",
      "cat": "Market",
      "blurb": "Mole, tlayudas and mezcal."
    }
  ],
  "rio": [
    {
      "id": "rio1",
      "name": "Christ the Redeemer",
      "cat": "Landmark",
      "blurb": "Arms wide over the bay."
    },
    {
      "id": "rio2",
      "name": "Copacabana",
      "cat": "Beach",
      "blurb": "Four km of mosaic promenade."
    }
  ],
  "man": [
    {
      "id": "man1",
      "name": "Meeting of Waters",
      "cat": "Nature",
      "blurb": "Two rivers run side by side."
    },
    {
      "id": "man2",
      "name": "Teatro Amazonas",
      "cat": "Landmark",
      "blurb": "Belle-époque opera in the jungle."
    }
  ],
  "lis": [
    {
      "id": "lis1",
      "name": "Alfama",
      "cat": "Landmark",
      "blurb": "Fado drifting through tiled lanes."
    },
    {
      "id": "lis2",
      "name": "Belém Tower",
      "cat": "Landmark",
      "blurb": "Age-of-discovery riverside icon."
    }
  ],
  "faro": [
    {
      "id": "faro1",
      "name": "Ria Formosa",
      "cat": "Nature",
      "blurb": "Lagoon islands and flamingos."
    },
    {
      "id": "faro2",
      "name": "Praia da Marinha",
      "cat": "Beach",
      "blurb": "Golden cliffs over turquoise coves."
    }
  ],
  "rvk": [
    {
      "id": "rvk1",
      "name": "Hallgrímskirkja",
      "cat": "Landmark",
      "blurb": "Basalt-column church over the city."
    },
    {
      "id": "rvk2",
      "name": "Sun Voyager",
      "cat": "Landmark",
      "blurb": "Steel ship-sculpture on the bay."
    }
  ],
  "vik": [
    {
      "id": "vik1",
      "name": "Reynisfjara",
      "cat": "Beach",
      "blurb": "Black sand and basalt columns."
    },
    {
      "id": "vik2",
      "name": "Dyrhólaey",
      "cat": "Viewpoint",
      "blurb": "Sea arch and puffin cliffs."
    }
  ],
  "bcn": [
    {
      "id": "bcn1",
      "name": "Sagrada Família",
      "cat": "Landmark",
      "blurb": "Gaudí’s unfinished basilica."
    },
    {
      "id": "bcn2",
      "name": "La Boqueria",
      "cat": "Market",
      "blurb": "A Ramblas hall of colour and jamón."
    }
  ],
  "grx": [
    {
      "id": "grx1",
      "name": "Alhambra",
      "cat": "Landmark",
      "blurb": "Moorish palace over the city."
    },
    {
      "id": "grx2",
      "name": "Albaicín",
      "cat": "Landmark",
      "blurb": "White lanes facing the fortress."
    }
  ],
  "rom": [
    {
      "id": "rom1",
      "name": "Colosseum",
      "cat": "Landmark",
      "blurb": "The great Roman amphitheatre."
    },
    {
      "id": "rom2",
      "name": "Trastevere",
      "cat": "Landmark",
      "blurb": "Ivy lanes and trattorie."
    }
  ],
  "nap": [
    {
      "id": "nap1",
      "name": "Pompeii",
      "cat": "Nature",
      "blurb": "A city frozen by Vesuvius."
    },
    {
      "id": "nap2",
      "name": "Spaccanapoli",
      "cat": "Market",
      "blurb": "The old town’s straight-cut spine."
    }
  ],
  "ath": [
    {
      "id": "ath1",
      "name": "Acropolis",
      "cat": "Landmark",
      "blurb": "The Parthenon over the city."
    },
    {
      "id": "ath2",
      "name": "Pláka",
      "cat": "Market",
      "blurb": "Neoclassical lanes below the rock."
    }
  ],
  "san": [
    {
      "id": "san1",
      "name": "Oia",
      "cat": "Viewpoint",
      "blurb": "Blue domes and caldera sunsets."
    },
    {
      "id": "san2",
      "name": "Red Beach",
      "cat": "Beach",
      "blurb": "Rust cliffs over clear water."
    }
  ],
  "ktm": [
    {
      "id": "ktm1",
      "name": "Boudhanath Stupa",
      "cat": "Landmark",
      "blurb": "One of the largest stupas on earth."
    },
    {
      "id": "ktm2",
      "name": "Durbar Square",
      "cat": "Landmark",
      "blurb": "Temples and old royal palaces."
    }
  ],
  "pkr": [
    {
      "id": "pkr1",
      "name": "Phewa Lake",
      "cat": "Nature",
      "blurb": "Annapurnas mirrored in still water."
    },
    {
      "id": "pkr2",
      "name": "Sarangkot",
      "cat": "Viewpoint",
      "blurb": "Sunrise over the Himalaya."
    }
  ],
  "han": [
    {
      "id": "han1",
      "name": "Old Quarter",
      "cat": "Market",
      "blurb": "36 streets of trade and street food."
    },
    {
      "id": "han2",
      "name": "Hoan Kiem Lake",
      "cat": "Landmark",
      "blurb": "The city’s calm green heart."
    }
  ],
  "hoi": [
    {
      "id": "hoi1",
      "name": "Ancient Town",
      "cat": "Landmark",
      "blurb": "Lantern-lit riverside old town."
    },
    {
      "id": "hoi2",
      "name": "An Bang Beach",
      "cat": "Beach",
      "blurb": "Palm-shaded sand near the town."
    }
  ],
  "tok": [
    {
      "id": "tok1",
      "name": "Senso-ji",
      "cat": "Landmark",
      "blurb": "Tokyo’s oldest temple, in Asakusa."
    },
    {
      "id": "tok2",
      "name": "Shibuya Crossing",
      "cat": "Landmark",
      "blurb": "The world’s busiest scramble."
    }
  ],
  "kyo": [
    {
      "id": "kyo1",
      "name": "Fushimi Inari",
      "cat": "Landmark",
      "blurb": "Thousands of vermilion gates."
    },
    {
      "id": "kyo2",
      "name": "Arashiyama Bamboo",
      "cat": "Nature",
      "blurb": "A luminous green corridor."
    }
  ],
  "bkk": [
    {
      "id": "bkk1",
      "name": "Grand Palace",
      "cat": "Landmark",
      "blurb": "Gilded halls and the Emerald Buddha."
    },
    {
      "id": "bkk2",
      "name": "Chatuchak Market",
      "cat": "Market",
      "blurb": "Thousands of weekend stalls."
    }
  ],
  "cnx": [
    {
      "id": "cnx1",
      "name": "Doi Suthep",
      "cat": "Landmark",
      "blurb": "Golden temple above the city."
    },
    {
      "id": "cnx2",
      "name": "Old City Moat",
      "cat": "Landmark",
      "blurb": "Walls, wats and lantern nights."
    }
  ],
  "bali": [
    {
      "id": "bali1",
      "name": "Tegallalang Terraces",
      "cat": "Nature",
      "blurb": "Emerald rice steps near Ubud."
    },
    {
      "id": "bali2",
      "name": "Uluwatu Temple",
      "cat": "Landmark",
      "blurb": "A cliff shrine over the surf."
    }
  ],
  "yog": [
    {
      "id": "yog1",
      "name": "Borobudur",
      "cat": "Landmark",
      "blurb": "The great Buddhist stupa."
    },
    {
      "id": "yog2",
      "name": "Prambanan",
      "cat": "Landmark",
      "blurb": "Soaring Hindu temple spires."
    }
  ],
  "nbo": [
    {
      "id": "nbo1",
      "name": "Nairobi National Park",
      "cat": "Nature",
      "blurb": "Wildlife against a city skyline."
    },
    {
      "id": "nbo2",
      "name": "Giraffe Centre",
      "cat": "Nature",
      "blurb": "Eye to eye with Rothschilds."
    }
  ],
  "mara": [
    {
      "id": "mara1",
      "name": "Maasai Mara Reserve",
      "cat": "Nature",
      "blurb": "Big cats and the great migration."
    },
    {
      "id": "mara2",
      "name": "Mara River",
      "cat": "Nature",
      "blurb": "Crossing point of the herds."
    }
  ],
  "arz": [
    {
      "id": "arz1",
      "name": "Mount Kilimanjaro",
      "cat": "Nature",
      "blurb": "Africa’s snow-capped roof."
    },
    {
      "id": "arz2",
      "name": "Ngorongoro Crater",
      "cat": "Nature",
      "blurb": "A caldera full of wildlife."
    }
  ],
  "znz": [
    {
      "id": "znz1",
      "name": "Stone Town",
      "cat": "Landmark",
      "blurb": "Spice-trade lanes and carved doors."
    },
    {
      "id": "znz2",
      "name": "Nungwi Beach",
      "cat": "Beach",
      "blurb": "Turquoise water and wooden dhows."
    }
  ],
  "cpt": [
    {
      "id": "cpt1",
      "name": "Table Mountain",
      "cat": "Nature",
      "blurb": "Flat-topped over the city."
    },
    {
      "id": "cpt2",
      "name": "Cape of Good Hope",
      "cat": "Nature",
      "blurb": "Where two oceans seem to meet."
    }
  ],
  "kru": [
    {
      "id": "kru1",
      "name": "Kruger Park",
      "cat": "Nature",
      "blurb": "The big five on open plains."
    },
    {
      "id": "kru2",
      "name": "Blyde River Canyon",
      "cat": "Viewpoint",
      "blurb": "Green cliffs and round rock pools."
    }
  ],
  "mrk": [
    {
      "id": "mrk1",
      "name": "Jemaa el-Fnaa",
      "cat": "Market",
      "blurb": "Snake charmers and night grills."
    },
    {
      "id": "mrk2",
      "name": "Majorelle Garden",
      "cat": "Nature",
      "blurb": "Cobalt walls and desert cacti."
    }
  ],
  "fes": [
    {
      "id": "fes1",
      "name": "Fès el-Bali",
      "cat": "Market",
      "blurb": "The world’s largest car-free medina."
    },
    {
      "id": "fes2",
      "name": "Chouara Tannery",
      "cat": "Landmark",
      "blurb": "Ancient dye pits seen from above."
    }
  ],
  "syd": [
    {
      "id": "syd1",
      "name": "Opera House",
      "cat": "Landmark",
      "blurb": "White sails over the harbour."
    },
    {
      "id": "syd2",
      "name": "Bondi Beach",
      "cat": "Beach",
      "blurb": "Surf, sand and the coastal walk."
    }
  ],
  "cns": [
    {
      "id": "cns1",
      "name": "Great Barrier Reef",
      "cat": "Nature",
      "blurb": "The world’s largest coral system."
    },
    {
      "id": "cns2",
      "name": "Daintree Rainforest",
      "cat": "Nature",
      "blurb": "Where the jungle meets the reef."
    }
  ],
  "akl": [
    {
      "id": "akl1",
      "name": "Sky Tower",
      "cat": "Viewpoint",
      "blurb": "The city under one spire."
    },
    {
      "id": "akl2",
      "name": "Waiheke Island",
      "cat": "Beach",
      "blurb": "Vineyards and quiet coves."
    }
  ],
  "qtn": [
    {
      "id": "qtn1",
      "name": "Milford Sound",
      "cat": "Nature",
      "blurb": "Sheer fjord walls and waterfalls."
    },
    {
      "id": "qtn2",
      "name": "Ben Lomond",
      "cat": "Viewpoint",
      "blurb": "Alpine views over the lake."
    }
  ],
  "nan": [
    {
      "id": "nan1",
      "name": "Mamanuca Islands",
      "cat": "Beach",
      "blurb": "Postcard sand and snorkelling."
    },
    {
      "id": "nan2",
      "name": "Sleeping Giant Garden",
      "cat": "Nature",
      "blurb": "Orchids under the hills."
    }
  ],
  "amm": [
    {
      "id": "amm1",
      "name": "The Citadel",
      "cat": "Landmark",
      "blurb": "Roman and Umayyad ruins."
    },
    {
      "id": "amm2",
      "name": "Rainbow Street",
      "cat": "Market",
      "blurb": "Cafés and old-town views."
    }
  ],
  "pet": [
    {
      "id": "pet1",
      "name": "The Treasury",
      "cat": "Landmark",
      "blurb": "Rose stone through the Siq."
    },
    {
      "id": "pet2",
      "name": "Wadi Rum",
      "cat": "Nature",
      "blurb": "Red desert of towering rock."
    }
  ],
  "ist": [
    {
      "id": "ist1",
      "name": "Hagia Sophia",
      "cat": "Landmark",
      "blurb": "Byzantine dome turned mosque."
    },
    {
      "id": "ist2",
      "name": "Grand Bazaar",
      "cat": "Market",
      "blurb": "Four thousand covered stalls."
    }
  ],
  "cap": [
    {
      "id": "cap1",
      "name": "Göreme Valley",
      "cat": "Nature",
      "blurb": "Fairy chimneys and cave churches."
    },
    {
      "id": "cap2",
      "name": "Balloon Sunrise",
      "cat": "Viewpoint",
      "blurb": "Hundreds of balloons at dawn."
    }
  ],
  "mct": [
    {
      "id": "mct1",
      "name": "Sultan Qaboos Mosque",
      "cat": "Landmark",
      "blurb": "Marble halls and a vast carpet."
    },
    {
      "id": "mct2",
      "name": "Wadi Shab",
      "cat": "Nature",
      "blurb": "Turquoise pools in a gorge."
    }
  ]
};

export const RESTAURANTS: Record<string, Restaurant[]> = {
  "sj": [
    {
      "n": "Soda Tapia",
      "c": "Costa Rican",
      "p": "€"
    },
    {
      "n": "Silvestre",
      "c": "Fine dining",
      "p": "€€€"
    }
  ],
  "tort": [
    {
      "n": "Miss Junie’s",
      "c": "Caribbean",
      "p": "€€"
    },
    {
      "n": "Budda Café",
      "c": "Café",
      "p": "€"
    }
  ],
  "cah": [
    {
      "n": "Sobre Las Olas",
      "c": "Seafood",
      "p": "€€"
    },
    {
      "n": "Coco’s Bar",
      "c": "Caribbean",
      "p": "€"
    }
  ],
  "stgo": [
    {
      "n": "Boragó",
      "c": "Chilean tasting",
      "p": "€€€"
    },
    {
      "n": "La Vega Market",
      "c": "Street food",
      "p": "€"
    }
  ],
  "tdp": [
    {
      "n": "Hotel Las Torres",
      "c": "Patagonian",
      "p": "€€"
    },
    {
      "n": "Refugio Central",
      "c": "Trekker fare",
      "p": "€"
    }
  ],
  "cus": [
    {
      "n": "Chicha",
      "c": "Peruvian",
      "p": "€€"
    },
    {
      "n": "Pachapapa",
      "c": "Andean",
      "p": "€€"
    }
  ],
  "lim": [
    {
      "n": "Central",
      "c": "Tasting menu",
      "p": "€€€"
    },
    {
      "n": "La Mar",
      "c": "Cevichería",
      "p": "€€"
    }
  ],
  "cdmx": [
    {
      "n": "Pujol",
      "c": "Tasting menu",
      "p": "€€€"
    },
    {
      "n": "El Turix",
      "c": "Tacos",
      "p": "€"
    }
  ],
  "oax": [
    {
      "n": "Los Danzantes",
      "c": "Oaxacan",
      "p": "€€"
    },
    {
      "n": "Tlayudas Libres",
      "c": "Street food",
      "p": "€"
    }
  ],
  "rio": [
    {
      "n": "Aprazível",
      "c": "Brazilian",
      "p": "€€€"
    },
    {
      "n": "Bar do Mineiro",
      "c": "Botequim",
      "p": "€"
    }
  ],
  "man": [
    {
      "n": "Banzeiro",
      "c": "Amazonian",
      "p": "€€"
    },
    {
      "n": "Caxiri",
      "c": "Regional",
      "p": "€"
    }
  ],
  "lis": [
    {
      "n": "Time Out Market",
      "c": "Food hall",
      "p": "€€"
    },
    {
      "n": "Cervejaria Ramiro",
      "c": "Seafood",
      "p": "€€€"
    }
  ],
  "faro": [
    {
      "n": "Faz Gostos",
      "c": "Algarvean",
      "p": "€€"
    },
    {
      "n": "O Marinheiro",
      "c": "Seafood",
      "p": "€€"
    }
  ],
  "rvk": [
    {
      "n": "Dill",
      "c": "New Nordic",
      "p": "€€€"
    },
    {
      "n": "Bæjarins Beztu",
      "c": "Hot dogs",
      "p": "€"
    }
  ],
  "vik": [
    {
      "n": "Suður-Vík",
      "c": "Icelandic",
      "p": "€€"
    },
    {
      "n": "Black Beach",
      "c": "Café",
      "p": "€"
    }
  ],
  "bcn": [
    {
      "n": "Tickets",
      "c": "Tapas",
      "p": "€€€"
    },
    {
      "n": "Quimet & Quimet",
      "c": "Tapas",
      "p": "€"
    }
  ],
  "grx": [
    {
      "n": "Bar Los Diamantes",
      "c": "Tapas",
      "p": "€"
    },
    {
      "n": "FM Restaurante",
      "c": "Andalusian",
      "p": "€€"
    }
  ],
  "rom": [
    {
      "n": "Roscioli",
      "c": "Roman",
      "p": "€€€"
    },
    {
      "n": "Da Enzo",
      "c": "Trattoria",
      "p": "€€"
    }
  ],
  "nap": [
    {
      "n": "L’Antica Pizzeria",
      "c": "Pizza",
      "p": "€"
    },
    {
      "n": "Trattoria Nennella",
      "c": "Neapolitan",
      "p": "€"
    }
  ],
  "ath": [
    {
      "n": "Karamanlidika",
      "c": "Meze",
      "p": "€€"
    },
    {
      "n": "Kostas",
      "c": "Souvlaki",
      "p": "€"
    }
  ],
  "san": [
    {
      "n": "Ammoudi Fish Tavern",
      "c": "Seafood",
      "p": "€€"
    },
    {
      "n": "Metaxy Mas",
      "c": "Greek",
      "p": "€€"
    }
  ],
  "ktm": [
    {
      "n": "Bhojan Griha",
      "c": "Nepali",
      "p": "€€"
    },
    {
      "n": "OR2K",
      "c": "Vegetarian",
      "p": "€"
    }
  ],
  "pkr": [
    {
      "n": "Caffè Concerto",
      "c": "Italian",
      "p": "€€"
    },
    {
      "n": "Lakeside Diner",
      "c": "Nepali",
      "p": "€"
    }
  ],
  "han": [
    {
      "n": "Bún Chả Hương Liên",
      "c": "Vietnamese",
      "p": "€"
    },
    {
      "n": "Chả Cá Thăng Long",
      "c": "Fish",
      "p": "€€"
    }
  ],
  "hoi": [
    {
      "n": "Morning Glory",
      "c": "Vietnamese",
      "p": "€€"
    },
    {
      "n": "Bánh Mì Phượng",
      "c": "Street food",
      "p": "€"
    }
  ],
  "tok": [
    {
      "n": "Sukiyabashi Jiro",
      "c": "Sushi",
      "p": "€€€"
    },
    {
      "n": "Afuri",
      "c": "Ramen",
      "p": "€"
    }
  ],
  "kyo": [
    {
      "n": "Kikunoi",
      "c": "Kaiseki",
      "p": "€€€"
    },
    {
      "n": "Nishiki Market",
      "c": "Street food",
      "p": "€"
    }
  ],
  "bkk": [
    {
      "n": "Gaggan",
      "c": "Tasting menu",
      "p": "€€€"
    },
    {
      "n": "Thipsamai",
      "c": "Pad thai",
      "p": "€"
    }
  ],
  "cnx": [
    {
      "n": "Huen Phen",
      "c": "Northern Thai",
      "p": "€"
    },
    {
      "n": "Khao Soi Khun Yai",
      "c": "Noodles",
      "p": "€"
    }
  ],
  "bali": [
    {
      "n": "Locavore",
      "c": "Tasting menu",
      "p": "€€€"
    },
    {
      "n": "Warung Babi Guling",
      "c": "Balinese",
      "p": "€"
    }
  ],
  "yog": [
    {
      "n": "Gudeg Yu Djum",
      "c": "Javanese",
      "p": "€"
    },
    {
      "n": "Bale Raos",
      "c": "Royal cuisine",
      "p": "€€"
    }
  ],
  "nbo": [
    {
      "n": "Carnivore",
      "c": "Grill",
      "p": "€€"
    },
    {
      "n": "Talisman",
      "c": "Fusion",
      "p": "€€"
    }
  ],
  "mara": [
    {
      "n": "Mara Camp Mess",
      "c": "Safari",
      "p": "€€"
    },
    {
      "n": "Bush Breakfast",
      "c": "Open-air",
      "p": "€€"
    }
  ],
  "arz": [
    {
      "n": "Blue Heron",
      "c": "Café",
      "p": "€€"
    },
    {
      "n": "Khan’s BBQ",
      "c": "Grill",
      "p": "€"
    }
  ],
  "znz": [
    {
      "n": "The Rock",
      "c": "Seafood",
      "p": "€€€"
    },
    {
      "n": "Forodhani Gardens",
      "c": "Street food",
      "p": "€"
    }
  ],
  "cpt": [
    {
      "n": "The Test Kitchen",
      "c": "Tasting menu",
      "p": "€€€"
    },
    {
      "n": "Kloof Street House",
      "c": "Bistro",
      "p": "€€"
    }
  ],
  "kru": [
    {
      "n": "Cattle Baron",
      "c": "Grill",
      "p": "€€"
    },
    {
      "n": "Camp Boma",
      "c": "Braai",
      "p": "€€"
    }
  ],
  "mrk": [
    {
      "n": "Nomad",
      "c": "Moroccan",
      "p": "€€"
    },
    {
      "n": "Café des Épices",
      "c": "Café",
      "p": "€"
    }
  ],
  "fes": [
    {
      "n": "The Ruined Garden",
      "c": "Moroccan",
      "p": "€€"
    },
    {
      "n": "Café Clock",
      "c": "Café",
      "p": "€"
    }
  ],
  "syd": [
    {
      "n": "Quay",
      "c": "Fine dining",
      "p": "€€€"
    },
    {
      "n": "Sean’s",
      "c": "Bistro",
      "p": "€€"
    }
  ],
  "cns": [
    {
      "n": "Ochre",
      "c": "Modern Aus",
      "p": "€€"
    },
    {
      "n": "Prawn Star",
      "c": "Seafood",
      "p": "€"
    }
  ],
  "akl": [
    {
      "n": "Amano",
      "c": "Bistro",
      "p": "€€"
    },
    {
      "n": "Depot",
      "c": "Small plates",
      "p": "€€"
    }
  ],
  "qtn": [
    {
      "n": "Rata",
      "c": "Modern NZ",
      "p": "€€€"
    },
    {
      "n": "Fergburger",
      "c": "Burgers",
      "p": "€"
    }
  ],
  "nan": [
    {
      "n": "Tu’s Place",
      "c": "Fijian",
      "p": "€"
    },
    {
      "n": "Nadina",
      "c": "Seafood",
      "p": "€€"
    }
  ],
  "amm": [
    {
      "n": "Hashem",
      "c": "Falafel",
      "p": "€"
    },
    {
      "n": "Fakhr el-Din",
      "c": "Jordanian",
      "p": "€€"
    }
  ],
  "pet": [
    {
      "n": "My Mom’s Recipe",
      "c": "Jordanian",
      "p": "€€"
    },
    {
      "n": "The Basin",
      "c": "Buffet",
      "p": "€€"
    }
  ],
  "ist": [
    {
      "n": "Çiya Sofrası",
      "c": "Anatolian",
      "p": "€€"
    },
    {
      "n": "Karaköy Lokantası",
      "c": "Meze",
      "p": "€€"
    }
  ],
  "cap": [
    {
      "n": "Topdeck Cave",
      "c": "Turkish",
      "p": "€€"
    },
    {
      "n": "Seten",
      "c": "Anatolian",
      "p": "€€"
    }
  ],
  "mct": [
    {
      "n": "Kargeen",
      "c": "Omani",
      "p": "€€"
    },
    {
      "n": "Bait Al Luban",
      "c": "Traditional",
      "p": "€€"
    }
  ]
};

export const CITY_TRIPS: Record<string, string[]> = {
  "sj": [
    "turtle"
  ],
  "tort": [
    "turtle"
  ],
  "cah": [
    "turtle"
  ],
  "lis": [
    "lisbon"
  ],
  "faro": [
    "algarve"
  ],
  "stgo": [
    "patagonia"
  ],
  "tdp": [
    "patagonia"
  ],
  "ktm": [
    "annapurna"
  ],
  "pkr": [
    "annapurna"
  ],
  "han": [
    "mekong"
  ],
  "hoi": [
    "mekong"
  ]
};

export const CITY_COORDS: Record<string, [number, number]> = {
  "sj": [
    9.93,
    -84.08
  ],
  "tort": [
    10.54,
    -83.5
  ],
  "cah": [
    9.73,
    -82.84
  ],
  "stgo": [
    -33.45,
    -70.66
  ],
  "tdp": [
    -51,
    -73
  ],
  "lis": [
    38.72,
    -9.14
  ],
  "faro": [
    37.02,
    -7.93
  ],
  "rvk": [
    64.15,
    -21.94
  ],
  "ktm": [
    27.7,
    85.32
  ],
  "pkr": [
    28.21,
    83.99
  ],
  "han": [
    21.03,
    105.85
  ],
  "hoi": [
    15.88,
    108.34
  ],
  "cus": [
    -13.53,
    -71.97
  ],
  "lim": [
    -12.05,
    -77.04
  ],
  "cdmx": [
    19.43,
    -99.13
  ],
  "oax": [
    17.07,
    -96.72
  ],
  "rio": [
    -22.91,
    -43.17
  ],
  "man": [
    -3.12,
    -60.02
  ],
  "vik": [
    63.42,
    -19.01
  ],
  "bcn": [
    41.39,
    2.17
  ],
  "grx": [
    37.18,
    -3.6
  ],
  "rom": [
    41.9,
    12.5
  ],
  "nap": [
    40.85,
    14.27
  ],
  "ath": [
    37.98,
    23.73
  ],
  "san": [
    36.41,
    25.43
  ],
  "tok": [
    35.68,
    139.69
  ],
  "kyo": [
    35.01,
    135.77
  ],
  "bkk": [
    13.76,
    100.5
  ],
  "cnx": [
    18.79,
    98.99
  ],
  "bali": [
    -8.51,
    115.26
  ],
  "yog": [
    -7.8,
    110.36
  ],
  "nbo": [
    -1.29,
    36.82
  ],
  "mara": [
    -1.49,
    35.14
  ],
  "arz": [
    -3.37,
    36.68
  ],
  "znz": [
    -6.16,
    39.19
  ],
  "cpt": [
    -33.92,
    18.42
  ],
  "kru": [
    -24.01,
    31.49
  ],
  "mrk": [
    31.63,
    -8
  ],
  "fes": [
    34.04,
    -4.99
  ],
  "syd": [
    -33.87,
    151.21
  ],
  "cns": [
    -16.92,
    145.77
  ],
  "akl": [
    -36.85,
    174.76
  ],
  "qtn": [
    -45.03,
    168.66
  ],
  "nan": [
    -17.78,
    177.42
  ],
  "amm": [
    31.95,
    35.93
  ],
  "pet": [
    30.33,
    35.44
  ],
  "ist": [
    41.01,
    28.98
  ],
  "cap": [
    38.64,
    34.83
  ],
  "mct": [
    23.59,
    58.41
  ]
};

export const ATLAS_MORE: AtlasEntry[] = [
  {
    "cont": "americas",
    "id": "ec",
    "name": "Ecuador",
    "lang": "Spanish",
    "cur": "US Dollar ($)",
    "season": "Jun–Sep",
    "blurb": "Andes, Amazon and the Galápagos.",
    "city": {
      "id": "uio",
      "name": "Quito",
      "coords": [
        -0.18,
        -78.47
      ],
      "places": [
        [
          "uio1",
          "Old Town",
          "Landmark",
          "Colonial spires and plazas."
        ],
        [
          "uio2",
          "Mitad del Mundo",
          "Landmark",
          "Standing on the equator line."
        ]
      ],
      "eats": [
        [
          "La Ronda",
          "Ecuadorian",
          "€"
        ],
        [
          "Casa Gangotena",
          "Fine dining",
          "€€€"
        ]
      ]
    }
  },
  {
    "cont": "americas",
    "id": "gt",
    "name": "Guatemala",
    "lang": "Spanish",
    "cur": "Quetzal (Q)",
    "season": "Nov–Apr",
    "blurb": "Volcanoes, Maya ruins and lakes.",
    "city": {
      "id": "ant",
      "name": "Antigua",
      "coords": [
        14.56,
        -90.73
      ],
      "places": [
        [
          "ant1",
          "Arco de Santa Catalina",
          "Landmark",
          "Yellow arch under a volcano."
        ],
        [
          "ant2",
          "Cerro de la Cruz",
          "Viewpoint",
          "The city framed by Agua."
        ]
      ],
      "eats": [
        [
          "Rincón Típico",
          "Guatemalan",
          "€"
        ],
        [
          "Mesón Panza Verde",
          "Fine dining",
          "€€€"
        ]
      ]
    }
  },
  {
    "cont": "americas",
    "id": "co",
    "name": "Colombia",
    "lang": "Spanish",
    "cur": "Peso ($)",
    "season": "Dec–Mar",
    "blurb": "Coffee hills, Caribbean and cumbia.",
    "city": {
      "id": "ctg",
      "name": "Cartagena",
      "coords": [
        10.42,
        -75.55
      ],
      "places": [
        [
          "ctg1",
          "Walled City",
          "Landmark",
          "Colour and colonial ramparts."
        ],
        [
          "ctg2",
          "Playa Blanca",
          "Beach",
          "White sand on Isla Barú."
        ]
      ],
      "eats": [
        [
          "La Cevichería",
          "Seafood",
          "€€"
        ],
        [
          "Carmen",
          "Fine dining",
          "€€€"
        ]
      ]
    }
  },
  {
    "cont": "americas",
    "id": "bo",
    "name": "Bolivia",
    "lang": "Spanish",
    "cur": "Boliviano (Bs)",
    "season": "May–Oct",
    "blurb": "Salt flats and Altiplano skies.",
    "city": {
      "id": "uyu",
      "name": "Uyuni",
      "coords": [
        -20.46,
        -66.83
      ],
      "places": [
        [
          "uyu1",
          "Salar de Uyuni",
          "Nature",
          "The world’s largest salt flat."
        ],
        [
          "uyu2",
          "Train Cemetery",
          "Landmark",
          "Rusting engines on the plain."
        ]
      ],
      "eats": [
        [
          "Tika",
          "Bolivian",
          "€€"
        ],
        [
          "Minuteman Pizza",
          "Pizza",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "americas",
    "id": "ar",
    "name": "Argentina",
    "lang": "Spanish",
    "cur": "Peso ($)",
    "season": "Oct–Apr",
    "blurb": "Tango, steppe and Andean wine.",
    "city": {
      "id": "bue",
      "name": "Buenos Aires",
      "coords": [
        -34.6,
        -58.38
      ],
      "places": [
        [
          "bue1",
          "La Boca",
          "Landmark",
          "Painted tin houses and tango."
        ],
        [
          "bue2",
          "Recoleta",
          "Landmark",
          "Grand avenues and a famed cemetery."
        ]
      ],
      "eats": [
        [
          "Don Julio",
          "Steakhouse",
          "€€€"
        ],
        [
          "El Cuartito",
          "Pizza",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "americas",
    "id": "pa",
    "name": "Panama",
    "lang": "Spanish",
    "cur": "Balboa / US$ ($)",
    "season": "Dec–Apr",
    "blurb": "Two oceans and a famous canal.",
    "city": {
      "id": "pty",
      "name": "Panama City",
      "coords": [
        8.98,
        -79.52
      ],
      "places": [
        [
          "pty1",
          "Casco Viejo",
          "Landmark",
          "Restored colonial quarter."
        ],
        [
          "pty2",
          "Panama Canal",
          "Landmark",
          "Ships climbing the locks."
        ]
      ],
      "eats": [
        [
          "Fonda Lo Que Hay",
          "Panamanian",
          "€€"
        ],
        [
          "Mercado de Mariscos",
          "Seafood",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "americas",
    "id": "ni",
    "name": "Nicaragua",
    "lang": "Spanish",
    "cur": "Córdoba (C$)",
    "season": "Dec–Apr",
    "blurb": "Lakes, volcanoes and surf towns.",
    "city": {
      "id": "grn",
      "name": "Granada",
      "coords": [
        11.93,
        -85.96
      ],
      "places": [
        [
          "grn1",
          "Las Isletas",
          "Nature",
          "Islets on Lake Nicaragua."
        ],
        [
          "grn2",
          "Mombacho Volcano",
          "Nature",
          "Cloud forest on the rim."
        ]
      ],
      "eats": [
        [
          "El Zaguán",
          "Nicaraguan",
          "€€"
        ],
        [
          "Pita Pita",
          "Café",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "americas",
    "id": "us",
    "name": "United States",
    "lang": "English",
    "cur": "US Dollar ($)",
    "season": "May–Sep",
    "blurb": "National parks coast to coast.",
    "city": {
      "id": "nola",
      "name": "New Orleans",
      "coords": [
        29.95,
        -90.07
      ],
      "places": [
        [
          "nola1",
          "French Quarter",
          "Landmark",
          "Balconies, brass and beignets."
        ],
        [
          "nola2",
          "Garden District",
          "Landmark",
          "Oaks and antebellum homes."
        ]
      ],
      "eats": [
        [
          "Commander’s Palace",
          "Creole",
          "€€€"
        ],
        [
          "Café du Monde",
          "Café",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "americas",
    "id": "ca",
    "name": "Canada",
    "lang": "English / French",
    "cur": "Dollar (C$)",
    "season": "Jun–Sep",
    "blurb": "Rockies, lakes and northern forest.",
    "city": {
      "id": "ban",
      "name": "Banff",
      "coords": [
        51.18,
        -115.57
      ],
      "places": [
        [
          "ban1",
          "Lake Louise",
          "Nature",
          "Turquoise water under peaks."
        ],
        [
          "ban2",
          "Moraine Lake",
          "Nature",
          "Ten peaks over blue water."
        ]
      ],
      "eats": [
        [
          "The Bison",
          "Canadian",
          "€€€"
        ],
        [
          "Wild Flour",
          "Café",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "europe",
    "id": "fr",
    "name": "France",
    "lang": "French",
    "cur": "Euro (€)",
    "season": "May–Sep",
    "blurb": "Wine country, Alps and light.",
    "city": {
      "id": "par",
      "name": "Paris",
      "coords": [
        48.86,
        2.35
      ],
      "places": [
        [
          "par1",
          "Eiffel Tower",
          "Landmark",
          "Iron lattice over the Seine."
        ],
        [
          "par2",
          "Montmartre",
          "Landmark",
          "Hilltop lanes and Sacré-Cœur."
        ]
      ],
      "eats": [
        [
          "Le Comptoir",
          "Bistro",
          "€€"
        ],
        [
          "Du Pain et des Idées",
          "Bakery",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "europe",
    "id": "de",
    "name": "Germany",
    "lang": "German",
    "cur": "Euro (€)",
    "season": "May–Sep",
    "blurb": "Forests, rivers and old towns.",
    "city": {
      "id": "ber",
      "name": "Berlin",
      "coords": [
        52.52,
        13.4
      ],
      "places": [
        [
          "ber1",
          "Brandenburg Gate",
          "Landmark",
          "The city’s neoclassical symbol."
        ],
        [
          "ber2",
          "East Side Gallery",
          "Landmark",
          "A painted stretch of the Wall."
        ]
      ],
      "eats": [
        [
          "Mustafa’s",
          "Street food",
          "€"
        ],
        [
          "Katz Orange",
          "German",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "europe",
    "id": "nl",
    "name": "Netherlands",
    "lang": "Dutch",
    "cur": "Euro (€)",
    "season": "Apr–Jun",
    "blurb": "Canals, bikes and tulip fields.",
    "city": {
      "id": "ams",
      "name": "Amsterdam",
      "coords": [
        52.37,
        4.9
      ],
      "places": [
        [
          "ams1",
          "The Jordaan",
          "Landmark",
          "Canal lanes and cafés."
        ],
        [
          "ams2",
          "Rijksmuseum",
          "Museum",
          "Dutch masters under one roof."
        ]
      ],
      "eats": [
        [
          "Foodhallen",
          "Food hall",
          "€€"
        ],
        [
          "Winkel 43",
          "Café",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "europe",
    "id": "gb",
    "name": "United Kingdom",
    "lang": "English",
    "cur": "Pound (£)",
    "season": "May–Sep",
    "blurb": "Moors, coastlines and old cities.",
    "city": {
      "id": "edi",
      "name": "Edinburgh",
      "coords": [
        55.95,
        -3.19
      ],
      "places": [
        [
          "edi1",
          "Edinburgh Castle",
          "Landmark",
          "Fortress on the volcanic rock."
        ],
        [
          "edi2",
          "Arthur’s Seat",
          "Viewpoint",
          "A hill walk over the city."
        ]
      ],
      "eats": [
        [
          "The Witchery",
          "Scottish",
          "€€€"
        ],
        [
          "Oink",
          "Street food",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "europe",
    "id": "ie",
    "name": "Ireland",
    "lang": "English / Irish",
    "cur": "Euro (€)",
    "season": "May–Sep",
    "blurb": "Green cliffs and lively pubs.",
    "city": {
      "id": "glw",
      "name": "Galway",
      "coords": [
        53.27,
        -9.05
      ],
      "places": [
        [
          "glw1",
          "Cliffs of Moher",
          "Nature",
          "Sheer Atlantic ramparts."
        ],
        [
          "glw2",
          "Latin Quarter",
          "Market",
          "Buskers and painted shops."
        ]
      ],
      "eats": [
        [
          "McDonagh’s",
          "Seafood",
          "€€"
        ],
        [
          "Ard Bia",
          "Irish",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "europe",
    "id": "hr",
    "name": "Croatia",
    "lang": "Croatian",
    "cur": "Euro (€)",
    "season": "May–Sep",
    "blurb": "Adriatic coast and walled towns.",
    "city": {
      "id": "dbv",
      "name": "Dubrovnik",
      "coords": [
        42.64,
        18.11
      ],
      "places": [
        [
          "dbv1",
          "City Walls",
          "Landmark",
          "Ramparts over the sea."
        ],
        [
          "dbv2",
          "Lokrum Island",
          "Nature",
          "A forested isle offshore."
        ]
      ],
      "eats": [
        [
          "Nautika",
          "Seafood",
          "€€€"
        ],
        [
          "Barba",
          "Street food",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "europe",
    "id": "no",
    "name": "Norway",
    "lang": "Norwegian",
    "cur": "Krone (kr)",
    "season": "Jun–Aug",
    "blurb": "Fjords, glaciers and midnight sun.",
    "city": {
      "id": "bgo",
      "name": "Bergen",
      "coords": [
        60.39,
        5.32
      ],
      "places": [
        [
          "bgo1",
          "Bryggen",
          "Landmark",
          "Hanseatic timber wharf."
        ],
        [
          "bgo2",
          "Mount Fløyen",
          "Viewpoint",
          "Funicular over the fjord."
        ]
      ],
      "eats": [
        [
          "Lysverket",
          "Nordic",
          "€€€"
        ],
        [
          "Fish Market",
          "Seafood",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "europe",
    "id": "ch",
    "name": "Switzerland",
    "lang": "German / French",
    "cur": "Franc (CHF)",
    "season": "Jun–Sep",
    "blurb": "Alps, lakes and clean lines.",
    "city": {
      "id": "int",
      "name": "Interlaken",
      "coords": [
        46.69,
        7.86
      ],
      "places": [
        [
          "int1",
          "Jungfraujoch",
          "Nature",
          "The Top of Europe by rail."
        ],
        [
          "int2",
          "Harder Kulm",
          "Viewpoint",
          "Two lakes from above."
        ]
      ],
      "eats": [
        [
          "Taverne",
          "Swiss",
          "€€"
        ],
        [
          "Benacus",
          "Bistro",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "europe",
    "id": "pl",
    "name": "Poland",
    "lang": "Polish",
    "cur": "Złoty (zł)",
    "season": "May–Sep",
    "blurb": "Old squares and forest lakes.",
    "city": {
      "id": "krk",
      "name": "Kraków",
      "coords": [
        50.06,
        19.94
      ],
      "places": [
        [
          "krk1",
          "Main Square",
          "Landmark",
          "Europe’s largest medieval plaza."
        ],
        [
          "krk2",
          "Wawel Castle",
          "Landmark",
          "Royal hill over the Vistula."
        ]
      ],
      "eats": [
        [
          "Pod Wawelem",
          "Polish",
          "€€"
        ],
        [
          "Hummus Amamamma",
          "Café",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "asia",
    "id": "in",
    "name": "India",
    "lang": "Hindi / English",
    "cur": "Rupee (₹)",
    "season": "Oct–Mar",
    "blurb": "Temples, spice and Himalaya.",
    "city": {
      "id": "jai",
      "name": "Jaipur",
      "coords": [
        26.91,
        75.79
      ],
      "places": [
        [
          "jai1",
          "Amber Fort",
          "Landmark",
          "Hilltop palace of amber stone."
        ],
        [
          "jai2",
          "Hawa Mahal",
          "Landmark",
          "The palace of the winds."
        ]
      ],
      "eats": [
        [
          "Suvarna Mahal",
          "Indian",
          "€€€"
        ],
        [
          "Rawat Kachori",
          "Street food",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "asia",
    "id": "lk",
    "name": "Sri Lanka",
    "lang": "Sinhala / Tamil",
    "cur": "Rupee (Rs)",
    "season": "Dec–Mar",
    "blurb": "Tea hills, temples and beaches.",
    "city": {
      "id": "kdy",
      "name": "Kandy",
      "coords": [
        7.29,
        80.64
      ],
      "places": [
        [
          "kdy1",
          "Temple of the Tooth",
          "Landmark",
          "Buddhism’s sacred relic."
        ],
        [
          "kdy2",
          "Kandy Lake",
          "Nature",
          "A calm walk through town."
        ]
      ],
      "eats": [
        [
          "The Empire Café",
          "Café",
          "€"
        ],
        [
          "Slightly Chilled",
          "Sri Lankan",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "asia",
    "id": "kh",
    "name": "Cambodia",
    "lang": "Khmer",
    "cur": "Riel (៛)",
    "season": "Nov–Feb",
    "blurb": "Temples in the jungle.",
    "city": {
      "id": "rep",
      "name": "Siem Reap",
      "coords": [
        13.36,
        103.86
      ],
      "places": [
        [
          "rep1",
          "Angkor Wat",
          "Landmark",
          "The largest temple on earth."
        ],
        [
          "rep2",
          "Ta Prohm",
          "Landmark",
          "A temple wrapped in roots."
        ]
      ],
      "eats": [
        [
          "Cuisine Wat Damnak",
          "Khmer",
          "€€€"
        ],
        [
          "Pub Street",
          "Street food",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "asia",
    "id": "ph",
    "name": "Philippines",
    "lang": "Filipino / English",
    "cur": "Peso (₱)",
    "season": "Dec–Apr",
    "blurb": "Seven thousand islands.",
    "city": {
      "id": "pps",
      "name": "Palawan",
      "coords": [
        9.74,
        118.74
      ],
      "places": [
        [
          "pps1",
          "El Nido",
          "Beach",
          "Karst cliffs over lagoons."
        ],
        [
          "pps2",
          "Underground River",
          "Nature",
          "A cave river to the sea."
        ]
      ],
      "eats": [
        [
          "Kalui",
          "Filipino",
          "€€"
        ],
        [
          "Altrove",
          "Pizza",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "asia",
    "id": "mn",
    "name": "Mongolia",
    "lang": "Mongolian",
    "cur": "Tögrög (₮)",
    "season": "Jun–Sep",
    "blurb": "Steppe, ger camps and horses.",
    "city": {
      "id": "uln",
      "name": "Ulaanbaatar",
      "coords": [
        47.89,
        106.91
      ],
      "places": [
        [
          "uln1",
          "Gandan Monastery",
          "Landmark",
          "A towering standing Buddha."
        ],
        [
          "uln2",
          "Terelj Park",
          "Nature",
          "Granite and grassland nearby."
        ]
      ],
      "eats": [
        [
          "Modern Nomads",
          "Mongolian",
          "€€"
        ],
        [
          "Rosewood",
          "Café",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "asia",
    "id": "my",
    "name": "Malaysia",
    "lang": "Malay",
    "cur": "Ringgit (RM)",
    "season": "Dec–Feb",
    "blurb": "Rainforest, reefs and hawker food.",
    "city": {
      "id": "pen",
      "name": "George Town",
      "coords": [
        5.41,
        100.34
      ],
      "places": [
        [
          "pen1",
          "Armenian Street",
          "Market",
          "Street art and old shophouses."
        ],
        [
          "pen2",
          "Kek Lok Si",
          "Landmark",
          "Hillside temple of a thousand statues."
        ]
      ],
      "eats": [
        [
          "Line Clear",
          "Street food",
          "€"
        ],
        [
          "Kebaya",
          "Fusion",
          "€€€"
        ]
      ]
    }
  },
  {
    "cont": "asia",
    "id": "la",
    "name": "Laos",
    "lang": "Lao",
    "cur": "Kip (₭)",
    "season": "Nov–Feb",
    "blurb": "Mekong towns and mountains.",
    "city": {
      "id": "lpq",
      "name": "Luang Prabang",
      "coords": [
        19.89,
        102.14
      ],
      "places": [
        [
          "lpq1",
          "Kuang Si Falls",
          "Nature",
          "Turquoise tiers in the forest."
        ],
        [
          "lpq2",
          "Mount Phousi",
          "Viewpoint",
          "Sunset over the rivers."
        ]
      ],
      "eats": [
        [
          "Tamarind",
          "Lao",
          "€€"
        ],
        [
          "Night Market",
          "Street food",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "asia",
    "id": "kr",
    "name": "South Korea",
    "lang": "Korean",
    "cur": "Won (₩)",
    "season": "Sep–Nov",
    "blurb": "Palaces, peaks and neon.",
    "city": {
      "id": "sel",
      "name": "Seoul",
      "coords": [
        37.57,
        126.98
      ],
      "places": [
        [
          "sel1",
          "Gyeongbokgung",
          "Landmark",
          "The grand royal palace."
        ],
        [
          "sel2",
          "Bukchon Hanok",
          "Landmark",
          "Lanes of tiled hanok homes."
        ]
      ],
      "eats": [
        [
          "Gwangjang Market",
          "Street food",
          "€"
        ],
        [
          "Jungsik",
          "Korean",
          "€€€"
        ]
      ]
    }
  },
  {
    "cont": "africa",
    "id": "gh",
    "name": "Ghana",
    "lang": "English",
    "cur": "Cedi (₵)",
    "season": "Nov–Mar",
    "blurb": "Coast forts and a warm welcome.",
    "city": {
      "id": "acc",
      "name": "Accra",
      "coords": [
        5.6,
        -0.19
      ],
      "places": [
        [
          "acc1",
          "Jamestown",
          "Landmark",
          "Lighthouse and fishing harbour."
        ],
        [
          "acc2",
          "Nkrumah Memorial",
          "Landmark",
          "Memorial to independence."
        ]
      ],
      "eats": [
        [
          "Buka",
          "Ghanaian",
          "€€"
        ],
        [
          "Chez Clarisse",
          "Street food",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "africa",
    "id": "sn",
    "name": "Senegal",
    "lang": "French",
    "cur": "CFA Franc (CFA)",
    "season": "Nov–Feb",
    "blurb": "Atlantic music and colour.",
    "city": {
      "id": "dkr",
      "name": "Dakar",
      "coords": [
        14.72,
        -17.47
      ],
      "places": [
        [
          "dkr1",
          "Gorée Island",
          "Landmark",
          "Pastel lanes and hard history."
        ],
        [
          "dkr2",
          "Renaissance Monument",
          "Landmark",
          "A vast hilltop statue."
        ]
      ],
      "eats": [
        [
          "La Calebasse",
          "Senegalese",
          "€€"
        ],
        [
          "Chez Loutcha",
          "Café",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "africa",
    "id": "ug",
    "name": "Uganda",
    "lang": "English / Swahili",
    "cur": "Shilling (USh)",
    "season": "Jun–Sep",
    "blurb": "Gorillas, lakes and green hills.",
    "city": {
      "id": "ebb",
      "name": "Entebbe",
      "coords": [
        0.05,
        32.46
      ],
      "places": [
        [
          "ebb1",
          "Botanical Gardens",
          "Nature",
          "Lakeside forest and monkeys."
        ],
        [
          "ebb2",
          "Lake Victoria",
          "Nature",
          "Africa’s great inland sea."
        ]
      ],
      "eats": [
        [
          "Anna’s Corner",
          "Café",
          "€"
        ],
        [
          "Faze 3",
          "Grill",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "africa",
    "id": "rw",
    "name": "Rwanda",
    "lang": "Kinyarwanda",
    "cur": "Franc (FRw)",
    "season": "Jun–Sep",
    "blurb": "Land of a thousand hills.",
    "city": {
      "id": "kgl",
      "name": "Kigali",
      "coords": [
        -1.94,
        30.06
      ],
      "places": [
        [
          "kgl1",
          "Kigali Memorial",
          "Museum",
          "A moving genocide memorial."
        ],
        [
          "kgl2",
          "Kimironko Market",
          "Market",
          "Fabric, fruit and bustle."
        ]
      ],
      "eats": [
        [
          "Repub Lounge",
          "Rwandan",
          "€€"
        ],
        [
          "Question Coffee",
          "Café",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "africa",
    "id": "et",
    "name": "Ethiopia",
    "lang": "Amharic",
    "cur": "Birr (Br)",
    "season": "Oct–Mar",
    "blurb": "Rock churches and highlands.",
    "city": {
      "id": "lal",
      "name": "Lalibela",
      "coords": [
        12.03,
        39.04
      ],
      "places": [
        [
          "lal1",
          "Rock-Hewn Churches",
          "Landmark",
          "Carved down into the stone."
        ],
        [
          "lal2",
          "Asheton Monastery",
          "Viewpoint",
          "A ridge hike above town."
        ]
      ],
      "eats": [
        [
          "Ben Abeba",
          "Ethiopian",
          "€€"
        ],
        [
          "Unique Restaurant",
          "Ethiopian",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "africa",
    "id": "na",
    "name": "Namibia",
    "lang": "English",
    "cur": "Dollar (N$)",
    "season": "May–Oct",
    "blurb": "Dunes, desert and stars.",
    "city": {
      "id": "ssv",
      "name": "Sossusvlei",
      "coords": [
        -24.73,
        15.34
      ],
      "places": [
        [
          "ssv1",
          "Dune 45",
          "Nature",
          "A climbable red dune."
        ],
        [
          "ssv2",
          "Deadvlei",
          "Nature",
          "Black trees on white clay."
        ]
      ],
      "eats": [
        [
          "Sossus Lodge",
          "Namibian",
          "€€€"
        ],
        [
          "Desert Camp",
          "Braai",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "africa",
    "id": "bw",
    "name": "Botswana",
    "lang": "English / Tswana",
    "cur": "Pula (P)",
    "season": "May–Sep",
    "blurb": "Delta channels and big game.",
    "city": {
      "id": "mub",
      "name": "Maun",
      "coords": [
        -19.98,
        23.42
      ],
      "places": [
        [
          "mub1",
          "Okavango Delta",
          "Nature",
          "Waterways full of wildlife."
        ],
        [
          "mub2",
          "Moremi Reserve",
          "Nature",
          "Big cats and elephants."
        ]
      ],
      "eats": [
        [
          "Hilary’s",
          "Café",
          "€"
        ],
        [
          "Old Bridge",
          "Grill",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "oceania",
    "id": "pg",
    "name": "Papua New Guinea",
    "lang": "English / Tok Pisin",
    "cur": "Kina (K)",
    "season": "May–Oct",
    "blurb": "Reefs, ridges and living culture.",
    "city": {
      "id": "pom",
      "name": "Port Moresby",
      "coords": [
        -9.44,
        147.18
      ],
      "places": [
        [
          "pom1",
          "Nature Park",
          "Nature",
          "Birds of paradise and orchids."
        ],
        [
          "pom2",
          "Varirata Park",
          "Viewpoint",
          "Ridge views to the sea."
        ]
      ],
      "eats": [
        [
          "Duffy",
          "Café",
          "€€"
        ],
        [
          "Fusion",
          "Pacific",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "oceania",
    "id": "ws",
    "name": "Samoa",
    "lang": "Samoan / English",
    "cur": "Tālā (WS$)",
    "season": "May–Oct",
    "blurb": "Lagoons and lava coasts.",
    "city": {
      "id": "apw",
      "name": "Apia",
      "coords": [
        -13.83,
        -171.77
      ],
      "places": [
        [
          "apw1",
          "To Sua Trench",
          "Nature",
          "A ladder into a sea pool."
        ],
        [
          "apw2",
          "Papaseea Slides",
          "Nature",
          "Natural rock waterslides."
        ]
      ],
      "eats": [
        [
          "Paddles",
          "Italian",
          "€€"
        ],
        [
          "Scalinis",
          "Café",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "oceania",
    "id": "vu",
    "name": "Vanuatu",
    "lang": "Bislama / English",
    "cur": "Vatu (VT)",
    "season": "Apr–Oct",
    "blurb": "Live volcanoes and blue holes.",
    "city": {
      "id": "vli",
      "name": "Port Vila",
      "coords": [
        -17.73,
        168.32
      ],
      "places": [
        [
          "vli1",
          "Mount Yasur",
          "Nature",
          "An accessible active volcano."
        ],
        [
          "vli2",
          "Blue Lagoon",
          "Beach",
          "Swing ropes over blue water."
        ]
      ],
      "eats": [
        [
          "Nambawan Café",
          "Café",
          "€"
        ],
        [
          "L’Houstalet",
          "French",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "middleeast",
    "id": "eg",
    "name": "Egypt",
    "lang": "Arabic",
    "cur": "Pound (E£)",
    "season": "Oct–Apr",
    "blurb": "Pyramids, Nile and Red Sea.",
    "city": {
      "id": "cai",
      "name": "Cairo",
      "coords": [
        30.04,
        31.24
      ],
      "places": [
        [
          "cai1",
          "Pyramids of Giza",
          "Landmark",
          "The last ancient wonder."
        ],
        [
          "cai2",
          "Khan el-Khalili",
          "Market",
          "A medieval bazaar maze."
        ]
      ],
      "eats": [
        [
          "Abou Tarek",
          "Koshari",
          "€"
        ],
        [
          "Sequoia",
          "Egyptian",
          "€€€"
        ]
      ]
    }
  },
  {
    "cont": "middleeast",
    "id": "ps",
    "name": "Palestine",
    "lang": "Arabic",
    "cur": "Jordanian Dinar / Shekel (₪)",
    "season": "Mar–May",
    "blurb": "Ancient olive terraces, historic stone cities and Mediterranean coast.",
    "city": {
      "id": "jrs",
      "name": "Jerusalem",
      "coords": [
        31.78,
        35.23
      ],
      "places": [
        [
          "jrs1",
          "Old City & Al-Aqsa",
          "Landmark",
          "Golden stone shrines, arches and centuries-old alleys."
        ],
        [
          "jrs2",
          "Khan al-Zeit Souq",
          "Market",
          "Spice stalls, olive oil soap, bakeries and brassware."
        ],
        [
          "jrs3",
          "Mount of Olives",
          "Viewpoint",
          "Sweeping sunrise panorama over the walled Old City."
        ]
      ],
      "eats": [
        [
          "Aziz Bakery",
          "Palestinian",
          "€"
        ],
        [
          "Abu Shukri",
          "Hummus",
          "€"
        ]
      ]
    }
  },
  {
    "cont": "middleeast",
    "id": "ae",
    "name": "United Arab Emirates",
    "lang": "Arabic",
    "cur": "Dirham (AED)",
    "season": "Nov–Mar",
    "blurb": "Desert dunes and glass towers.",
    "city": {
      "id": "dxb",
      "name": "Dubai",
      "coords": [
        25.2,
        55.27
      ],
      "places": [
        [
          "dxb1",
          "Burj Khalifa",
          "Landmark",
          "The world’s tallest tower."
        ],
        [
          "dxb2",
          "Al Fahidi",
          "Landmark",
          "Wind-tower heritage lanes."
        ]
      ],
      "eats": [
        [
          "Al Ustad",
          "Persian",
          "€€"
        ],
        [
          "Arabian Tea House",
          "Emirati",
          "€€"
        ]
      ]
    }
  },
  {
    "cont": "middleeast",
    "id": "lb",
    "name": "Lebanon",
    "lang": "Arabic",
    "cur": "Pound (ل.ل)",
    "season": "May–Oct",
    "blurb": "Cedars, ruins and mezze.",
    "city": {
      "id": "bey",
      "name": "Beirut",
      "coords": [
        33.89,
        35.5
      ],
      "places": [
        [
          "bey1",
          "Pigeon Rocks",
          "Nature",
          "Sea arches off the corniche."
        ],
        [
          "bey2",
          "Byblos",
          "Landmark",
          "One of the oldest ports."
        ]
      ],
      "eats": [
        [
          "Tawlet",
          "Lebanese",
          "€€"
        ],
        [
          "Em Sherif",
          "Fine dining",
          "€€€"
        ]
      ]
    }
  }
];

export const ATLAS_CONTENT: AtlasContent[] = [
  {
    "name": "Tortuguero National Park",
    "city": "Tortuguero",
    "status": "Published",
    "cls": "tag-accent-2",
    "photos": 6
  },
  {
    "name": "Cahuita National Park",
    "city": "Cahuita",
    "status": "Published",
    "cls": "tag-accent-2",
    "photos": 4
  },
  {
    "name": "Mercado Central",
    "city": "San José",
    "status": "Draft",
    "cls": "tag-neutral",
    "photos": 2
  },
  {
    "name": "Ria Formosa",
    "city": "Faro",
    "status": "Needs photos",
    "cls": "tag-outline",
    "photos": 0
  }
];
