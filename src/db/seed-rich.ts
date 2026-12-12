/* Destination-accurate details, itineraries, stops, routes, docs and media
   for all seeded trips so no trip falls back to Costa Rica copy. */

export const TRIP_COORDS_AND_DATES: Record<
  string,
  { lat: number; lng: number; startsOn: Date; endsOn: Date }
> = {
  turtle: {
    lat: 10.54,
    lng: -83.5,
    startsOn: new Date('2027-08-12T09:00:00Z'),
    endsOn: new Date('2027-08-26T18:00:00Z'),
  },
  annapurna: {
    lat: 28.6,
    lng: 83.8,
    startsOn: new Date('2027-10-03T06:00:00Z'),
    endsOn: new Date('2027-10-17T18:00:00Z'),
  },
  algarve: {
    lat: 37.1,
    lng: -8.2,
    startsOn: new Date('2027-05-03T09:00:00Z'),
    endsOn: new Date('2027-05-15T18:00:00Z'),
  },
  mekong: {
    lat: 10.0,
    lng: 105.8,
    startsOn: new Date('2027-06-14T08:00:00Z'),
    endsOn: new Date('2027-06-24T18:00:00Z'),
  },
  patagonia: {
    lat: -51.0,
    lng: -73.0,
    startsOn: new Date('2027-11-10T08:00:00Z'),
    endsOn: new Date('2027-11-22T18:00:00Z'),
  },
  lisbon: {
    lat: 38.72,
    lng: -9.14,
    startsOn: new Date('2027-07-05T09:00:00Z'),
    endsOn: new Date('2027-07-19T18:00:00Z'),
  },
};

export const EXTRA_TRIP_DETAILS: Record<
  string,
  {
    about1: string;
    about2: string;
    datesLabel: string;
    costLabel: string;
    effortLabel: string;
    agesLabel: string;
    summary: { day: string; title: string; body: string }[];
    stops: { n: string; name: string; days: string; note: string; lat: number; lng: number }[];
    routes: { id: string; name: string; meta: string; desc: string; imgSeed: string }[];
  }
