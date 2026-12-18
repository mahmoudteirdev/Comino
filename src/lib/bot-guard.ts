import { checkBotId } from 'botid/server';

const REQUEST_CONTEXT_SYMBOL = Symbol.for('@vercel/request-context');

/**
 * Verifies an incoming mutation with Vercel BotID when running on Vercel or in
 * Next.js dev mode, while allowing self-hosted `next start` (local E2E) and
 * Vitest unit suites cleanly without requiring an external OIDC token.
 */
export async function verifyHumanRequest(): Promise<{ allowed: boolean; reason?: string }> {
  if (process.env.NODE_ENV === 'test') {
    return { allowed: true };
  }

  const hasVercelContext = Boolean(
    process.env.VERCEL && (globalThis as Record<symbol, unknown>)[REQUEST_CONTEXT_SYMBOL]
  );

  if (process.env.NODE_ENV === 'production' && !hasVercelContext) {
    return { allowed: true };
  }

  try {
    const verdict = await checkBotId();
    if (verdict.isBot && !verdict.isVerifiedBot) {
      return { allowed: false, reason: 'Request blocked by automated traffic protection.' };
    }
    return { allowed: true };
  } catch (err) {
    console.warn('[botid] verification skipped due to missing runtime context:', err);
    return { allowed: true };
  }
}
