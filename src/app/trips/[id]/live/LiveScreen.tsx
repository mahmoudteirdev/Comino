'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ScheduleItem, Trip } from '@/lib/types';
import { checkIn } from '@/lib/actions/groups';
import { useCaminoActions } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { IconAlert, IconCheck, IconChevronLeft } from '@/components/ui/Icon';
import styles from './LiveScreen.module.css';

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
  const { showToast } = useCaminoActions();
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

      <header className={styles.banner}>
        <h1 className={styles.place}>{trip.place}</h1>
        <div style={{ color: 'var(--color-neutral-700)' }}>
          Live now · Day {day} of {totalDays}
        </div>
      </header>

      <div className={styles.cols}>
        <div>
          <h2 className={styles.h2}>Today’s schedule</h2>
          <div className="rows">
            {schedule.map((e) => (
              <div key={e.time} className={styles.slot}>
                <div className={styles.time}>{e.time}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{e.title}</div>
                </div>
                <span className={`tag ${e.tagClass}`}>{e.tag}</span>
                {e.done && (
                  <span style={{ color: 'var(--color-accent-2-700)' }}>
                    <IconCheck size={20} />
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
                <div className={`${styles.checkedIn} ${optimisticIn ? 'draw-check' : ''}`}>
                  <IconCheck size={20} /> Checked in
                </div>
                <p style={{ fontSize: 14, color: 'var(--color-neutral-700)', margin: '8px 0 0' }}>
                  Your group knows you’re safe and accounted for today.
                </p>
              </>
            ) : (
              <>
                <p style={{ fontSize: 14, color: 'var(--color-neutral-700)', margin: '0 0 12px' }}>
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

          <div>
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
              <span style={{ fontSize: 14, color: 'var(--color-neutral-700)', marginLeft: 4 }}>
                {checkedCount} / {onsite.length} checked in
              </span>
            </div>
            <Link href={routes.group(trip.id)} className="btn btn-secondary btn-block">
              Message the group
            </Link>
          </div>

          <Link href={`${routes.sos}?trip=${trip.id}`} className={styles.sos}>
            <IconAlert size={18} /> Emergency SOS
          </Link>
        </aside>
      </div>
    </main>
  );
}
