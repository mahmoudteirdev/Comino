'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { addComment, confirmRoute, toggleRouteVote } from '@/lib/actions/groups';
import { useCamino } from '@/lib/state/store';
import { Photo } from '@/components/ui/Photo';
import { TripTerrainLazy } from '@/components/three/TripTerrainLazy';
import { IconHeart, IconMessage } from '@/components/ui/Icon';
import type { GroupData } from '../types';
import styles from './RouteTab.module.css';

export function RouteTab({
  tripId,
  viewerInitials,
  organizerFirstName,
  routes,
  stops,
  routeVotes,
  routeProposals,
  commentsByRoute,
  discussionRouteId,
  confirmedRouteId,
  isOrganizer,
}: GroupData) {
  const router = useRouter();
  const { showToast } = useCamino();
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(
    discussionRouteId ?? routes[0]?.id ?? null
  );
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [voteOverlay, setVoteOverlay] = useState<Record<string, boolean>>({});

  const activeRouteId = selectedRouteId ?? routes[0]?.id ?? null;
  const activeComments = activeRouteId ? (commentsByRoute[activeRouteId] ?? []) : [];

  const [optimisticComments, addOptimistic] = useOptimistic(
    activeComments,
    (current, body: string) => [
      ...current,
      { who: 'You', initials: viewerInitials, ago: 'Just now', text: body },
    ]
  );

  const confirmed = Boolean(confirmedRouteId);
  const pick = routes.find((r) => r.isOrganizerPick);
  const decisionRoute = routes.find((r) => r.id === (activeRouteId ?? confirmedRouteId ?? pick?.id));

  async function onVote(routeId: string) {
    const currentVoted = voteOverlay[routeId] ?? routeVotes[routeId]?.voted ?? false;
    const next = !currentVoted;
    setVoteOverlay((v) => ({ ...v, [routeId]: next }));

    const result = await toggleRouteVote({ routeId });
    if (!result.ok) {
      setVoteOverlay((v) => {
        const copy = { ...v };
        delete copy[routeId];
        return copy;
      });
      showToast(result.error);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function post(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || !activeRouteId) return;

    setError(null);
    setDraft('');

    startTransition(async () => {
      addOptimistic(body);
      const result = await addComment({ routeId: activeRouteId, body });
      if (!result.ok) {
        setError(result.error);
        setDraft(body);
        return;
      }
      router.refresh();
    });
  }

  async function confirm() {
    const routeId = activeRouteId ?? confirmedRouteId ?? pick?.id ?? routes[0]?.id;
    if (!routeId) return;

    setError(null);
    const result = await confirmRoute({ tripId, routeId });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    showToast('Route confirmed and group notified');
    startTransition(() => router.refresh());
  }

  return (
    <div>
      <div className={styles.headRow}>
        <h2 className={styles.h2} style={{ flex: 1, minWidth: 240, marginBottom: 0 }}>
          Choose the route
        </h2>
        {confirmed ? (
          <span className="tag tag-accent-2">Route confirmed</span>
        ) : (
          <span className="tag tag-neutral">Decision pending · {organizerFirstName} decides Fri</span>
        )}
      </div>

      <div className={styles.grid}>
        {routes.map((r) => {
          const isChosen = r.id === (confirmedRouteId ?? pick?.id);
          const isSelected = r.id === activeRouteId;
          const baseVote = routeVotes[r.id] ?? { extra: 0, voted: false };
          const voted = voteOverlay[r.id] ?? baseVote.voted;
          const voteDelta = voted === baseVote.voted ? 0 : voted ? 1 : -1;
          const totalLikes = r.likes + baseVote.extra + voteDelta;

          return (
            <div
              key={r.id}
              className={`card ${styles.routeCard}`}
              style={{
                border: `2px solid ${
                  isChosen && confirmed
                    ? 'var(--color-accent-2)'
                    : isSelected
                      ? 'var(--color-accent)'
                      : 'transparent'
                }`,
              }}
            >
              <button
                type="button"
                onClick={() => setSelectedRouteId(r.id)}
                style={{
                  border: 'none',
                  padding: 0,
                  background: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                <div className={`washed ${styles.routeMedia}`}>
                  <Photo src={r.img} alt={`${r.name} route map`} />
                  {isChosen && (
                    <span className={`tag tag-accent ${styles.pickTag}`}>
                      {confirmed ? 'Confirmed ✓' : "Organizer's pick"}
                    </span>
                  )}
                </div>
                <div style={{ padding: '16px 16px 8px' }}>
                  <h3 className={styles.routeName}>{r.name}</h3>
                  <div className={styles.routeMeta}>{r.meta}</div>
                  <p className={styles.routeDesc}>{r.desc}</p>
                </div>
              </button>
              <div className={styles.routeStats} style={{ padding: '0 16px 16px' }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: '4px 8px', fontSize: 13 }}
                  onClick={() => setSelectedRouteId(r.id)}
                >
                  <IconMessage size={14} />
                  <span style={{ marginLeft: 4 }}>
                    {r.id === activeRouteId ? optimisticComments.length : r.comments}
                  </span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: '4px 8px', fontSize: 13 }}
                  aria-pressed={voted}
                  aria-label={`Vote for ${r.name}`}
                  onClick={() => onVote(r.id)}
                >
                  <IconHeart
                    size={14}
                    fill={voted ? 'var(--color-accent)' : 'none'}
                    stroke={voted ? 'var(--color-accent)' : 'currentColor'}
                  />
                  <span style={{ marginLeft: 4 }}>{totalLikes}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {stops.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <h3 className={styles.h3} style={{ marginBottom: 10 }}>
            3D route relief &amp; stops
          </h3>
          <TripTerrainLazy
            tripId={tripId}
            tripName={decisionRoute?.name ?? 'Group route'}
            stops={stops}
            height={340}
          />
        </div>
      )}

      {routeProposals.length > 0 && (
        <div className="card" style={{ padding: 20, marginBottom: 18 }}>
          <h3 className={styles.h3} style={{ marginBottom: 12 }}>
            Member itinerary proposals · {routeProposals.length}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {routeProposals.map((p) => (
              <div key={p.id} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--color-neutral-50)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className={styles.cAvatar}>{p.initials}</span>
                  <b style={{ fontSize: 13 }}>{p.who}</b>
                  <span style={{ fontSize: 12, color: 'var(--color-neutral-500)' }}>· {p.when}</span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {p.items.map((item, idx) => (
                    <span key={`${p.id}-${idx}`} className="tag tag-neutral" style={{ fontSize: 12 }}>
                      Day {item.day}: {item.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 20 }}>
        <h3 className={styles.h3}>Discussion · {decisionRoute?.name ?? 'Route'}</h3>

        <div className={styles.comments}>
          {optimisticComments.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--color-neutral-500)', margin: 0 }}>
              No comments on this route yet.
            </p>
          ) : (
            optimisticComments.map((c, i) => (
              <div key={i} style={{ display: 'flex', gap: 10 }}>
                <span className={styles.cAvatar}>{c.initials}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {c.who}{' '}
                    <span style={{ color: 'var(--color-neutral-500)', fontWeight: 400 }}>
                      · {c.ago}
                    </span>
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--color-neutral-800)', lineHeight: 1.45 }}>
                    {c.text}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <form style={{ display: 'flex', gap: 10 }} onSubmit={post}>
          <input
            className="input"
            style={{ flex: 1 }}
            placeholder="Add a comment…"
            aria-label="Add a comment"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary" disabled={isPending || !draft.trim()}>
            Post
          </button>
        </form>

        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}

        <div className={styles.decision}>
          <span className={styles.decisionNote}>
            Organizer decision — confirming locks the map to the selected route and notifies everyone.
          </span>
          {isOrganizer && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={confirm}
              disabled={confirmed || isPending}
            >
              {confirmed
                ? `${decisionRoute?.name ?? 'Route'} confirmed ✓`
                : `Confirm ${decisionRoute?.name ?? 'route'}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
