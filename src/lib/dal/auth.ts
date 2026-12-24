import 'server-only';

import { cache } from 'react';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';
import { NotAuthorisedError } from '@/lib/actions/result';

/* The actor seam.

   Every read and write asks "who is acting?" through here. It resolves the
   Auth.js session to the full user row — the session carries only the stable id
   and role, so the row supplies the name/initials and the currently-stored role
   rather than a claim that may have gone stale in the token.

   Cached per request (React `cache`) so calling it in a layout, a page and an
   action within one request parses the cookie and hits the row once. The cache
   is request-scoped, not cross-request, so it never leaks one user into
   another's request. */

export interface Actor {
  id: string;
  name: string;
  initials: string;
  email: string;
  home: string | null;
  /** traveller | organizer | admin */
  role: string;
  avatarUrl?: string | null;
  bio?: string | null;
}

/** The signed-in user, or null when there is no valid session. */
export const getSessionUser = cache(async (): Promise<Actor | null> => {
  /* Imported lazily so that merely importing the DAL does not pull in next-auth
     (which reaches for next/server) — that breaks unit tests that mock this
     module, and keeps auth off the import path until a session is actually read. */
  const { auth } = await import('@/auth');
  const session = await auth();
  if (!session?.user?.id) return null;

  const row = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    columns: {
      id: true,
      name: true,
      initials: true,
      email: true,
      home: true,
      role: true,
      avatarUrl: true,
      bio: true,
    },
  });
  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    initials: row.initials,
    email: row.email,
    home: row.home,
    role: row.role,
    avatarUrl: row.avatarUrl ?? null,
    bio: row.bio ?? null,
  };
});

/** The signed-in user, or a NotAuthorised throw — for anything that requires one. */
export async function getCurrentUser(): Promise<Actor> {
  const user = await getSessionUser();
  if (!user) throw new NotAuthorisedError();
  return user;
}

/** Throws unless the actor is an organizer of this trip. */
export async function assertTripOrganizer(actor: Actor, tripId: string): Promise<void> {
  const membership = await db.query.groupMembers.findFirst({
    where: (m, { and, eq: e }) =>
      and(e(m.tripId, tripId), e(m.userId, actor.id), e(m.role, 'organizer')),
  });

  if (!membership && actor.role !== 'admin') {
    throw new NotAuthorisedError();
  }
}

/** Throws unless the actor is a confirmed member of this trip. */
export async function assertTripMember(actor: Actor, tripId: string): Promise<void> {
  const membership = await db.query.groupMembers.findFirst({
    where: (m, { and, eq: e }) => and(e(m.tripId, tripId), e(m.userId, actor.id)),
  });

  if (!membership && actor.role !== 'admin') {
    throw new NotAuthorisedError();
  }
}

/** Throws unless the actor is a platform admin. */
export function assertAdmin(actor: Actor): void {
  if (actor.role !== 'admin') {
    throw new NotAuthorisedError();
  }
}
