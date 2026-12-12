/* Full global Atlas expansion:
   - Six additional Palestinian cities (complementing Jerusalem in atlas.ts)
   - All remaining UN sovereign countries across all six continents so the
     Explore Atlas covers ~195 countries and ~360+ cities without Israel (`il`).

   Compact tuple encoding keeps this module readable and light while expanding cleanly
   into Country / City / Place / Restaurant records inside `src/db/atlas-source.ts`. */

export type PlaceTuple = readonly [id: string, name: string, cat: string, blurb: string];
export type EatTuple = readonly [name: string, cuisine: string, price: string];

export interface CityExpansion {
  id: string;
  name: string;
  coords: readonly [lat: number, lng: number];
  places: readonly PlaceTuple[];
  eats: readonly EatTuple[];
}

export interface CountryExpansionEntry {
  cont: 'americas' | 'europe' | 'asia' | 'africa' | 'oceania' | 'middleeast';
  id: string;
  name: string;
  lang: string;
  cur: string;
  season: string;
  blurb: string;
  cities: readonly CityExpansion[];
}

type CompactCountryRow = readonly [
  cont: CountryExpansionEntry['cont'],
  id: string,
  name: string,
  lang: string,
  cur: string,
  season: string,
  blurb: string,
  cities: readonly (readonly [
    cityId: string,
    cityName: string,
    lat: number,
    lng: number,
    landmark: string,
    landmarkBlurb: string,
    natureOrMarket: string,
    natureCat: 'Landmark' | 'Nature' | 'Market' | 'Beach' | 'Museum' | 'Viewpoint',
    natureBlurb: string,
    dish1: string,
    dish2: string,
  ])[],
];

/** Extra Palestinian cities appended to Palestine (`ps`, led by Jerusalem `jrs`). */
export const EXTRA_CITIES_BY_COUNTRY: Record<string, readonly CityExpansion[]> = {
  ps: [
    {
      id: 'bth',
      name: 'Bethlehem',
      coords: [31.7054, 35.2024],
      places: [
        ['bth1', 'Church of the Nativity', 'Landmark', 'Historic limestone basilica on Manger Square.'],
        ['bth2', 'Bethlehem Old Market', 'Market', 'Olive-wood carvings, embroidered thobes and spices.'],
      ],
      eats: [
        ['Afteem Restaurant', 'Palestinian', '€'],
        ['Hosh Al-Syrian', 'Levantine', '€€'],
      ],
    },
    {
      id: 'ram',
      name: 'Ramallah',
      coords: [31.9038, 35.2034],
      places: [
        ['ram1', 'Al-Manara Square', 'Landmark', 'Bustling cultural crossroads and lively cafes.'],
        ['ram2', 'Mahmoud Darwish Museum', 'Museum', 'Hilltop stone pavilion overlooking terraced hills.'],
      ],
      eats: [
        ['Zaman Cafe', 'Palestinian', '€€'],
        ['Rukab Ice Cream', 'Artisanal', '€'],
      ],
    },
    {
      id: 'nab',
      name: 'Nablus',
      coords: [32.2211, 35.2544],
      places: [
        ['nab1', 'Old City & Olive Soap Khans', 'Market', 'Vaulted stone souqs and centuries-old soap presses.'],
        ['nab2', 'Mount Gerizim Overlook', 'Viewpoint', 'Panoramic terrace above the valley and hills.'],
      ],
      eats: [
        ['Al-Aqsa Kunafa', 'Palestinian Sweets', '€'],
        ['Zaituna Kitchen', 'Home-cooked', '€'],
      ],
    },
    {
      id: 'heb',
      name: 'Hebron',
      coords: [31.5326, 35.0998],
      places: [
        ['heb1', 'Ibrahimi Sanctuary & Old Stone Quarter', 'Landmark', 'Carved Mamluk arches and glassblowing workshops.'],
        ['heb2', 'Hebron Glass & Pottery Kilns', 'Museum', 'Hand-blown cobalt glass craft along historic lanes.'],
      ],
      eats: [
        ['Al-Shuhada Table', 'Palestinian', '€'],
        ['Old City Roastery', 'Tahini & Spice', '€'],
      ],
    },
    {
      id: 'jrh',
      name: 'Jericho',
      coords: [31.8611, 35.4618],
      places: [
        ['jrh1', "Hisham's Palace Mosaics", 'Landmark', 'Intricate Umayyad Tree of Life stone mosaic floor.'],
        ['jrh2', 'Wadi Qelt Oasis Trail', 'Nature', 'Desert canyon palms and spring-fed walking paths.'],
      ],
      eats: [
        ['Ein Al-Sultan Courtyard', 'Grilled & Mezze', '€€'],
        ['Oasis Date Farm', 'Fresh Dates', '€'],
      ],
    },
    {
      id: 'gza',
      name: 'Gaza',
      coords: [31.5017, 34.4668],
      places: [
        ['gza1', 'Old Quarter & Qasr al-Basha', 'Landmark', 'Historic sandstone residences near the sea breeze.'],
        ['gza2', 'Mediterranean Fishing Harbour', 'Beach', 'Painted wooden skiffs along the golden coastline.'],
      ],
      eats: [
        ['Harbour Zibdiyit Gambari', 'Coastal Claypot', '€€'],
        ['Al-Bahr Bakery', 'Flatbread & Dukkah', '€'],
      ],
    },
  ],
};

