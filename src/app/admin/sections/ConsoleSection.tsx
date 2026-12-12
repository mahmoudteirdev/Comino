'use client';

/* One console section at a time, keyed off state.consoleSec.

   Every section reads from the `data` the server aggregated (getConsoleData) —
   KPIs, listings, moderation queue, analytics and the authored content lists —
   rather than src/data constants. The org and admin consoles share ids (dash,
   mod); `isAdmin` picks the variant where they differ. The two writes wired here,
   advancing a listing and moderating a review, go through Server Actions the
   role is authorized for, applied optimistically and reconciled on refresh. */

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  advanceListing,
  createPlace,
  moderateReview,
  updateOrgStatus,
} from '@/lib/actions/organizer';
import { addGroupMedia } from '@/lib/actions/groups';
import { routes } from '@/lib/routes';
import { useCamino } from '@/lib/state/store';
import { useCaminoActions } from '@/lib/state/actions';
import { Photo, img } from '@/components/ui/Photo';
import type { ConsoleData } from '../types';
import styles from './ConsoleSection.module.css';

/* Kanban columns and the order a listing advances through — UI structure, kept
   inline now that the data comes from the database. */
const KANBAN_COLS = [
  { id: 'draft', label: 'Draft' },
  { id: 'live', label: 'Live' },
  { id: 'full', label: 'Full' },
  { id: 'past', label: 'Past' },
];
const KANBAN_ORDER = KANBAN_COLS.map((c) => c.id);
const WIZ_STEPS = ['Basics', 'Itinerary', 'Media', 'Pricing', 'Publish'];

/* — the dashboard's sign-up sparkline. Pads to two points so a single week (or
   none) still renders a valid polyline rather than dividing by zero. — */
function sparkline(input: number[], w = 640, h = 150) {
  const values = input.length >= 2 ? input : [input[0] ?? 0, input[0] ?? 0];
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const step = w / (values.length - 1);
  const pts = values.map((v, i) => [i * step, h - ((v - min) / span) * (h - 20) - 10]);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `M0,${h} ${pts.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} L${w},${h} Z`;
  return { line, area };
}