> = {
  annapurna: {
    about1:
      'Spend fourteen days crossing the high Himalayan passes of the Annapurna massif alongside certified Nepali mountain guides and village conservation hosts. Days follow stone mule trails from subtropical terraces up to Thorong La.',
    about2:
      'Small-group pacing includes dedicated acclimatisation days in Manang, tea-house stays run by local families, and trail maintenance support along the lower valley.',
    datesLabel: 'Oct 3 – 17 · 14 days',
    costLabel: '€1,200',
    effortLabel: 'Challenging',
    agesLabel: '20+ · high-altitude fitness required',
    summary: [
      { day: 'Day 1–2', title: 'Kathmandu to Besisahar', body: 'Gear check, TIMS permits, and mountain road transfer to the trailhead.' },
      { day: 'Day 3–9', title: 'Manang & Thorong La', body: 'Gradual climb through pine forests, acclimatisation hike, and crossing the 5,416 m pass.' },
      { day: 'Day 10–14', title: 'Muktinath to Pokhara', body: 'Descent into Mustang valley, hot springs in Tatopani, and celebratory lakeside dinner.' },
    ],
    stops: [
      { n: '1', name: 'Kathmandu', days: 'Day 1', note: 'Orientation and permit briefing.', lat: 27.7172, lng: 85.324 },
      { n: '2', name: 'Manang', days: 'Day 5–7', note: 'Acclimatisation hikes at 3,540 m.', lat: 28.6667, lng: 84.0167 },
      { n: '3', name: 'Pokhara', days: 'Day 13–14', note: 'Lakeside recovery before departure.', lat: 28.2096, lng: 83.9856 },
    ],
    routes: [
      { id: 'annapurna-a', name: 'Classic Thorong La', meta: '14 days · 3 stops', desc: 'Full circuit crossing Thorong La with two acclimatisation days.', imgSeed: 'annapurna' },
      { id: 'annapurna-b', name: 'Tilicho Extension', meta: '16 days · 4 stops', desc: 'Adds high-altitude Tilicho Lake detour before the pass.', imgSeed: 'ctry-np' },
    ],
  },
  algarve: {
    about1:
      'Join Cork Coast Trust in the Monchique hills to restore native cork oak and strawberry-tree woodlands scarred by summer wildfires. Mornings focus on sapling planting, mulching, and erosion barriers.',
    about2:
      'Afternoons leave time for coastal walks near Lagos, shared farm-to-table dinners, and workshops on Mediterranean fire resilience.',
    datesLabel: 'May 3 – 15 · 12 days',
    costLabel: '€380',
    effortLabel: 'Easy',
    agesLabel: 'All ages · family & senior friendly',
    summary: [
      { day: 'Day 1', title: 'Arrive in Faro', body: 'Transfer to Monchique eco-guesthouse and forestry orientation.' },
      { day: 'Day 2–9', title: 'Monchique planting', body: 'Morning tree planting and irrigation trenches with local foresters.' },
      { day: 'Day 10–12', title: 'Sagres & Lagos coast', body: 'Coastal trail walk, kayak caves, and community farewell dinner.' },
    ],
    stops: [
      { n: '1', name: 'Faro', days: 'Day 1', note: 'Arrival and group welcome.', lat: 37.0194, lng: -7.9304 },
      { n: '2', name: 'Monchique', days: 'Day 2–9', note: 'Reforestation basecamp.', lat: 37.319, lng: -8.555 },
      { n: '3', name: 'Lagos', days: 'Day 10–12', note: 'Coastal wind-down.', lat: 37.1028, lng: -8.673 },
    ],
    routes: [
      { id: 'algarve-a', name: 'Monchique Ridge', meta: '12 days · 3 stops', desc: 'Focuses on upper watershed cork oak plots.', imgSeed: 'algarve' },
      { id: 'algarve-b', name: 'Coast & Valley', meta: '12 days · 3 stops', desc: 'Pairs lower valley planting with coastal dune restoration.', imgSeed: 'ctry-pt' },
    ],
  },
  mekong: {
    about1:
      'Work alongside riverfront families in Can Tho and Ben Tre to intercept plastic waste in Mekong tributaries, sort recyclables with local cooperatives, and install bamboo river booms.',
    about2:
      'Travel by traditional wooden boat through coconut canals, share meals with homestay hosts, and visit floating markets at dawn.',
    datesLabel: 'Jun 14 – 24 · 10 days',
    costLabel: '€520',
    effortLabel: 'Easy',
    agesLabel: '18+ · comfortable on boats',
    summary: [
      { day: 'Day 1', title: 'Ho Chi Minh to Can Tho', body: 'Meet the Delta Clean Collective and river safety briefing.' },
      { day: 'Day 2–7', title: 'Canal cleanups & booms', body: 'Morning boat recovery shifts and afternoon sorting workshops.' },
      { day: 'Day 8–10', title: 'Ben Tre & Hoi An link', body: 'Coconut-craft cooperative visit and delta sunset cruise.' },
    ],
    stops: [
      { n: '1', name: 'Can Tho', days: 'Day 1–6', note: 'Floating market & river boom base.', lat: 10.0452, lng: 105.7469 },
      { n: '2', name: 'Ben Tre', days: 'Day 7–10', note: 'Coconut canal restoration.', lat: 10.2434, lng: 106.3756 },
    ],
    routes: [
      { id: 'mekong-a', name: 'Delta Canals', meta: '10 days · 2 stops', desc: 'Boat-based cleanup through Can Tho and Ben Tre.', imgSeed: 'mekong' },
    ],
  },
  patagonia: {
    about1:
      'Partner with park rangers in Torres del Paine to stabilize eroded alpine footpaths, build timber water-bars, and maintain backcountry signage ahead of the southern summer.',
    about2:
      'Expect crisp Patagonian winds, granite spires above turquoise lakes, and rewarding evenings at shared refugios.',
    datesLabel: 'Nov 10 – 22 · 12 days',
    costLabel: '€900',
    effortLabel: 'Challenging',
    agesLabel: '18+ · outdoor stamina required',
    summary: [
      { day: 'Day 1–2', title: 'Puerto Natales', body: 'Tool briefing, weather prep, and transfer into the park.' },
      { day: 'Day 3–9', title: 'Trail crew shifts', body: 'Timber step construction and drainage work near French Valley.' },
      { day: 'Day 10–12', title: 'Grey Glacier & return', body: 'Full-day hike to Grey overlook and celebration dinner.' },
    ],
    stops: [
      { n: '1', name: 'Puerto Natales', days: 'Day 1', note: 'Gear check and briefing.', lat: -51.726, lng: -72.506 },
      { n: '2', name: 'Torres del Paine', days: 'Day 2–11', note: 'Park trail basecamp.', lat: -50.9423, lng: -73.4068 },
    ],
    routes: [
      { id: 'patagonia-a', name: 'French Valley Crew', meta: '12 days · 2 stops', desc: 'Focuses on central W-circuit trail stabilization.', imgSeed: 'patagonia' },
    ],
  },
  lisbon: {
    about1:
      'Support newly arrived families in Lisbon through practical morning English conversation workshops, homework help, and neighborhood orientation walks.',
    about2:
      'Designed for travellers of all ages — evenings and weekends are free to explore Lisbon’s miradouros, tramways, and coastal trains to Cascais.',
    datesLabel: 'Jul 5 – 19 · 14 days',
    costLabel: '€300',
    effortLabel: 'Easy',
    agesLabel: 'All ages · families & seniors welcome',
    summary: [
      { day: 'Day 1', title: 'Lisbon orientation', body: 'Meet the community center teachers and lesson planning.' },
      { day: 'Day 2–10', title: 'Weekday workshops', body: 'Morning conversation tables and afternoon cultural exchanges.' },
      { day: 'Day 11–14', title: 'Sintra & coastal wrap', body: 'Weekend group excursion to Sintra and farewell dinner.' },
    ],
    stops: [
      { n: '1', name: 'Lisbon', days: 'Day 1–14', note: 'Mouraria community center.', lat: 38.7223, lng: -9.1393 },
    ],
    routes: [
      { id: 'lisbon-a', name: 'Mouraria Hub', meta: '14 days · 1 stop', desc: 'Central walkable schedule with weekend Sintra trip.', imgSeed: 'lisbon' },
    ],
  },
};

