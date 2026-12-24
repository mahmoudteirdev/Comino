/* Deterministic resolver from prototype image seeds or uploaded URLs to real
   local photography under /public/images (or cloud-hosted URLs for uploads).

   Replaces all Lorem Picsum placeholder URLs with authentic, topic-matched
   photographs so every trip, route, NGO, impact comparison, avatar, and atlas
   destination renders a real, realistic photo. */

import atlasPhotos from '@/data/atlas-photos.json';

const ATLAS_PHOTO_MAP = atlasPhotos as Record<string, string>;

const EXACT_MAP: Record<string, string> = {
  hero: '/images/hero/coastal-volunteers.jpg',
  turtle: '/images/trips/turtle.jpg',
  annapurna: '/images/trips/annapurna.jpg',
  algarve: '/images/trips/algarve.jpg',
  mekong: '/images/trips/mekong.jpg',
  patagonia: '/images/trips/patagonia.jpg',
  lisbon: '/images/trips/lisbon.jpg',

  routeA: '/images/routes/coastal.jpg',
  routeB: '/images/routes/rainforest.jpg',
  routeC: '/images/routes/highlands.jpg',
  coast: '/images/routes/coastal.jpg',

  before: '/images/impact/before.jpg',
  after: '/images/impact/after.jpg',

  ngo: '/images/ngo/seawatch.jpg',
  seawatch: '/images/ngo/seawatch.jpg',
  'seawatch-ngo': '/images/ngo/seawatch.jpg',
  'cork-coast-trust': '/images/trips/algarve.jpg',
  'himalaya-trails-co': '/images/trips/annapurna.jpg',
  'delta-clean-collective': '/images/trips/mekong.jpg',
  'andes-trail-society': '/images/trips/patagonia.jpg',

  ben: '/images/avatars/ben.jpg',
  dana: '/images/avatars/dana.jpg',
  marta: '/images/avatars/marta.jpg',
  priya: '/images/avatars/priya.jpg',
  sam: '/images/avatars/sam.jpg',

  g1: '/images/gallery/turtle-1.jpg',
  g2: '/images/gallery/turtle-2.jpg',
  g3: '/images/gallery/turtle-3.jpg',
  g4: '/images/gallery/turtle-4.jpg',
  g5: '/images/routes/coastal.jpg',

  rc1: '/images/trips/annapurna.jpg',
  rc2: '/images/atlas/cat-viewpoint.jpg',
  rc3: '/images/trips/patagonia.jpg',

  media0: '/images/gallery/turtle-1.jpg',
  media1: '/images/gallery/turtle-2.jpg',
  media2: '/images/gallery/turtle-3.jpg',
  media3: '/images/gallery/turtle-4.jpg',
  media4: '/images/routes/coastal.jpg',
  media5: '/images/routes/rainforest.jpg',
  media6: '/images/trips/turtle.jpg',
  media7: '/images/hero/coastal-volunteers.jpg',

  'cont-americas': '/images/atlas/americas.jpg',
  'cont-europe': '/images/atlas/europe.jpg',
  'cont-asia': '/images/atlas/asia.jpg',
  'cont-africa': '/images/atlas/africa.jpg',
  'cont-oceania': '/images/atlas/oceania.jpg',
  'cont-middleeast': '/images/atlas/middleeast.jpg',

  // Country photos downloaded in /public/images/atlas
  'ctry-cr': '/images/atlas/ctry-cr.jpg',
  'ctry-cl': '/images/atlas/ctry-cl.jpg',
  'ctry-pe': '/images/atlas/ctry-pe.jpg',
  'ctry-mx': '/images/atlas/ctry-mx.jpg',
  'ctry-br': '/images/atlas/ctry-br.jpg',
  'ctry-pt': '/images/atlas/ctry-pt.jpg',
  'ctry-ps': '/images/atlas/ctry-ps.jpg',
  'ctry-is': '/images/atlas/ctry-is.jpg',
  'ctry-es': '/images/atlas/ctry-es.jpg',
  'ctry-it': '/images/atlas/ctry-it.jpg',
  'ctry-gr': '/images/atlas/ctry-gr.jpg',
  'ctry-np': '/images/atlas/ctry-np.jpg',
  'ctry-vn': '/images/atlas/ctry-vn.jpg',
  'ctry-jp': '/images/atlas/ctry-jp.jpg',
  'ctry-ke': '/images/atlas/ctry-ke.jpg',
  'ctry-ma': '/images/atlas/ctry-ma.jpg',
  'ctry-nz': '/images/atlas/ctry-nz.jpg',
  'ctry-jo': '/images/atlas/ctry-jo.jpg',

  // Featured city mappings
  'city-sj': '/images/atlas/cat-market.jpg',
  'city-tort': '/images/ngo/seawatch.jpg',
  'city-cah': '/images/atlas/cat-beach.jpg',
  'city-stgo': '/images/atlas/americas.jpg',
  'city-tdp': '/images/trips/patagonia.jpg',
  'city-cus': '/images/atlas/americas.jpg',
  'city-lim': '/images/atlas/ctry-pe.jpg',
  'city-cdmx': '/images/atlas/ctry-mx.jpg',
  'city-oax': '/images/atlas/ctry-mx.jpg',
  'city-rio': '/images/atlas/ctry-br.jpg',
  'city-man': '/images/atlas/cat-nature.jpg',
  'city-lis': '/images/trips/lisbon.jpg',
  'city-faro': '/images/trips/algarve.jpg',
  'city-rvk': '/images/atlas/ctry-is.jpg',
  'city-vik': '/images/atlas/ctry-is.jpg',
  'city-bcn': '/images/atlas/ctry-es.jpg',
  'city-grx': '/images/atlas/ctry-es.jpg',
  'city-rom': '/images/atlas/ctry-it.jpg',
  'city-nap': '/images/atlas/ctry-it.jpg',
  'city-ath': '/images/atlas/ctry-gr.jpg',
  'city-san': '/images/atlas/ctry-gr.jpg',
  'city-ktm': '/images/trips/annapurna.jpg',
  'city-pkr': '/images/atlas/ctry-np.jpg',
  'city-han': '/images/atlas/ctry-vn.jpg',
  'city-hoi': '/images/atlas/asia.jpg',
  'city-tok': '/images/atlas/ctry-jp.jpg',
  'city-kyo': '/images/atlas/ctry-jp.jpg',
  'city-jrs': '/images/atlas/city-jrs.jpg',
  'city-bth': '/images/atlas/city-bth.jpg',
  'city-ram': '/images/atlas/city-ram.jpg',
  'city-nab': '/images/atlas/city-nab.jpg',
  'city-heb': '/images/atlas/city-heb.jpg',
  'city-jrh': '/images/atlas/city-jrh.jpg',
  'city-gza': '/images/atlas/city-gza.jpg',
};

