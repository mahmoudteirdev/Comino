'use client';

/* Centered status toast pill that clears the mobile tabbar and dismisses cleanly on click. */

import { useCaminoActions, useToast } from '@/lib/state/store';
import { IconCheck } from '@/components/ui/Icon';
import styles from './Toast.module.css';

export function Toast() {
  const toast = useToast();
  const { showToast } = useCaminoActions();
  if (!toast) return null;

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        role="status"
        aria-live="polite"
        className={styles.pill}
        onClick={() => showToast('')}
        title="Dismiss"
      >
        <span className={styles.icon}>
          <IconCheck size={17} />
        </span>
        <span>{toast}</span>
      </button>
    </div>
  );
}