export const ORG_EXTRA: Record<
  string,
  { mission: string; website: string; emergencyPhone: string; verified: boolean; since: number }
> = {
  'seawatch-ngo': {
    mission:
      'SeaWatch protects leatherback and green turtle nesting sites along Costa Rica’s Caribbean coast. Volunteers power our night patrols and hatchery, while contributions fund local wages, equipment, and year-round monitoring.',
    website: 'https://seawatch.example.org',
    emergencyPhone: '+506 2709 8000',
    verified: true,
    since: 2009,
  },
  'cork-coast-trust': {
    mission:
      'Cork Coast Trust restores native Algarve woodlands and trains rural communities in wildfire resilience.',
    website: 'https://corkcoast.example.org',
    emergencyPhone: '+351 289 000 112',
    verified: true,
    since: 2016,
  },
  'himalaya-trails-co': {
    mission:
      'Himalaya Trails Co. pairs small-group trekking with trail conservation and fair-wage mountain guiding across Nepal.',
    website: 'https://himalayatrails.example.org',
    emergencyPhone: '+977 1 440 0112',
    verified: true,
    since: 2014,
  },
  'delta-clean-collective': {
    mission:
      'Delta Clean Collective partners with Mekong riverfront villages to intercept plastic waste and build circular recycling hubs.',
    website: 'https://deltaclean.example.org',
    emergencyPhone: '+84 292 000 113',
    verified: false,
    since: 2021,
  },
  'andes-trail-society': {
    mission:
      'Andes Trail Society trains volunteer trail crews to protect fragile Patagonian ecosystems and alpine footpaths.',
    website: 'https://andestrail.example.org',
    emergencyPhone: '+56 61 200 133',
    verified: true,
    since: 2017,
  },
};

export const DOC_CONTENT: Record<string, string> = {
  'Packing list.pdf':
    'CAMINO TRIP BRIEFING — PACKING CHECKLIST\n\n• Passport + 2 photocopies\n• Valid travel & medical evacuation insurance\n• Red-filter headlamp (required for night shifts)\n• Reef-safe sunscreen & insect repellent\n• Quick-dry breathable layers and rain shell\n• Refillable 1L water bottle and dry bag',
  'Safety briefing.pdf':
    'CAMINO SAFETY BRIEFING\n\n1. Always work in pairs or guided groups during night shifts and trail work.\n2. Carry your local coordinator number and use the in-app SOS hold button in an emergency.\n3. Follow wildlife distance rules (no white flashlights near nesting turtles).\n4. Stay hydrated and check in daily via Live Mode.',
  'Insurance requirements.pdf':
    'INSURANCE REQUIREMENTS\n\nEvery traveller must carry medical coverage of at least €100,000 including emergency evacuation and outdoor volunteer activities for the full dates of travel.',
  'Route map & stops.pdf':
    'ROUTE & STOPS OVERVIEW\n\nConfirmed stops, meeting times, and transfer instructions are kept live inside your Group Space Map and Itinerary tabs.',
};
