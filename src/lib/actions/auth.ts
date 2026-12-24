'use server';

import { randomBytes, createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { AuthError } from 'next-auth';
import { signIn, signOut } from '@/auth';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { getCurrentUser } from '@/lib/dal/auth';
import { verifyHumanRequest } from '@/lib/bot-guard';
import { sendAfterResponse, sendPasswordResetEmail, sendWelcomeEmail } from '@/lib/email';
import { routes } from '@/lib/routes';
import { changePasswordSchema, registerUserSchema, resetPasswordSchema } from '@/lib/schemas';
import { ActionError, fromZodError, guard, ok, type ActionResult } from './result';

export type SignInState = { error?: string } | null;

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CT';
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

/* Credentials sign-in. On success Auth.js throws a redirect (which must
   propagate); on a bad credential it throws AuthError, which we turn into one
   generic message — never revealing whether the email or the password was
   wrong. */
export async function signInWithCredentials(
  _prev: SignInState,
  formData: FormData
): Promise<SignInState> {
  /* Where to land after sign-in. Only an internal, single-slash path is honoured
     — never an attacker-supplied absolute or protocol-relative URL. */
  const rawNext = String(formData.get('redirectTo') ?? '');
  const redirectTo = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : routes.discover;

  try {
    await signIn('credentials', {
      email: formData.get('email'),
      password: formData.get('password'),
      redirectTo,
    });
    return null;
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Invalid email or password.' };
    }
    // A redirect (or any non-auth error) must propagate.
    throw error;
  }
}

export async function signOutAction(): Promise<void> {
  await signOut({ redirectTo: routes.login });
}

export async function registerUser(input: unknown): Promise<ActionResult<{ userId: string }>> {
  return guard(async () => {
    const botCheck = await verifyHumanRequest();
    if (!botCheck.allowed) {
      throw new ActionError(botCheck.reason ?? 'Request blocked');
    }

    const parsed = registerUserSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { name, email, password, home, interests, ageBand, tripType, referralCode } = parsed.data;
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await db.query.users.findFirst({
      where: eq(schema.users.email, normalizedEmail),
    });
    if (existing) {
      throw new ActionError('An account with that email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const initials = initialsOf(name);
    const cleanRef =
      name
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '')
        .slice(0, 6) || 'CAMINO';
    const ownReferralCode = `${cleanRef}-${randomBytes(2).toString('hex').toUpperCase()}`;
    const invitedBy = referralCode?.trim().toUpperCase() || null;

    const referrer = invitedBy
      ? await db.query.users.findFirst({ where: eq(schema.users.referralCode, invitedBy) })
      : null;

    const userId = await db.transaction(async (tx) => {
      const [user] = await tx
        .insert(schema.users)
        .values({
          name: name.trim(),
          email: normalizedEmail,
          initials,
          home: home?.trim() || null,
          role: 'traveller',
          passwordHash,
          referralCode: ownReferralCode,
          referredByCode: referrer?.referralCode ?? null,
          status: 'active',
        })
        .returning({ id: schema.users.id });

      await tx.insert(schema.userPreferences).values({
        userId: user.id,
        interests: interests ?? [],
        ageBand: ageBand ?? null,
        tripType: tripType ?? null,
      });

      await tx.insert(schema.notifications).values({
        userId: user.id,
        kind: 'system',
        title: 'Welcome to Camino',
        body: 'Browse open trips, save favourites in the Atlas, and request to join a small group.',
      });

      if (referrer) {
        await tx.insert(schema.notifications).values({
          userId: referrer.id,
          kind: 'system',
          title: `${name.trim()} joined via your invite`,
          body: 'Thanks for inviting a friend to Camino! You can view your referrals in your profile.',
        });
      }

      return user.id;
    });

    sendAfterResponse(() => sendWelcomeEmail(normalizedEmail, name.trim(), ownReferralCode));

    return ok({ userId });
  });
}

export async function changePassword(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const actor = await getCurrentUser();
    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);

    const user = await db.query.users.findFirst({ where: eq(schema.users.id, actor.id) });
    if (!user?.passwordHash) {
      throw new ActionError('Password login is not enabled for this account');
    }

    const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
    if (!valid) {
      throw new ActionError('Current password is incorrect');
    }

    const nextHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await db
      .update(schema.users)
      .set({ passwordHash: nextHash })
      .where(eq(schema.users.id, actor.id));

    return ok();
  });
}

export async function requestPasswordReset(email: string): Promise<ActionResult<{ issued: boolean }>> {
  return guard(async () => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) throw new ActionError('Enter your email address');

    const user = await db.query.users.findFirst({ where: eq(schema.users.email, normalized) });
    if (user) {
      const rawToken = randomBytes(24).toString('hex');
      const tokenHash = createHash('sha256').update(rawToken).digest('hex');
      await db.insert(schema.passwordResetTokens).values({
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      });
      sendAfterResponse(() => sendPasswordResetEmail(normalized, user.name, rawToken));
      if (process.env.NODE_ENV !== 'production') {
        console.info(`[auth] password reset token for ${normalized}: ${rawToken}`);
      }
    }
    return ok({ issued: true });
  });
}

export async function resetPasswordWithToken(input: unknown): Promise<ActionResult> {
  return guard(async () => {
    const parsed = resetPasswordSchema.safeParse(input);
    if (!parsed.success) return fromZodError(parsed.error);
    const { token, newPassword } = parsed.data;

    const tokenHash = createHash('sha256').update(token).digest('hex');
    const row = await db.query.passwordResetTokens.findFirst({
      where: and(
        eq(schema.passwordResetTokens.tokenHash, tokenHash),
        isNull(schema.passwordResetTokens.usedAt),
        gt(schema.passwordResetTokens.expiresAt, new Date())
      ),
    });

    if (!row) {
      throw new ActionError('This reset link is invalid or has expired');
    }

    const nextHash = await bcrypt.hash(newPassword, 10);
    await db.transaction(async (tx) => {
      await tx
        .update(schema.users)
        .set({ passwordHash: nextHash })
        .where(eq(schema.users.id, row.userId));

      await tx
        .update(schema.passwordResetTokens)
        .set({ usedAt: new Date() })
        .where(eq(schema.passwordResetTokens.id, row.id));
    });

    return ok();
  });
}
