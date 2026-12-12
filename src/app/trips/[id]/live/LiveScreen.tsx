'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ScheduleItem, Trip } from '@/lib/types';
import { checkIn } from '@/lib/actions/groups';
import { useCamino } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { IconCheck, IconChevronLeft } from '@/components/ui/Icon';
import styles from './LiveScreen.module.css';

function IconSun() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function IconAlert() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

interface LiveScreenProps {
  trip: Trip;
  schedule: ScheduleItem[];
  day: number;
  totalDays: number;
  checkedIn: boolean;
  onsite: { initials: string; name: string; checkedIn: boolean; sage: boolean }[];
}

export function LiveScreen({
  trip,
  schedule,
  day,
  totalDays,
  checkedIn,
  onsite,
}: LiveScreenProps) {
  const { showToast } = useCamino();
  const router = useRouter();
  const [optimisticIn, setOptimisticIn] = useState(false);
  const [pending, startTransition] = useTransition();
  const isCheckedIn = checkedIn || optimisticIn;
  const checkedCount = onsite.filter((o) => o.checkedIn).length + (optimisticIn && !checkedIn ? 1 : 0);

  function checkInNow() {
    setOptimisticIn(true);
    startTransition(async () => {
      const result = await checkIn({ tripId: trip.id, day });
      if (!result.ok) {
        setOptimisticIn(false);
        showToast(result.error);
        return;
      }
      showToast('Checked in for today');
      router.refresh();
    });
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 14 }}
        onClick={() => router.push(routes.group(trip.id))}
      >
        <IconChevronLeft size={18} /> Group
      </button>

      <div className={`card elev-sm ${styles.banner}`}>
        <div className={styles.bannerInner}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div className={styles.kicker}>
              Live now · Day {day} of {totalDays}
            </div>
            <div className={styles.place}>{trip.place}</div>
          </div>
          <div className={styles.weather}>
            <IconSun /> On-site active
          </div>
        </div>
      </div>

      <div className={styles.cols}>
        <div>
          <h2 className={styles.h2}>Today’s schedule</h2>
          <div className={styles.stack}>
            {schedule.map((e) => (
              <div key={e.time} className={`card ${styles.slot}`}>
                <div className={styles.time}>{e.time}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{e.title}</div>
                </div>
                <span className={`tag ${e.tagClass}`}>{e.tag}</span>
                {e.done && (
                  <span style={{ color: 'var(--color-accent-2)' }}>
                    <IconCheck size={20} strokeWidth={3} />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <aside className={styles.aside}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>Daily check-in</div>
            {isCheckedIn ? (
              <>
                <div className={styles.checkedIn}>
                  <IconCheck size={20} strokeWidth={3} /> Checked in
                </div>
                <p style={{ fontSize: 13, color: 'var(--color-neutral-600)', margin: '8px 0 0' }}>
                  Your group knows you’re safe and accounted for today.
                </p>
              </>
            ) : (
              <>
                <p style={{ fontSize: 13, color: 'var(--color-neutral-600)', margin: '0 0 12px' }}>
                  Let the group know you’re safe and accounted for today.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={checkInNow}
                  disabled={pending}
                >
                  I’m checked in
                </button>
              </>
            )}
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 12 }}>On site now</div>
            <div className={styles.faces}>
              {onsite.slice(0, 4).map((p) => (
                <span
                  key={p.initials}
                  title={`${p.name}${p.checkedIn ? ' · checked in' : ''}`}
                  className={p.sage ? styles.faceSage : styles.faceClay}
                >
                  {p.initials}
                </span>
              ))}
              <span style={{ fontSize: 13, color: 'var(--color-neutral-600)', marginLeft: 4 }}>
                {checkedCount} / {onsite.length} checked in
              </span>
            </div>
            <Link href={routes.group(trip.id)} className="btn btn-secondary btn-block">
              Message the group
            </Link>
          </div>

          <Link href={`${routes.sos}?trip=${trip.id}`} className={styles.sos}>
            <IconAlert /> Emergency SOS
          </Link>
        </aside>
      </div>
    </main>
  );
}
