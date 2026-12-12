'use client';

/* Account settings: notification preferences, billing mode status, and
   password change backed by Server Actions. */

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { getPreferences } from '@/lib/dal/social';
import { updatePreferences } from '@/lib/actions/social';
import { changePassword, signOutAction } from '@/lib/actions/auth';
import { useCamino } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { Toggle } from '@/components/ui/Toggle';
import { IconChevronLeft } from '@/components/ui/Icon';
import styles from './SettingsScreen.module.css';

type Prefs = Awaited<ReturnType<typeof getPreferences>>;
type PrefKey = keyof Prefs;

const NOTIF_ROWS: { key: PrefKey; label: string }[] = [
  { key: 'requests', label: 'Join request updates' },
  { key: 'messages', label: 'New messages' },
  { key: 'route', label: 'Route decisions' },
  { key: 'marketing', label: 'Product news & offers' },
];

const FIELD: Record<PrefKey, 'notifyRequests' | 'notifyMessages' | 'notifyRoute' | 'notifyMarketing'> = {
  requests: 'notifyRequests',
  messages: 'notifyMessages',
  route: 'notifyRoute',
  marketing: 'notifyMarketing',
};

export function SettingsScreen({ prefs }: { prefs: Prefs }) {
  const { showToast } = useCamino();
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [overlay, setOverlay] = useState<Partial<Record<PrefKey, boolean>>>({});
  const value = (k: PrefKey) => overlay[k] ?? prefs[k];

  const [showPwForm, setShowPwForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  async function toggle(k: PrefKey) {
    const next = !value(k);
    setOverlay((o) => ({ ...o, [k]: next }));

    const result = await updatePreferences({ [FIELD[k]]: next });
    if (!result.ok) {
      setOverlay((o) => {
        const copy = { ...o };
        delete copy[k];
        return copy;
      });
      showToast(result.error);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwBusy(true);
    const res = await changePassword({ currentPassword, newPassword });
    setPwBusy(false);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setShowPwForm(false);
    showToast('Password updated');
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 14 }}
        onClick={() => router.push(routes.profile)}
      >
        <IconChevronLeft size={18} /> Profile
      </button>

      <h1 className={styles.h1}>Settings</h1>

      <h2 className={styles.h2}>Billing &amp; bookings</h2>
      <div className="card" style={{ padding: 18, marginBottom: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Test checkout active</div>
            <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
              Deposits and balances are processed safely in simulated checkout mode. Manage receipts in your wallet.
            </div>
          </div>
          <Link href={routes.wallet} className="btn btn-secondary">
            Open wallet
          </Link>
        </div>
      </div>

      <h2 className={styles.h2}>Notifications</h2>
      <div className="card" style={{ padding: 6, marginBottom: 26 }}>
        {NOTIF_ROWS.map((r, i) => (
          <div
            key={r.key}
            className={styles.notifRow}
            style={{ borderBottom: i === NOTIF_ROWS.length - 1 ? 'none' : undefined }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{r.label}</div>
            </div>
            <Toggle on={value(r.key)} onChange={() => toggle(r.key)} label={r.label} />
          </div>
        ))}
      </div>

      <h2 className={styles.h2}>Security</h2>
      <div className="card" style={{ padding: 20, gap: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowPwForm((v) => !v)}
          >
            {showPwForm ? 'Cancel password change' : 'Change password'}
          </button>
          <form action={signOutAction} style={{ display: 'contents' }}>
            <button type="submit" className="btn btn-ghost">
              Log out
            </button>
          </form>
        </div>

        {showPwForm && (
          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 360 }}>
            <div className="field">
              <label htmlFor="pw-cur">Current password</label>
              <input
                id="pw-cur"
                type="password"
                className="input"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="pw-new">New password</label>
              <input
                id="pw-new"
                type="password"
                className="input"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={pwBusy}>
              {pwBusy ? 'Updating…' : 'Update password'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
