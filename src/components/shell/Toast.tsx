'use client';

/* Centered status toast pill that clears the mobile tabbar and dismisses cleanly on click. */

import { useCamino } from '@/lib/state/store';
import { IconCheck } from '@/components/ui/Icon';
import styles from './Toast.module.css';

export function Toast() {
  const { state, set } = useCamino();
  if (!state.toast) return null;

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        role="status"
        aria-live="polite"
        className={styles.pill}
        onClick={() => set({ toast: '' })}
        title="Dismiss"
      >
        <span className={styles.icon}>
          <IconCheck size={17} strokeWidth={3} />
        </span>
        <span>{state.toast}</span>
      </button>
    </div>
  );
}
