'use client';

/* Request to join.

   One route, three states — form, pending, approved — as in the prototype. The
   difference is where the state comes from: `join_requests.status`, not two
   separate client flags that could disagree with each other.

   The prototype's "Simulate approval →" button is gone. It flipped client state
   so a demo could walk the whole flow; with real authorization a traveller
   cannot approve their own request, and a server-side shortcut that let them
   would be a genuine hole. Approval now happens on the organizer dashboard. */

import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Trip, TripDetail } from '@/lib/types';
import { submitRequest, payDeposit } from '@/lib/actions/trips';
import { useCamino } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { TripSummaryAside } from '@/components/trips/TripSummaryAside';
import { FilePicker } from '@/components/ui/FilePicker';
import { IconCheck, IconChevronLeft } from '@/components/ui/Icon';
import styles from './RequestScreen.module.css';

function IconClock({ size = 30 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

interface RequestScreenProps {
  trip: Trip;
  detail: TripDetail | null;
  organizerFirstName?: string;
  status: string | null;
}

type FormState = { error?: string; fieldErrors?: Record<string, string[]> } | null;

export function RequestScreen({
  trip,
  detail,
  organizerFirstName = 'The organizer',
  status,
}: RequestScreenProps) {
  const router = useRouter();
  const { showToast } = useCamino();
  const [consented, setConsented] = useState(false);
  const [insuranceDocUrl, setInsuranceDocUrl] = useState<string | null>(null);
  const [insuranceFileName, setInsuranceFileName] = useState<string | null>(null);
  const [uploadingInsurance, setUploadingInsurance] = useState(false);

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref) window.sessionStorage.setItem('camino:ref', ref);
  }, []);

  async function onUploadInsurance(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingInsurance(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'docs');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) {
        showToast(data.error ?? 'Insurance upload failed');
        return;
      }
      setInsuranceDocUrl(data.url);
      setInsuranceFileName(file.name);
      showToast('Medical insurance document attached');
    } finally {
      setUploadingInsurance(false);
    }
  }

  const [formState, action, pending] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      const activeRef =
        new URLSearchParams(window.location.search).get('ref') ||
        window.sessionStorage.getItem('camino:ref') ||
        undefined;
      const result = await submitRequest({
        tripId: trip.id,
        note: String(formData.get('note') ?? ''),
        emergencyContact: String(formData.get('emergencyContact') ?? '') || undefined,
        emergencyPhone: String(formData.get('emergencyPhone') ?? '') || undefined,
        passportCountry: String(formData.get('passportCountry') ?? '') || undefined,
        insuranceDocUrl: insuranceDocUrl || undefined,
        referralCode: activeRef,
        acceptedSafetyNotes: formData.get('consent') === 'on',
      });

      if (!result.ok) return { error: result.error, fieldErrors: result.fieldErrors };

      // The server now holds the truth; re-read it rather than guessing.
      router.refresh();
      return null;
    },
    null
  );

  const approved = status === 'approved';
  const isPending = status === 'pending';
  const showForm = status === null || status === 'declined';

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 16 }}
        onClick={() => router.push(routes.trip(trip.id))}
      >
        <IconChevronLeft size={18} /> Back
      </button>

      <div className={styles.cols}>
        <div>
          {showForm && (
            <>
              <h1 className={styles.h1}>Request to join</h1>
              <p className={styles.lede}>
                The organiser reviews every request — tell them a little about you.
              </p>

              <form className={`card ${styles.form}`} action={action}>
                <div className="field">
                  <label htmlFor="rq-why">Why do you want to join this trip?</label>
                  <textarea
                    id="rq-why"
                    name="note"
                    className="input"
                    style={{ minHeight: 96, padding: '12px 14px', resize: 'vertical' }}
                    placeholder="A couple of sentences about your motivation and any relevant experience…"
                    aria-describedby={formState?.fieldErrors?.note ? 'rq-why-error' : undefined}
                  />
                  {formState?.fieldErrors?.note && (
                    <p id="rq-why-error" className={styles.fieldError}>
                      {formState.fieldErrors.note[0]}
                    </p>
                  )}
                </div>

                <div className={styles.pair}>
                  <div className="field">
                    <label htmlFor="rq-ec">Emergency contact</label>
                    <input id="rq-ec" name="emergencyContact" className="input" placeholder="Name" />
                  </div>
                  <div className="field">
                    <label htmlFor="rq-phone">Contact phone</label>
                    <input id="rq-phone" name="emergencyPhone" className="input" placeholder="+351 …" />
                  </div>
                </div>

                <div className={styles.pair}>
                  <div className="field">
                    <label htmlFor="rq-passport">Passport nationality (optional)</label>
                    <input id="rq-passport" name="passportCountry" className="input" placeholder="e.g. Portugal" />
                  </div>
                  <div className="field">
                    <label htmlFor="rq-ins">Medical &amp; evacuation insurance (PDF / photo)</label>
                    <FilePicker
                      id="rq-ins"
                      accept="application/pdf,image/jpeg,image/png,image/webp"
                      uploading={uploadingInsurance}
                      disabled={uploadingInsurance}
                      fileName={insuranceFileName}
                      placeholder="PDF or image (optional)"
                      onChange={onUploadInsurance}
                    />
                    {insuranceDocUrl && (
                      <div style={{ fontSize: 12, color: 'var(--color-accent-2)', marginTop: 4 }}>
                        ✓ Insurance proof attached
                      </div>
                    )}
                  </div>
                </div>

                {/* The design system hides the native control and draws `.dot`
                    in its place, so `required` would block submission on a
                    control the browser cannot focus to report. Gate the button
                    instead — the disabled state is visible, an error on an
                    unresponsive button is not. The server re-checks this. */}
                <label className={`radio ${styles.consent}`}>
                  <input
                    type="checkbox"
                    name="consent"
                    checked={consented}
                    onChange={(e) => setConsented(e.target.checked)}
                  />
                  <span className="dot" /> I understand this is a physical volunteer placement and
                  I’ve read the safety notes.
                </label>

                {/* Only when no field owns the message, or it renders twice —
                    once beside the input and once as a summary. */}
                {formState?.error && !formState.fieldErrors && (
                  <p role="alert" className={styles.formError}>
                    {formState.error}
                  </p>
                )}

                <button type="submit" className="btn btn-primary" disabled={!consented || pending}>
                  {pending ? 'Submitting…' : 'Submit request'}
                </button>
              </form>
            </>
          )}

          {isPending && (
            <div className={`card ${styles.state}`}>
              <span className={styles.iconPending}>
                <IconClock />
              </span>
              <h1 className={styles.stateTitle}>Request submitted</h1>
              <p className={styles.stateBody}>
                {organizerFirstName} usually responds within 48 hours. We’ll notify you the moment
                they do — you can keep browsing in the meantime.
              </p>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => router.push(routes.discover)}
                >
                  Keep browsing
                </button>
              </div>
            </div>
          )}

          {approved && <ApprovedPanel tripId={trip.id} organizerFirstName={organizerFirstName} />}
        </div>

        <TripSummaryAside trip={trip} detail={detail} />
      </div>
    </main>
  );
}

function ApprovedPanel({
  tripId,
  organizerFirstName,
}: {
  tripId: string;
  organizerFirstName: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    const result = await payDeposit({ tripId });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push(routes.tripConfirmed(tripId));
  }

  return (
    <div className={`card ${styles.state} ${styles.approved}`}>
      <span className={styles.iconApproved}>
        <IconCheck size={30} strokeWidth={3} />
      </span>
      <h1 className={styles.stateTitle}>You’re approved!</h1>
      <p className={styles.stateBody}>
        {organizerFirstName} approved your request. Secure your spot with a deposit — the balance
        is due 30 days before departure.
      </p>
      {error && (
        <p role="alert" className={styles.formError}>
          {error}
        </p>
      )}
      <button
        type="button"
        className="btn btn-primary"
        style={{ marginTop: 6 }}
        onClick={confirm}
        disabled={busy}
      >
        {busy ? 'Confirming…' : 'Confirm & pay deposit →'}
      </button>
    </div>
  );
}
