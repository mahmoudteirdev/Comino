'use client';

/* The pill that confirms an action, ported from the prototype's toast. */

import { useCamino } from '@/lib/state/store';
import { IconCheck } from '@/components/ui/Icon';

export function Toast() {
  const { state } = useCamino();
  if (!state.toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 24,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 200,
        background: 'var(--color-text)',
        color: 'var(--color-bg)',
        padding: '12px 22px',
        borderRadius: 999,
        boxShadow: 'var(--shadow-lg)',
        fontWeight: 600,
        fontSize: 14,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        animation: 'stFade .25s ease both',
      }}
    >
      <span style={{ color: 'var(--color-accent-2)', display: 'flex' }}>
        <IconCheck size={17} strokeWidth={3} />
      </span>
      {state.toast}
    </div>
  );
}
