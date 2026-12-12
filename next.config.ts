import type { NextConfig } from 'next';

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
};

export default nextConfig;
