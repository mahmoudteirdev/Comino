'use client';

/* Create & optionally publish a trip. Supports full details, dates, effort,
   and cover photo upload to cloud storage. */

import { useActionState, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createTrip, publishTrip } from '@/lib/actions/organizer';
import { useCaminoActions } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { IconChevronLeft } from '@/components/ui/Icon';
import styles from './CreateTripScreen.module.css';

type FormState = { error?: string; fieldErrors?: Record<string, string[]> } | null;

export function CreateTripScreen() {
  const { showToast } = useCaminoActions();
  const router = useRouter();
  const [coverUrl, setCoverUrl] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  async function onUploadCover(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'trips');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Upload failed');
        return;
      }
      setCoverUrl(data.url);
      showToast('Cover photo uploaded');
    } finally {
      setUploading(false);
    }
  }

  const [state, action, pending] = useActionState<FormState, FormData>(async (_prev, formData) => {
    const intent = String(formData.get('intent') ?? 'draft');
    const result = await createTrip({
      title: formData.get('title'),
      destination: formData.get('destination'),
      type: formData.get('type'),
      startDate: String(formData.get('start') ?? '') || undefined,
      days: formData.get('days'),
      groupSize: formData.get('groupSize'),
      effort: formData.get('effort'),
      contribution: formData.get('contribution'),
      description: formData.get('description'),
      coverUrl: coverUrl || undefined,
    });

    if (!result.ok) return { error: result.error, fieldErrors: result.fieldErrors };

    if (intent === 'publish') {
      const pub = await publishTrip({ tripId: result.data.tripId });
      if (!pub.ok) {
        showToast('Draft created — review in console before publishing');
        router.push(routes.admin);
        return null;
      }
      showToast('Trip published and discoverable now');
      router.push(routes.admin);
      return null;
    }

    showToast('Draft created — find it in the console');
    router.push(routes.admin);
    return null;
  }, null);

  const fieldError = (name: string) => state?.fieldErrors?.[name]?.[0];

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

      <h1 className={styles.h1}>Create a trip</h1>

      <form className={`card ${styles.card}`} action={action}>
        <div className="field">
          <label htmlFor="ct-title">Trip title</label>
          <input id="ct-title" name="title" className="input" placeholder="e.g. Sea Turtle Conservation" required />
          {fieldError('title') && <p className={styles.err}>{fieldError('title')}</p>}
        </div>

        <div className={styles.pair}>
          <div className="field">
            <label htmlFor="ct-dest">Destination</label>
            <input id="ct-dest" name="destination" className="input" placeholder="Tortuguero, Costa Rica" required />
          </div>
          <div className="field">
            <label htmlFor="ct-type">Type</label>
            <input
              id="ct-type"
              name="type"
              list="ct-type-options"
              className="input"
              defaultValue="Volunteer"
              placeholder="Volunteer / Adventure"
              required
            />
            <datalist id="ct-type-options">
              <option value="Volunteer" />
              <option value="Adventure" />
              <option value="Conservation" />
              <option value="Community" />
            </datalist>
          </div>
        </div>

        <div className={styles.triple}>
          <div className="field">
            <label htmlFor="ct-start">Start date</label>
            <input id="ct-start" name="start" type="date" className="input" />
          </div>
          <div className="field">
            <label htmlFor="ct-days">Days</label>
            <input id="ct-days" name="days" className="input" inputMode="numeric" defaultValue="14" required />
          </div>
          <div className="field">
            <label htmlFor="ct-size">Group size</label>
            <input id="ct-size" name="groupSize" className="input" inputMode="numeric" defaultValue="12" required />
          </div>
        </div>

        <div className={styles.pair}>
          <div className="field">
            <label htmlFor="ct-price">Contribution (€)</label>
            <input id="ct-price" name="contribution" className="input" inputMode="numeric" placeholder="640" required />
          </div>
          <div className="field">
            <label htmlFor="ct-effort">Effort level</label>
            <select id="ct-effort" name="effort" className="input" defaultValue="Moderate">
              <option value="Easy">Easy</option>
              <option value="Moderate">Moderate</option>
              <option value="Challenging">Challenging</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="ct-desc">Description</label>
          <textarea
            id="ct-desc"
            name="description"
            className="input"
            style={{ minHeight: 90, padding: '12px 14px', resize: 'vertical' }}
            placeholder="What will volunteers do? What makes this trip special?"
            required
          />
          {fieldError('description') && <p className={styles.err}>{fieldError('description')}</p>}
        </div>

        <div>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Cover photo</div>
          <label className={styles.cover} style={{ cursor: 'pointer', overflow: 'hidden', position: 'relative' }}>
            {coverUrl ? (
              <Photo src={coverUrl} alt="Trip cover preview" />
            ) : uploading ? (
              'Uploading cover photo…'
            ) : (
              'Click to upload a cover photo'
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onUploadCover}
              disabled={uploading}
              hidden
            />
          </label>
        </div>

        {state?.error && !state.fieldErrors && (
          <p role="alert" className={styles.err}>
            {state.error}
          </p>
        )}

        <div className={styles.actions}>
          <button type="submit" name="intent" value="draft" className="btn btn-secondary" disabled={pending || uploading}>
            Save draft
          </button>
          <button type="submit" name="intent" value="publish" className="btn btn-primary" disabled={pending || uploading}>
            {pending ? 'Creating…' : 'Publish trip'}
          </button>
        </div>
      </form>
    </main>
  );
}
