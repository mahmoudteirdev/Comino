'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { addExpense, settleExpense } from '@/lib/actions/groups';
import { useCamino } from '@/lib/state/store';
import type { GroupData } from '../types';
import styles from './Tabs.module.css';

const euro = (cents: number) => `€${(cents / 100).toLocaleString('en-IE')}`;

export function BudgetTab({ tripId, expenses, members }: GroupData) {
  const router = useRouter();
  const { showToast } = useCamino();
  const [, startTransition] = useTransition();

  const [showAdd, setShowAdd] = useState(false);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);

  const [showSettle, setShowSettle] = useState(false);
  const otherMembers = members.filter((m) => !m.role.includes('You'));
  const [toUserId, setToUserId] = useState(otherMembers[0]?.id ?? '');
  const [settleAmount, setSettleAmount] = useState(
    expenses.netBalanceCents > 0 ? String(Math.round(expenses.netBalanceCents / 100)) : '25'
  );

  async function onAddExpense(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await addExpense({ tripId, label, amountEuros: Number(amount) });
    setBusy(false);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    setLabel('');
    setAmount('');
    setShowAdd(false);
    showToast('Expense added and split with the group');
    startTransition(() => router.refresh());
  }

  async function onSettle(e: React.FormEvent) {
    e.preventDefault();
    if (!toUserId) return;
    setBusy(true);
    const res = await settleExpense({
      tripId,
      toUserId,
      amountEuros: Number(settleAmount),
    });
    setBusy(false);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    setShowSettle(false);
    showToast('Settlement recorded');
    startTransition(() => router.refresh());
  }

  return (
    <div className={styles.wide}>
      <div>
        <h2 className={styles.h2}>Shared expenses</h2>
        <div className="card" style={{ padding: 8 }}>
          {expenses.items.map((e) => (
            <div key={e.id} className={styles.expenseRow}>
              <span className={styles.expenseAvatar}>{e.initials}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{e.what}</div>
                <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
                  {e.who} paid · {e.when}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className={styles.amount}>€{e.amount}</div>
                <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
                  €{e.per} each
                </div>
              </div>
            </div>
          ))}

          {showAdd && (
            <form
              onSubmit={onAddExpense}
              style={{ padding: 16, borderTop: '1px solid var(--color-neutral-200)', display: 'flex', gap: 8, flexWrap: 'wrap' }}
            >
              <input
                className="input"
                style={{ flex: 2, minWidth: 180 }}
                placeholder="What was it for? (e.g. Boat transfer)"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                required
              />
              <input
                className="input"
                type="number"
                min="1"
                step="1"
                style={{ width: 110 }}
                placeholder="€ Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Saving…' : 'Save'}
              </button>
            </form>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '14px 16px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowAdd((v) => !v)}
            >
              {showAdd ? 'Cancel' : 'Add an expense'}
            </button>
          </div>
        </div>
      </div>

      <aside className={`${styles.sticky} ${styles.stack}`}>
        <div className="card" style={{ padding: 22 }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 18, marginBottom: 14 }}>
            Your balance
          </div>
          <div className={styles.balanceRow}>
            <span style={{ color: 'var(--color-neutral-600)' }}>Group total</span>
            <b>{euro(expenses.totalCents)}</b>
          </div>
          <div className={styles.balanceRow}>
            <span style={{ color: 'var(--color-neutral-600)' }}>Your share of others’</span>
            <b>{euro(expenses.owedCents)}</b>
          </div>
          <div className={styles.balanceRow} style={{ marginBottom: 14 }}>
            <span style={{ color: 'var(--color-neutral-600)' }}>You paid</span>
            <b>{euro(expenses.paidByMeCents)}</b>
          </div>
          <div className={styles.owed}>
            <div style={{ fontSize: 13, color: 'var(--color-accent-800)' }}>You owe the group</div>
            <div className={styles.owedFig}>{euro(expenses.owedCents)}</div>
            <div style={{ fontSize: 12, color: 'var(--color-neutral-600)', marginTop: 4 }}>
              Net balance:{' '}
              {expenses.netBalanceCents > 0
                ? `you owe ${euro(expenses.netBalanceCents)}`
                : expenses.netBalanceCents < 0
                  ? `owed to you ${euro(Math.abs(expenses.netBalanceCents))}`
                  : 'settled'}
            </div>
          </div>

          {showSettle ? (
            <form onSubmit={onSettle} style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <select
                className="input"
                value={toUserId}
                onChange={(e) => setToUserId(e.target.value)}
                aria-label="Recipient"
              >
                {otherMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <input
                className="input"
                type="number"
                min="1"
                step="1"
                value={settleAmount}
                onChange={(e) => setSettleAmount(e.target.value)}
                aria-label="Settlement amount in euros"
                required
              />
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={busy}>
                  Confirm
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowSettle(false)}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-block"
              style={{ marginTop: 14 }}
              onClick={() => setShowSettle(true)}
            >
              Settle up
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