const CATEGORY_MAP: Record<string, string> = {
  Beach: '/images/atlas/cat-beach.jpg',
  Market: '/images/atlas/cat-market.jpg',
  Nature: '/images/atlas/cat-nature.jpg',
  Landmark: '/images/atlas/cat-landmark.jpg',
  Viewpoint: '/images/atlas/cat-viewpoint.jpg',
  Museum: '/images/atlas/cat-museum.jpg',
};

const SCENIC_POOL = [
  '/images/atlas/cat-landmark.jpg',
  '/images/atlas/cat-nature.jpg',
  '/images/atlas/cat-viewpoint.jpg',
  '/images/atlas/cat-beach.jpg',
  '/images/atlas/cat-market.jpg',
  '/images/atlas/cat-museum.jpg',
  '/images/routes/coastal.jpg',
  '/images/routes/rainforest.jpg',
  '/images/routes/highlands.jpg',
  '/images/atlas/europe.jpg',
  '/images/atlas/asia.jpg',
  '/images/atlas/americas.jpg',
  '/images/atlas/africa.jpg',
  '/images/atlas/oceania.jpg',
  '/images/atlas/middleeast.jpg',
  '/images/atlas/ctry-gr.jpg',
  '/images/atlas/ctry-it.jpg',
  '/images/atlas/ctry-is.jpg',
  '/images/atlas/ctry-jo.jpg',
  '/images/atlas/ctry-ma.jpg',
  '/images/atlas/ctry-es.jpg',
  '/images/atlas/ctry-cl.jpg',
  '/images/atlas/ctry-nz.jpg',
];

const GALLERY_POOL = [
  '/images/gallery/turtle-1.jpg',
  '/images/gallery/turtle-2.jpg',
  '/images/gallery/turtle-3.jpg',
  '/images/gallery/turtle-4.jpg',
  '/images/routes/coastal.jpg',
  '/images/routes/rainforest.jpg',
];

