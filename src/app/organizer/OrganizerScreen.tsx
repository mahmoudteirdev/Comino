'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { resolveRequest } from '@/lib/actions/trips';
import { postUpdate } from '@/lib/actions/groups';
import { submitOrgKyc } from '@/lib/actions/organizer';
import { useCamino } from '@/lib/state/store';
import type { getPendingRequests, getGroupUpdates } from '@/lib/dal/groups';
import type { getRoster } from '@/lib/dal/organizer';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { FilePicker } from '@/components/ui/FilePicker';
import { IconCheck } from '@/components/ui/Icon';
import styles from './OrganizerScreen.module.css';

interface OrganizerScreenProps {
  tripId: string;
  tripName: string;
  orgId: string;
  orgName: string;
  orgLogo: string;
  orgStatus?: string;
  orgRegistrationNumber?: string | null;
  orgRegistrationDocUrl?: string | null;
  orgTrips: { id: string; name: string; status: string }[];
  kpis: { pending: number; seatsLabel: string; fundsLabel: string; daysToDeparture: number | null };
  pending: Awaited<ReturnType<typeof getPendingRequests>>;
  roster: Awaited<ReturnType<typeof getRoster>>;
  updates: Awaited<ReturnType<typeof getGroupUpdates>>;
  docs: string[];
}

