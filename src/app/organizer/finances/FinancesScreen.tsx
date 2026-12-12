'use client';

/* Finances & payouts. Ported from the prototype's `isFinances` block, now
   reading the org's real committed funds, payouts and transactions. */

import { useRouter } from 'next/navigation';
import type { getFinances } from '@/lib/dal/organizer';
import { routes } from '@/lib/routes';
import { IconChevronLeft } from '@/components/ui/Icon';
import styles from './FinancesScreen.module.css';

type Finances = Awaited<ReturnType<typeof getFinances>>;

export function FinancesScreen({ finances }: { finances: Finances }) {
  const router = useRouter();
  const { figures: FIGURES, transactions: TRANSACTIONS } = finances;

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 14 }}
        onClick={() => router.push(routes.organizer)}
      >
        <IconChevronLeft size={18} /> Dashboard
      </button>

      <h1 className={styles.h1}>Finances</h1>

      <div className={styles.figures}>
        {FIGURES.map((f) => (
          <div key={f.l} className="card" style={{ padding: 20 }}>
            <div
              className={
                f.tone === 'accent' ? styles.figAccent : f.tone === 'sage' ? styles.figSage : styles.fig
              }
            >
              {f.n}
            </div>
            <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>{f.l}</div>
          </div>
        ))}
      </div>

      <h2 className={styles.h2}>Recent transactions</h2>
      <div className="card" style={{ padding: finances.empty ? 28 : 8 }}>
        {finances.empty ? (
          <p style={{ textAlign: 'center', color: 'var(--color-neutral-600)', margin: 0, fontSize: 14 }}>
            No transactions yet. Deposits and payouts appear here as they happen.
          </p>
        ) : (
          TRANSACTIONS.map((t, i) => (
            <div
              key={t.key}
              className={styles.row}
              style={{ borderBottom: i === TRANSACTIONS.length - 1 ? 'none' : undefined }}
            >
              <span className={t.credit ? styles.markCredit : styles.markDebit}>{t.sign}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{t.what}</div>
                <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{t.when}</div>
              </div>
              <b style={{ color: t.credit ? 'var(--color-accent-2)' : undefined }}>{t.amount}</b>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
