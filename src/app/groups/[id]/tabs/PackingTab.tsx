'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { togglePack } from '@/lib/actions/groups';
import { IconCheck, IconDownload, IconX } from '@/components/ui/Icon';
import type { GroupData } from '../types';
import styles from './Tabs.module.css';

export function PackingTab({ packingTemplate, packingProgress, docs }: GroupData) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [openDoc, setOpenDoc] = useState<GroupData['docs'][number] | null>(null);

  const [optimistic, setOptimistic] = useState<Record<string, boolean>>({});
  const checked = { ...packingProgress, ...optimistic };

  const all = packingTemplate.flatMap((g) => g.items);
  const packDone = all.filter((it) => checked[it.id]).length;

  async function toggle(itemId: string) {
    const next = !checked[itemId];
    setOptimistic((p) => ({ ...p, [itemId]: next }));
    setError(null);

    const result = await togglePack({ itemId, checked: next });
    if (!result.ok) {
      setOptimistic((p) => {
        const copy = { ...p };
        delete copy[itemId];
        return copy;
      });
      setError(result.error);
      return;
    }
    startTransition(() => router.refresh());
  }

  function downloadDoc(doc: GroupData['docs'][number]) {
    if (doc.url) {
      window.open(doc.url, '_blank', 'noopener,noreferrer');
      return;
    }
    const text = doc.content || `${doc.t}\n\n${doc.s}`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.t.replace(/\.pdf$/i, '.txt');
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={styles.wide}>
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 16 }}>
          <h2 className={styles.h2} style={{ flex: 1, marginBottom: 0 }}>
            Packing list
          </h2>
          <span style={{ fontSize: 14, color: 'var(--color-neutral-700)' }}>
            {packDone} / {all.length} packed
          </span>
        </div>

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {packingTemplate.map((g) => (
            <div key={g.group}>
              <div className={styles.groupLabel}>{g.group}</div>
              <div className="rows">
                {g.items.map((it) => {
                  const on = Boolean(checked[it.id]);
                  return (
                    <button
                      key={it.id}
                      type="button"
                      className={styles.packItem}
                      aria-pressed={on}
                      onClick={() => toggle(it.id)}
                    >
                      <span className={on ? styles.boxOn : styles.box}>
                        <IconCheck size={14} />
                      </span>
                      <span style={{ fontSize: 16 }}>{it.t}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <aside className={styles.sticky}>
        <h2 className={styles.h2} style={{ fontSize: 20, marginBottom: 12 }}>
          Trip documents
        </h2>
        <div className="rows">
          {docs.map((d) => (
            <button
              key={d.id}
              type="button"
              className={styles.docLink}
              onClick={() => setOpenDoc(d)}
            >
              <span style={{ flex: 1 }}>
                <span style={{ fontWeight: 600, fontSize: 14, display: 'block' }}>{d.t}</span>
                <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{d.s}</span>
              </span>
              <IconDownload size={18} />
            </button>
          ))}
        </div>
      </aside>

      {openDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={openDoc.t}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 300,
            background: 'rgba(15, 14, 12, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setOpenDoc(null)}
        >
          <div
            className="card"
            style={{ maxWidth: 540, width: '100%', padding: 26, position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="btn btn-ghost"
              style={{ position: 'absolute', top: 12, right: 12, padding: 6 }}
              onClick={() => setOpenDoc(null)}
              aria-label="Close document"
            >
              <IconX size={18} />
            </button>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 20, margin: '0 0 4px' }}>
              {openDoc.t}
            </h3>
            <div style={{ fontSize: 12, color: 'var(--color-neutral-700)', marginBottom: 16 }}>
              {openDoc.s}
            </div>
            <pre
              style={{
                whiteSpace: 'pre-wrap',
                fontFamily: 'inherit',
                fontSize: 14,
                lineHeight: 1.6,
                margin: '0 0 20px',
                color: 'var(--color-neutral-800)',
              }}
            >
              {openDoc.content || 'Detailed briefing attached by the organizer.'}
            </pre>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => downloadDoc(openDoc)}
            >
              Download briefing
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
