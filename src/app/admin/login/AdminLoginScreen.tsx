'use client';

/* Organizer & admin sign-in. Ported from the prototype's `isAdminLogin` block,
   now wired to Auth.js. The role comes from the account, not a chosen mode — sign
   in as the organizer (marta@seawatch.org) or the platform admin
   (admin@camino.app); the console shows what that role may do. Lands in the
   console on success. */

import { useActionState } from 'react';
import Link from 'next/link';
import { signInWithCredentials } from '@/lib/actions/auth';
import { DEMO_PASSWORD } from '@/lib/demo-credentials';
import { routes } from '@/lib/routes';
import { IconBrand } from '@/components/ui/Icon';
import styles from './AdminLoginScreen.module.css';

export function AdminLoginScreen() {
  const [state, action, pending] = useActionState(signInWithCredentials, null);

  return (
    <main className={`st-fade ${styles.main}`}>
      <Link href={routes.landing} className={styles.brand}>
        <span className={styles.mark}>
          <IconBrand size={17} />
        </span>
        Camino
      </Link>

      <h1 className={styles.h1}>Team sign-in</h1>
      <p className={styles.lede}>Manage trips, content and payouts.</p>

      <form className={`card ${styles.card}`} action={action}>
        <input type="hidden" name="redirectTo" value={routes.admin} />
        <div className="field">
          <label htmlFor="ad-email">Work email</label>
          <input
            id="ad-email"
            name="email"
            type="email"
            className="input"
            autoComplete="email"
            defaultValue="marta@seawatch.org"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="ad-pw">Password</label>
          <input
            id="ad-pw"
            name="password"
            type="password"
            className="input"
            autoComplete="current-password"
            defaultValue={DEMO_PASSWORD}
            required
          />
        </div>

        {state?.error && (
          <p role="alert" style={{ color: 'var(--color-danger-600)', fontSize: 13, margin: 0 }}>
            {state.error}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
          {pending ? 'Signing in…' : 'Sign in'}
        </button>

        <p style={{ fontSize: 12, color: 'var(--color-neutral-600)', margin: 0 }}>
          Organizer: marta@seawatch.org · Admin: admin@camino.app · password “{DEMO_PASSWORD}”
        </p>
      </form>

      <p className={styles.foot}>
        <Link href={routes.landing}>← Back to Camino</Link>
      </p>
    </main>
  );
}
