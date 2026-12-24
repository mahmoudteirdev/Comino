'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { addGroupMedia } from '@/lib/actions/groups';
import { useCaminoActions } from '@/lib/state/store';
import { Photo } from '@/components/ui/Photo';
import { IconPlay, IconX } from '@/components/ui/Icon';
import type { GroupData } from '../types';
import styles from './Tabs.module.css';

export function MediaTab({ tripId, media }: GroupData) {
  const router = useRouter();
  const { showToast } = useCaminoActions();
  const [, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<GroupData['media'][number] | null>(null);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'groups');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Upload failed');
        return;
      }
      const saved = await addGroupMedia({
        tripId,
        url: data.url,
        kind: data.kind,
        caption: file.name.replace(/\.[^.]+$/, ''),
      });
      if (!saved.ok) {
        showToast(saved.error);
        return;
      }
      showToast('Added to the group album');
      startTransition(() => router.refresh());
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div>
      <div className={styles.headRow}>
        <h2 className={styles.h2} style={{ flex: 1, marginBottom: 0 }}>
          Group album · {media.length}
        </h2>
        <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
          {uploading ? 'Uploading…' : 'Upload'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
            onChange={onUpload}
            disabled={uploading}
            hidden
          />
        </label>
      </div>

      {media.length === 0 ? (
        <div className="card" style={{ padding: 38, textAlign: 'center' }}>
          <p style={{ color: 'var(--color-neutral-700)', margin: 0, fontSize: 14 }}>
            No photos or clips yet — upload the first memory from the trip.
          </p>
        </div>
      ) : (
        <div className={styles.mediaGrid}>
          {media.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`washed ${styles.mediaCell}`}
              style={{ border: 'none', padding: 0, cursor: 'pointer' }}
              onClick={() => setSelected(m)}
              aria-label={m.caption || 'Open group photo'}
            >
              <Photo src={m.url} alt={m.caption || ''} />
              {m.isVideo && (
                <span className={styles.playOverlay}>
                  <span className={styles.playDot}>
                    <IconPlay size={16} />
                  </span>
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Group media preview"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 300,
            background: 'rgba(15, 14, 12, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setSelected(null)}
        >
          <div
            className="card"
            style={{ maxWidth: 780, width: '100%', padding: 16, position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="btn btn-secondary"
              style={{ position: 'absolute', top: 12, right: 12, zIndex: 2 }}
              onClick={() => setSelected(null)}
              aria-label="Close preview"
            >
              <IconX size={18} />
            </button>
            <div style={{ borderRadius: 10, overflow: 'hidden', maxHeight: '65vh' }}>
              {selected.isVideo && /\.(mp4|webm)$/i.test(selected.url) ? (
                <video src={selected.url} controls style={{ width: '100%', maxHeight: '65vh' }} />
              ) : (
                <Photo src={selected.url} alt={selected.caption || ''} />
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, fontSize: 14 }}>
              <b>{selected.caption || 'Shared moment'}</b>
              <span style={{ color: 'var(--color-neutral-700)' }}>
                {selected.uploaderName} · {selected.when}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
