'use client';

/* A direct-message thread. Ported from the prototype's `isDM` block.

   Server-backed now: the messages are dm_messages rows and sending goes through
   the sendDm Server Action, with an optimistic append so the bubble shows at
   once. If the thread does not exist yet (a conversation opened from elsewhere
   that has never been used), the first send opens it via openDm and then posts.
   The correspondent and thread come from the URL, so a thread is linkable and
   survives a reload. */

import { useEffect, useOptimistic, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { openDm, sendDm } from '@/lib/actions/social';
import { routes } from '@/lib/routes';
import { IconChevronLeft } from '@/components/ui/Icon';
import styles from './DmScreen.module.css';

interface DmScreenProps {
  name: string;
  initials: string;
  otherId: string;
  threadId: string | null;
  messages: { mine: boolean; text: string }[];
}

export function DmScreen({ name, initials, otherId, threadId, messages }: DmScreenProps) {
  const router = useRouter();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh();
    }, 6000);
    return () => clearInterval(id);
  }, [router]);

  const [optimistic, addOptimistic] = useOptimistic(messages, (current, text: string) => [
    ...current,
    { mine: true, text },
  ]);

  function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;

    setError(null);
    setDraft('');
    inputRef.current?.focus();

    startTransition(async () => {
      addOptimistic(body);

      /* The thread may not exist yet; the first message creates it. */
      let tid = threadId;
      if (!tid) {
        const opened = await openDm({ withUserId: otherId });
        if (!opened.ok) {
          setError(opened.error);
          setDraft(body);
          return;
        }
        tid = opened.data.threadId;
      }

      const result = await sendDm({ threadId: tid, body });
      if (!result.ok) {
        setError(result.error);
        setDraft(body);
        return;
      }
      router.refresh();
    });
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 14 }}
        onClick={() => router.push(routes.messages)}
      >
        <IconChevronLeft size={18} /> Back
      </button>

      <div className={`card ${styles.panel}`}>
        <header className={styles.head}>
          <span className={styles.avatar}>{initials}</span>
          <div>
            <div style={{ fontWeight: 700 }}>{name}</div>
            <div style={{ fontSize: 12, color: 'var(--color-accent-2)' }}>Direct message</div>
          </div>
        </header>

        <div className={styles.stream}>
          {optimistic.map((m, i) => (
            <div key={i} className={m.mine ? styles.mine : styles.other}>
              {m.text}
            </div>
          ))}
        </div>

        {error && (
          <p role="alert" style={{ color: 'var(--color-danger-600)', fontSize: 13, padding: '0 4px' }}>
            {error}
          </p>
        )}

        <form className={styles.composer} onSubmit={send}>
          <input
            ref={inputRef}
            className="input"
            style={{ flex: 1 }}
            placeholder={`Message ${name}…`}
            aria-label={`Message ${name}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={isPending || !draft.trim()}>
            Send
          </button>
        </form>
      </div>
    </main>
  );
}
