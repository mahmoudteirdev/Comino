'use client';

/* Simulated checkout: shows a clear sandbox notice, validates consent, and
   calls payDeposit without collecting or transmitting raw card numbers. */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { payDeposit } from '@/lib/actions/trips';
import { routes } from '@/lib/routes';
import styles from './BookingScreen.module.css';

interface BookingScreenProps {
  tripId: string;
  tripName: string;
  cost: string;
  deposit: string;
  balance: string;
}

export function BookingScreen({ tripId, tripName, cost, deposit, balance }: BookingScreenProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [holderName, setHolderName] = useState('Sam Rivera');
  const [agreed, setAgreed] = useState(true);

  async function pay() {
    if (!agreed) {
      setError('Please accept the deposit and balance terms to continue.');
      return;
    }
    setBusy(true);
    setError(null);
    const result = await payDeposit({ tripId });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push(routes.tripConfirmed(tripId));
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <h1 className={styles.h1}>Secure your spot</h1>

      <div className={styles.cols}>
        <form
          className={`card ${styles.form}`}
          onSubmit={(e) => {
            e.preventDefault();
            void pay();
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontWeight: 700 }}>Simulated checkout</span>
            <span className="tag tag-accent-2" style={{ fontSize: 11 }}>
              Test mode · no real charge
            </span>
          </div>

          <p style={{ fontSize: 13, color: 'var(--color-neutral-600)', margin: 0 }}>
            No card number is collected in simulated mode. Confirming records your deposit and
            generates a booking reference in your wallet.
          </p>

          <div className="field">
            <label htmlFor="bk-name">Traveller billing name</label>
            <input
              id="bk-name"
              className="input"
              value={holderName}
              onChange={(e) => setHolderName(e.target.value)}
              required
            />
          </div>

          <label className={`radio ${styles.consent}`}>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <span className="dot" /> Confirm {deposit} deposit now; pay remaining {balance} 30 days
            before departure.
          </label>

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy || !agreed}>
            {busy ? 'Processing…' : `Confirm & pay ${deposit} deposit`}
          </button>
          <p className={styles.note}>Fully refundable up to 60 days before departure.</p>
        </form>

        <aside className={`card ${styles.summary}`}>
          <div className={styles.summaryTitle}>{tripName}</div>
          <div className={styles.lines}>
            <div className={styles.line}>
              <span style={{ color: 'var(--color-neutral-600)' }}>Trip contribution</span>
              <b>{cost}</b>
            </div>
            <div className={styles.line}>
              <span style={{ color: 'var(--color-neutral-600)' }}>Deposit due today</span>
              <b>{deposit}</b>
            </div>
            <div className={styles.line} style={{ color: 'var(--color-neutral-600)' }}>
              <span>Balance (30 days out)</span>
              <span>{balance}</span>
            </div>
            <div className={`${styles.line} ${styles.total}`}>
              <span>Due now</span>
              <b style={{ color: 'var(--color-accent)' }}>{deposit}</b>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