export function OrganizerScreen({
  tripId,
  tripName,
  orgId,
  orgName,
  orgLogo,
  orgStatus = 'Verified',
  orgRegistrationNumber = null,
  orgRegistrationDocUrl = null,
  orgTrips,
  kpis,
  pending,
  roster,
  updates,
  docs,
}: OrganizerScreenProps) {
  const { showToast } = useCamino();
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [resolved, setResolved] = useState<Set<string>>(new Set());
  const [draft, setDraft] = useState('');
  const [posting, setPosting] = useState(false);
  const [regNumber, setRegNumber] = useState(orgRegistrationNumber ?? '');
  const [regDocUrl, setRegDocUrl] = useState(orgRegistrationDocUrl ?? '');
  const [regFileName, setRegFileName] = useState<string | null>(null);
  const [uploadingKyc, setUploadingKyc] = useState(false);
  const [savingKyc, setSavingKyc] = useState(false);

  async function onUploadKycDoc(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKyc(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'docs');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) {
        showToast(data.error ?? 'KYC upload failed');
        return;
      }
      setRegDocUrl(data.url);
      setRegFileName(file.name);
      showToast('Registration certificate uploaded');
    } finally {
      setUploadingKyc(false);
    }
  }

  async function handleSaveKyc(e: React.FormEvent) {
    e.preventDefault();
    if (!regNumber.trim() || !regDocUrl) {
      showToast('Enter registration number and upload certificate');
      return;
    }
    setSavingKyc(true);
    const res = await submitOrgKyc({
      orgId,
      registrationNumber: regNumber.trim(),
      registrationDocUrl: regDocUrl,
    });
    setSavingKyc(false);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    showToast('KYC verification documents saved');
    startTransition(() => router.refresh());
  }

  const openRequests = pending.filter((r) => !resolved.has(r.id));
  const [seats, cap] = kpis.seatsLabel.split('/');

  async function resolve(requestId: string, approved: boolean) {
    setResolved((s) => new Set(s).add(requestId));

    const result = await resolveRequest({ requestId, approved });
    if (!result.ok) {
      setResolved((s) => {
        const copy = new Set(s);
        copy.delete(requestId);
        return copy;
      });
      showToast(result.error);
      return;
    }
    showToast(approved ? 'Request approved — they’ve been notified' : 'Request declined');
    startTransition(() => router.refresh());
  }

  async function submitUpdate(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;

    setPosting(true);
    const result = await postUpdate({ tripId, body });
    setPosting(false);
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    setDraft('');
    showToast('Update posted to the group');
    startTransition(() => router.refresh());
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <header className={styles.head}>
        <span className={styles.logo}>
          <Photo src={orgLogo} alt={orgName} />
        </span>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h1 className={styles.h1}>{orgName}</h1>
            <span className={styles.verified}>
              <IconCheck size={13} strokeWidth={3} /> Verified partner
            </span>
          </div>
          <div style={{ fontSize: 14, color: 'var(--color-neutral-600)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span>{tripName} · you’re the organizer</span>
            {orgTrips.length > 1 && (
              <select
                className="input"
                value={tripId}
                onChange={(e) => router.push(`${routes.organizer}?trip=${e.target.value}`)}
                aria-label="Switch trip"
                style={{ width: 'auto', padding: '4px 10px', fontSize: 13 }}
              >
                {orgTrips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.status})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
        <Link href={routes.ngo(orgId)} className="btn btn-ghost">
          View public profile
        </Link>
        <Link href={routes.admin} className="btn btn-primary">
          Open console →
        </Link>
        <Link href={routes.createTrip} className="btn btn-secondary">
          ＋ New trip
        </Link>
      </header>

      <div className={styles.kpis}>
        <div className="card" style={{ padding: 18 }}>
          <div className={styles.kpiAccent}>{kpis.pending}</div>
          <div className={styles.kpiLabel}>pending requests</div>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div className={styles.kpi}>
            {seats}
            <span style={{ fontSize: 16, color: 'var(--color-neutral-500)' }}>/{cap}</span>
          </div>
          <div className={styles.kpiLabel}>spots filled</div>
        </div>
        <Link href={routes.organizerFinances} className={`card ${styles.kpiLink}`}>
          <div className={styles.kpiSage}>{kpis.fundsLabel}</div>
          <div className={styles.kpiLabel}>funds committed →</div>
        </Link>
        <div className="card" style={{ padding: 18 }}>
          <div className={styles.kpi}>{kpis.daysToDeparture ?? '—'}</div>
          <div className={styles.kpiLabel}>days to departure</div>
        </div>
      </div>

      <div className={styles.cols}>
        <div>
          <h2 className={styles.h2}>Join requests</h2>

          {openRequests.length > 0 ? (
            <div className={styles.reqList}>
              {openRequests.map((r) => (
                <div key={r.id} className={`card ${styles.req}`}>
                  <span className={styles.reqAvatar}>{r.initials}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                      <b>{r.name}</b>
                      <span style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
                        {r.from} · {r.when}
                      </span>
                      {r.passportCountry && (
                        <span className="tag tag-neutral" style={{ padding: '1px 8px', fontSize: 11 }}>
                          {r.passportCountry}
                        </span>
                      )}
                      {r.insuranceDocUrl && (
                        <a
                          href={r.insuranceDocUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="tag tag-accent-2"
                          style={{ padding: '1px 8px', fontSize: 11, textDecoration: 'none' }}
                        >
                          Insurance attached ↗
                        </a>
                      )}
                    </div>
                    <p className={styles.reqNote}>{r.note}</p>
                  </div>
                  <div className={styles.reqActions}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ padding: '7px 14px' }}
                      onClick={() => resolve(r.id, true)}
                    >
                      Approve
                    </button>
                    <Link
                      href={routes.dm(r.name)}
                      className="btn btn-secondary"
                      style={{ padding: '7px 14px' }}
                    >
                      Message
                    </Link>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: '7px 14px' }}
                      onClick={() => resolve(r.id, false)}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card" style={{ padding: 34, textAlign: 'center', marginBottom: 28 }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: 20, marginBottom: 4 }}>
                All caught up
              </div>
              <p style={{ color: 'var(--color-neutral-600)', margin: 0, fontSize: 14 }}>
                No requests waiting. We’ll notify you when someone new applies.
              </p>
            </div>
          )}

          <h2 className={styles.h2}>Post an update</h2>
          <form className="card" style={{ padding: 18, marginBottom: 20 }} onSubmit={submitUpdate}>
            <textarea
              className="input"
              style={{ minHeight: 70, padding: '12px 14px', resize: 'vertical', width: '100%' }}
              placeholder="Share news with the group…"
              aria-label="Post an update to the group"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <button type="submit" className="btn btn-primary" disabled={posting || !draft.trim()}>
                Post to group
              </button>
            </div>
          </form>

          <div className={styles.updates}>
            {updates.map((u, i) => (
              <div key={i} className={`card ${styles.update}`}>
                <span className={styles.updateAvatar}>{u.initials}</span>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--color-neutral-600)', marginBottom: 3 }}>
                    <b style={{ color: 'var(--color-text)' }}>{u.who}</b> · {u.when}
                  </div>
                  <div style={{ fontSize: 14, lineHeight: 1.5 }}>{u.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className={styles.aside}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 12 }}>Confirmed roster · {roster.length}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {roster.map((m) => (
                <div key={m.initials} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className={styles.rosterAvatar}>{m.initials}</span>
                  <span style={{ flex: 1, fontSize: 14 }}>{m.name}</span>
                  <span className={`tag ${m.statusClass}`} style={{ padding: '2px 9px', fontSize: 11 }}>
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
            <Link
              href={routes.roster(tripId)}
              className="btn btn-ghost btn-block"
              style={{ marginTop: 12 }}
            >
              See full roster
            </Link>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Documents</div>
            <div className={styles.docs}>
              {docs.map((d) => (
                <Link key={d} href={routes.groupTab(tripId, 'pack')}>
                  {d}
                </Link>
              ))}
            </div>
          </div>

          <form className="card" style={{ padding: 20 }} onSubmit={handleSaveKyc}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <b>Organization KYC</b>
              <span className={`tag ${orgStatus === 'Verified' ? 'tag-accent-2' : 'tag-neutral'}`} style={{ padding: '2px 8px', fontSize: 11 }}>
                {orgStatus}
              </span>
            </div>
            <div className="field" style={{ marginBottom: 10 }}>
              <label htmlFor="kyc-reg" style={{ fontSize: 12 }}>Registration / NGO ID</label>
              <input
                id="kyc-reg"
                className="input"
                value={regNumber}
                onChange={(e) => setRegNumber(e.target.value)}
                placeholder="e.g. CR-NGO-48219"
              />
            </div>
            <div className="field" style={{ marginBottom: 12 }}>
              <label htmlFor="kyc-doc" style={{ fontSize: 12 }}>Registration certificate (PDF / photo)</label>
              <FilePicker
                id="kyc-doc"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                uploading={uploadingKyc}
                disabled={uploadingKyc}
                fileName={regFileName}
                placeholder={regDocUrl ? 'Certificate attached' : 'PDF or image'}
                onChange={onUploadKycDoc}
              />
              {regDocUrl && (
                <a href={regDocUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12, marginTop: 4, display: 'inline-block' }}>
                  View uploaded certificate ↗
                </a>
              )}
            </div>
            <button type="submit" className="btn btn-secondary btn-block" disabled={savingKyc || uploadingKyc}>
              {savingKyc ? 'Saving…' : 'Update KYC documents'}
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
}
