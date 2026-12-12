'use client';

/* The trip planner. Ported from the prototype's `isPlanner` block: places you
   saved from Explore, bucketed into days 1–4, plus your favourites.

   Server-backed now: the items and favourites are the actor's own rows, read on
   the server and passed in. Moving a place between days, removing it, and
   proposing the itinerary are Server Actions; the day moves and removals apply
   optimistically and reconcile on router.refresh(). */

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { getFavorites, getPlanner } from '@/lib/dal/social';
import { movePlanDay, proposeItinerary, togglePlan } from '@/lib/actions/social';
import { useCamino } from '@/lib/state/store';
import { routes } from '@/lib/routes';
import { Photo, img } from '@/components/ui/Photo';
import { IconChevronLeft } from '@/components/ui/Icon';
import styles from './PlannerScreen.module.css';

type PlannerItems = Awaited<ReturnType<typeof getPlanner>>;
type FavItems = Awaited<ReturnType<typeof getFavorites>>;

function IconUp() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m18 15-6-6-6 6" />
    </svg>
  );
}
function IconDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
function IconSend() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6, verticalAlign: -3 }} aria-hidden>
      <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
    </svg>
  );
}

interface PlannerScreenProps {
  plannerItems: PlannerItems;
  favItems: FavItems;
  groups: { id: string; name: string }[];
}

export function PlannerScreen({ plannerItems, favItems, groups }: PlannerScreenProps) {
  const { showToast } = useCamino();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [targetTripId, setTargetTripId] = useState(groups[0]?.id ?? 'turtle');

  /* Optimistic overlays: a removed set and a per-place day override. The Server
     Action persists and router.refresh() brings the authoritative rows back; a
     rejected write rolls the overlay back and surfaces the reason. */
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [dayOverride, setDayOverride] = useState<Record<string, number>>({});

  const items = useMemo(
    () =>
      plannerItems
        .filter((p) => !removed.has(p.id))
        .map((p) => ({ ...p, day: dayOverride[p.id] ?? p.day })),
    [plannerItems, removed, dayOverride]
  );

  const dayGroups = [1, 2, 3, 4]
    .map((day) => ({ day, label: `Day ${day}`, items: items.filter((p) => p.day === day) }))
    .filter((g) => g.items.length > 0);

  function openPlace(id: string) {
    // Explore reads its drill-down from the URL now, so deep-link straight in.
    router.push(`${routes.explore}?level=place&place=${id}`);
  }

  async function remove(id: string) {
    setRemoved((s) => new Set(s).add(id));

    const result = await togglePlan({ placeId: id });
    if (!result.ok) {
      setRemoved((s) => {
        const copy = new Set(s);
        copy.delete(id);
        return copy;
      });
      showToast(result.error);
      return;
    }
    showToast('Removed from planner');
    startTransition(() => router.refresh());
  }

  async function move(id: string, delta: -1 | 1) {
    const current = dayOverride[id] ?? plannerItems.find((p) => p.id === id)?.day ?? 1;
    const next = Math.min(4, Math.max(1, current + delta));
    if (next === current) return;
    setDayOverride((o) => ({ ...o, [id]: next }));

    const result = await movePlanDay({ placeId: id, delta });
    if (!result.ok) {
      setDayOverride((o) => {
        const copy = { ...o };
        delete copy[id];
        return copy;
      });
      showToast(result.error);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function propose() {
    if (!targetTripId) {
      showToast('Join a group first to propose an itinerary');
      return;
    }
    const result = await proposeItinerary({ tripId: targetTripId });
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    showToast('Itinerary proposed to your group');
    router.push(routes.groupTab(targetTripId, 'route'));
  }

  return (
    <main className={`st-fade ${styles.main}`}>
      <button
        type="button"
        className="btn btn-ghost"
        style={{ paddingLeft: 10, marginBottom: 14 }}
        onClick={() => router.push(routes.explore)}
      >
        <IconChevronLeft size={18} /> Explore
      </button>

      <h1 className={styles.h1}>Your planner</h1>

      {items.length === 0 ? (
        <div className="card" style={{ padding: 44, textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 22, marginBottom: 6 }}>
            Nothing planned yet
          </div>
          <p style={{ color: 'var(--color-neutral-600)', margin: '0 0 16px', fontSize: 14 }}>
            Explore places and tap “Add to planner” to build your trip.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => router.push(routes.explore)}
          >
            Start exploring
          </button>
        </div>
      ) : (
        <>
          <div className={styles.actions}>
            <span className={styles.hint}>
              Assign places to days, then propose the itinerary to a group.
            </span>
            {groups.length > 1 && (
              <select
                className="input"
                value={targetTripId}
                onChange={(e) => setTargetTripId(e.target.value)}
                aria-label="Target group"
                style={{ width: 'auto' }}
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            )}
            <button type="button" className="btn btn-primary" onClick={propose}>
              <IconSend />
              Propose to group
            </button>
          </div>

          <div className={styles.days}>
            {dayGroups.map((g) => (
              <div key={g.day}>
                <div className={styles.dayHead}>
                  <span className={styles.dayNum}>{g.day}</span>
                  <h2 className={styles.dayLabel}>{g.label}</h2>
                </div>
                <div className={styles.dayItems}>
                  {g.items.map((p) => (
                    <div key={p.id} className={`card ${styles.item}`}>
                      <button
                        type="button"
                        className={`washed ${styles.thumb}`}
                        onClick={() => openPlace(p.id)}
                        aria-label={`Open ${p.name}`}
                      >
                        <Photo src={img(`poi-${p.id}`, 200, 160)} alt="" />
                      </button>
                      <button type="button" className={styles.itemText} onClick={() => openPlace(p.id)}>
                        <span style={{ fontWeight: 600, display: 'block' }}>{p.name}</span>
                        <span style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>
                          {p.cat} · {p.city}
                        </span>
                      </button>
                      <div style={{ display: 'flex', gap: 4, flex: 'none' }}>
                        <button
                          type="button"
                          className={styles.move}
                          aria-label={`Move ${p.name} to an earlier day`}
                          onClick={() => move(p.id, -1)}
                        >
                          <IconUp />
                        </button>
                        <button
                          type="button"
                          className={styles.move}
                          aria-label={`Move ${p.name} to a later day`}
                          onClick={() => move(p.id, 1)}
                        >
                          <IconDown />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: '6px 10px' }}
                          onClick={() => remove(p.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {favItems.length > 0 && (
        <>
          <h2 className={styles.h2}>Favourites</h2>
          <div className={styles.favGrid}>
            {favItems.map((f) => (
              <article key={f.id} className={`card elev-sm ${styles.fav}`}>
                <button type="button" className={styles.favBtn} onClick={() => openPlace(f.id)}>
                  <div className={`washed ${styles.favMedia}`}>
                    <Photo src={img(`poi-${f.id}`, 200, 160)} alt="" />
                  </div>
                  <div style={{ padding: '12px 14px' }}>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{f.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{f.city}</div>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
