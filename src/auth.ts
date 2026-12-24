import 'server-only';

import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { notifications, userPreferences, users } from '@/db/schema';
import { sendAfterResponse, sendWelcomeEmail } from '@/lib/email';

/* Auth.js v5 configuration.

   Supports email/password (Credentials with bcrypt) and Google OAuth.
   JWT sessions carry only the Postgres UUID (`id`) and `role` — never provider
   subject IDs — so downstream DAL queries against uuid columns work identically. */

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CT';
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

function makeReferralCode(name: string): string {
  const clean =
    name
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '')
      .slice(0, 6) || 'CAMINO';
  return `${clean}-${randomBytes(2).toString('hex').toUpperCase()}`;
}

export const googleOAuthEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
);

const providers = [
  ...(googleOAuthEnabled
    ? [
        Google({
          clientId: process.env.AUTH_GOOGLE_ID!,
          clientSecret: process.env.AUTH_GOOGLE_SECRET!,
        }),
      ]
    : []),
  Credentials({
    credentials: { email: {}, password: {} },
    authorize: async (raw) => {
      const parsed = credentialsSchema.safeParse(raw);
      if (!parsed.success) return null;
      const { email, password } = parsed.data;

      const user = await db.query.users.findFirst({ where: eq(users.email, email) });
      // Same failure for a missing user and a wrong password — no enumeration.
      if (!user?.passwordHash || user.status !== 'active') return null;

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) return null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    },
  }),
];

async function findOrCreateGoogleUser(input: {
  email: string;
  name: string;
  image?: string | null;
}) {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await db.query.users.findFirst({
    where: eq(users.email, normalizedEmail),
  });

  if (existing) {
    if (existing.status !== 'active') return null;
    if (!existing.avatarUrl && input.image) {
      await db
        .update(users)
        .set({ avatarUrl: input.image })
        .where(eq(users.id, existing.id));
    }
    return existing;
  }

  let invitedBy: string | null = null;
  try {
    const cookieStore = await cookies();
    const rawRef = cookieStore.get('camino_ref')?.value;
    if (rawRef) invitedBy = rawRef.trim().toUpperCase();
  } catch {
    // Request cookies unavailable outside HTTP context.
  }

  const referrer = invitedBy
    ? await db.query.users.findFirst({ where: eq(users.referralCode, invitedBy) })
    : null;
  const displayName = input.name.trim() || normalizedEmail.split('@')[0] || 'Traveller';
  const ownReferralCode = makeReferralCode(displayName);

  const created = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(users)
      .values({
        name: displayName,
        email: normalizedEmail,
        initials: initialsOf(displayName),
        avatarUrl: input.image ?? null,
        role: 'traveller',
        passwordHash: null,
        referralCode: ownReferralCode,
        referredByCode: referrer?.referralCode ?? null,
        status: 'active',
      })
      .returning();

    await tx.insert(userPreferences).values({
      userId: row.id,
      interests: [],
    });

    await tx.insert(notifications).values({
      userId: row.id,
      kind: 'system',
      title: 'Welcome to Camino',
      body: 'Explore open volunteer and adventure trips, save destinations in the Atlas, and join a small group.',
    });

    if (referrer) {
      await tx.insert(notifications).values({
        userId: referrer.id,
        kind: 'system',
        title: `${displayName} joined via your invite`,
        body: 'Thanks for inviting a friend to Camino! You can view your referrals in your profile.',
      });
    }

    return row;
  });

  sendAfterResponse(() => sendWelcomeEmail(normalizedEmail, displayName, ownReferralCode));
  return created;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: 'jwt' },
  trustHost: true,
  pages: { signIn: '/login' },
  providers,
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== 'google') return true;
      const email = user.email ?? (typeof profile?.email === 'string' ? profile.email : null);
      if (!email) return false;
      if (profile && 'email_verified' in profile && profile.email_verified === false) {
        return false;
      }

      const dbUser = await findOrCreateGoogleUser({
        email,
        name: user.name ?? (typeof profile?.name === 'string' ? profile.name : 'Traveller'),
        image: user.image ?? null,
      });
      if (!dbUser) return false;

      user.id = dbUser.id;
      user.role = dbUser.role;
      user.name = dbUser.name;
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role ?? 'traveller';
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = (token.role as string) || 'traveller';
      return session;
    },
  },
});
