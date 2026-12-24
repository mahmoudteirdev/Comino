'use client';

/* Onboarding & real account creation. Writes the user row (with bcrypt hash)
   and their onboarding preferences into Postgres, then signs them in. */

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { registerUser } from '@/lib/actions/auth';
import { OB_INTERESTS } from '@/lib/content';
import { useCaminoActions } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { Chip } from '@/components/ui/Chip';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Photo, img } from '@/components/ui/Photo';
import styles from './OnboardScreen.module.css';

const AGES = ['18–30', '31–50', '50+', 'Family'];
const TYPES = ['Volunteer', 'Adventure', 'Both'];

interface OnboardScreenProps {
  googleEnabled?: boolean;
}

export function OnboardScreen({ googleEnabled = false }: OnboardScreenProps) {
  const { showToast } = useCaminoActions();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [home, setHome] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [age, setAge] = useState('18–30');
  const [type, setType] = useState('Both');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref) window.sessionStorage.setItem('camino:ref', ref);
  }, []);

  const toggleInterest = (item: string) =>
    setInterests((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  function finish(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const activeRef =
        new URLSearchParams(window.location.search).get('ref') ||
        window.sessionStorage.getItem('camino:ref') ||
        undefined;
      const result = await registerUser({
        name,
        email,
        password,
        home: home || undefined,
        interests,
        ageBand: age,
        tripType: type,
        referralCode: activeRef,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      const signed = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (signed?.error) {
        showToast('Account created — please sign in');
        router.push(routes.login);
        return;
      }

      showToast('Welcome to Camino!');
      router.push(routes.discover);
      router.refresh();
    });
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <div className={styles.panel}>
        <div className={`washed ${styles.hero}`}>
          <Photo src={img('hero', 700, 900)} alt="Volunteers walking along a sunrise beach" />
          <div className={styles.heroOverlay}>
            <div className={styles.heroTitle}>
              Find your people.
              <br />
              Pick your cause.
            </div>
            <p className={styles.heroLede}>
              Tell us what moves you and we’ll match you to a group and a trip.
            </p>
          </div>
        </div>

        <form className={styles.form} onSubmit={finish}>
          <h1 className={styles.formTitle}>Create your account</h1>
          <p className={styles.formSub}>
            Already have an account? <Link href={routes.login}>Sign in</Link>
          </p>

          {googleEnabled && (
            <div style={{ marginBottom: 16 }}>
              <GoogleSignInButton label="Continue with Google" />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  color: 'var(--color-neutral-700)',
                  fontSize: 14,
                  marginTop: 14,
                }}
              >
                <span style={{ flex: 1, height: 1, background: 'var(--color-neutral-200)' }} />
                <span>or with email</span>
                <span style={{ flex: 1, height: 1, background: 'var(--color-neutral-200)' }} />
              </div>
            </div>
          )}

          <div className={styles.pair}>
            <div className="field">
              <label htmlFor="ob-name">Full name</label>
              <input
                id="ob-name"
                className="input"
                placeholder="Sam Rivera"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="ob-email">Email</label>
              <input
                id="ob-email"
                type="email"
                className="input"
                placeholder="you@email.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.pair}>
            <div className="field">
              <label htmlFor="ob-pw">Password</label>
              <input
                id="ob-pw"
                type="password"
                className="input"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="ob-home">Home city (optional)</label>
              <input
                id="ob-home"
                className="input"
                placeholder="Lisbon, Portugal"
                value={home}
                onChange={(e) => setHome(e.target.value)}
              />
            </div>
          </div>

          <fieldset className={styles.group}>
            <legend className={styles.legend}>What are you into?</legend>
            <div className={styles.chips}>
              {OB_INTERESTS.map((item) => (
                <Chip
                  key={item}
                  active={interests.includes(item)}
                  onClick={() => toggleInterest(item)}
                >
                  {item}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.group}>
            <legend className={styles.legend}>Age group</legend>
            <div className={styles.chips}>
              {AGES.map((v) => (
                <Chip key={v} active={age === v} onClick={() => setAge(v)}>
                  {v}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset className={styles.group} style={{ marginBottom: 24 }}>
            <legend className={styles.legend}>Trip style</legend>
            <div className={styles.chips}>
              {TYPES.map((v) => (
                <Chip key={v} active={type === v} onClick={() => setType(v)}>
                  {v}
                </Chip>
              ))}
            </div>
          </fieldset>

          {error && (
            <p role="alert" style={{ color: 'var(--color-danger-600)', fontSize: 14, margin: '0 0 12px' }}>
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
            {pending ? 'Creating account…' : 'Create account & explore trips'}
          </button>
        </form>
      </div>
    </main>
  );
}
