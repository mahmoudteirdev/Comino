'use client';

/* Sign in. Ported from the prototype's `isLogin` block, now wired to Auth.js.

   The credentials post to a Server Action that verifies a bcrypt hash. The demo
   personas all share one public password (see demo-credentials), hinted below so
   the different roles are easy to try. The OAuth buttons are placeholders — no
   provider is configured — and are disabled rather than pretending to work. */

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { requestPasswordReset, signInWithCredentials } from '@/lib/actions/auth';
import { DEMO_PASSWORD, DEMO_PERSONAS } from '@/lib/demo-credentials';
import { routes } from '@/lib/routes';
import { useCamino } from '@/lib/state/store';
import { IconBrand } from '@/components/ui/Icon';
import styles from './LoginScreen.module.css';

export function LoginScreen() {
  const [state, action, pending] = useActionState(signInWithCredentials, null);
  const { showToast } = useCamino();
  const [resetEmail, setResetEmail] = useState('');
  const [showReset, setShowReset] = useState(false);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    const res = await requestPasswordReset(resetEmail);
    if (res.ok) {
      showToast('If an account matches that email, reset instructions have been sent.');
      setShowReset(false);
    } else {
      showToast(res.error);
    }
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <span className={styles.mark}>
        <IconBrand size={28} />
      </span>
      <h1 className={styles.h1}>Welcome back</h1>
      <p className={styles.lede}>Sign in to your Camino account.</p>

      <form className={`card ${styles.card}`} action={action}>
        <div className="field">
          <label htmlFor="li-email">Email</label>
          <input
            id="li-email"
            name="email"
            type="email"
            className="input"
            autoComplete="email"
            defaultValue="sam@rivera.co"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="li-pw">Password</label>
          <input
            id="li-pw"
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

        <div style={{ textAlign: 'right' }}>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '4px 6px', fontSize: 12 }}
            onClick={() => setShowReset((v) => !v)}
          >
            Forgot password?
          </button>
        </div>

        <div className={styles.demoHint}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Demo accounts · password “{DEMO_PASSWORD}”</div>
          {DEMO_PERSONAS.map((p) => (
            <div key={p.email} style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
              {p.email} — {p.label}
            </div>
          ))}
        </div>
      </form>

      {showReset && (
        <form
          className={`card ${styles.card}`}
          style={{ marginTop: 12 }}
          onSubmit={handleReset}
        >
          <div style={{ fontWeight: 700, fontSize: 15 }}>Reset your password</div>
          <div className="field">
            <label htmlFor="rst-email">Account email</label>
            <input
              id="rst-email"
              type="email"
              className="input"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="you@email.com"
              required
            />
          </div>
          <button type="submit" className="btn btn-secondary btn-block">
            Send reset link
          </button>
        </form>
      )}

      <p className={styles.foot}>
        New here? <Link href={routes.signup}>Create an account</Link> ·{' '}
        <Link href={routes.landing}>What is Camino?</Link>
      </p>
      <p className={styles.footSmall}>
        <Link href={routes.adminLogin}>Organizer &amp; admin sign-in →</Link>
      </p>
    </main>
  );
}
