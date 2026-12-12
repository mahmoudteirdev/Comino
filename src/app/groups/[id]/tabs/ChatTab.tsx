'use client';

import { useEffect, useOptimistic, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { resolveRequest } from '@/lib/actions/trips';
import { sendMessage } from '@/lib/actions/groups';
import { useCamino } from '@/lib/state/store';
import { useUrlState } from '@/lib/url-state';
import { Photo, img } from '@/components/ui/Photo';
import { IconCheck, IconPlus, IconX } from '@/components/ui/Icon';
import type { GroupData } from '../types';
import styles from './ChatTab.module.css';

export function ChatTab({
  tripId,
  viewerInitials,
  datesLabel,
  tripPlace,
  confirmedRouteId,
  messages,
  pendingRequests,
  isOrganizer,
}: GroupData) {
  const { set } = useCamino();
  const { set: setUrl } = useUrlState();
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

  const [optimistic, addOptimistic] = useOptimistic(
    messages,
    (current, body: string) => [
      ...current,
      { who: 'You', initials: viewerInitials, text: body, mine: true, isOrg: false },
    ]
  );

  function goTab(tab: string) {
    set({ tab });
    setUrl({ tab });
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;

    setError(null);
    setDraft('');
    inputRef.current?.focus();

    startTransition(async () => {
      addOptimistic(body);
      const result = await sendMessage({ tripId, body });
      if (!result.ok) {
        setError(result.error);
        setDraft(body);
        return;
      }
      router.refresh();
    });
  }

  async function resolve(requestId: string, approved: boolean) {
    const result = await resolveRequest({ requestId, approved });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    startTransition(() => router.refresh());
  }

  const pending = pendingRequests[0];

  return (
    <div className={styles.split}>
      <div className={`card ${styles.panel}`}>
        <div className={styles.stream}>
          {optimistic.length === 0 ? (
            <p style={{ color: 'var(--color-neutral-500)', fontSize: 14, textAlign: 'center', margin: 'auto 0' }}>
              No messages yet — say hello to your travel crew!
            </p>
          ) : (
            optimistic.map((m, i) =>
              m.mine ? (
                <div key={i} className={styles.mineWrap}>
                  <div className={styles.mine}>{m.text}</div>
                </div>
              ) : (
                <div key={i} className={styles.otherWrap}>
                  <span className={styles.avatar}>{m.initials}</span>
                  <div>
                    <div className={styles.who}>
                      {m.who}
                      {m.isOrg && (
                        <span
                          className="tag tag-accent"
                          style={{ padding: '1px 8px', fontSize: 10, marginLeft: 6 }}
                        >
                          organizer
                        </span>
                      )}
                    </div>
                    <div className={styles.other}>{m.text}</div>
                  </div>
                </div>
              )
            )
          )}

          <button type="button" className={styles.pinned} onClick={() => goTab('route')}>
            <IconPlus size={15} />{' '}
            {confirmedRouteId
              ? 'Pinned: Route confirmed — view details →'
              : 'Pinned: Route decision — comment & vote →'}
          </button>
        </div>

        <form className={styles.composer} onSubmit={send}>
          <input
            ref={inputRef}
            className="input"
            style={{ flex: 1 }}
            placeholder="Message the group…"
            aria-label="Message the group"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={isPending || !draft.trim()}>
            Send
          </button>
        </form>

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </div>

      <aside className={styles.aside}>
        <div className="card" style={{ padding: 18 }}>
          <div className="card-kicker">Next trip</div>
          <div className={styles.next}>{datesLabel}</div>
          <div style={{ fontSize: 13, color: 'var(--color-neutral-700)' }}>
            {tripPlace} · {confirmedRouteId ? 'route confirmed' : 'route confirmed soon'}
          </div>
        </div>

        <div className="card" style={{ padding: 18 }}>
          <div className="card-kicker" style={{ marginBottom: 8 }}>
            Mini map
          </div>
          <button
            type="button"
            className={`washed ${styles.mini}`}
            onClick={() => goTab('map')}
          >
            <Photo src={img('coast', 400, 220)} alt="Open the route map" />
          </button>
        </div>

        {isOrganizer && pending && (
          <div className="card" style={{ padding: 18 }}>
            <div className="card-kicker" style={{ marginBottom: 10 }}>
              Join requests · organizer
            </div>
            <div className={styles.req}>
              <span className={styles.reqAvatar}>{pending.initials}</span>
              <span style={{ flex: 1, fontSize: 13 }}>{pending.name} wants to join</span>
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: '5px 9px' }}
                aria-label={`Approve ${pending.name}`}
                onClick={() => resolve(pending.id, true)}
              >
                <IconCheck size={14} strokeWidth={3} />
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '5px 9px' }}
                aria-label={`Decline ${pending.name}`}
                onClick={() => resolve(pending.id, false)}
              >
                <IconX size={14} strokeWidth={3} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