const COMPACT_COUNTRIES: readonly CompactCountryRow[] = [
  // ── Middle East (+9 => 16 total with existing jo, tr, om, eg, ps, ae, lb) ────────
  [
    'middleeast', 'sa', 'Saudi Arabia', 'Arabic', 'Riyal (SAR)', 'Nov–Mar',
    'Sandstone canyons, Red Sea reefs and heritage mud-brick towns.',
    [
      ['ruh', 'Riyadh', 24.71, 46.68, 'Diriyah At-Turaif', 'Historic adobe citadel on Wadi Hanifah.', 'Edge of the World', 'Nature', 'Dramatic desert escarpment cliff overlooking plain.', 'Najd Village', 'Kabsa House'],
      ['jed', 'Jeddah', 21.49, 39.19, 'Al-Balad Coral Quarter', 'Rawashin timber balconies and spice alleys.', 'Red Sea Corniche', 'Beach', 'Warm twilight promenade beside reef waters.', 'Al-Nakheel Fish', 'Hijazi Courtyard'],
      ['ulh', 'AlUla', 26.62, 37.92, 'Hegra Sandstone Tombs', 'Carved Nabataean facades in golden canyon sand.', 'Elephant Rock Canyon', 'Nature', 'Wind-sculpted desert monolith beneath clear stars.', 'Old Town Oasis', 'Saffron Hearth'],
    ],
  ],
  [
    'middleeast', 'qa', 'Qatar', 'Arabic', 'Riyal (QAR)', 'Nov–Mar',
    'Inland desert seas, pearl-diving dhows and sculpted museums.',
    [
      ['doh', 'Doha', 25.29, 51.53, 'Souq Waqif', 'Lantern-lit spice lanes and falcon courtyards.', 'Museum of Islamic Art', 'Museum', 'Limestone waterfront pavilion across Doha Bay.', 'Damasca One', 'Shay Al Shomous'],
      ['wkr', 'Al Wakrah', 25.17, 51.6, 'Souq Al Wakrah Harbour', 'Seaside courtyard walls and traditional wooden dhows.', 'Khor Al Adaid Dunes', 'Nature', 'Golden sand dunes meeting a tidal desert lagoon.', 'Bander Aden', 'Coastline Chai'],
    ],
  ],
  [
    'middleeast', 'kw', 'Kuwait', 'Arabic', 'Dinar (KWD)', 'Nov–Mar',
    'Gulf waterfront promenades, traditional dhows and mirror towers.',
    [
      ['kwi', 'Kuwait City', 29.38, 47.98, 'Kuwait Towers', 'Iconic cobalt water spheres above the Gulf bay.', 'Souq Al-Mubarakiya', 'Market', 'Historic spice, date and grilled-seafood stalls.', 'Freej Swaeleh', 'Dar Hamad'],
      ['flk', 'Failaka Island', 29.43, 48.33, 'Bronze Age Dilmun Ruins', 'Ancient coastal settlement excavations across the bay.', 'East Sand Spit', 'Beach', 'Quiet island shoreline reached by morning ferry.', 'Harbour Machboos', 'Island Bakery'],
    ],
  ],
  [
    'middleeast', 'bh', 'Bahrain', 'Arabic', 'Dinar (BHD)', 'Nov–Mar',
    'Pearling trails, terracotta forts and island palm springs.',
    [
      ['bah', 'Manama', 26.23, 50.59, 'Qal’at al-Bahrain Fort', 'Ancient Dilmun stone citadel facing the sea.', 'Bab Al Bahrain Souq', 'Market', 'Goldsmith lanes, saffron tea and halwa shops.', 'Haji Gahwa', 'Saffron by Jena'],
      ['mhq', 'Muharraq', 26.26, 50.61, 'Pearling Path Houses', 'Restored coral-stone merchant courtyards and windcatchers.', 'Arad Bay Lagoon', 'Nature', 'Boardwalk beside tidal mangroves and wading birds.', 'Halwa Showaiter', 'Sea Breeze Grill'],
    ],
  ],
  [
    'middleeast', 'iq', 'Iraq', 'Arabic / Kurdish', 'Dinar (IQD)', 'Mar–May',
    'Mesopotamian rivers, terracotta shrines and highland citadels.',
    [
      ['bgw', 'Baghdad', 33.31, 44.36, 'Al-Mutanabbi Street', 'Historic riverside book market and copper craft.', 'Al-Mustansiriya Madrasa', 'Landmark', 'Carved brick Abbasid courtyard by the Tigris.', 'Mazgouf Riverside', 'Shabandar Tea'],
      ['ebl', 'Erbil', 36.19, 44.01, 'Erbil Citadel', 'Millennia-old mudbrick mound rising above the city.', 'Qaysari Bazaar', 'Market', 'Covered vaulted stalls of dried figs and wool.', 'Kebab Yasin', 'Citadel Terrace'],
    ],
  ],
  [
    'middleeast', 'sy', 'Syria', 'Arabic', 'Pound (SYP)', 'Apr–Jun',
    'Courtyard jasmine homes, ancient stone bazaars and citadel hills.',
    [
      ['dam', 'Damascus', 33.51, 36.28, 'Old Damascus & Umayyad Courtyard', 'Mosaic arcades and tranquil stone fountains.', 'Al-Hamidiyah Souq', 'Market', 'Vaulted iron-roofed street of pistachio ice cream.', 'Bakdash Courtyard', 'Naranj House'],
      ['alp', 'Aleppo', 36.2, 37.16, 'Aleppo Citadel Ridge', 'Limestone ramparts overlooking olive plains.', 'Khan Al-Saboun', 'Market', 'Traditional laurel-olive soap workshops.', 'Al-Mandi House', 'Beit Wakil'],
    ],
  ],
  [
    'middleeast', 'ye', 'Yemen', 'Arabic', 'Rial (YER)', 'Nov–Feb',
    'Gilded mudbrick sky-towers, dragon-blood trees and spice coasts.',
    [
      ['sah', "Sana'a", 15.37, 44.19, "Old City of Sana'a", 'Geometric gypsum windows in tall terracotta towers.', 'Bab al-Yemen Souq', 'Market', 'Agate silversmiths, coffee husks and spice sacks.', 'Shibam Table', 'Mocha Roasters'],
      ['soc', 'Socotra', 12.46, 53.82, 'Diksam Plateau', 'Umbrella-shaped dragon blood trees above limestone canyons.', 'Detwah Lagoon', 'Beach', 'Turquoise crescent sandbar beside granite cliffs.', 'Island Grill', 'Hadibu Kitchen'],
    ],
  ],
  [
    'middleeast', 'ir', 'Iran', 'Persian', 'Rial (IRR)', 'Apr–May',
    'Turquoise tile domes, rose-water gardens and desert windcatchers.',
    [
      ['thr', 'Tehran', 35.69, 51.39, 'Golestan Palace Gardens', 'Mirror-work verandas and ceramic courtyard pools.', 'Tochal Mountain Trail', 'Viewpoint', 'Alpine ridge overlooking the sprawling basin below.', 'Dizi Sara', 'Darband Kitchen'],
      ['isf', 'Isfahan', 32.65, 51.67, 'Naqsh-e Jahan Square', 'Cobalt tilework domes framing grassy pools and arcades.', 'Khaju Bridge Arches', 'Landmark', 'Seventeenth-century riverside arches glowing at dusk.', 'Shahrzad Table', 'Azadegan Tea House'],
    ],
  ],
  [
    'middleeast', 'cy', 'Cyprus', 'Greek / Turkish', 'Euro (€)', 'Apr–Oct',
    'Cedar highlands, medieval ports and clear Mediterranean coves.',
    [
      ['nic', 'Nicosia', 35.19, 33.38, 'Venetian Walls & Old Quarter', 'Honey-stone bastions and quiet palm courtyards.', 'Buyuk Han Courtyard', 'Landmark', 'Restored stone caravanserai filled with artisan studios.', 'Piatsa Gourounaki', 'Katyusha Halloumi'],
      ['pfo', 'Paphos', 34.78, 32.42, 'Kato Paphos Harbour & Mosaics', 'Coastal floor mosaics beside gentle fishing boats.', 'Akamas Peninsula Trail', 'Nature', 'Wild thyme trails dropping toward blue sea caves.', 'Mandria Sea Grill', 'Limani Taverna'],
    ],
  ],

  // ── Africa (+42 => 53 total + eg = 54 sovereign African nations) ────────
  [
    'africa', 'dz', 'Algeria', 'Arabic / Amazigh', 'Dinar (DZD)', 'Mar–May',
    'White Mediterranean arches, Roman ruins and red Saharan sandstone.',
    [
      ['alg', 'Algiers', 36.75, 3.06, 'Casbah of Algiers', 'Stepped Ottoman alleys descending toward the harbour.', 'Jardin d’Essai', 'Nature', 'Botanical palm avenues above coastal terraces.', 'El Djenina', 'Casbah Couscous'],
      ['czl', 'Constantine', 36.37, 6.61, 'Sidi M’Cid Suspension Bridge', 'Dramatic gorge spans linking limestone cliffs.', 'Old Rock Quarter', 'Viewpoint', 'Canyon vistas carved deep beneath stone arches.', 'Canyon Kitchen', 'Chakhchoukha House'],
    ],
  ],
  [
    'africa', 'ao', 'Angola', 'Portuguese', 'Kwanza (AOA)', 'May–Sep',
    'Atlantic bays, thundering waterfalls and sandstone tablelands.',
    [
      ['lad', 'Luanda', 8.84, 13.23, 'Fortaleza de São Miguel', 'Tiled colonial bastions facing Luanda Bay.', 'Ilha do Cabo Palms', 'Beach', 'Breezy Atlantic sandspit lined with fishermen.', 'Lookal Mar', 'Mufete Table'],
      ['lub', 'Lubango', -14.92, 13.49, 'Tundavala Fissure Cliff', 'Mile-high plateau drop overlooking coastal plains.', 'Serra da Leba Pass', 'Viewpoint', 'Hairpin stone road winding down misty granite peaks.', 'Serra Grill', 'Planalto Kitchen'],
    ],
  ],
  [
    'africa', 'bj', 'Benin', 'French', 'CFA Franc (XOF)', 'Nov–Feb',
    'Stilt lake villages, palm-fringed shores and royal earthen palaces.',
    [
      ['coo', 'Cotonou', 6.37, 2.39, 'Ganvié Stilt Village', 'Canals of bamboo homes over Lake Nokoué.', 'Dantokpa Riverside Market', 'Market', 'Woven textiles, spices and dugout canoes.', 'Maquis du Port', 'Lagoon Akassa'],
      ['abm', 'Abomey', 7.18, 1.99, 'Royal Palaces of Abomey', 'Bas-relief earthen walls chronicling ancient kingdoms.', 'Zou Palm Groves', 'Nature', 'Red earth lanes shaded by towering oil palms.', 'Chez Maman', 'Benin Grill'],
    ],
  ],
  [
    'africa', 'bf', 'Burkina Faso', 'French', 'CFA Franc (XOF)', 'Nov–Feb',
    'Sandstone domes, painted earth villages and acacia savannah.',
    [
      ['oua', 'Ouagadougou', 12.37, -1.52, 'Village Artisanal', 'Bronze casters, weavers and mud-cloth dyers.', 'Bangr-Weoogo Reserve', 'Nature', 'Urban riverside savannah woodland of antelopes.', 'La Verdoyante', 'Savane Poulet'],
      ['boy', 'Bobo-Dioulasso', 11.18, -4.3, 'Grand Mosque of Bobo', 'Sculpted Sudano-Sahelian mud towers and wooden beams.', 'Kou River Dafra', 'Nature', 'Shaded forest spring home to sacred catfish.', 'Chez Tante', 'Tô Courtyard'],
    ],
  ],
  [
    'africa', 'bi', 'Burundi', 'Kirundi / French', 'Franc (BIF)', 'Jun–Sep',
    'Emerald tea hills rising above Lake Tanganyika’s glassy shore.',
    [
      ['bjm', 'Bujumbura', -3.38, 29.36, 'Lake Tanganyika Saga Beach', 'Golden freshwater sands framed by Congo mountains.', 'Livingstone-Stanley Stone', 'Landmark', 'Lakefront boulder marking historic explorer camp.', 'Bora Bora Lake', 'Tanganyika Tilapia'],
      ['gid', 'Gitega', -3.43, 29.93, 'Gitega Drum Sanctuary', 'Sacred highland hilltop famed for Royal Drummers.', 'Karera Waterfalls', 'Nature', 'Tiered emerald cascades cutting through misty hills.', 'Karera Grill', 'Highland Coffee'],
    ],
  ],
  [
    'africa', 'cv', 'Cabo Verde', 'Portuguese', 'Escudo (CVE)', 'Nov–Jun',
    'Volcanic green ridges, morna music cafes and Atlantic trade winds.',
    [
      ['rai', 'Praia', 14.93, -23.51, 'Cidade Velha Fort & Pelourinho', 'Cobblestone Atlantic lanes backed by basalt cliffs.', 'Quebra Canela Bay', 'Beach', 'Gentle volcanic cove beneath palm promenades.', 'Quintal da Música', 'Katchupa Mama'],
      ['mnd', 'Mindelo', 16.89, -24.99, 'Mindelo Harbour & Pastel Streets', 'Colourful port facades echoing acoustic guitars.', 'Monte Verde Summit', 'Viewpoint', 'Cloud-kissed ridge over São Vicente bay.', 'Casa Café Mindelo', 'Marisco Port'],
    ],
  ],
  [
    'africa', 'cm', 'Cameroon', 'French / English', 'CFA Franc (XAF)', 'Nov–Feb',
    'Volcanic slopes rising directly from black-sand Atlantic beaches.',
    [
      ['dla', 'Douala', 4.05, 9.77, 'Wouri Mangrove Waterfront', 'Port bustle and contemporary sculpture studios.', 'Eko Market Quarter', 'Market', 'Spiced plantains, kola nuts and bright fabrics.', 'Saga Africa', 'Ndolé House'],
      ['lmb', 'Limbe', 4.02, 9.21, 'Mount Cameroon Foot Trails', 'Lush volcanic slopes carpeted with rainforest ferns.', 'Seme Black Sand Beach', 'Beach', 'Atlantic surf rolling onto volcanic ebony sand.', 'Down Beach Fish', 'Bay Grill'],
    ],
  ],
  [
    'africa', 'cf', 'Central African Republic', 'Sango / French', 'CFA Franc (XAF)', 'Dec–Mar',
    'Deep lowland rainforest clearings and riverside mahogany trails.',
    [
      ['bgf', 'Bangui', 4.39, 18.56, 'Ubangi River Rapids', 'Wooden pirogues gliding past wooded river islands.', 'Boganda Heritage Museum', 'Museum', 'Carved masks and central African musical instruments.', 'Relais des Chasses', 'Ubangi Captain Fish'],
      ['bmb', 'Bayanga', 2.91, 16.26, 'Dzanga-Sangha Forest Clearing', 'Mineral bai where forest elephants gather at dusk.', 'Sangha River Canopy', 'Nature', 'Towering emerald trees alive with hornbills.', 'Sangha Lodge Table', 'Forest Kitchen'],
    ],
  ],
  [
    'africa', 'td', 'Chad', 'Arabic / French', 'CFA Franc (XAF)', 'Nov–Feb',
    'Saharan sandstone labyrinths and desert oasis lakes.',
    [
      ['ndj', "N'Djamena", 12.13, 15.06, 'Grand Marché Spices', 'Sahelian silver craft, dates and acacia gum.', 'Chari River Bank', 'Nature', 'Golden twilight across fishermen’s boats.', 'Chari Terrace', 'Sahel Grill'],
      ['enn', 'Faya-Largeau', 17.93, 19.1, 'Ennedi Sandstone Arches', 'Sculpted desert pillars guarding deep guelta pools.', 'Ounianga Oasis Lakes', 'Nature', 'Palm-rimmed blue desert lakes in red sand.', 'Oasis Kitchen', 'Desert Mint Tea'],
    ],
  ],
  [
    'africa', 'km', 'Comoros', 'Comorian / Arabic', 'Franc (KMF)', 'May–Oct',
    'Ylang-ylang scented islands below smoking volcanic peaks.',
    [
      ['hah', 'Moroni', -11.7, 43.26, 'Old Friday Mosque & Medina', 'Coral-stone arches curving into the Indian Ocean.', 'Volo Volo Spice Market', 'Market', 'Vanilla pods, cloves and fresh cinnamon bark.', 'Le Coelacanthe', 'Vanilla Coast'],
      ['mni', 'Mohéli', -12.34, 43.73, 'Itsamia Turtle Cove', 'Quiet black-sand cove protected by coastal villagers.', 'Nioumachoua Reef Isles', 'Beach', 'Emerald islets surrounded by coral snorkelling reefs.', 'Laka Island Table', 'Coconut Reef'],
    ],
  ],
  [
    'africa', 'cg', 'Republic of the Congo', 'French', 'CFA Franc (XAF)', 'Jun–Sep',
    'Mighty Congo rapids and sunlit rainforest sanctuaries.',
    [
      ['bzv', 'Brazzaville', -4.27, 15.24, 'St. Anne Basilica Arches', 'Emerald-tiled spire and open tropical woodwork.', 'Congo River Corniche', 'Viewpoint', 'Roaring river cataracts glowing orange at sunset.', 'Mami Wata', 'Brazza Grill'],
      ['pnr', 'Pointe-Noire', -4.77, 11.86, 'Diosso Red Canyon', 'Carved terracotta cliffs dropping down toward palms.', 'Côte Sauvage Beach', 'Beach', 'Rolling Atlantic surf along endless open sand.', 'La Côte Sauvage', 'Port Tilapia'],
    ],
  ],
  [
    'africa', 'cd', 'DR Congo', 'French / Lingala', 'Franc (CDF)', 'Jun–Sep',
    'Volcanic Rift lakes, rushing Congo currents and cloud-forest gorillas.',
    [
      ['fih', 'Kinshasa', -4.44, 15.27, 'Lola ya Bonobo Sanctuary', 'Forested hills sheltering rescued great apes.', 'Symphonie Naturelle', 'Nature', 'Shaded trails beside waterfalls outside the city.', 'Chez Flore', 'Liboke Riverside'],
      ['gom', 'Goma', -1.66, 29.22, 'Lake Kivu Volcanic Shore', 'Clear highland waters framed by Virunga cones.', 'Mount Nyiragongo Foothills', 'Viewpoint', 'Misty Rift ridges above basalt lava plains.', 'Lac Kivu Table', 'Sambaza Grill'],
    ],
  ],
  [
    'africa', 'ci', "Côte d'Ivoire", 'French', 'CFA Franc (XOF)', 'Nov–Mar',
    'Lagoon skylines, historic sea-salt towns and cacao forests.',
    [
      ['abj', 'Abidjan', 5.36, -4.01, 'Banco National Rainforest', 'Primary tropical forest right inside city borders.', 'Grand-Bassam Quarter', 'Beach', 'Pastel colonnades beside roaring Atlantic waves.', 'Chez Ambroise', 'Alloco Terrace'],
      ['ask', 'Yamoussoukro', 6.82, -5.28, 'Basilica Dome Gardens', 'Travertine colonnades set in palm savannah.', 'Lac aux Caïmans', 'Nature', 'Palm-fringed lagoon circling the heart of town.', 'Attiéké du Lac', 'Baoulé Kitchen'],
    ],
  ],
  [
    'africa', 'dj', 'Djibouti', 'Arabic / French', 'Franc (DJF)', 'Nov–Mar',
    'Salt lakes below sea level and basalt Red Sea whale-shark bays.',
    [
      ['jib', 'Djibouti City', 11.59, 43.15, 'Plateau du Serpent Coast', 'Bright whitewashed alleys facing the Gulf of Tadjoura.', 'Central Spice Market', 'Market', 'Cardamom tea, dates and Somali woven cloths.', 'Chez Youssouf', 'Harbour Skoudeh'],
      ['ass', 'Lake Assal', 11.65, 42.42, 'Salt Crust Canyon', 'Glistening white salt shore ringed by black basalt.', 'Day Forest Plateau', 'Nature', 'Ancient juniper hills above the arid gulf.', 'Ghoubbet View', 'Red Sea Fish'],
    ],
  ],
  [
    'africa', 'gq', 'Equatorial Guinea', 'Spanish / French', 'CFA Franc (XAF)', 'Dec–Feb',
    'Volcanic caldera lakes and lush cocoa-plantation islands.',
    [
      ['ssg', 'Malabo', 3.75, 8.78, 'Bioko Caldera Ridge', 'Volcanic crater green slopes overlooking the Gulf of Guinea.', 'Arena Blanca Beach', 'Beach', 'White-sand horseshoe cove fluttering with butterflies.', 'La Luna', 'Malabo Marisco'],
      ['bsg', 'Bata', 1.86, 9.77, 'Bata Coastal Paseo', 'Breezy palm promenade along calm Atlantic surf.', 'Monte Alén Rainforest', 'Nature', 'Misty waterfall trails deep in coastal jungle.', 'Paseo Grill', 'Bata Pepper Soup'],
    ],
  ],
  [
    'africa', 'er', 'Eritrea', 'Tigrinya / Arabic', 'Nakfa (ERN)', 'Oct–Mar',
    'Art Deco mountain avenues and coral islands in the Red Sea.',
    [
      ['asm', 'Asmara', 15.32, 38.93, 'Art Deco Boulevard', 'Pastel cinema facades and olive-lined highland sidewalks.', 'Medeber Craft Market', 'Market', 'Artisans hammering recycled metal into pots and stoves.', 'Cathedral Cafe', 'Asmara Zigni'],
      ['msw', 'Massawa', 15.61, 39.45, 'Old Coral Island Port', 'Ottoman arches built from ancient Red Sea coral stone.', 'Green Island Reef', 'Beach', 'Clear shallow turquoise water across from the pier.', 'Port Fish Grill', 'Red Sea Tea'],
    ],
  ],
  [
    'africa', 'sz', 'Eswatini', 'Swazi / English', 'Lilangeni (SZL)', 'May–Sep',
    'Granite domes, misty pine forests and hand-woven craft valleys.',
    [
      ['mts', 'Mbabane', -26.31, 31.13, 'Sibebe Rock Granite Dome', 'Second-largest exposed granite monolith trail.', 'Swazi Candles Craft Hub', 'Market', 'Beeswax animal candles and bright woven rugs.', 'Malolotja Table', 'Sibebe Stew'],
      ['mlw', 'Ezulwini Valley', -26.44, 31.18, 'Mantenga Nature Falls', 'Swirling green gorge pools beneath Execution Rock.', 'Mlilwane Wildlife Trails', 'Nature', 'Quiet cycling tracks past zebras and impalas.', 'eDladleni', 'Valley Braai'],
    ],
  ],
  [
    'africa', 'ga', 'Gabon', 'French', 'CFA Franc (XAF)', 'Jun–Sep',
    'Wild equatorial beaches where surf meets untouched rainforest.',
    [
      ['lbv', 'Libreville', 0.42, 9.47, 'Pointe Denis Peninsula', 'Golden palm peninsula a short boat crossing away.', 'Mont-Bouët Market', 'Market', 'Smoked river fish, ginger drinks and masks.', 'L’Odika', 'Port Grill'],
      ['pog', 'Loango Coast', -1.58, 9.25, 'Loango Lagoon Shores', 'Remote Atlantic sandbars lined by wild forest trails.', 'Setté Cama Channels', 'Nature', 'Black-water mangrove creeks at dawn.', 'Lagoon Table', 'Forest Plantain'],
    ],
  ],
  [
    'africa', 'gm', 'Gambia', 'English', 'Dalasi (GMD)', 'Nov–Apr',
    'Mangrove creeks, weaverbird islands and warm West African surf.',
    [
      ['bjl', 'Banjul', 13.45, -16.58, 'Albert Market & Arch 22', 'Vibrant spice, tie-dye and peanut butter stalls.', 'Katchikally Oasis', 'Nature', 'Shaded sacred forest pool and heritage hall.', 'Yassa Kitchen', 'Banjul Domoda'],
      ['sre', 'Serekunda', 13.44, -16.68, 'Bijilo Monkey Forest', 'Coastal baobab canopy path along Atlantic cliffs.', 'Kotu Golden Beach', 'Beach', 'Calm fishermen boats landing at twilight.', 'Calypso Beach', 'Senegambia Grill'],
    ],
  ],
  [
    'africa', 'gn', 'Guinea', 'French', 'Franc (GNF)', 'Nov–Apr',
    'Sandstone canyons of Fouta Djallon and misty tropical cascades.',
    [
      ['cky', 'Conakry', 9.64, -13.58, 'Îles de Los Cove', 'Palm-shaded turquoise beaches opposite the peninsula.', 'Madina Market Lanes', 'Market', 'Tie-dye indigo textiles and ripe sweet mangoes.', 'Patisserie Centrale', 'Conakry Maffe'],
      ['dal', 'Dalaba Highlands', 10.69, -12.25, 'Fouta Djallon Waterfalls', 'Cool pine valleys cascading into sandstone gorges.', 'Mont Loura View', 'Viewpoint', 'High misty rock shelves above lush pastures.', 'Fouta Table', 'Highland Honey'],
    ],
  ],
  [
    'africa', 'gw', 'Guinea-Bissau', 'Portuguese', 'CFA Franc (XOF)', 'Nov–Apr',
    'Pastel riverfront towns and sacred island archipelagos.',
    [
      ['oxo', 'Bissau', 11.86, -15.6, 'Bissau Velho Cobbles', 'Sun-bleached tiled balconies near Pidjiguiti pier.', 'Bandim Craft Market', 'Market', 'Cashew fruit, palm nuts and bright cloth.', 'Papa Loca', 'Kaldo Branco'],
      ['bub', 'Bubaque (Bijagós)', 11.28, -15.83, 'Orango Island Mangroves', 'Sacred island channels and coastal palm dunes.', 'Bruce White Beach', 'Beach', 'Quiet Atlantic sandbar washed by warm tides.', 'Bijagós Grill', 'Cashew & Rice'],
    ],
  ],
  [
    'africa', 'ls', 'Lesotho', 'Sesotho / English', 'Loti (LSL)', 'Apr–Oct',
    'Mountain kingdom in the clouds with basalt passes and pony trails.',
    [
      ['msu', 'Maseru', -29.32, 27.48, 'Thaba Bosiu Fortress', 'Sandstone mesa cradle of the Basotho mountain kingdom.', 'Basotho Hat Craft Centre', 'Market', 'Woven conical straw hats and warm wool blankets.', 'Lancers Inn Table', 'Papa & Moroho'],
      ['sem', 'Semonkong', -29.84, 28.05, 'Maletsunyane Falls', 'Single-drop basalt waterfall plunging into deep canyon.', 'Highland Pony Ridge', 'Viewpoint', 'Sweeping golden grass valleys under crisp blue skies.', 'Semonkong Lodge', 'Mountain Stew'],
    ],
  ],
  [
    'africa', 'lr', 'Liberia', 'English', 'Dollar (LRD)', 'Nov–Apr',
    'Atlantic surfing point breaks and emerald rainforest rivers.',
    [
      ['mlw2', 'Monrovia', 6.3, -10.8, 'Ducor Hill Panorama', 'Breezy Atlantic bluff looking across Mesurado river.', 'Waterside Market', 'Market', 'Country cloth weavers and spiced cassava leaf.', 'Sajj House', 'Jollof Corner'],
      ['rbt', 'Robertsport', 6.75, -11.37, 'Cape Mount Surf Point', 'Lush green headland curling long clean surf waves.', 'Lake Piso Lagoon', 'Nature', 'Tranquil coastal waters bordered by fishing villages.', 'Cassava Beach', 'Fisherman Pot'],
    ],
  ],
  [
    'africa', 'ly', 'Libya', 'Arabic', 'Dinar (LYD)', 'Mar–May',
    'Marble Roman columns on the sea and Saharan oases.',
    [
      ['tip', 'Tripoli', 32.89, 13.19, 'Red Castle & Old Medina', 'Archways, brass workshops and limestone sea walls.', 'Leptis Magna Coast', 'Landmark', 'Vast Roman theatre facing turquoise Mediterranean waves.', 'Al-Athar Table', 'Tripoli Bazin'],
      ['ghd', 'Ghadames', 30.13, 9.5, 'Old Mud-Roofed Maze', 'Shaded whitewashed desert alleys built to stay cool.', 'Sand Sea Dunes', 'Nature', 'Warm orange Saharan dunes stretching toward sunset.', 'Oasis House', 'Dates & Mint Tea'],
    ],
  ],
  [
    'africa', 'mg', 'Madagascar', 'Malagasy / French', 'Ariary (MGA)', 'Apr–Nov',
    'Avenues of ancient baobabs, spiny forests and turquoise reefs.',
    [
      ['tnr', 'Antananarivo', -18.88, 47.51, 'Rova Highland Ridge', 'Terracotta stairways climbing terracotta royal hills.', 'Analakely Market', 'Market', 'Vanilla beans, raffia baskets and highland blooms.', 'Sakamanga Table', 'Romazava Kitchen'],
      ['moq', 'Morondava', -20.29, 44.32, 'Avenue of the Baobabs', 'Towering sunlit bottle-trunks glowing at golden hour.', 'Nosy Kely Shore', 'Beach', 'Outrigger canoes drifting past red coastal shallows.', 'Chez Maggie', 'Zebu & Vanilla'],
    ],
  ],
  [
    'africa', 'mw', 'Malawi', 'Chichewa / English', 'Kwacha (MWI)', 'May–Oct',
    'Granite plateaus and crystal-clear freshwater cichlid coves.',
    [
      ['llw', 'Lilongwe', -13.98, 33.77, 'Lilongwe Wildlife Sanctuary', 'Urban Miombo river woodland alive with vervet monkeys.', 'Old Town Craft Market', 'Market', 'Carved wooden chairs, batik cloth and tea.', 'Kumbali Table', 'Chambo Kitchen'],
      ['mky', 'Cape Maclear', -14.03, 34.84, 'Lake Malawi National Park', 'Granite boulders dropping into clear turquoise lake.', 'Thumbi Island Reef', 'Beach', 'Kayak across calm freshwater teeming with cichlids.', 'Thumbi View', 'Fresh Chambo'],
    ],
  ],
  [
    'africa', 'ml', 'Mali', 'French / Bambara', 'CFA Franc (XOF)', 'Nov–Feb',
    'Mud-brick mosques along the wide Niger River bend.',
    [
      ['bko', 'Bamako', 12.64, -8.0, 'Niger River Waterfront', 'Boats unloading mangoes beneath golden sandstone hills.', 'Point G Panorama', 'Viewpoint', 'Sweeping views over the city and wide river.', 'Le Loft', 'Tiguadeguena'],
      ['dje', 'Djenné & Mopti', 13.91, -4.55, 'Great Mud Mosque', 'Monumental hand-plastered earthen spires and courtyards.', 'Bani River Port', 'Market', 'Pinasses moored with dried fish and salt slabs.', 'Mopti Terrace', 'Capitaine Grill'],
    ],
  ],
  [
    'africa', 'mr', 'Mauritania', 'Arabic / French', 'Ouguiya (MRU)', 'Nov–Mar',
    'Ancient desert manuscript libraries and endless Saharan dunes.',
    [
      ['nkc', 'Nouakchott', 18.07, -15.96, 'Port de Pêche', 'Hundreds of brightly painted pirogues lining Atlantic sand.', 'Central Spice Souq', 'Market', 'Nomadic silverwork, saffron and sweet mint tea.', 'La Palmeraie', 'Thieboudienne'],
      ['cgt', 'Chinguetti', 20.46, -12.37, 'Chinguetti Stone Libraries', 'Desert manuscripts preserved inside red sandstone homes.', 'Adrar Oasis Erg', 'Nature', 'Towering orange dunes framing lush date palms.', 'Oasis Camp Table', 'Camel & Dates'],
    ],
  ],
  [
    'africa', 'mu', 'Mauritius', 'English / French', 'Rupee (MUR)', 'May–Dec',
    'Basalt peaks, seven-coloured earths and coral lagoons.',
    [
      ['plu', 'Port Louis', -20.16, 57.5, 'Caudan Waterfront & Central Market', 'Iron market halls bursting with lychees and dholl puri.', 'Le Morne Brabant Trail', 'Nature', 'Emerald volcanic headland over reef-rimmed lagoons.', 'Dewas Dholl Puri', 'Escale Creole'],
      ['gba', 'Grand Baie', -20.01, 57.58, 'Île aux Cerfs Lagoon', 'White coral sandbars floating inside shallow blue sea.', 'Pamplemousses Botanical', 'Nature', 'Giant Amazonian water-lily ponds and spice palms.', 'Happy Rajah', 'Lagoon Vindaye'],
    ],
  ],
  [
    'africa', 'mz', 'Mozambique', 'Portuguese', 'Metical (MZN)', 'May–Nov',
    'Swahili coral islands, dhows and endless warm Indian Ocean reefs.',
    [
      ['mpm', 'Maputo', -25.97, 32.57, 'Iron House & Central Train Hall', 'Pastel domes and acacias lining wide coastal avenues.', 'Fisherman Cooperative', 'Market', 'Charcoal-grilled prawns with lemon and peri-peri.', 'Zambi River', 'Mercado do Peixe'],
      ['toh', 'Tofo Beach', -23.85, 35.55, 'Tofo Crescent Reef', 'Humpback whales and manta rays offshore in clear blue.', 'Inhambane Old Pier', 'Landmark', 'Sleepy palm harbour crossed by sailing dhows.', 'Branko’s Grill', 'Matapa House'],
    ],
  ],
  [
    'africa', 'ne', 'Niger', 'French / Hausa', 'CFA Franc (XOF)', 'Nov–Feb',
    'Sahel river markets and ochre Aïr Mountain trails.',
    [
      ['nim', 'Niamey', 13.51, 2.13, 'Grand Marché & Riverbank', 'Tuareg silver filigree, woven leather and pottery.', 'Kouré Giraffe Plains', 'Nature', 'Tiger-bush savannah sheltering wild West African giraffes.', 'Le Pilier', 'Niamey Dambou'],
      ['ajy', 'Agadez', 16.97, 7.99, 'Agadez Mud Minaret', 'Sixteenth-century tapered adobe tower with wooden beams.', 'Timia Oasis Canyon', 'Nature', 'Citrus orchards watered by springs beneath volcanic cliffs.', 'Oasis Kitchen', 'Tuareg Tea'],
    ],
  ],
  [
    'africa', 'ng', 'Nigeria', 'English', 'Naira (NGN)', 'Nov–Feb',
    'Atlantic beaches, granite monoliths and energetic creative hubs.',
    [
      ['los', 'Lagos', 6.52, 3.38, 'Lekki Canopy Walkway', 'Elevated boardwalk above mangrove coastal woodland.', 'Nike Art Gallery', 'Museum', 'Four-storey celebration of indigo adire textiles.', 'Nok by Alara', 'Yellow Chilli'],
      ['abv', 'Abuja', 9.07, 7.4, 'Zuma Rock & Aso Ridge', 'Dramatic granite monolith rising beside savannah trails.', 'Jabi Lake Waterfront', 'Nature', 'Breezy lake park and artisan craft stalls.', 'Nkoyo', 'Suya Spot'],
    ],
  ],
  [
    'africa', 'st', 'São Tomé and Príncipe', 'Portuguese', 'Dobra (STN)', 'Jun–Sep',
    'Volcanic needle peaks wrapped in emerald rainforest and cacao farms.',
    [
      ['tms', 'São Tomé', 0.34, 6.73, 'Roça São João Terrace', 'Restored cacao estate overlooking Atlantic jungle cliffs.', 'Lagoa Azul Cove', 'Beach', 'Clear turquoise bay ringed by baobab trees.', 'Roça São João', 'Calulu Harbour'],
      ['pcp', 'Príncipe', 1.61, 7.41, 'Pico Papagaio Forest', 'Biosphere trail beneath towering jungle ferns.', 'Praia Banana Curve', 'Beach', 'Perfect crescent cove fringed with coconut palms.', 'Sundy Plantation', 'Bay Marisco'],
    ],
  ],
  [
    'africa', 'sc', 'Seychelles', 'Creole / English', 'Rupee (SCR)', 'Apr–Oct',
    'Sculpted pink granite boulders hugging clear turquoise coves.',
    [
      ['sez', 'Victoria (Mahé)', -4.62, 55.45, 'Sir Selwyn Market', 'Cinnamon bark, breadfruit and red snapper stalls.', 'Beau Vallon Bay', 'Beach', 'Gentle warm waves framed by granite mountain peaks.', 'Marie Antoinette', 'Takamaka Grill'],
      ['pri', 'Praslin & La Digue', -4.32, 55.74, 'Vallée de Mai Forest', 'Ancient Coco de Mer palm gorge alive with black parrots.', 'Anse Source d’Argent', 'Beach', 'Iconic pink granite boulders in crystal lagoon water.', 'Bonbon Plume', 'Island Curry'],
    ],
  ],
  [
    'africa', 'sl', 'Sierra Leone', 'English', 'Leone (SLE)', 'Nov–Apr',
    'Lush mountains dropping right onto luminous golden ocean coves.',
    [
      ['fna', 'Freetown Peninsula', 8.48, -13.23, 'Tacugama Chimp Sanctuary', 'Steep forested valley guarding rescued chimpanzees.', 'River Number Two Beach', 'Beach', 'Emerald jungle meeting tidal white-sand lagoon.', 'Crown Bakery', 'Cassava Bay'],
      ['bnt', 'Bonthe & Banana Islands', 8.11, -13.21, 'Banana Island Trails', 'Quiet forest paths linking stone churches and coves.', 'Dublin Harbour', 'Beach', 'Snorkelling over sunken rocks off lush palm shores.', 'Bafa Beach', 'Groundnut Stew'],
    ],
  ],
  [
    'africa', 'so', 'Somalia', 'Somali / Arabic', 'Shilling (SOS)', 'Dec–Mar',
    'Whitewashed coastal arches, frankincense plateaus and coral bays.',
    [
      ['mgq', 'Mogadishu', 2.05, 45.32, 'Arba Rucun & Coastal Medina', 'Whitewashed sea walls facing Indian Ocean swells.', 'Lido Golden Beach', 'Beach', 'Breezy seaside cafés overlooking turquoise water.', 'The Village', 'Bariis Iskukaris'],
      ['hga', 'Hargeisa', 9.56, 44.07, 'Laas Geel Rock Shelters', 'Vibrant Neolithic cattle paintings on granite alcoves.', 'Wajaale Spice Market', 'Market', 'Frankincense resin, tea spices and woven shawls.', 'Hiddo Dhawr', 'Somali Suqaar'],
    ],
  ],
  [
    'africa', 'ss', 'South Sudan', 'English / Arabic', 'Pound (SSP)', 'Dec–Mar',
    'White Nile floodplains and rocky granite kopjes.',
    [
      ['jub', 'Juba', 4.86, 31.57, 'Jebel Kujur Ridge', 'Granite summit overlook above White Nile bends.', 'Konyo Konyo River Market', 'Market', 'Fresh Nile perch, mangoes and woven mats.', 'Da Vinci Nile', 'Nile Grill'],
      ['wau', 'Wau', 7.7, 27.99, 'Jur River Channels', 'Slow meandering waterways dotted with wading herons.', 'Boma Foothills', 'Nature', 'Open woodland grasslands bursting after seasonal rains.', 'Riverbank Table', 'Kisra & Stew'],
    ],
  ],
  [
    'africa', 'sd', 'Sudan', 'Arabic / English', 'Pound (SDG)', 'Nov–Feb',
    'Nile confluence horizons and steep sandstone pyramids of Meroë.',
    [
      ['krt', 'Khartoum', 15.5, 32.56, 'Nile Confluence Point', 'Where the Blue and White Niles meet beside palm banks.', 'Omdurman Souq', 'Market', 'Ebony carvings, hibiscus blooms and silver craft.', 'Nile Tuti House', 'Ful & Kissra'],
      ['mer', 'Meroë & Karima', 16.94, 33.75, 'Pyramids of Meroë', 'Steep Kushite sandstone pyramids framed by red dunes.', 'Jebel Barkal Mesa', 'Landmark', 'Sacred sandstone cliff beside ancient Nile temples.', 'Nubian Courtyard', 'Nile Tilapia'],
    ],
  ],
  [
    'africa', 'tg', 'Togo', 'French', 'CFA Franc (XOF)', 'Nov–Feb',
    'Earthen fortress towers, forest coffee hills and palm coast.',
    [
      ['lfw', 'Lomé', 6.14, 1.21, 'Grand Marché Nana Benz', 'Vibrant wax prints, coastal sea breeze and craft.', 'Togoville Lake Ferry', 'Beach', 'Canoe across peaceful Lake Togo to royal shrines.', 'Belle Vue', 'Lomé Gboma'],
      ['kpa', 'Kpalimé', 6.9, 0.63, 'Mount Agou Ridge', 'Misty cocoa plantations and waterfall forest tracks.', 'Cascade de Womé', 'Nature', 'Cool emerald pool tucked beneath jungle vines.', 'Chez Alex', 'Kpalimé Yam'],
    ],
  ],
  [
    'africa', 'tn', 'Tunisia', 'Arabic / French', 'Dinar (TND)', 'Mar–May',
    'Blue-and-white cliff villages, Roman amphitheatres and desert chotts.',
    [
      ['tun', 'Tunis', 36.81, 10.18, 'Sidi Bou Said & Medina', 'Cobalt doors over the Gulf of Tunis and olive lanes.', 'Carthage Byrsa Hill', 'Landmark', 'Ancient limestone arches overlooking sapphire sea.', 'Dar El Jeld', 'Café des Nattes'],
      ['tou', 'Tozeur', 33.92, 8.13, 'Chebika Mountain Oasis', 'Date-palm waterfall tucked inside golden canyon cliffs.', 'Chott el Djerid', 'Nature', 'Shimmering salt-lake horizon under desert skies.', 'Dar Hi Table', 'Tozeur Couscous'],
    ],
  ],
  [
    'africa', 'zm', 'Zambia', 'English', 'Kwacha (ZMW)', 'May–Oct',
    'Thundering Victoria Falls mist and walking safaris along the Luangwa.',
    [
      ['lvi', 'Livingstone', -17.85, 25.86, 'Victoria Falls Gorge', 'Thundering mist curtains illuminated by lunar rainbows.', 'Zambezi Sunset Boat', 'Nature', 'Wide calm river dotted with hippos and kingfishers.', 'Olga’s Italian', 'Bream on Coals'],
      ['lun', 'Lusaka', -15.42, 28.28, 'Kabwata Cultural Village', 'Open-air woodcarvers, drummers and painted fabric stalls.', 'Lower Zambezi Escarpment', 'Nature', 'Wild acacia valleys sloping down to the river.', '3 Trees', 'Nshima Kitchen'],
    ],
  ],
  [
    'africa', 'zw', 'Zimbabwe', 'English / Shona', 'Dollar (ZWG)', 'May–Oct',
    'Granite balancing boulders, stone kingdoms and misty Eastern Highlands.',
    [
      ['hre', 'Harare', -17.83, 31.05, 'Domboshava Balancing Rocks', 'Ancient granite domes glowing orange above bushveld.', 'Mbare Craft Market', 'Market', 'Soapstone Shona sculptures and woven baskets.', 'Amanzi', 'Sadza & Nyama'],
      ['vfa', 'Great Zimbabwe & Highlands', -20.27, 30.93, 'Great Zimbabwe Dry-Stone Walls', 'Monumental mortarless granite enclosures from medieval kings.', 'Nyanga Pine Cascades', 'Nature', 'Cool highland trout streams and mountain trails.', 'Highlands Hearth', 'Maheu & Grill'],
    ],
  ],

  // ── Asia (+20 => 33 total) ───────────────────────────────────────────────
  [
    'asia', 'af', 'Afghanistan', 'Dari / Pashto', 'Afghani (AFN)', 'May–Sep',
    'Turquoise Band-e-Amir crater lakes and soaring Hindu Kush valleys.',
    [
      ['kbl', 'Kabul', 34.56, 69.21, 'Bagh-e Babur Terraces', 'Restored stone water-channel gardens below mountain ridges.', 'Chicken Street Crafts', 'Market', 'Lapis lazuli inlay, kilims and copper kettles.', 'Bukhara Table', 'Kabuli Pulao'],
      ['bam', 'Bamyan', 34.81, 67.83, 'Band-e-Amir Blue Lakes', 'Deep mineral sapphire lakes dammed by white travertine.', 'Bamyan Cliffs Valley', 'Viewpoint', 'High golden valley framed by snow-dusted peaks.', 'Silk Road Inn', 'Ashak & Mantu'],
    ],
  ],
  [
    'asia', 'am', 'Armenia', 'Armenian', 'Dram (AMD)', 'May–Oct',
    'Volcanic basalt monasteries, alpine lakes and apricot orchards.',
    [
      ['evn', 'Yerevan', 40.18, 44.51, 'Cascade Terraces & Ararat View', 'Pink tuff stone stairways facing snow-capped Mount Ararat.', 'Vernissage Market', 'Market', 'Hand-carved khachkars, rugs and pomegranate ceramics.', 'Dolmama', 'Lavash Tavern'],
      ['dli', 'Dilijan & Sevan', 40.74, 44.86, 'Lake Sevan Monastery', 'Cobalt alpine lake ringed by grassy volcanic mountains.', 'Haghartsin Forest Abbey', 'Nature', 'Mossy beech woods wrapping medieval stone domes.', 'Kchuch', 'Sevan Trout'],
    ],
  ],
  [
    'asia', 'az', 'Azerbaijan', 'Azerbaijani', 'Manat (AZN)', 'Apr–Oct',
    'Caspian walled medinas, mud volcanoes and Caucasus pastures.',
    [
      ['gyd', 'Baku', 40.41, 49.87, 'Icherisheher Walled City', 'Sandstone Maiden Tower beside Caspian seafront promenades.', 'Highland Flame Terrace', 'Viewpoint', 'Sweeping evening panorama across the curved bay.', 'Firuze', 'Saj Courtyard'],
      ['she', 'Sheki', 41.2, 47.17, 'Sheki Khan’s Palace', 'Stained-glass shebeke windows inside walnut gardens.', 'Caucasus Kish Valley', 'Nature', 'Cobbled mountain creek lined with hazelnut trees.', 'Piti House', 'Sheki Halva'],
    ],
  ],
  [
    'asia', 'bd', 'Bangladesh', 'Bengali', 'Taka (BDT)', 'Nov–Feb',
    'Emerald Sylhet tea hills, delta rivers and mangrove tides.',
    [
      ['dac', 'Dhaka', 23.81, 90.41, 'Lalbagh Fort & Sadarghat', 'Brick Mughal gardens beside colourful river ferries.', 'Shankhari Bazar', 'Market', 'Narrow heritage lane of shell bangles and silks.', 'Haji Biryani', 'Nirob Table'],
      ['syl', 'Sylhet & Sreemangal', 24.31, 91.73, 'Sreemangal Tea Gardens', 'Rolling terraced emerald tea hills and bamboo paths.', 'Ratargul Swamp Forest', 'Nature', 'Flooded emerald canopy explored by wooden skiff.', 'Panshi Inn', 'Seven-Layer Tea'],
    ],
  ],
  [
    'asia', 'bt', 'Bhutan', 'Dzongkha', 'Ngultrum (BTN)', 'Mar–May',
    'Cliff-clinging monasteries, prayer-flag passes and pine valleys.',
    [
      ['pbh', 'Paro', 27.43, 89.41, 'Tiger’s Nest (Taktsang)', 'Pine trail climbing to a cliffside monastery in mist.', 'Rinpung Dzong Bridge', 'Landmark', 'Cantilever timber bridge leading to painted fortress walls.', 'Brioche Paro', 'Ema Datshi Kitchen'],
      ['thi', 'Thimphu & Punakha', 27.47, 89.64, 'Punakha Dzong Confluence', 'Whitewashed fortress resting between two glacier rivers.', 'Dochula 108 Chortens', 'Viewpoint', 'High Himalaya pass dressed in fluttering prayer flags.', 'Folk Heritage Table', 'Red Rice Hearth'],
    ],
  ],
  [
    'asia', 'bn', 'Brunei', 'Malay', 'Dollar (BND)', 'Feb–Apr',
    'Golden mosque domes and untouched primary Bornean canopy.',
    [
      ['bwn', 'Bandar Seri Begawan', 4.9, 114.94, 'Kampong Ayer Water Village', 'Wooden walkways above calm river stilt homes.', 'Omar Ali Mosque Lagoon', 'Landmark', 'Marble minarets mirrored inside tranquil pools.', 'Soto Pabo', 'Gadong Night Market'],
      ['ulu', 'Ulu Temburong', 4.55, 115.15, 'Canopy Ridge Walk', 'Steel suspension walkways rising above emergent rainforest.', 'Temburong River Rapids', 'Nature', 'Longboat glide beneath hornbills and fern banks.', 'Forest Longhouse', 'Ambuyat House'],
    ],
  ],
  [
    'asia', 'cn', 'China', 'Mandarin', 'Yuan (CNY)', 'Apr–Oct',
    'Karst limestone rivers, ancient stone walls and bamboo tea terraces.',
    [
      ['pek', 'Beijing', 39.9, 116.41, 'Mutianyu Great Wall', 'Stone watchtowers straddling forested mountain ridges.', 'Old Hutong Courtyards', 'Landmark', 'Grey-brick lantern alleys and lake pavilions.', 'Siji Minfu', 'Mr. Shi Dumplings'],
      ['xiy', "Xi'an & Guilin", 25.27, 110.29, 'Li River Karst Peaks', 'Bamboo rafts drifting past mist-veiled limestone spires.', 'Longji Rice Terraces', 'Nature', 'Curving hillside water terraces catching dawn sky.', 'Guilin Noodle Bar', 'Teahouse Courtyard'],
    ],
  ],
  [
    'asia', 'ge', 'Georgia', 'Georgian', 'Lari (GEL)', 'May–Oct',
    'Balconied old towns, stone watchtowers and wild Caucasus peaks.',
    [
      ['tbs', 'Tbilisi', 41.72, 44.83, 'Narikala Ridge & Old Quarter', 'Carved wooden balconies above sulfur dome baths.', 'Dry Bridge Market', 'Market', 'Vintage silver, wool socks and hand-painted enamel.', 'Barbarestan', 'Shavi Lomi'],
      ['kaz', 'Stepantsminda', 42.66, 44.64, 'Gergeti Trinity Slope', 'High alpine meadow beneath glaciated Mount Kazbek.', 'Juta Valley Trail', 'Nature', 'Wildflower trails cutting into rugged Caucasus spires.', 'Rooms Kazbegi', 'Mountain Khinkali'],
    ],
  ],
  [
    'asia', 'kz', 'Kazakhstan', 'Kazakh / Russian', 'Tenge (KZT)', 'May–Sep',
    'Turquoise alpine lakes, red desert canyons and steppe skylines.',
    [
      ['ala', 'Almaty', 43.22, 76.85, 'Big Almaty & Kaindy Lakes', 'Emerald mountain lakes framed by spruce trees.', 'Charyn Canyon Ridge', 'Nature', 'Sculpted red-sandstone valley glowing gold at sunset.', 'Navat Tea House', 'Auyl Kitchen'],
      ['nqz', 'Astana', 51.17, 71.47, 'Baiterek & Ishim Waterfront', 'Modern glass skyline rising out of vast open steppe.', 'Korgalzhyn Steppe Wetlands', 'Nature', 'Wild pink flamingo lagoons shimmering on open plains.', 'Satti Table', 'Steppe Beshbarmak'],
    ],
  ],
  [
    'asia', 'kp', 'North Korea', 'Korean', 'Won (KPW)', 'May–Sep',
    'Granite ridge temples and wide ceremonial river boulevards.',
    [
      ['fnj', 'Pyongyang', 39.04, 125.76, 'Taedong River Promenade', 'Tree-lined stone embankments crossing monumental plazas.', 'Moran Hill Park', 'Nature', 'Pine-shaded pavilion ridge above the river.', 'Okryugwan', 'Naengmyeon Hall'],
      ['myh', 'Myohyangsan', 40.02, 126.27, 'Pohyon Timber Temple', 'Painted eaves resting inside wooded granite gorges.', 'Manpok Waterfall Ravine', 'Nature', 'Cool granite steps winding up clear mountain cascades.', 'Valley Inn', 'Pine Nut Table'],
    ],
  ],
  [
    'asia', 'kg', 'Kyrgyzstan', 'Kyrgyz / Russian', 'Som (KGS)', 'Jun–Sep',
    'High alpine jailoo pastures, felt yurts and azure glacial lakes.',
    [
      ['fru', 'Bishkek', 42.87, 74.59, 'Ala Archa Gorge', 'Glacier-fed river valley under rugged Tian Shan summits.', 'Osh Bazaar', 'Market', 'Felt shyrdak rugs, walnuts and warm flatbread.', 'Faiza', 'Supara Yurt'],
      ['isk', 'Karakol & Issyk-Kul', 42.49, 78.39, 'Song-Kul Alpine Lake', 'High mountain steppe mirrored under vast nomadic skies.', 'Jeti-Ögüz Red Cliffs', 'Nature', 'Striking red sandstone spires backing green spruce slopes.', 'Dastorkon', 'Lagman Kitchen'],
    ],
  ],
  [
    'asia', 'mv', 'Maldives', 'Dhivehi', 'Rufiyaa (MVR)', 'Dec–Apr',
    'Coral atolls, manta lagoons and shaded palm-island paths.',
    [
      ['mle', 'Malé', 4.18, 73.51, 'Old Coral Mosque & Harbour', 'Carved coral-stone walls overlooking turquoise channels.', 'Fish & Coconut Market', 'Market', 'Skipjack tuna, betel leaf and sweet pandan pastries.', 'Sala Thai', 'Symphony Malé'],
      ['maf', 'Maafushi & Baa Atoll', 3.94, 73.49, 'Hanifaru Coral Lagoon', 'Crystal shallow reefs gliding with gentle manta rays.', 'Sandbank Reef Curve', 'Beach', 'Pure white coral sand surrounded by indigo ocean.', 'Beach Shack Grill', 'Mas Huni Breakfast'],
    ],
  ],
  [
    'asia', 'mm', 'Myanmar', 'Burmese', 'Kyat (MMK)', 'Nov–Feb',
    'Gilded pagoda plains, leg-rowing lake fishers and misty bamboo hills.',
    [
      ['ygn', 'Yangon', 16.84, 96.17, 'Shwedagon Golden Spire', 'Candlelit marble terraces rising above palm rooftops.', 'Circular Train Market', 'Market', 'Morning greens, betel stalls and Shan noodle bowls.', 'Rangoon Tea House', 'Shan Kitchen'],
      ['bgn', 'Bagan', 21.17, 94.86, 'Bagan Temple Plain', 'Thousands of terracotta stupas glowing in sunrise mist.', 'Irrawaddy Riverbend', 'Viewpoint', 'Wooden river barges drifting past sandy cliff temples.', 'Star Bean', 'Aroma Kitchen'],
    ],
  ],
  [
    'asia', 'pk', 'Pakistan', 'Urdu / English', 'Rupee (PKR)', 'Apr–Oct',
    'Towering Karakoram peaks, Mughal brick forts and apricot blossom valleys.',
    [
      ['lhe', 'Lahore', 31.52, 74.36, 'Badshahi Mosque & Fort', 'Red sandstone domes framing lively walled-city alleys.', 'Food Street Haveli', 'Market', 'Carved wooden jharokhas looking out at brick minarets.', 'Cooco’s Den', 'Gawalmandi Grill'],
      ['hnz', 'Hunza & Skardu', 36.32, 74.65, 'Baltit Fort Terrace', 'Stone-and-timber cliff fort overlooking Karakoram glaciers.', 'Attabad Turquoise Lake', 'Nature', 'Glacial jade-blue waters tucked inside sheer granite walls.', 'Café de Hunza', 'Apricot Hearth'],
    ],
  ],
  [
    'asia', 'sg', 'Singapore', 'English / Malay', 'Dollar (SGD)', 'Feb–Oct',
    'Canopy supertrees, shophouse heritage lanes and bustling hawker courts.',
    [
      ['sin', 'Singapore', 1.35, 103.82, 'Kampong Glam & Gardens Bay', 'Gold-domed shophouse lanes and misted cloud domes.', 'Maxwell Hawker Hall', 'Market', 'Sizzling Hainanese chicken rice, laksa and kopi.', 'Tian Tian Table', 'Katong Laksa'],
      ['ubn', 'Pulau Ubin', 1.41, 103.96, 'Chek Jawa Wetlands', 'Coastal boardwalk spanning seagrass meadows and mangroves.', 'Ketam Quarry Trail', 'Nature', 'Quiet cycling lanes through rubber groves and wild shores.', 'Season Live Seafood', 'Ubin Kopi'],
    ],
  ],
  [
    'asia', 'tj', 'Tajikistan', 'Tajik', 'Somoni (TJS)', 'Jun–Sep',
    'High Pamir canyon highways and sapphire Fann mountain tarns.',
    [
      ['dyu', 'Dushanbe', 38.56, 68.79, 'Rudaki Park & Navruz Hall', 'Plane-tree boulevards and carved cedar tea ceilings.', 'Mehrgon Bazaar', 'Market', 'Saffron, dried mulberries and embroidered suzani cloth.', 'Rohat Tea House', 'Qurutob Hall'],
      ['khg', 'Khorog & Fann Mountains', 37.49, 71.55, 'Iskanderkul Turquoise Tarn', 'Glacier-fed mountain lake rimmed by steep scree peaks.', 'Wakhan Corridor Trail', 'Viewpoint', 'High snow-rimmed Pamir river gorge above stone villages.', 'Pamir Lodge', 'Mountain Plov'],
    ],
  ],
  [
    'asia', 'tl', 'Timor-Leste', 'Tetum / Portuguese', 'Dollar (USD)', 'May–Nov',
    'Coffee-growing mountain ridges and untouched reef islands.',
    [
      ['dil', 'Dili', -8.56, 125.57, 'Cristo Rei Headland', 'Sweeping white sand beaches beneath green hillside capes.', 'Tais Craft Market', 'Market', 'Hand-woven striped cotton cloths and highland coffee.', 'Castaway Waterfront', 'Ikan Saboko'],
      ['atr', 'Atauro Island', -8.21, 125.59, 'Beloi Coral Reefs', 'Sheer drop-off reef walls teeming with bright reef fish.', 'Mount Manucoco Ridge', 'Nature', 'Breezy limestone ridge over ocean channels.', 'Barry’s Eco Kitchen', 'Island Grilled Fish'],
    ],
  ],
  [
    'asia', 'tm', 'Turkmenistan', 'Turkmen', 'Manat (TMT)', 'Apr–May',
    'White marble boulevards and ancient Karakum desert caravans.',
    [
      ['asb', 'Ashgabat', 37.96, 58.33, 'Nisa Parthian Ruins', 'Mudbrick fort mounds beneath golden Kopet Dag slopes.', 'Altyn Asyr Bazaar', 'Market', 'Crimson wool carpets, melons and woven skullcaps.', 'Kopetdag Table', 'Ashgabat Plov'],
      ['mrw', 'Mary & Merv Oasis', 37.6, 61.83, 'Ancient Merv Fortress Walls', 'Silk Road earthen ramparts under big desert skies.', 'Darvaza Desert Rim', 'Nature', 'Vast Karakum dune ridge stretching toward twilight.', 'Oasis Inn', 'Dograma Hearth'],
    ],
  ],
  [
    'asia', 'uz', 'Uzbekistan', 'Uzbek', 'Som (UZS)', 'Apr–Jun',
    'Turquoise tile Registan squares and Silk Road walnut caravanserais.',
    [
      ['skd', 'Samarkand', 39.65, 66.96, 'Registan Mosaic Square', 'Three towering turquoise madrasas framed by gardens.', 'Siab Bazaar', 'Market', 'Warm stamped flatbreads, almonds and sweet apricots.', 'Karimbek', 'Plov Center'],
      ['bhk', 'Bukhara', 39.77, 64.42, 'Lyabi-Hauz Poolside', 'Mulberry-shaded courtyard water pool beside dome bazaars.', 'Kalyan Brick Minaret', 'Landmark', 'Twelfth-century patterned terracotta tower gleaming warm.', 'Chinar Courtyard', 'Old Bukhara Table'],
    ],
  ],
  [
    'asia', 'tw', 'Taiwan', 'Mandarin', 'Dollar (TWD)', 'Oct–Apr',
    'Marble-walled Taroko gorges, night markets and misty Alishan cypress.',
    [
      ['tpe', 'Taipei', 25.03, 121.57, 'Jiufen Lantern Steps', 'Red tea-house stairways clinging to misty Pacific hills.', 'Raohe Night Market', 'Market', 'Pepper buns, scallion pancakes and oolong tea.', 'Din Tai Fung', 'Fuhang Soy Milk'],
      ['hun', 'Hualien & Taroko', 23.99, 121.6, 'Taroko Marble Gorge', 'Swirling emerald river cutting through sheer cliff tunnels.', 'Qixingtan Pebble Bay', 'Beach', 'Deep Pacific rollers crashing onto smooth slate stones.', 'Taroko Terrace', 'Braised Noodle House'],
    ],
  ],

  // ── Europe (+30 => 44 total) ─────────────────────────────────────────────
  [
    'europe', 'al', 'Albania', 'Albanian', 'Lek (ALL)', 'May–Oct',
    'Accursed Mountain passes, Ottoman stone towns and Ionian coves.',
    [
      ['tia', 'Tirana', 41.33, 19.82, 'Skanderbeg & Blloku Lanes', 'Colourful facades, breezy parks and espresso terraces.', 'Kruja Old Bazaar', 'Market', 'Timber-eaved carpet stalls beneath mountain fort walls.', 'Mullixhiu', 'Oda Courtyard'],
      ['brt', 'Berat & Riviera', 40.71, 19.95, 'Mangalem Thousand Windows', 'White Ottoman hillside houses stacked above Osum river.', 'Ksamil Turquoise Coves', 'Beach', 'Limestone islets tucked inside calm Ionian sea.', 'Homemade Antigonea', 'Riviera Taverna'],
    ],
  ],
  [
    'europe', 'ad', 'Andorra', 'Catalan', 'Euro (€)', 'Jun–Sep',
    'High Pyrenean slate villages and wild glacial tarn trails.',
    [
      ['alv', 'Andorra la Vella', 42.51, 1.52, 'Barri Antic Slate Lanes', 'Romanesque stone arches cradled between steep peaks.', 'Rec del Solà Walk', 'Viewpoint', 'Sunny hillside balcony path high above the valley.', 'Borda Estevet', 'Can Manel'],
      ['ord', 'Ordino Valley', 42.56, 1.53, 'Tristaina Glacial Lakes', 'Three mirror-clear alpine cirques linked by stone path.', 'Madriu-Perafita Valley', 'Nature', 'Wild Pyrenean beech woodland and dry-stone huts.', 'Borda Raubert', 'Pyrenean Stew'],
    ],
  ],
  [
    'europe', 'at', 'Austria', 'German', 'Euro (€)', 'May–Sep',
    'Baroque coffee-house boulevards and mirror-still Salzkammergut lakes.',
    [
      ['vie', 'Vienna', 48.21, 16.37, 'Belvedere & Old Ring', 'Baroque courtyards, grand museums and sunlit parks.', 'Naschmarkt Stalls', 'Market', 'Strudel bakeries, cheeses and weekend antique stalls.', 'Café Central', 'Figlmüller'],
      ['szg', 'Salzburg & Hallstatt', 47.8, 13.05, 'Hallstatt Lake Ridge', 'Pastel lakeside timber cottages beneath Dachstein peaks.', 'Hohensalzburg Ramparts', 'Viewpoint', 'Sweeping views of church spires and emerald rivers.', 'Augustiner Bräu', 'Seewirt Table'],
    ],
  ],
  [
    'europe', 'by', 'Belarus', 'Belarusian / Russian', 'Ruble (BYN)', 'May–Sep',
    'Primeval bison oakwoods, lakeside castles and wide leafy avenues.',
    [
      ['msq', 'Minsk', 53.9, 27.56, 'Trinity Suburb Waterfront', 'Pastel tiled riverside houses beside Svislach island.', 'Komarovsky Market', 'Market', 'Wild forest berries, buckwheat honey and rye bread.', 'Vasilki', 'Kuhmistr'],
      ['bre', 'Mir & Belovezhskaya', 53.45, 26.47, 'Mir Brick-and-Plaster Castle', 'Red brick towers reflected inside tranquil moat gardens.', 'Bialowieza Old Oak Forest', 'Nature', 'Ancient lowland forest home to European bison.', 'Knyazhy Dvor', 'Forest Draniki'],
    ],
  ],
  [
    'europe', 'be', 'Belgium', 'Dutch / French', 'Euro (€)', 'Apr–Oct',
    'Stepped-gable guildhalls, mirror canals and Ardennes river valleys.',
    [
      ['bru', 'Brussels', 50.85, 4.35, 'Grand-Place Guildhalls', 'Gilded Baroque facades and lace-lined arcades.', 'Marolles Flea Market', 'Market', 'Antique curiosities, waffles and warm brasseries.', 'Fin de Siècle', 'Maison Dandoy'],
      ['ost', 'Bruges & Ghent', 51.21, 3.22, 'Rozenhoedkaai Canals', 'Willow-draped medieval canals lit warmly after dusk.', 'Gravensteen Ramparts', 'Landmark', 'Stone moated fortress rising over cobblestone lanes.', 'Cambrinus', 'Pakhuis'],
    ],
  ],
  [
    'europe', 'ba', 'Bosnia and Herzegovina', 'Bosnian / Croatian', 'Mark (BAM)', 'May–Oct',
    'Ottoman stone river arches, emerald waterfalls and copper bazaars.',
    [
      ['sjj', 'Sarajevo', 43.86, 18.41, 'Baščaršija Copper Quarter', 'Stone mosques, coffee roasters and cobbled lanes.', 'Yellow Fortress Ridge', 'Viewpoint', 'Terraced hill glowing across the valley at sunset.', 'Ćevabdžinica Željo', 'Inat Kuća'],
      ['omo', 'Mostar', 43.34, 17.81, 'Stari Most Stone Arch', 'Slender limestone arch leaping above emerald Neretva.', 'Kravica Forest Falls', 'Nature', 'Wide tuff amphitheatre of cascading turquoise pools.', 'Šadrvan', 'Blagaj Riverside'],
    ],
  ],
  [
    'europe', 'bg', 'Bulgaria', 'Bulgarian', 'Lev (BGN)', 'May–Oct',
    'Rose valleys, mountain fresco monasteries and Black Sea headlands.',
    [
      ['sof', 'Sofia', 42.7, 23.32, 'Alexander Nevsky Domes', 'Gold-leaf domes facing tree-lined yellow cobble streets.', 'Vitosha Mountain Trails', 'Nature', 'Granite boulder rivers right above the capital.', 'Shtastliveca', 'Made in Blue'],
      ['pdv', 'Plovdiv & Rila', 42.14, 24.75, 'Plovdiv Revival Timber Lanes', 'Painted bay-window mansions atop Roman ruins.', 'Rila Monastery Valley', 'Landmark', 'Striped timber balconies tucked in deep pine gorges.', 'Pavaj', 'Kapana Table'],
    ],
  ],
  [
    'europe', 'cz', 'Czechia', 'Czech', 'Koruna (CZK)', 'May–Sep',
    'Gothic bridge towers, cobbled fairytale bends and sandstone arches.',
    [
      ['prg', 'Prague', 50.08, 14.44, 'Charles Bridge & Old Quarter', 'Baroque statues crossing Vltava toward castle spires.', 'Letná Beer Garden Overlook', 'Viewpoint', 'Chestnut-shaded bluff framing six river bridges.', 'Lokál Dlouhá', 'Café Savoy'],
      ['ckm', 'Český Krumlov', 48.81, 14.32, 'Vltava Horseshoe Bend', 'Terracotta rooftops wrapping a winding river castle.', 'Bohemian Switzerland Arches', 'Nature', 'Towering sandstone bridge deep in pine ravines.', 'Krčma Šatlava', 'Vltava Mill'],
    ],
  ],
  [
    'europe', 'dk', 'Denmark', 'Danish', 'Krone (DKK)', 'May–Sep',
    'Cycle lanes, colourful harbour houses and coastal wind dunes.',
    [
      ['cph', 'Copenhagen', 55.68, 12.57, 'Nyhavn Harbour Row', 'Ochre and crimson gabled townhouses on wooden docks.', 'Torvehallerne Market', 'Market', 'Rye smørrebrød, cardamom buns and Baltic fish.', 'Aamanns', 'Juno the Bakery'],
      ['aar', 'Aarhus', 56.16, 10.2, 'Møllestien Cobble Lane', 'Half-timbered hollyhock cottages in the Latin Quarter.', 'Moesgaard Cliff Woods', 'Nature', 'Beech forest dropping cleanly to sandy Baltic shore.', 'Aarhus Street Food', 'Hærværk'],
    ],
  ],
  [
    'europe', 'ee', 'Estonia', 'Estonian', 'Euro (€)', 'May–Sep',
    'Turreted Hanseatic walls, boardwalk bogs and pine islands.',
    [
      ['tll', 'Tallinn', 59.44, 24.75, 'Toompea Red Towers', 'Cobbled spires and timber doorways above the Gulf of Finland.', 'Telliskivi Craft Yard', 'Market', 'Converted brick depots brimming with Baltic design.', 'Rataskaevu 16', 'III Draakon'],
      ['trt', 'Lahemaa & Tartu', 58.38, 26.72, 'Viru Bog Boardwalk', 'Raised timber path crossing sunlit pine marsh pools.', 'Emajõgi River Park', 'Nature', 'Calm student riverfront beneath leafy birch arches.', 'Werner Cafe', 'Altja Tavern'],
    ],
  ],
  [
    'europe', 'fi', 'Finland', 'Finnish / Swedish', 'Euro (€)', 'Jun–Aug / Dec',
    'Birch islands, lakefront saunas and snowy Lapland pines.',
    [
      ['hel', 'Helsinki', 60.17, 24.94, 'Suomenlinna Sea Fortress', 'Granite island bastions facing calm archipelago waters.', 'Old Market Hall', 'Market', 'Smoked salmon, cloudberry jam and cardamom pulla.', 'Ravintola Savotta', 'Story Hall'],
      ['rvn', 'Rovaniemi', 66.5, 25.73, 'Ounasvaara Pine Ridge', 'Crisp snowy taiga trails overlooking Kemijoki confluence.', 'Korouoma Ice Canyon', 'Nature', 'Deep pine gorge hung with glowing blue ice falls.', 'Nili', 'Arctic Hearth'],
    ],
  ],
  [
    'europe', 'hu', 'Hungary', 'Hungarian', 'Forint (HUF)', 'Apr–Oct',
    'Danube dome silhouettes, thermal stone baths and wine valleys.',
    [
      ['bud', 'Budapest', 47.5, 19.04, 'Fisherman’s Bastion & Danube', 'Limestone turrets looking across Parliament domes.', 'Great Market Hall', 'Market', 'Crimson paprika sacks, lángos and Tokaji wine.', 'Menza', 'Szimpla Sunday'],
      ['egr', 'Eger & Balaton', 47.9, 20.38, 'Tihany Peninsula Hill', 'Lavender fields gazing over turquoise Lake Balaton.', 'Eger Castle Walls', 'Landmark', 'Cobbled Baroque lanes above limestone cellar valleys.', 'Macok Bistro', 'Csárda Table'],
    ],
  ],
  [
    'europe', 'lv', 'Latvia', 'Latvian', 'Euro (€)', 'May–Sep',
    'Art Nouveau facades, amber beaches and sandstone Gauja cliffs.',
    [
      ['rix', 'Riga', 56.95, 24.11, 'Alberta Art Nouveau & Old Town', 'Sculpted stone balconies and medieval spire squares.', 'Central Zeppelin Market', 'Market', 'Rye bread, smoked sprats and chanterelle mushrooms.', 'Folkklubs Ala', 'Milda'],
      ['sig', 'Sigulda & Jurmala', 57.15, 24.85, 'Gauja Sandstone Gorge', 'Dense pine cliffs and cable views above Turaida tower.', 'Jūrmala Pine Dunes', 'Beach', 'White sandy Gulf shore backed by wooden villas.', 'Kungu Rija', 'Lido Timber Hall'],
    ],
  ],
  [
    'europe', 'li', 'Liechtenstein', 'German', 'Franc (CHF)', 'May–Sep',
    'Rhine valley castles and breezy high-ridge footpaths.',
    [
      ['vdz', 'Vaduz', 47.14, 9.52, 'Vaduz Cliff Castle Trail', 'Timbered mountain path rising over vine terraces.', 'Städtle Walkway', 'Museum', 'Contemporary sculpture promenade framed by alpine peaks.', 'Torkel', 'Adler Hearth'],
      ['mal', 'Malbun', 47.1, 9.61, 'Fürstensteig Alpine Ridge', 'Panoramas spanning Austria, Switzerland and the Rhine.', 'Sareis Wildflower Crest', 'Nature', 'Gentle grass ridges blooming above alpine huts.', 'Gorfion Table', 'Malbun Soup'],
    ],
  ],
  [
    'europe', 'lt', 'Lithuania', 'Lithuanian', 'Euro (€)', 'May–Sep',
    'Baroque courtyards, brick island castles and golden sand spits.',
    [
      ['vno', 'Vilnius', 54.69, 25.28, 'Užupis & Gediminas Hill', 'Red roofs, river bridges and Bohemian courtyard art.', 'Halės Market', 'Market', 'Smoked cheeses, beet soup and poppy pastries.', 'Etno Dvaras', 'Lokys'],
      ['tki', 'Trakai & Curonian Spit', 54.65, 24.93, 'Trakai Brick Island Castle', 'Gothic towers resting inside tranquil lake waters.', 'Nida Moving Sand Dunes', 'Nature', 'Pine-fringed Baltic sand cliffs glowing at sunset.', 'Senoji Kibininė', 'Nida Fish'],
    ],
  ],
  [
    'europe', 'lu', 'Luxembourg', 'French / German / Lux.', 'Euro (€)', 'May–Oct',
    'Sandstone gorge ramparts, spiral staircases and forested castles.',
    [
      ['lux', 'Luxembourg City', 49.61, 6.13, 'Chemin de la Corniche', 'Cliffside balustrade above the winding Alzette valley.', 'Grund Stone Quarter', 'Landmark', 'Quiet cobblestone lanes along garden riverbanks.', 'Brasserie Guillaume', 'Chiggeri'],
      ['via', 'Vianden', 49.93, 6.21, 'Vianden Hilltop Castle', 'Spired stone fortress towering over slate roofs and river.', 'Mullerthal Moss Gorge', 'Nature', 'Moss-wrapped sandstone crevices through cool beech woods.', 'Beim Hunn', 'Echternach Cake'],
    ],
  ],
  [
    'europe', 'mt', 'Malta', 'Maltese / English', 'Euro (€)', 'Apr–Oct',
    'Honey-limestone bastions, wooden luzzu boats and sapphire lagoons.',
    [
      ['mla', 'Valletta', 35.9, 14.51, 'Upper Barrakka Bastions', 'Balconies overlooking Grand Harbour and Three Cities.', 'Marsaxlokk Boat Pier', 'Market', 'Rainbow-painted fishing boats and morning catch stalls.', 'Nenu the Artisan', 'Caffe Cordina'],
      ['mdn', 'Mdina & Gozo', 35.89, 14.4, 'Silent City Ramparts', 'Ochre-walled alleyways quiet in golden late sun.', 'Blue Lagoon Comino', 'Beach', 'Crystalline turquoise limestone cove between islands.', 'Fontanella Garden', 'Ta’ Rikardu'],
    ],
  ],
  [
    'europe', 'md', 'Moldova', 'Romanian', 'Leu (MDL)', 'May–Oct',
    'Limestone river bends, hillside monasteries and deep stone cellars.',
    [
      ['kiv', 'Chișinău', 47.01, 28.86, 'Stefan cel Mare & Central Park', 'Leafy acacia walks linking stone cathedral arches.', 'Piata Centrala', 'Market', 'Sweet walnuts, apricots and honeycombs in crates.', 'La Plăcinte', 'Pegas'],
      ['orh', 'Orheiul Vechi', 47.3, 28.97, 'Răut Canyon Monastery', 'Limestone cliff cave church curving above green loop.', 'Milestii Mici Galleries', 'Museum', 'Vast underground limestone lanes built from stone quarrying.', 'Butuceni Courtyard', 'Mămăligă Hearth'],
    ],
  ],
  [
    'europe', 'mc', 'Monaco', 'French', 'Euro (€)', 'Apr–Oct',
    'Cliffside botanical terraces above deep Mediterranean harbours.',
    [
      ['mcm', 'Monte Carlo', 43.74, 7.42, 'Le Rocher Palace Ramparts', 'Terracotta harbour steps looking down at blue coves.', 'Jardin Exotique Cliff', 'Nature', 'Terraced succulents perched dramatically over the sea.', 'La Condamine Market', 'Castelroc'],
      ['fnt', 'Fontvieille', 43.73, 7.42, 'Princess Grace Rose Garden', 'Fragrant seaside lawns tucked beneath harbour headlands.', 'Larvotto Pebble Bay', 'Beach', 'Clear coastal swimming promenade below white cliffs.', 'Harbour Pier Table', 'Riviera Socca'],
    ],
  ],
  [
    'europe', 'me', 'Montenegro', 'Montenegrin', 'Euro (€)', 'May–Oct',
    'Mirror mountain fjords, walled Venetian alleys and canyon rivers.',
    [
      ['kot', 'Kotor', 42.42, 18.77, 'San Giovanni Fortress Steps', 'Zigzag limestone walls framing sheer Kotor Bay peaks.', 'Perast Island Piers', 'Landmark', 'Venetian stone bell towers reflected on still water.', 'Konoba Scala Santa', 'Ladovina'],
      ['zab', 'Durmitor & Budva', 43.15, 19.12, 'Black Lake Pine Trail', 'Deep mountain tarn ringed by steep jagged limestone.', 'Tara River Canyon', 'Nature', 'Lush turquoise river surging beneath forested gorges.', 'Nacionalni Restoran', 'Kajmak Table'],
    ],
  ],
  [
    'europe', 'mk', 'North Macedonia', 'Macedonian', 'Denar (MKD)', 'May–Sep',
    'Ancient lakeside churches, stone bazaars and deep canyon lakes.',
    [
      ['skp', 'Skopje', 41.99, 21.43, 'Old Bazaar & Stone Bridge', 'Terracotta roofed workshops beside Vardar arches.', 'Matka Canyon Trail', 'Nature', 'Sheer limestone gorge above emerald kayak waters.', 'Destan', 'Skopski Merak'],
      ['ohd', 'Ohrid', 41.12, 20.8, 'St. John at Kaneo', 'Stone church poised on a cliff above clear Lake Ohrid.', 'Old Town Cobbles', 'Viewpoint', 'White timber houses overhanging cobalt lake bays.', 'Kaneo Letna', 'Ohrid Trout House'],
    ],
  ],
  [
    'europe', 'ro', 'Romania', 'Romanian', 'Leu (RON)', 'May–Oct',
    'Carpathian passes, painted monasteries and wooden Maramureș spires.',
    [
      ['buh', 'Bucharest', 44.43, 26.1, 'Cărturești Carousel & Old Quarter', 'Cream-stone arcades, leafy parks and lively patios.', 'Obor Market Hall', 'Market', 'Sizzling mici grills, sheep cheeses and sweet plums.', 'Caru’ cu Bere', 'Hanu’ lui Manuc'],
      ['sbz', 'Brașov & Sibiu', 45.65, 25.6, 'Transfăgărășan Alpine Pass', 'Winding Carpathian road linking glacial peaks and valleys.', 'Sighișoara Pastel Towers', 'Landmark', 'Cobbled hilltop citadel ringed by watchtowers.', 'Crama Sibiul Vechi', 'Gaura Dulce'],
    ],
  ],
  [
    'europe', 'ru', 'Russia', 'Russian', 'Ruble (RUB)', 'Jun–Sep',
    'Neva river palaces, golden taiga domes and clear Lake Baikal bays.',
    [
      ['mow', 'Moscow', 55.76, 37.62, 'Red Square & Moskva Walk', 'Cathedral domes, stone promenades and grand theatres.', 'Danilovsky Market', 'Market', 'Honey cakes, berries and regional Georgian/Siberian dishes.', 'Dr. Zhivago', 'LavkaLavka'],
      ['led', 'Saint Petersburg & Baikal', 59.93, 30.34, 'Neva Bridges & Hermitage', 'Pastel embankments mirrored across broad canals.', 'Lake Baikal Olkhon Bluff', 'Nature', 'Vast crystal Siberian lake framed by pine headlands.', 'Literary Cafe', 'Pelmeni Hall'],
    ],
  ],
  [
    'europe', 'sm', 'San Marino', 'Italian', 'Euro (€)', 'Apr–Oct',
    'Cliff-edge limestone towers looking toward the Adriatic coast.',
    [
      ['smi', 'City of San Marino', 43.94, 12.45, 'Three Towers Ridge Walk', 'Crest trail connecting stone fortresses along Mount Titano.', 'Piazza della Libertà', 'Viewpoint', 'Terraced marble square soaring above Umbrian hills.', 'Ristorante Cesare', 'La Taverna'],
      ['brg', 'Borgo Maggiore', 43.94, 12.45, 'Cable Ridge Descent', 'Steep rocky slope linking old stone arcades.', 'Titano Woodland Steps', 'Nature', 'Shaded oak lanes weaving underneath cliff ramparts.', 'Il Piccolo', 'Piadina Corner'],
    ],
  ],
  [
    'europe', 'rs', 'Serbia', 'Serbian', 'Dinar (RSD)', 'May–Oct',
    'River fortresses, winding canyon meanders and Danube beaches.',
    [
      ['beg', 'Belgrade', 44.79, 20.45, 'Kalemegdan Confluence Fort', 'Stone ramparts towering where the Sava meets Danube.', 'Skadarlija Cobbles', 'Market', 'Bohemian flower-lined alleys and brass street music.', 'Tri Šešira', 'Zavičaj'],
      ['ini', 'Zlatibor & Uvac', 43.36, 19.99, 'Uvac River Horseshoe Bends', 'Turquoise meanders looping through sheer white canyons.', 'Tara National Park Woods', 'Nature', 'Spruce heights overlooking dramatic Drina gorges.', 'Drina Terrace', 'Kajmak Kitchen'],
    ],
  ],
  [
    'europe', 'sk', 'Slovakia', 'Slovak', 'Euro (€)', 'May–Sep',
    'High Tatra granite ridges, wooden churches and thermal valleys.',
    [
      ['bts', 'Bratislava', 48.15, 17.11, 'Danube Castle Ridge', 'Pastel lanes curving beneath four-towered hilltop fort.', 'Devín Confluence Cliff', 'Landmark', 'Ruined medieval keep hovering over river junction.', 'Slovak Pub', 'Korpac Coffee'],
      ['tat', 'High Tatras', 49.14, 20.22, 'Štrbské Pleso Glacial Tarn', 'Mirror-calm alpine water ringed by sharp peaks.', 'Slovak Paradise Gorges', 'Nature', 'Wooden ladders ascending mossy waterfalls and caves.', 'Koliba Patria', 'Bryndza Hearth'],
    ],
  ],
  [
    'europe', 'si', 'Slovenia', 'Slovenian', 'Euro (€)', 'May–Oct',
    'Alpine emerald lakes, karst caves and Venetian harbour squares.',
    [
      ['lju', 'Ljubljana', 46.06, 14.51, 'Triple Bridge & Dragon Span', 'Willow-draped Ljubljanica river walk under castle hill.', 'Central Open Kitchen', 'Market', 'Artisan honey, buckwheat štruklji and wine patios.', 'Gujžina', 'Pop’s Place'],
      ['bld', 'Bled & Soča Valley', 46.37, 14.11, 'Lake Bled Island Chapel', 'Rowboat waters framing cliff castle and Julian Alps.', 'Soča Emerald Gorge', 'Nature', 'Dazzling turquoise alpine river cutting white rock.', 'Sova Bled', 'Kremšnita Cafe'],
    ],
  ],
  [
    'europe', 'se', 'Sweden', 'Swedish', 'Krona (SEK)', 'Jun–Aug',
    'Fourteen archipelago islands, wooden villages and northern birch lights.',
    [
      ['arn', 'Stockholm', 59.33, 18.07, 'Gamla Stan Waterfront', 'Ochre medieval alleys meeting clean Baltic ferries.', 'Östermalm Saluhall', 'Market', 'Cardamom buns, pickled herring and forest lingonberries.', 'Pelikan', 'Vete-Katten'],
      ['got', 'Gothenburg & Lapland', 57.71, 11.97, 'Bohuslän Granite Isles', 'Red boathouses perched over clean sunlit granite skerries.', 'Abisko Alpine Trail', 'Nature', 'Wide northern valleys gleaming beneath midnight sun.', 'Sjömagasinet', 'Haga Cinnamon'],
    ],
  ],
  [
    'europe', 'ua', 'Ukraine', 'Ukrainian', 'Hryvnia (UAH)', 'May–Sep',
    'Copper-domed river hills, Carpathian beech valleys and cobbled squares.',
    [
      ['iev', 'Kyiv', 50.45, 30.52, 'St. Sophia & Andriivsky Slope', 'Gilded bell towers above steep brick lanes.', 'Bessarabsky Hall', 'Market', 'Honey jars, cherries and handmade embroidery.', '100 Years Ahead', 'Kanapa'],
      ['lwo', 'Lviv & Carpathians', 49.84, 24.03, 'Rynok Arcade Square', 'Renaissance stonework, tram bells and roasteries.', 'Chornohora Ridge Trail', 'Nature', 'Blueberry slopes rising into serene alpine meadows.', 'Baczewski', 'Kumpel'],
    ],
  ],
  [
    'europe', 'va', 'Vatican City', 'Italian / Latin', 'Euro (€)', 'Apr–Oct',
    'Travertine colonnades, dome panoramas and sculpted pine gardens.',
    [
      ['vat', 'Vatican Square', 41.9, 12.45, 'St. Peter’s Dome & Colonnade', 'Sweep of travertine columns opening across Rome.', 'Vatican Gardens Walk', 'Nature', 'Shaded Renaissance fountains, cypresses and rose paths.', 'Borgo Pizzeria', 'Via Cola Gelato'],
    ],
  ],

  // ── The Americas (+21 => 35 total) ───────────────────────────────────────
  [
    'americas', 'ag', 'Antigua and Barbuda', 'English', 'EC Dollar (XCD)', 'Dec–Apr',
    'Coral crescent coves and Georgian naval dockyards.',
    [
      ['anu', "St. John's", 17.12, -61.85, 'Nelson’s Dockyard Harbour', 'Stone Georgian boathouses anchored with sailboats.', 'Shirley Heights Overlook', 'Viewpoint', 'Sunset bluff above English Harbour and coral bays.', 'Sheer Rocks', 'Papa Zouk'],
      ['bua', 'Barbuda Coast', 17.63, -61.83, 'Pink Sand Crescent', 'Mile after mile of empty blush coral shoreline.', 'Codrington Mangrove Lagoon', 'Nature', 'Frigatebird sanctuary nestled inside red mangroves.', 'Uncle Roddy’s', 'Coral Grill'],
    ],
  ],
  [
    'americas', 'bs', 'Bahamas', 'English', 'Dollar (BSD)', 'Dec–Apr',
    'Translucent turquoise shallows and pastel wooden out-islands.',
    [
      ['nas', 'Nassau', 25.04, -77.36, 'Queen’s Staircase & Harbour', 'Hand-carved coral steps shaded by tropical ficus.', 'Potter’s Cay Dock', 'Market', 'Fresh cracked conch salads by fishing boats.', 'Twin Brothers', 'Graycliff Garden'],
      ['ggt', 'Exuma Cays', 23.51, -75.77, 'Exuma Sandbars', 'Electric aquamarine ribbons winding through coral cays.', 'Thunderball Reef Grotto', 'Beach', 'Sunbeams piercing flooded limestone sea cave pools.', 'Chat ‘N’ Chill', 'Out Island Conch'],
    ],
  ],
  [
    'americas', 'bb', 'Barbados', 'English', 'Dollar (BBD)', 'Dec–May',
    'Atlantic cliff surf and calm coral bays lined with sea grapes.',
    [
      ['bgi', 'Bridgetown', 13.1, -59.61, 'Garrison & Carlisle Bay', 'Warm calm water ideal for swimming beside sea turtles.', 'Oistins Friday Grill', 'Market', 'Open-air mahi-mahi grills beside music docks.', 'Pat’s Place', 'Cuz’s Fish Shack'],
      ['bts2', 'Bathsheba Coast', 13.21, -59.52, 'Soup Bowl Coral Boulders', 'Sculpted limestone mushrooms in rolling Atlantic surf.', 'Hunte’s Sunken Garden', 'Nature', 'Lush rainforest gully brimming with orchids and palms.', 'Atlantis Hotel', 'Round House'],
    ],
  ],
  [
    'americas', 'bz', 'Belize', 'English', 'Dollar (BZD)', 'Dec–May',
    'Barrier reef blue holes and jungle Maya temple pyramids.',
    [
      ['bze', 'Caye Caulker', 17.74, -88.03, 'The Split Coral Channel', 'Sandy cycle-only island fringed by turquoise reef.', 'Hol Chan Marine Reserve', 'Beach', 'Clear barrier reef gardens alive with eagle rays.', 'Lazy Lizard', 'Chef Kareem BBQ'],
      ['sqe', 'San Ignacio', 17.16, -89.07, 'Xunantunich Jungle Temple', 'Carved limestone pyramid emerging over emerald canopy.', 'Mountain Pine Ridge Falls', 'Nature', 'Thousand-foot river cascades inside pine highlands.', 'Ko-Ox Han Nah', 'Guava Limb'],
    ],
  ],
  [
    'americas', 'cu', 'Cuba', 'Spanish', 'Peso (CUP)', 'Nov–Apr',
    'Vintage boulevards, limestone mogote valleys and Caribbean sands.',
    [
      ['hav', 'Havana', 23.11, -82.37, 'Habana Vieja & Malecón', 'Colonial arcades and seawall sunsets glowing gold.', 'Almacenes San José Craft', 'Market', 'Canvas painters, guayabera tailors and woodcuts.', 'La Guarida', 'El Chanchullero'],
      ['vnl', 'Viñales & Trinidad', 22.62, -83.71, 'Viñales Mogote Valley', 'Sheer green limestone haystacks above red earth farms.', 'Trinidad Cobble Plazas', 'Landmark', 'Pastel tiled cottages echoing live acoustic trovadores.', 'Finca Agroecológica', 'Paladar Sol Ananda'],
    ],
  ],
  [
    'americas', 'dm', 'Dominica', 'English', 'EC Dollar (XCD)', 'Feb–May',
    'Boiling volcanic lakes, black beaches and lush canyon falls.',
    [
      ['dom', 'Roseau', 15.3, -61.39, 'Trafalgar Twin Cascades', 'Steaming sulfur pools below misty rainforest cliffs.', 'Roseau Saturday Market', 'Market', 'Cacao balls, nutmeg and sweet Julie mangoes.', 'Zack’s Table', 'Poz Market'],
      ['pms', 'Portsmouth & Champagne', 15.58, -61.46, 'Champagne Bubbling Reef', 'Volcanic sea vents sending warm bubbles past reef fish.', 'Indian River Mangrove', 'Nature', 'Wooden oar boat gliding beneath buttress-root trees.', 'Lacou River Grill', 'Bush Bar'],
    ],
  ],
  [
    'americas', 'do', 'Dominican Republic', 'Spanish', 'Peso (DOP)', 'Dec–Apr',
    'Cobblestone colonial squares, humpback bays and emerald peaks.',
    [
      ['sdq', 'Santo Domingo', 18.49, -69.93, 'Zona Colonial Cobbles', 'Sun-washed coral stone facades and palm courtyards.', 'Mercado Modelo', 'Market', 'Larimar stone jewellery, cacao and coffee.', 'Jalao', 'Pat’e Palo'],
      ['smn', 'Samaná Peninsula', 19.21, -69.34, 'El Limón Jungle Waterfall', 'Turquoise plunge pool wrapped in steep emerald palms.', 'Playa Rincón Crescent', 'Beach', 'Empty wild palm bay framed by misty green mountains.', 'El Cabito Cliff', 'Cayenas Beach'],
    ],
  ],
  [
    'americas', 'sv', 'El Salvador', 'Spanish', 'Dollar (USD)', 'Nov–Apr',
    'Volcanic crater lakes, Pacific surf points and indigo mountain towns.',
    [
      ['sal', 'San Salvador & Santa Ana', 13.69, -89.22, 'Santa Ana Volcano Rim', 'Emerald sulfur crater lake perched above coffee slopes.', 'Lake Coatepeque Overlook', 'Nature', 'Deep caldera lake turning electric turquoise cleanly.', 'La Pampa Lake', 'Olocuilta Pupusas'],
      ['tnc', 'El Tunco & Suchitoto', 13.49, -89.38, 'El Tunco Basalt Arch', 'Dark Pacific volcanic sands lit pink by coastal sunsets.', 'Suchitoto Indigo Plazas', 'Landmark', 'Tile-roofed hillside town overlooking Lake Suchitlán.', 'Balancé Beach', 'Casa 1800'],
    ],
  ],
  [
    'americas', 'gd', 'Grenada', 'English', 'EC Dollar (XCD)', 'Jan–May',
    'Nutmeg-scented hills, horseshoe harbours and underwater reefs.',
    [
      ['gnd', "St. George's", 12.06, -61.75, 'Carenage Painted Harbour', 'Steep Georgian hillsides cradling colourful fishing boats.', 'Market Square Spices', 'Market', 'Cinnamon quills, mace, cocoa and nutmeg syrup.', 'BB’s Crabback', 'House of Chocolate'],
      ['gda', 'Grand Anse & Grand Etang', 12.02, -61.76, 'Grand Anse Calm Curve', 'Powdery golden cove lined with almond shade trees.', 'Grand Etang Crater Lake', 'Nature', 'Cloud-forest trail circling mist-filled volcanic crater.', 'Umbrellas Beach', 'Belmont Estate'],
    ],
  ],
  [
    'americas', 'gy', 'Guyana', 'English', 'Dollar (GYD)', 'Feb–Apr',
    'Mighty Kaieteur Falls and pristine Amazonian canopy.',
    [
      ['geo', 'Georgetown', 6.8, -58.16, 'St. George’s Timber Spire', 'Soaring whitewashed wooden hall along shady canals.', 'Stabroek Riverfront', 'Market', 'Demerara sugar, casareep and tropical citrus.', 'Oasis Cafe', 'Backyard Grill'],
      ['kai', 'Kaieteur & Iwokrama', 5.18, -59.48, 'Kaieteur Sandstone Drop', 'Roaring single-drop jungle cataract in deep emerald gorge.', 'Iwokrama Canopy Walkway', 'Nature', 'Suspension bridge weaving past toucans and orchids.', 'Surama Eco Table', 'Forest Pepperpot'],
    ],
  ],
  [
    'americas', 'ht', 'Haiti', 'French / Creole', 'Gourde (HTG)', 'Nov–Mar',
    'Mountainstone citadels and serene cobalt coves.',
    [
      ['pap', 'Jacmel', 18.23, -72.53, 'Bassin Bleu Waterfalls', 'Stepped turquoise limestone pools hidden inside canyon woods.', 'Iron Balcony Quarter', 'Landmark', 'Pastel wrought-iron porches along warm seafront lanes.', 'Cyvadier Cove', 'Lakou New York'],
      ['chp', 'Cap-Haïtien', 19.76, -72.2, 'Citadelle Laferrière Ridge', 'Massive mountaintop stone fortress in emerald clouds.', 'Labadee Peninsula Bay', 'Beach', 'Lush green headlands sheltering crystal warm water.', 'Boukanye', 'Griot Table'],
    ],
  ],
  [
    'americas', 'hn', 'Honduras', 'Spanish', 'Lempira (HNL)', 'Dec–Apr',
    'Carved Maya stelae and Caribbean barrier reef dive bays.',
    [
      ['rtb', 'Roatán', 16.32, -86.54, 'West Bay Coral Reef', 'Crystal reef shelf swimming distance from pale white sand.', 'Punta Gorda Coast', 'Beach', 'Garifuna seafront drums and coconut-stew kitchens.', 'Creole’s Rotisserie', 'Ibagari Beach'],
      ['cop', 'Copán Ruinas', 14.84, -89.14, 'Copán Carved Stairway', 'Hieroglyphic Maya plazas beneath scarlet macaws.', 'Macaw Mountain Woods', 'Nature', 'Shaded river canyon filled with rescued rainforest birds.', 'Café Welchez', 'Carnitas Nia Lola'],
    ],
  ],
  [
    'americas', 'jm', 'Jamaica', 'English', 'Dollar (JMD)', 'Nov–Apr',
    'Blue Mountain mist trails, limestone falls and emerald coves.',
    [
      ['kin', 'Kingston & Blue Mountains', 18.02, -76.8, 'Blue Mountain Peak Path', 'Coffee terraces climbing cool fern-lined misty summits.', 'Devon House Gardens', 'Landmark', 'Leafy historic courtyard serving spiced rum ice cream.', 'Gloria’s Harbour', 'Scotchies Jerk'],
      ['ocj', 'Ocho Rios & Negril', 18.4, -77.1, 'Dunn’s Limestone Cascades', 'Cool river falls tumbling down stepped limestone onto beach.', 'Negril Seven Mile Curve', 'Beach', 'Golden sunset beach anchored by cliff-top sea caves.', 'Miss T’s Kitchen', 'Rockhouse Cliff'],
    ],
  ],
  [
    'americas', 'kn', 'Saint Kitts and Nevis', 'English', 'EC Dollar (XCD)', 'Dec–Apr',
    'Volcanic green cones, plantation stone mills and quiet bays.',
    [
      ['skb', 'Basseterre', 17.3, -62.72, 'Brimstone Hill Citadel', 'Sweeping basalt fortress looking toward neighboring islands.', 'Friars Bay Peninsula', 'Beach', 'Twin Atlantic and Caribbean coves divided by lush hill.', 'Carambola Beach', 'Sprat Net'],
      ['nev', 'Charlestown (Nevis)', 17.14, -62.63, 'Nevis Peak Cloud Forest', 'Steep mossy trail up a dormant volcanic peak.', 'Pinney’s Palm Beach', 'Beach', 'Gentle coconut shoreline facing golden island sunsets.', 'Sunshine’s Grill', 'Hermitage Garden'],
    ],
  ],
  [
    'americas', 'lc', 'Saint Lucia', 'English', 'EC Dollar (XCD)', 'Dec–May',
    'Twin volcanic Piton spires plunging straight into turquoise bays.',
    [
      ['slu', 'Soufrière & Pitons', 13.86, -61.06, 'Gros Piton Summit Trail', 'Dramatic twin green volcanic peaks rising from the sea.', 'Sugar Beach Saddle Bay', 'Beach', 'White-sand bay nestled between towering green cones.', 'Dasheene Terrace', 'Fond Doux'],
      ['uvf', 'Castries', 14.01, -60.99, 'Pigeon Island Bluff', 'Breezy ocean headland connecting coastal ruins and bays.', 'Castries Saturday Market', 'Market', 'Fresh plantains, nutmeg, green figs and hot bakes.', 'Naked Fisherman', 'Harbour Bouyon'],
    ],
  ],
  [
    'americas', 'vc', 'Saint Vincent and the Grenadines', 'English', 'EC Dollar (XCD)', 'Dec–May',
    'Sailing archipelago of volcanic ridges and marine turtle reefs.',
    [
      ['svd', 'Kingstown', 13.16, -61.23, 'La Soufrière Crater Rim', 'Rainforest climb opening over swirling crater steam.', 'Montreal Cloud Gardens', 'Nature', 'Cool mountain botanic sanctuary rich in red heliconias.', 'Flow Wine Bar', 'Breadfruit Kitchen'],
      ['bqu', 'Bequia & Tobago Cays', 13.01, -61.23, 'Tobago Cays Horseshoe Reef', 'Uninhabited turquoise sand cays alive with sea turtles.', 'Lower Bay Crescent', 'Beach', 'Laid-back wooden sailing pier along clear blue cove.', 'Mac’s Pizzeria', 'Fig Tree Bay'],
    ],
  ],
  [
    'americas', 'sr', 'Suriname', 'Dutch', 'Dollar (SRD)', 'Feb–Apr',
    'White timber gables along wide tropical rivers and emerald canopy.',
    [
      ['pbm', 'Paramaribo', 5.85, -55.2, 'Wooden Historic Quarter', 'Whitewash timber shutters overlooking the Suriname River.', 'Central Javanese Market', 'Market', 'Indonesian roti, spices and bright river fruit.', 'Blauwgrond Warung', 'De Waag'],
      ['brb', 'Brownsberg', 4.95, -55.18, 'Brownsberg Jungle Plateau', 'Misty forest trail dropping to hidden jungle waterfalls.', 'Brokopondo River Islands', 'Nature', 'Drowned forest lake dotted with wild emerald islands.', 'Riverbank Camp', 'Pom Kitchen'],
    ],
  ],
  [
    'americas', 'tt', 'Trinidad and Tobago', 'English', 'Dollar (TTD)', 'Jan–May',
    'Hummingbird rainforest hills, mangrove swamps and coral Tobago bays.',
    [
      ['pos', 'Port of Spain', 10.66, -61.51, 'Asa Wright Rainforest Valley', 'Verdant Northern Range home to toucans and bellbirds.', 'Queen’s Park Bake & Shark', 'Market', 'Crisp street doubles, tamarind sauce and mango chow.', 'Maracas Bay Hut', 'Veni Mange'],
      ['tab', 'Scarborough (Tobago)', 11.18, -60.74, 'Buccoo Coral Reef & Nylon Pool', 'Warm chest-deep sandbar shimmering in emerald waters.', 'Main Ridge Rain Reserve', 'Nature', 'Oldest protected tropical rainforest reserve.', 'Jemma’s Treehouse', 'Pigeon Point'],
    ],
  ],
  [
    'americas', 'uy', 'Uruguay', 'Spanish', 'Peso (UYU)', 'Nov–Mar',
    'Historic riverfront cobblestone quarters and sunlit Atlantic dunes.',
    [
      ['mvd', 'Montevideo', -34.9, -56.16, 'Ciudad Vieja & Rambla', 'Art Deco stone facades beside endless coastal bike walks.', 'Mercado del Puerto', 'Market', 'Sizzling wood-fired asado grills under iron vaults.', 'El Palenque', 'Jacinto'],
      ['col', 'Colonia & Cabo Polonio', -34.47, -57.84, 'Colonia Cobble Lighthouse', 'Sycamore-shaded cobblestone streets on Rio de la Plata.', 'Cabo Polonio Coastal Dunes', 'Beach', 'Off-grid lighthouse headland ringed by Atlantic dunes.', 'El Drugstore', 'Lo de Edmundo'],
    ],
  ],
  [
    'americas', 'py', 'Paraguay', 'Spanish / Guaraní', 'Guaraní (PYG)', 'May–Sep',
    'Red earth missions, yerba mate verandas and misty woodland falls.',
    [
      ['asu', 'Asunción', -25.26, -57.58, 'Costanera Riverfront', 'Colonial pink tiles along Paraguay Bay sunsets.', 'Loma San Jerónimo', 'Landmark', 'Colourful stepped lanes glowing warm in evening breeze.', 'Bolsi', 'Lido Bar'],
      ['enc', 'Encarnación & Saltos Monday', -27.33, -55.87, 'Trinidad Jesuit Sandstone Ruins', 'Carved terracotta arches resting in emerald hills.', 'Saltos del Monday Cascades', 'Nature', 'Roaring triple waterfalls wrapped in sub-tropical ferns.', 'Costanera Grill', 'Chipa House'],
    ],
  ],
  [
    'americas', 've', 'Venezuela', 'Spanish', 'Bolívar (VES)', 'Dec–Apr',
    'Flat-top sandstone tepuis, Caribbean archipelagos and Andean passes.',
    [
      ['ccs', 'Caracas', 10.48, -66.9, 'El Ávila Cable Ridge', 'Lush cloud-forest ridge dividing capital and Caribbean sea.', 'Altamira Cafés', 'Market', 'Arepas, dark Venezuelan cacao and mountain breezes.', 'El Hatillo Kitchen', 'Galipán Terrace'],
      ['cna', 'Canaima & Los Roques', 6.24, -62.85, 'Angel Falls Canyon', 'World’s highest free-falling cascade from Auyán-tepui.', 'Los Roques Coral Lagoon', 'Beach', 'Crystal Caribbean sandbars across dazzling reef flats.', 'Canaima Camp', 'Roques Fisherman'],
    ],
  ],

  // ── Oceania (+8 => 14 total) ──────────────────────────────────────────────
  [
    'oceania', 'ki', 'Kiribati', 'Gilbertese / English', 'Dollar (AUD)', 'May–Oct',
    'Ribbon-thin coral atolls circling vast turquoise Pacific lagoons.',
    [
      ['trw', 'Tarawa', 1.33, 172.98, 'Betio Causeway Shores', 'Coconut groves lining peaceful blue Pacific lagoon curves.', 'Bairiki Fish Landing', 'Market', 'Morning lagoon catch beside woven pandanus mats.', 'Lagoon Breeze', 'Tarawa Grill'],
      ['cxi', 'Kiritimati', 1.87, -157.43, 'Christmas Atoll Flats', 'Endless crystal tidal sandflats teeming with seabirds.', 'Bay of Wrecks Reef', 'Beach', 'Deep cobalt ocean rollers meeting coral-fringed shore.', 'Captain Cook', 'Atoll Table'],
    ],
  ],
  [
    'oceania', 'mh', 'Marshall Islands', 'Marshallese / English', 'Dollar (USD)', 'Dec–Apr',
    'Outrigger canoes skimming clear turquoise coral ring-atolls.',
    [
      ['maj', 'Majuro', 7.09, 171.38, 'Laura Palm Beach Tip', 'Sweeping white sand curve at the edge of Majuro lagoon.', 'Alele Cultural Hall', 'Museum', 'Stick navigation charts and woven pandanus sails.', 'Tide Table', 'Aliang Pier'],
      ['arno', 'Arno Atoll', 7.07, 171.56, 'Longar Reef Point', 'Quiet palm motus reached across bright lagoon waters.', 'Arno Outer Coral Shelf', 'Beach', 'Clean blue snorkelling drop-offs below coconut shade.', 'Motu Hearth', 'Island Tuna'],
    ],
  ],
  [
    'oceania', 'fm', 'Micronesia', 'English / Pohnpeian', 'Dollar (USD)', 'Dec–Apr',
    'Ancient basalt sea canals and lush waterfall jungle peaks.',
    [
      ['pni', 'Pohnpei', 6.96, 158.21, 'Nan Madol Basalt Canals', 'Monumental mangrove canals built from dark basalt logs.', 'Kepirohi Jungle Falls', 'Nature', 'Stepped emerald basalt cascade tucked in lush jungle.', 'Mangrove Bay', 'Cupid’s Cafe'],
      ['yap', 'Yap', 9.52, 138.13, 'Stone Money Pathways', 'Shaded coral-stone trails lined with carved rai discs.', 'Mi’l Channel Manta Reef', 'Beach', 'Clear Pacific channels welcoming gentle manta rays.', 'Manta Ray Table', 'Colonia Pier'],
    ],
  ],
  [
    'oceania', 'nr', 'Nauru', 'Nauruan / English', 'Dollar (AUD)', 'Mar–Oct',
    'Limestone coral pinnacles circling Anibare’s crescent reef bay.',
    [
      ['inu', 'Yaren & Anibare', -0.54, 166.95, 'Anibare Bay Pinnacles', 'Jagged limestone coral pillars rising from coastal surf.', 'Buada Freshwater Lagoon', 'Nature', 'Quiet palm-rimmed inland basin in tropical green.', 'Bayview Bistro', 'Coral Coast Fish'],
      ['mng', 'Command Ridge', -0.53, 166.92, 'Topside Limestone Trail', 'High ridge breezes gazing out across open blue ocean.', 'Boat Harbour Basin', 'Beach', 'Deep clear Pacific channel beside fishing skiffs.', 'Harbour Kitchen', 'Coconut Table'],
    ],
  ],
  [
    'oceania', 'pw', 'Palau', 'Palauan / English', 'Dollar (USD)', 'Nov–Apr',
    'Mushroom-shaped emerald limestone islands floating in sapphire seas.',
    [
      ['ror', 'Koror', 7.34, 134.47, 'Rock Islands Lagoon', 'Hundreds of forested limestone domes curving in turquoise.', 'Belau Heritage Museum', 'Museum', 'Carved bai gables and coral island voyaging stories.', 'Elilai Cliff', 'Drop Off Grill'],
      ['plu2', 'Babeldaob', 7.51, 134.56, 'Ngardmau Forest Falls', 'Wide rushing river veil pouring down green volcanic cliff.', 'Badrulchau Stone Monoliths', 'Landmark', 'Ancient carved basalt rows facing Pacific sunrise ridge.', 'Kramer’s', 'Palau Fruit Bat Soup'],
    ],
  ],
  [
    'oceania', 'sb', 'Solomon Islands', 'English / Pijin', 'Dollar (SBD)', 'May–Oct',
    'Emerald volcanic cones, coral lagoons and rainforest rivers.',
    [
      ['hir', 'Honiara', -9.43, 159.95, 'Mataniko Canyon Falls', 'Twin cascades dropping into mossy volcanic limestone.', 'Central Wharf Market', 'Market', 'Ngali nuts, carved ebony and tropical melons.', 'Breakwater Cafe', 'Point Cruz Grill'],
      ['mny', 'Marovo Lagoon', -8.48, 158.05, 'Marovo Double Barrier Reef', 'Emerald islands dotted inside calm blue saltwater lagoon.', 'Uepi Reef Channel', 'Beach', 'Drift-snorkel clear coral gardens under lush rainforest.', 'Lagoon Bungalow', 'Reef Crab Table'],
    ],
  ],
  [
    'oceania', 'to', 'Tonga', 'Tongan / English', 'Paʻanga (TOP)', 'May–Oct',
    'Blowhole coral ledges, humpback bays and quiet palm atolls.',
    [
      ['tbu', 'Nukuʻalofa', -21.14, -175.2, 'Mapu a Vaea Blowholes', 'Natural limestone terraces bursting white plumes with swell.', 'Ha’amonga Trilithon', 'Landmark', 'Ancient coral limestone gateway nestled in palm groves.', 'Friends Cafe', 'Talamahu Market'],
      ['vav', 'Vavaʻu', -18.65, -173.98, 'Port of Refuge Harbour', 'Deep sheltered fjord-like coral bay dotted with sails.', 'Swallows’ Sea Cave', 'Beach', 'Sunlit blue grotto glowing electric cobalt underwater.', 'Bellavista Cafe', 'Neiafu Ota Ika'],
    ],
  ],
  [
    'oceania', 'tv', 'Tuvalu', 'Tuvaluan / English', 'Dollar (AUD)', 'May–Oct',
    'Serene coral-ribbon atolls where ocean and lagoon sit steps apart.',
    [
      ['fun', 'Funafuti', -8.52, 179.2, 'Funafuti Conservation Reef', 'Uninhabited coral islets sparkling along outer reef.', 'Vaiaku Palm Lagoon', 'Beach', 'Tranquil evening tide sweeping gently past coconut shore.', 'Filamona Kitchen', 'Lagoon Sashimi'],
      ['nmq', 'Nanumea', -5.68, 176.12, 'Nanumea Coral Spit', 'Clean white reef shoreline curving into vast blue ocean.', 'Falekaupule Village Green', 'Landmark', 'Open thatched community hall shaded by breadfruit trees.', 'Atoll Breeze', 'Pulaka Hearth'],
    ],
  ],
];

export const WORLD_EXPANSION: CountryExpansionEntry[] = COMPACT_COUNTRIES.map(
  ([cont, id, name, lang, cur, season, blurb, cities]) => ({
    cont,
    id,
    name,
    lang,
    cur,
    season,
    blurb,
    cities: cities.map(
      ([
        cityId,
        cityName,
        lat,
        lng,
        landmark,
        landmarkBlurb,
        natureOrMarket,
        natureCat,
        natureBlurb,
        dish1,
        dish2,
      ]) => ({
        id: cityId,
        name: cityName,
        coords: [lat, lng] as const,
        places: [
          [`${cityId}1`, landmark, 'Landmark', landmarkBlurb] as const,
          [`${cityId}2`, natureOrMarket, natureCat, natureBlurb] as const,
        ],
        eats: [
          [dish1, 'Local Kitchen', '€€'] as const,
          [dish2, 'Traditional', '€'] as const,
        ],
      })
    ),
  })
);
