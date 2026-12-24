'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import styles from './TripAssistant.module.css';

const TripAssistantChat = dynamic(() => import('./TripAssistantChat'), {
  ssr: false,
  loading: () => <p role="status">Loading…</p>,
});

export function TripAssistant({ surface }: { surface: 'search' | 'explore' }) {
  const [open, setOpen] = useState(false);
  /* Stays mounted once opened, so hiding the assistant keeps the conversation. */
  const [opened, setOpened] = useState(false);

  return (
    <section className={styles.box} aria-label="Camino AI Trip Concierge">
      <div className={styles.headerRow}>
        <p className={styles.lead}>Describe the trip you want and get matches.</p>
        <button
          type="button"
          className="btn btn-secondary"
          aria-expanded={open}
          onClick={() => {
            setOpen((v) => !v);
            setOpened(true);
          }}
        >
          {open ? 'Hide assistant' : 'Ask Camino AI'}
        </button>
      </div>

      {opened && (
        <div hidden={!open}>
          <TripAssistantChat surface={surface} />
        </div>
      )}
    </section>
  );
}