function hashPick(key: string, pool: string[]): string {
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) >>> 0;
  }
  return pool[h % pool.length]!;
}

/** Resolve an image seed, category hint, or stored URL to a real photo path/URL. */
export function resolvePhotoUrl(seedOrUrl: string, category?: string): string {
  if (!seedOrUrl) return '/images/hero/coastal-volunteers.jpg';
  const picsumMatch = seedOrUrl.match(/picsum\.photos\/seed\/([^/]+)/i);
  const key = picsumMatch ? picsumMatch[1]! : seedOrUrl;

  if (
    !picsumMatch &&
    !/picsum\.photos/i.test(seedOrUrl) &&
    (seedOrUrl.startsWith('/') ||
      seedOrUrl.startsWith('http://') ||
      seedOrUrl.startsWith('https://') ||
      seedOrUrl.startsWith('data:'))
  ) {
    return seedOrUrl;
  }

  if (EXACT_MAP[key]) return EXACT_MAP[key]!;
  if (ATLAS_PHOTO_MAP[key]) return ATLAS_PHOTO_MAP[key]!;
  if (key.startsWith('poi-')) return hashPick(key, SCENIC_POOL);
  if (category && CATEGORY_MAP[category]) return CATEGORY_MAP[category]!;
  if (key.startsWith('rest-')) return '/images/atlas/cat-restaurant.jpg';
  if (key.startsWith('r-')) return hashPick(key, GALLERY_POOL);
  if (key.startsWith('city-') || key.startsWith('ctry-')) {
    return hashPick(key, SCENIC_POOL);
  }

  return hashPick(key, SCENIC_POOL);
}

/** The AVIF copy stored beside each bundled JPG; undefined for uploads and remote photos. */
export function avifCopy(url: string): string | undefined {
  return /^\/images\/.+\.jpg$/.test(url) ? url.replace(/\.jpg$/, '.avif') : undefined;
}

/** Real photography helper replacing the prototype's picsum.photos helper. */
export function img(seed: string, _w = 640, _h = 440, category?: string): string {
  void _w;
  void _h;
  return resolvePhotoUrl(seed, category);
}

/** Per-trip curated 5-photo gallery (main + 4 tiles) with real photography. */
export function tripGallery(tripId: string): string[] {
  const galleries: Record<string, string[]> = {
    turtle: [
      '/images/trips/turtle.jpg',
      '/images/gallery/turtle-1.jpg',
      '/images/gallery/turtle-3.jpg',
      '/images/routes/coastal.jpg',
      '/images/gallery/turtle-4.jpg',
    ],
    annapurna: [
      '/images/trips/annapurna.jpg',
      '/images/atlas/ctry-np.jpg',
      '/images/atlas/cat-viewpoint.jpg',
      '/images/trips/patagonia.jpg',
      '/images/atlas/asia.jpg',
    ],
    algarve: [
      '/images/trips/algarve.jpg',
      '/images/impact/after.jpg',
      '/images/atlas/ctry-pt.jpg',
      '/images/atlas/cat-nature.jpg',
      '/images/atlas/cat-beach.jpg',
    ],
    mekong: [
      '/images/trips/mekong.jpg',
      '/images/atlas/asia.jpg',
      '/images/atlas/ctry-vn.jpg',
      '/images/atlas/cat-market.jpg',
      '/images/atlas/cat-nature.jpg',
    ],
    patagonia: [
      '/images/trips/patagonia.jpg',
      '/images/atlas/ctry-cl.jpg',
      '/images/atlas/cat-viewpoint.jpg',
      '/images/atlas/americas.jpg',
      '/images/routes/highlands.jpg',
    ],
    lisbon: [
      '/images/trips/lisbon.jpg',
      '/images/atlas/europe.jpg',
      '/images/atlas/cat-landmark.jpg',
      '/images/atlas/cat-restaurant.jpg',
      '/images/atlas/ctry-pt.jpg',
    ],
  };

  return galleries[tripId] ?? [
    resolvePhotoUrl(tripId),
    '/images/hero/coastal-volunteers.jpg',
    '/images/routes/coastal.jpg',
    '/images/atlas/cat-nature.jpg',
    '/images/atlas/cat-viewpoint.jpg',
  ];
}