export function ConsoleSection({
  section,
  data,
  query = '',
}: {
  section: string;
  data: ConsoleData;
  query?: string;
}) {
  const { state, set } = useCamino();
  const { showToast } = useCaminoActions();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const mediaInputRef = useRef<HTMLInputElement>(null);

  /* Optimistic overlays: a listing's advanced status, and reviews already
     moderated away. Both reconcile when router.refresh re-reads. */
  const [moved, setMoved] = useState<Record<string, string>>({});
  const [modDone, setModDone] = useState<Set<string>>(new Set());
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [showPlaceForm, setShowPlaceForm] = useState(false);
  const [placeCityId, setPlaceCityId] = useState(data.cityOptions[0]?.id ?? '');
  const [placeName, setPlaceName] = useState('');
  const [placeCat, setPlaceCat] = useState('Nature');
  const [placeBlurb, setPlaceBlurb] = useState('');
  const [savingPlace, setSavingPlace] = useState(false);
  const [orgStatuses, setOrgStatuses] = useState<Record<string, string>>({});

  const q = query.trim().toLowerCase();

  async function advance(id: string, current: string) {
    const next = KANBAN_ORDER[Math.min(KANBAN_ORDER.length - 1, KANBAN_ORDER.indexOf(current) + 1)];
    if (next === current) return;
    setMoved((m) => ({ ...m, [id]: next }));

    const result = await advanceListing({ tripId: id });
    if (!result.ok) {
      setMoved((m) => {
        const copy = { ...m };
        delete copy[id];
        return copy;
      });
      showToast(result.error);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function moderate(reviewId: string, action: 'approve' | 'remove' | 'keep', toast: string) {
    setModDone((s) => new Set(s).add(reviewId));

    const result = await moderateReview({ reviewId, action });
    if (!result.ok) {
      setModDone((s) => {
        const copy = new Set(s);
        copy.delete(reviewId);
        return copy;
      });
      showToast(result.error);
      return;
    }
    showToast(toast);
    startTransition(() => router.refresh());
  }

  async function handleMediaUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('folder', 'media');
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      const payload = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !payload.url) {
        showToast(payload.error ?? 'Upload failed');
        return;
      }
      const targetTripId = data.listings[0]?.id ?? 'turtle';
      const saved = await addGroupMedia({
        tripId: targetTripId,
        url: payload.url,
        caption: file.name.replace(/\.[^.]+$/, ''),
        kind: 'image',
      });
      if (!saved.ok) {
        showToast(saved.error);
        return;
      }
      showToast('Uploaded to media library');
      startTransition(() => router.refresh());
    } finally {
      setUploadingMedia(false);
      if (mediaInputRef.current) mediaInputRef.current.value = '';
    }
  }

  async function handleCreatePlace() {
    if (!placeCityId || placeName.trim().length < 2 || placeBlurb.trim().length < 5) {
      showToast('Enter a city, name, and short blurb');
      return;
    }
    setSavingPlace(true);
    const res = await createPlace({
      cityId: placeCityId,
      name: placeName.trim(),
      cat: placeCat,
      blurb: placeBlurb.trim(),
    });
    setSavingPlace(false);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    setPlaceName('');
    setPlaceBlurb('');
    setShowPlaceForm(false);
    showToast('Place added to the Atlas');
    startTransition(() => router.refresh());
  }

  async function changeOrgStatus(orgId: string, status: 'Verified' | 'Review' | 'Suspended') {
    setOrgStatuses((prev) => ({ ...prev, [orgId]: status }));
    const res = await updateOrgStatus({ orgId, status });
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    showToast(`Organization marked ${status}`);
    startTransition(() => router.refresh());
  }

  const kpis = data.kpis;

  switch (section) {
    /* ── dashboard ─────────────────────────────────────────────── */
    case 'dash': {
      const spark = sparkline(data.signups);
      const maxPayout = Math.max(1, ...data.payoutSeries.map((p) => p.v));

      return (
        <>
          <h1 className={styles.h1}>Dashboard</h1>

          <div className={styles.kpiGrid}>
            {kpis.map((k) => (
              <div key={k.label} className="card" style={{ padding: 18 }}>
                <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>{k.label}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                  <div className={styles.kpiVal}>{k.val}</div>
                  <span className={k.up ? styles.deltaUp : styles.deltaDown}>{k.delta}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--color-neutral-500)', marginTop: 2 }}>
                  {k.sub}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.chartRow}>
            <div className="card" style={{ padding: 20 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>Sign-ups</div>
              <div className={styles.chartSub}>Join requests by week</div>
              <svg viewBox="0 0 640 150" className={styles.spark} preserveAspectRatio="none" role="img" aria-label="Join requests by week">
                <path d={spark.area} fill="var(--color-accent-100)" />
                <polyline
                  points={spark.line}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>Payouts</div>
              <div className={styles.chartSub}>€ hundred-thousands / month</div>
              <div className={styles.bars}>
                {data.payoutSeries.map((b) => (
                  <div key={b.l} className={styles.barCol}>
                    <div
                      className={styles.bar}
                      style={{ height: `${(b.v / maxPayout) * 100}%` }}
                      title={`${b.l}: ${b.v}`}
                    />
                    <span style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{b.l}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.dashCols}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card" style={{ padding: 20 }}>
                <div style={{ fontWeight: 700, marginBottom: 12 }}>Upcoming departures</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {data.departures.map((d) => (
                    <div key={d.name}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
                        <b style={{ fontSize: 14, flex: 1 }}>{d.name}</b>
                        <span style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
                          {d.place} · {d.when}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className={styles.track}>
                          <span className={styles.fill} style={{ width: `${d.pct}%` }} />
                        </span>
                        <span className={styles.fillPct}>{d.fill}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: 20 }}>
                <div style={{ fontWeight: 700, marginBottom: 12 }}>Recent activity</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {data.activity.map((a, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 11 }}>
                      <span className={styles.actAvatar}>{a.initials}</span>
                      <div style={{ fontSize: 14, lineHeight: 1.4, flex: 1 }}>
                        <b>{a.who}</b> {a.text}
                        <div style={{ fontSize: 12, color: 'var(--color-neutral-500)' }}>
                          {a.when}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <span style={{ color: 'var(--color-accent)' }}>⚠</span>
                <b>Needs attention</b>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {data.alerts.map((a) => (
                  <div key={a.text} style={{ display: 'flex', alignItems: 'flex-start', gap: 11 }}>
                    <span
                      className={a.kind === 'urgent' ? styles.alertDotError : styles.alertDot}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, lineHeight: 1.4 }}>{a.text}</div>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ padding: '4px 0', fontSize: 13 }}
                        onClick={() => {
                          if (/review requests/i.test(a.cta)) {
                            router.push(routes.organizer);
                          } else if (/route/i.test(a.cta)) {
                            router.push(routes.groupTab(data.listings[0]?.id ?? 'turtle', 'route'));
                          } else {
                            set({ consoleSec: 'trips' });
                          }
                        }}
                      >
                        {a.cta} →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      );
    }

    /* ── trips kanban (org + admin "all trips") ────────────────── */
    case 'trips':
    case 'alltrips': {
      const filteredListings = q
        ? data.listings.filter(
            (l) => l.name.toLowerCase().includes(q) || l.place.toLowerCase().includes(q)
          )
        : data.listings;
      const cols = KANBAN_COLS.map((c) => ({
        ...c,
        cards: filteredListings.filter((l) => (moved[l.id] ?? l.status) === c.id),
      }));

      return (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <h1 className={styles.h1} style={{ flex: 1, marginBottom: 0 }}>
              {section === 'alltrips' ? 'All trips' : 'Trips'}
            </h1>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => router.push(routes.createTrip)}
            >
              ＋ New trip
            </button>
          </div>

          <div className={styles.kanban}>
            {cols.map((col) => (
              <div key={col.id} className={styles.column}>
                <div className={styles.columnHead}>
                  <b style={{ fontSize: 14 }}>{col.label}</b>
                  <span className={styles.count}>{col.cards.length}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {col.cards.map((l) => (
                    <div key={l.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                      <div className={`washed ${styles.cardMedia}`}>
                        <Photo src={img(l.seed, 300, 170)} alt="" />
                      </div>
                      <div style={{ padding: '12px 14px' }}>
                        <div className={styles.cardName}>{l.name}</div>
                        <div className={styles.cardMeta}>
                          {l.place} · {l.fill} · {l.price}
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ padding: '5px 11px', fontSize: 12 }}
                            onClick={() => router.push(routes.trip(l.id))}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            style={{ padding: '5px 11px', fontSize: 12 }}
                            onClick={() => advance(l.id, moved[l.id] ?? l.status)}
                          >
                            Move →
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      );
    }

    /* ── trip editor wizard ────────────────────────────────────── */
    case 'editor': {
      const step = state.wizStep;
      const last = WIZ_STEPS.length - 1;

      return (
        <>
          <h1 className={styles.h1}>New trip</h1>

          <ol className={styles.wiz}>
            {WIZ_STEPS.map((label, i) => (
              <li key={label} className={styles.wizStep}>
                <span className={i <= step ? styles.wizDotOn : styles.wizDot}>{i + 1}</span>
                <span className={i === step ? styles.wizLabelOn : styles.wizLabel}>{label}</span>
                {i < last && <span className={styles.wizRule} />}
              </li>
            ))}
          </ol>

          <div className="card" style={{ padding: 26 }}>
            <h2 className={styles.h2}>{WIZ_STEPS[step]}</h2>
            <p style={{ color: 'var(--color-neutral-600)', fontSize: 14 }}>
              {step === 0 && 'Title, destination, dates and group size.'}
              {step === 1 && 'Lay out the day-by-day plan and the route options.'}
              {step === 2 && 'Add the cover photo and the gallery.'}
              {step === 3 && 'Set the contribution, deposit and payout split.'}
              {step === 4 && 'Review everything, then make it discoverable.'}
            </p>

            <div className={styles.wizActions}>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={step === 0}
                onClick={() => set({ wizStep: Math.max(0, step - 1) })}
              >
                ← Back
              </button>
              {step < last ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => set({ wizStep: Math.min(last, step + 1) })}
                >
                  Continue →
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    /* The wizard has no real fields to submit; publishTrip
                       promotes an existing draft, so real trip creation waits on
                       a create form. This stays the prototype's demo step. */
                    set({ consoleSec: 'trips', wizStep: 0 });
                    showToast('Draft saved — add trip details to publish');
                  }}
                >
                  Publish trip
                </button>
              )}
            </div>
          </div>
        </>
      );
    }

    /* ── media library ─────────────────────────────────────────── */
    case 'media': {
      const items = data.mediaLibrary.length
        ? data.mediaLibrary
        : Array.from({ length: 8 }, (_, i) => ({
            id: `fallback-${i}`,
            url: img(`media${i}`, 400, 400),
            caption: `Gallery asset ${i + 1}`,
            tripId: 'turtle',
          }));

      return (
        <>
          <div className={styles.headRow}>
            <h1 className={styles.h1} style={{ flex: 1, marginBottom: 0 }}>
              Media library
            </h1>
            <input
              ref={mediaInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => handleMediaUpload(e.target.files)}
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={uploadingMedia}
              onClick={() => mediaInputRef.current?.click()}
            >
              {uploadingMedia ? 'Uploading…' : 'Upload'}
            </button>
          </div>
          <div className={styles.mediaGrid}>
            {items.map((m) => (
              <div key={m.id} className={`washed ${styles.mediaCell}`} title={m.caption}>
                <Photo src={m.url} alt={m.caption} />
              </div>
            ))}
          </div>
        </>
      );
    }

    /* ── atlas content ─────────────────────────────────────────── */
    case 'atlas': {
      const atlasRows = q
        ? data.content.atlasContent.filter(
            (a) => a.name.toLowerCase().includes(q) || a.city.toLowerCase().includes(q)
          )
        : data.content.atlasContent;

      return (
        <>
          <div className={styles.headRow}>
            <h1 className={styles.h1} style={{ flex: 1, marginBottom: 0 }}>
              Atlas content
            </h1>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowPlaceForm((v) => !v)}
            >
              {showPlaceForm ? 'Cancel' : '＋ New place'}
            </button>
          </div>
          {showPlaceForm && (
            <div className="card" style={{ padding: 18, marginBottom: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
                <select
                  className="input"
                  value={placeCityId}
                  onChange={(e) => setPlaceCityId(e.target.value)}
                  aria-label="City"
                >
                  {data.cityOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  className="input"
                  placeholder="Place name"
                  value={placeName}
                  onChange={(e) => setPlaceName(e.target.value)}
                />
                <select
                  className="input"
                  value={placeCat}
                  onChange={(e) => setPlaceCat(e.target.value)}
                  aria-label="Category"
                >
                  {['Beach', 'Landmark', 'Market', 'Museum', 'Nature', 'Viewpoint'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  className="input"
                  style={{ flex: 1 }}
                  placeholder="Short description for travellers…"
                  value={placeBlurb}
                  onChange={(e) => setPlaceBlurb(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={savingPlace}
                  onClick={handleCreatePlace}
                >
                  {savingPlace ? 'Saving…' : 'Save place'}
                </button>
              </div>
            </div>
          )}
          <div className="card" style={{ padding: 8 }}>
            {atlasRows.map((a, i) => (
              <div
                key={a.id}
                className={styles.listRow}
                style={{ borderBottom: i === atlasRows.length - 1 ? 'none' : undefined }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
                    {a.city} · {a.photos} photos
                  </div>
                </div>
                <span className={`tag ${a.cls}`} style={{ padding: '2px 10px', fontSize: 11 }}>
                  {a.status}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: '6px 12px' }}
                  onClick={() => router.push(routes.explore)}
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </>
      );
    }

    /* ── moderation ────────────────────────────────────────────── */
    case 'reviews':
    case 'mod': {
      const showFlagged = state.modTab === 'flagged';
      const rows = (showFlagged ? data.flaggedReviews : data.moderationQueue).filter(
        (m) => !modDone.has(m.id)
      );

      return (
        <>
          <h1 className={styles.h1}>{section === 'mod' ? 'Moderation' : 'Reviews & moderation'}</h1>

          <div className={styles.tabs} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!showFlagged}
              className={!showFlagged ? styles.tabOn : styles.tabOff}
              onClick={() => set({ modTab: 'queue' })}
            >
              Queue ({data.moderationQueue.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={showFlagged}
              className={showFlagged ? styles.tabOn : styles.tabOff}
              onClick={() => set({ modTab: 'flagged' })}
            >
              Flagged ({data.flaggedReviews.length})
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {rows.map((m) => {
              const reason = 'reason' in m ? m.reason : undefined;
              const rating = 'rating' in m ? m.rating : undefined;
              return (
                <div
                  key={m.id}
                  className={`card ${showFlagged ? styles.modRowFlagged : styles.modRow}`}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                      <b>{m.who}</b>
                      <span style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>
                        {m.trip} · {m.when}
                      </span>
                      {rating != null && (
                        <span style={{ color: 'var(--color-accent)', letterSpacing: 1 }}>
                          {'★'.repeat(rating)}
                        </span>
                      )}
                      {reason && (
                        <span className="tag tag-accent" style={{ padding: '2px 9px', fontSize: 11 }}>
                          {reason}
                        </span>
                      )}
                    </div>
                    <p className={styles.modText}>{m.text}</p>
                  </div>
                  <div className={styles.modActions}>
                    {showFlagged ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '7px 14px' }}
                          onClick={() => moderate(m.id, 'keep', 'Kept — the review stays published')}
                        >
                          Keep
                        </button>
                        <button
                          type="button"
                          className={`btn ${styles.danger}`}
                          onClick={() => moderate(m.id, 'remove', 'Removed')}
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '7px 14px' }}
                          onClick={() => moderate(m.id, 'approve', 'Review approved')}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: '7px 14px' }}
                          onClick={() => moderate(m.id, 'remove', 'Review removed')}
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      );
    }

    /* ── pricing & payouts ─────────────────────────────────────── */
    case 'pricing':
      return (
        <>
          <h1 className={styles.h1}>Pricing &amp; payouts</h1>
          <div className={styles.tierGrid}>
            {data.content.priceTiers.map((t) => (
              <div key={t.name} className="card" style={{ padding: 20 }}>
                <div style={{ fontWeight: 700 }}>{t.name}</div>
                <div className={styles.tierAmount}>{t.amount}</div>
                <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>{t.note}</div>
                <div className={styles.track} style={{ marginTop: 10 }}>
                  <span className={styles.fill} style={{ width: `${t.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <h2 className={styles.h2}>Payouts</h2>
          <div className="card" style={{ padding: 8 }}>
            {data.payouts.map((p, i) => (
              <div
                key={`${p.date}-${i}`}
                className={styles.listRow}
                style={{ borderBottom: i === data.payouts.length - 1 ? 'none' : undefined }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{p.to}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{p.date}</div>
                </div>
                <b>{p.amount}</b>
                <span className={`tag ${p.cls}`} style={{ padding: '2px 10px', fontSize: 11 }}>
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </>
      );

    /* ── documents ─────────────────────────────────────────────── */
    case 'docs':
      return (
        <>
          <div className={styles.headRow}>
            <h1 className={styles.h1} style={{ flex: 1, marginBottom: 0 }}>
              Documents &amp; safety
            </h1>
            <button type="button" className="btn btn-primary">
              Upload
            </button>
          </div>
          <div className="card" style={{ padding: 8 }}>
            {data.content.docs.map((d, i) => (
              <div
                key={d.t}
                className={styles.listRow}
                style={{ borderBottom: i === data.content.docs.length - 1 ? 'none' : undefined }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{d.t}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{d.s}</div>
                </div>
                <button type="button" className="btn btn-ghost" style={{ padding: '6px 12px' }}>
                  Replace
                </button>
              </div>
            ))}
          </div>
        </>
      );

    /* ── team ──────────────────────────────────────────────────── */
    case 'team':
      return (
        <>
          <div className={styles.headRow}>
            <h1 className={styles.h1} style={{ flex: 1, marginBottom: 0 }}>
              Team &amp; roles
            </h1>
            <button type="button" className="btn btn-primary">
              ＋ Invite
            </button>
          </div>
          <div className="card" style={{ padding: 8 }}>
            {data.content.team.map((t, i) => (
              <div
                key={t.email}
                className={styles.listRow}
                style={{ borderBottom: i === data.content.team.length - 1 ? 'none' : undefined }}
              >
                <span className={styles.actAvatar}>{t.initials}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-neutral-600)' }}>{t.email}</div>
                </div>
                <span className="tag tag-neutral" style={{ padding: '2px 10px', fontSize: 11 }}>
                  {t.role}
                </span>
              </div>
            ))}
          </div>
        </>
      );

    /* ── analytics ─────────────────────────────────────────────── */
    case 'analytics': {
      const RANGES = ['7d', '30d', '90d'];

      return (
        <>
          <div className={styles.headRow}>
            <h1 className={styles.h1} style={{ flex: 1, marginBottom: 0 }}>
              Analytics
            </h1>
            <div style={{ display: 'flex', gap: 6 }}>
              {RANGES.map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={state.anaRange === r}
                  className={state.anaRange === r ? styles.tabOn : styles.tabOff}
                  onClick={() => set({ anaRange: r })}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.kpiGrid}>
            {kpis.map((k) => (
              <div key={k.label} className="card" style={{ padding: 18 }}>
                <div style={{ fontSize: 13, color: 'var(--color-neutral-600)' }}>{k.label}</div>
                <div className={styles.kpiVal}>{k.val}</div>
                <div style={{ fontSize: 12, color: 'var(--color-neutral-500)' }}>{k.sub}</div>
              </div>
            ))}
          </div>

          <div className={`card ${styles.tableWrap}`}>
            <table className="table">
              <thead>
                <tr>
                  <th>Trip</th>
                  <th>Requests</th>
                  <th>Booked</th>
                  <th>Revenue</th>
                  <th>Conv.</th>
                </tr>
              </thead>
              <tbody>
                {data.analytics.map((a) => (
                  <tr key={a.name}>
                    <td>{a.name}</td>
                    <td>{a.requests}</td>
                    <td>{a.booked}</td>
                    <td>{a.revenue}</td>
                    <td>{a.conv}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      );
    }

    /* ── organizations (admin) ─────────────────────────────────── */
    case 'orgs': {
      const orgRows = q
        ? data.orgs.filter(
            (o) => o.name.toLowerCase().includes(q) || o.country.toLowerCase().includes(q)
          )
        : data.orgs;
      return (
        <>
          <div className={styles.headRow}>
            <h1 className={styles.h1} style={{ flex: 1, marginBottom: 0 }}>
              Organizations
            </h1>
          </div>
          <div className={`card ${styles.tableWrap}`}>
            <table className="table">
              <thead>
                <tr>
                  <th>Partner</th>
                  <th>Country</th>
                  <th>KYC</th>
                  <th>Trips</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orgRows.map((o) => {
                  const st = orgStatuses[o.id] ?? o.status;
                  return (
                    <tr key={o.id}>
                      <td>{o.name}</td>
                      <td>{o.country}</td>
                      <td>
                        {o.registrationNumber ? (
                          <span style={{ fontSize: 12 }}>
                            {o.registrationNumber}
                            {o.registrationDocUrl && (
                              <>
                                {' · '}
                                <a href={o.registrationDocUrl} target="_blank" rel="noreferrer">
                                  Doc ↗
                                </a>
                              </>
                            )}
                          </span>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--color-neutral-500)' }}>Pending</span>
                        )}
                      </td>
                      <td>{o.trips}</td>
                      <td>{o.rating}</td>
                      <td>
                        <span
                          className={`tag ${st === 'Verified' ? 'tag-accent-2' : 'tag-neutral'}`}
                          style={{ padding: '2px 10px', fontSize: 11 }}
                        >
                          {st}
                        </span>
                      </td>
                      <td>
                        <select
                          className="input"
                          style={{ padding: '4px 8px', fontSize: 12, height: 'auto' }}
                          aria-label={`Status for ${o.name}`}
                          value={st}
                          onChange={(e) =>
                            changeOrgStatus(
                              o.id,
                              e.target.value as 'Verified' | 'Review' | 'Suspended'
                            )
                          }
                        >
                          <option value="Verified">Verified</option>
                          <option value="Review">Review</option>
                          <option value="Suspended">Suspended</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      );
    }

    /* ── users (admin) ─────────────────────────────────────────── */
    case 'users': {
      const userRows = q
        ? data.platformUsers.filter(
            (u) => u.name.toLowerCase().includes(q) || u.role.toLowerCase().includes(q)
          )
        : data.platformUsers;
      return (
        <>
          <h1 className={styles.h1}>Users</h1>
          <div className={`card ${styles.tableWrap}`}>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Trips</th>
                  <th>Joined</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {userRows.map((u) => (
                  <tr key={u.name}>
                    <td>{u.name}</td>
                    <td>{u.role}</td>
                    <td>{u.trips}</td>
                    <td>{u.joined}</td>
                    <td>
                      <span className="tag tag-neutral" style={{ padding: '2px 10px', fontSize: 11 }}>
                        {u.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      );
    }

    default:
      return (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 20 }}>Nothing here yet</div>
        </div>
      );
  }
}
