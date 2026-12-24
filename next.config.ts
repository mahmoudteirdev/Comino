import type { NextConfig } from 'next';

const CSP_REPORT_ONLY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://vercel.live https://accounts.google.com",
  "style-src 'self' 'unsafe-inline' https://vercel.live",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com https://*.r2.dev https://*.amazonaws.com https://lh3.googleusercontent.com https://*.wikimedia.org https://*.tile.openstreetmap.org https://*.basemaps.cartocdn.com https://vercel.live https://vercel.com",
  "font-src 'self' data: https://vercel.live https://assets.vercel.com",
  "connect-src 'self' https://*.public.blob.vercel-storage.com https://vercel.live wss://ws-us3.pusher.com https://*.tile.openstreetmap.org https://*.basemaps.cartocdn.com https://ai-gateway.vercel.sh",
  "media-src 'self' blob: https://*.public.blob.vercel-storage.com https://*.r2.dev https://*.amazonaws.com",
  "frame-src 'self' https://accounts.google.com https://vercel.live",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com",
  "frame-ancestors 'self'",
].join('; ');

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy-Report-Only', value: CSP_REPORT_ONLY },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
];

const nextConfig: NextConfig = {
  /* The E2E suite builds into its own directory so it cannot collide with a dev
     server writing .next at the same time — a half-written
     .next/dev/types/routes.d.ts fails the production typecheck. Set by
     playwright.config.ts. */
  distDir: process.env.NEXT_DIST_DIR || '.next',

  /* cacheComponents turns on `use cache`/cacheTag/cacheLife and, with them,
     Partial Prerendering: every route serves a static shell and streams its
     dynamic holes. */
  cacheComponents: true,

  /* Lets React's <ViewTransition> animate route changes (see TripMorph). */
  experimental: { viewTransition: true },

  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: '**.public.blob.vercel-storage.com' },
      { protocol: 'https', hostname: '**.r2.dev' },
      { protocol: 'https', hostname: '**.amazonaws.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: '**.wikimedia.org' },
    ],
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: SECURITY_HEADERS,
      },
      {
        // File names carry no hash, so a replaced photo must be able to expire.
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      },
    ];
  },
};

export default nextConfig;
