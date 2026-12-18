'use client';

/* Interactive AI Trip Concierge powered by AI SDK v6 (useChat + DefaultChatTransport)
   and grounded in Camino's live trips & 195-country World Atlas. */

import { Fragment, useMemo, useState } from 'react';
import Link from 'next/link';
import { DefaultChatTransport } from 'ai';
import { useChat } from '@ai-sdk/react';
import styles from './TripAssistant.module.css';

const QUICK_PROMPTS: Record<'search' | 'explore', readonly string[]> = {
  search: [
    'Volunteer coastal trip under €900',
    'Moderate adventure trips open now',
    'Family-friendly trips with spots left',
  ],
  explore: [
    'Cities to visit in Palestine',
    'Coastal destinations in Portugal',
    'Mountain treks & trails to explore',
  ],
};

function renderWithInternalLinks(text: string) {
  const parts = text.split(/(\/(?:trips|explore)[^\s)]*)/g);
  return parts.map((segment, i) => {
    if (/^\/(?:trips|explore)/.test(segment)) {
      const label = segment.startsWith('/trips/')
        ? 'Open trip →'
        : 'Explore destination →';
      return (
        <Link key={`${segment}-${i}`} href={segment} className={styles.inlineLink}>
          {label}
        </Link>
      );
    }
    return <Fragment key={i}>{segment}</Fragment>;
  });
}

export function TripAssistant({ surface }: { surface: 'search' | 'explore' }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');

  const transport = useMemo(
    () => new DefaultChatTransport({ api: '/api/chat', body: { surface } }),
    [surface]
  );

  const { messages, sendMessage, status, error } = useChat({ transport });
  const busy = status === 'submitted' || status === 'streaming';

  async function ask(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    setOpen(true);
    setInput('');
    await sendMessage({ text: clean });
  }

  return (
    <section className={`card ${styles.box}`} aria-label="Camino AI Trip Concierge">
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <span className={styles.badge} aria-hidden="true">
            ✦
          </span>
          <div>
            <div className={styles.title}>Ask Camino AI</div>
            <div className={styles.subtitle}>
              Match open trips, budgets, and 195-country Atlas destinations in seconds.
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Hide assistant' : 'Ask Camino AI'}
        </button>
      </div>

      {open && (
        <div className={styles.body}>
          <div className={styles.prompts}>
            {QUICK_PROMPTS[surface].map((q) => (
              <button
                key={q}
                type="button"
                className="chip"
                style={{ cursor: 'pointer' }}
                disabled={busy}
                onClick={() => void ask(q)}
              >
                {q}
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <div className={styles.messages} aria-live="polite">
              {messages.map((m) => {
                const text = m.parts
                  .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
                  .map((p) => p.text)
                  .join('');
                if (!text) return null;
                return (
                  <div
                    key={m.id}
                    className={m.role === 'user' ? styles.msgUser : styles.msgAssistant}
                  >
                    {m.role === 'assistant' ? renderWithInternalLinks(text) : text}
                  </div>
                );
              })}
            </div>
          )}

          {error && (
            <p role="alert" className={styles.error}>
              Unable to reach assistant right now — try again or use filters below.
            </p>
          )}

          <form
            className={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              void ask(input);
            }}
          >
            <input
              type="text"
              className="input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Volunteer coastal trip under €900 or cities in Palestine…"
              aria-label="Ask Camino AI a travel question"
            />
            <button type="submit" className="btn btn-primary" disabled={busy || !input.trim()}>
              {busy ? 'Thinking…' : 'Ask'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
