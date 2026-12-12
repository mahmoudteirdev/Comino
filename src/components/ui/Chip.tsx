'use client';

/* The pill toggle used for interests, age groups, trip styles and place
   categories. Ported from the prototype's chipStyle() — sage when active. */

import styles from './Chip.module.css';

interface ChipProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

export function Chip({ active, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={active ? styles.on : styles.off}
    >
      {children}
    </button>
  );
}
