/* Demo sign-in credentials.

   Every seeded persona shares one password. This is a *public* demo credential
   by design — the accounts are fictional and hold no real data — so it is safe
   to show on the sign-in screen and commit to the repo. Real accounts would each
   set their own password through the (deferred) sign-up flow; nothing here
   weakens that path, which hashes with bcrypt and checks per-user.

   Shared by the seed (which hashes it), the sign-in screen (which hints it), and
   the E2E auth setup (which signs in with it), so the three cannot drift. */

export const DEMO_PASSWORD = 'camino-demo';

export interface DemoPersona {
  email: string;
  label: string;
  role: string;
}

export const DEMO_PERSONAS: DemoPersona[] = [
  { email: 'sam@rivera.co', label: 'Sam Rivera · traveller', role: 'traveller' },
  { email: 'marta@seawatch.org', label: 'Marta Alonso · organizer', role: 'organizer' },
  { email: 'admin@camino.app', label: 'Camino Admin · platform admin', role: 'admin' },
];
