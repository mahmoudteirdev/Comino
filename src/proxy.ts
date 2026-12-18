import { NextResponse } from 'next/server';
import { auth } from '@/auth';

/* Route protection (Next 16 Proxy, the renamed middleware).

   Defence-in-depth for redirect UX only — the authoritative checks live in the
   DAL (getCurrentUser + the assert* guards on every action). This just steers:
   unauthenticated visitors to sign in, and travellers away from the console.
   Bypassing it reaches a Server Component/Action that re-checks and refuses. */

/* Reachable without a session. Everything else requires one. */
const PUBLIC = [
  /^\/login/,
  /^\/signup/,
  /^\/landing/,
  /^\/how-it-works/,
  /^\/discover/,
  /^\/explore/,
  /^\/search/,
  /^\/ngo/,
  /^\/reviews/,
  /^\/trips\/[^/]+\/?$/,
  /^\/admin\/login/,
  /^\/api\/auth/,
  /^\/api\/chat/,
  /^\/apple-icon/,
  /\/opengraph-image$/,
];

export default auth((req) => {
  const { pathname } = req.nextUrl;

  if (pathname === '/' || PUBLIC.some((re) => re.test(pathname))) {
    return NextResponse.next();
  }

  if (!req.auth) {
    return NextResponse.redirect(new URL('/login', req.nextUrl));
  }

  const role = req.auth.user?.role;
  const isConsole = pathname.startsWith('/admin') || pathname.startsWith('/organizer');
  if (isConsole && role !== 'organizer' && role !== 'admin') {
    return NextResponse.redirect(new URL('/discover', req.nextUrl));
  }

  return NextResponse.next();
});

/* Skip static assets and image optimization — a matcher that intercepts those
   would block CSS/JS/fonts and slow every render. */
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico|woff2?|css|js)$).*)',
  ],
};
