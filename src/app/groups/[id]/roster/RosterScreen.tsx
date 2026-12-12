'use client';

import { useRouter } from 'next/navigation';
import type { getRoster } from '@/lib/dal/organizer';
import { routes } from '@/lib/routes';
import { IconChevronLeft } from '@/components/ui/Icon';
import styles from './RosterScreen.module.css';

function csvCell(val: string): string {
  return `"${val.replace(/"/g, '""')}"`;
}

export function RosterScreen({ roster: ROSTER }: { roster: Awaited<ReturnType<typeof getRoster>> }) {
  const router = useRouter();

  function exportCsv() {
    const header = ['Name', 'Initials', 'Role', 'Payment Status'];
    const lines = [
      header.map(csvCell).join(','),
      ...ROSTER.map((r) => [r.name, r.initials, r.role, r.status].map(csvCell).join(',')),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'camino-roster.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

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

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 18 }}>
        <h1 className={styles.h1}>Roster</h1>
        <button type="button" className="btn btn-secondary" onClick={exportCsv}>
          Export CSV
        </button>
      </div>

      <div className="card" style={{ padding: 8 }}>
        {ROSTER.map((m, i) => (
          <div
            key={m.name}
            className={styles.row}
            style={{ borderBottom: i === ROSTER.length - 1 ? 'none' : undefined }}
          >
            <span className={styles.avatar}>{m.initials}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{m.name}</div>
              <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{m.role}</div>
            </div>
            <span className={`tag ${m.statusClass}`} style={{ padding: '2px 10px', fontSize: 11 }}>
              {m.status}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}
