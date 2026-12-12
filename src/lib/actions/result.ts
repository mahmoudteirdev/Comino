import type { z } from 'zod';

/* The contract every Server Action returns.

   Actions never throw across the boundary and never let a raw database error
   reach the client: a Postgres constraint message leaks column names and table
   structure, and the UI cannot render it usefully anyway. Failures come back as
   a discriminable shape the client can branch on. */

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export function ok(): ActionResult<void>;
export function ok<T>(data: T): ActionResult<T>;
export function ok<T>(data?: T): ActionResult<T | undefined> {
  return { ok: true, data };
}

export function fail(error: string, fieldErrors?: Record<string, string[]>): ActionResult<never> {
  return { ok: false, error, fieldErrors };
}

/** Marks an error whose message is safe to show the user. */
export class ActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ActionError';
  }
}

/** Thrown by the authorization guards. Reported without detail — telling a
    caller *why* they failed a check is an information leak. */
export class NotAuthorisedError extends ActionError {
  constructor(message = 'Not authorised') {
    super(message);
    this.name = 'NotAuthorisedError';
  }
}

export class NotFoundError extends ActionError {
  constructor(message = 'Not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

/* Zod 4 exposes flattened field errors via z.flattenError(). Shaped for
   useActionState so a form can put each message beside its input. */
export function fromZodError(error: z.ZodError): ActionResult<never> {
  const flat = (error as unknown as { issues: { path: (string | number)[]; message: string }[] })
    .issues;

  const fieldErrors: Record<string, string[]> = {};
  for (const issue of flat) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : '_';
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }

  // Surface the first message as the summary; the UI may show either.
  const summary = flat[0]?.message ?? 'That input is not valid';
  return fail(summary, fieldErrors);
}

/* Wraps an action body so unexpected failures become a generic message while
   deliberate ActionErrors keep theirs. The original is logged server-side, where
   it is useful and not visible to the caller. */
export async function guard<T>(fn: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof ActionError) {
      return fail(err.message);
    }
    console.error('[action] unhandled error', err);
    return fail('Something went wrong. Please try again.');
  }
}
