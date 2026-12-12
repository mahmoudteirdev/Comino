'use client';

/* The pill switch used in settings. Ported from the prototype's inline
   toggle markup, as a real switch-role button. */

import styles from './Toggle.module.css';

interface ToggleProps {
  on: boolean;
  onChange: () => void;
  label: string;
}

export function Toggle({ on, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={on ? styles.on : styles.off}
    >
      <span className={styles.knob} />
    </button>
  );
}
