'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { submitReview } from '@/lib/actions/social';
import { useCaminoActions } from '@/lib/state/actions';
import { routes } from '@/lib/routes';
import { Photo } from '@/components/ui/Photo';
import { IconChevronLeft, IconPlus } from '@/components/ui/Icon';
import styles from './WriteReviewScreen.module.css';

export function WriteReviewScreen({
  trips,
  initialTripId,
}: {
  trips: { id: string; name: string }[];
  initialTripId: string;
}) {
  const { showToast } = useCaminoActions();
  const router = useRouter();

  const [tripId, setTripId] = useState(initialTripId);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedTrip = trips.find((t) => t.id === tripId);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'reviews');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Upload failed');
        return;
      }
      setPhotoUrls((prev) => [...prev, data.url]);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!tripId) return;
    setSubmitting(true);
    setError(null);
    const res = await submitReview({ tripId, rating, body, photoUrls });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    showToast('Review submitted — pending moderation approval');
    router.push(`${routes.reviews}?trip=${tripId}`);
  }

  if (trips.length === 0) {
    return (
      <main className={`st-fade ${styles.main}`}>
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <h1 className={styles.h1} style={{ fontSize: 24 }}>
            Join a trip first
          </h1>
          <p style={{ color: 'var(--color-neutral-600)', marginBottom: 18 }}>
            Only confirmed travellers can submit reviews so every rating reflects a real trip.
          </p>
          <Link href={routes.discover} className="btn btn-primary">
            Browse trips
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 14 }}
        onClick={() => router.push(routes.profile)}
      >
        <IconChevronLeft size={18} /> Cancel
      </button>

      <h1 className={styles.h1}>How was {selectedTrip?.name ?? 'your trip'}?</h1>
      <p className={styles.lede}>Your review helps future travellers and the organiser.</p>

      <form className={`card ${styles.card}`} onSubmit={publish}>
        {trips.length > 1 && (
          <div className="field">
            <label htmlFor="rv-trip">Trip</label>
            <select
              id="rv-trip"
              className="input"
              value={tripId}
              onChange={(e) => setTripId(e.target.value)}
            >
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Your rating</legend>
          <div style={{ display: 'flex', gap: 6 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                aria-pressed={rating === n}
                onClick={() => setRating(n)}
                className={n <= rating ? styles.starOn : styles.starOff}
              >
                ★
              </button>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="rv-text">Tell others about it</label>
          <textarea
            id="rv-text"
            className="input"
            style={{ minHeight: 110, padding: '12px 14px', resize: 'vertical' }}
            placeholder="What stood out? How was the work, the group, the organiser?"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
          />
        </div>

        <div>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Add photos</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <label className={styles.addPhoto} style={{ cursor: 'pointer' }} aria-label="Add a photo">
              <IconPlus size={22} strokeWidth={2.5} />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onUpload}
                disabled={uploading}
                hidden
              />
            </label>
            {photoUrls.map((url) => (
              <div key={url} className={`washed ${styles.photo}`}>
                <Photo src={url} alt="" />
              </div>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" style={{ color: 'var(--color-danger-600)', fontSize: 13, margin: 0 }}>
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting || uploading}>
          {submitting ? 'Submitting…' : 'Publish review'}
        </button>
      </form>
    </main>
  );
}
