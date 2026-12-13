'use client';

/* Interactive orthographic 2D Canvas Globe fallback.
   Renders identically styled warm parchment & sage continents, trip pins,
   continent quick-jump, destination search, drag rotation, and 22px magnetic
   picking whenever WebGL is unavailable or paused by the browser GPU. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GlobePin } from './CaminoGlobe3D';
import { WORLD_LAND_POLYGONS } from './world-polygons';
import styles from './three.module.css';

interface RegionTarget {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

const REGIONS: readonly RegionTarget[] = [
  { id: 'all', label: 'World', lat: 22, lng: 18 },
  { id: 'middleeast', label: 'Middle East', lat: 29, lng: 39 },
  { id: 'europe', label: 'Europe', lat: 48, lng: 12 },
  { id: 'americas', label: 'Americas', lat: 12, lng: -76 },
  { id: 'asia', label: 'Asia', lat: 28, lng: 98 },
  { id: 'africa', label: 'Africa', lat: 4, lng: 20 },
  { id: 'oceania', label: 'Oceania', lat: -22, lng: 152 },
];

const DEG2RAD = Math.PI / 180;

function projectOrtho(
  lat: number,
  lng: number,
  centerLat: number,
  centerLng: number,
  radius: number,
  cx: number,
  cy: number
): { x: number; y: number; cosC: number } {
  const phi = lat * DEG2RAD;
  const phi0 = centerLat * DEG2RAD;
  const dLambda = (lng - centerLng) * DEG2RAD;

  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  const sinPhi0 = Math.sin(phi0);
  const cosPhi0 = Math.cos(phi0);

  const cosC = sinPhi0 * sinPhi + cosPhi0 * cosPhi * Math.cos(dLambda);
  const x = cx + radius * cosPhi * Math.sin(dLambda);
  const y = cy - radius * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * Math.cos(dLambda));
  return { x, y, cosC };
}

export function Globe2DFallback({
  pins,
  height = 460,
  compact = false,
  onSelectPin,
  onRetry3D,
}: {
  pins: GlobePin[];
  height?: number;
  compact?: boolean;
  onSelectPin?: (pin: GlobePin) => void;
  onRetry3D?: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activeRegion, setActiveRegion] = useState('middleeast');
  const [query, setQuery] = useState('');
  const [focusedPin, setFocusedPin] = useState<GlobePin | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{ pin: GlobePin; x: number; y: number } | null>(null);

  const viewRef = useRef({ lat: 29, lng: 39, zoom: 1 });
  const goalRef = useRef<{ lat: number; lng: number; zoom: number; active: boolean }>({
    lat: 29,
    lng: 39,
    zoom: 1,
    active: false,
  });
  const hoverIdRef = useRef<string | null>(null);
  const onSelectRef = useRef(onSelectPin);
  useEffect(() => {
    onSelectRef.current = onSelectPin;
  }, [onSelectPin]);

  const screenPinsRef = useRef<{ pin: GlobePin; x: number; y: number }[]>([]);

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: GlobePin[] = [];
    for (const p of pins) {
      if (p.label.toLowerCase().includes(q) || p.sublabel.toLowerCase().includes(q)) {
        results.push(p);
        if (results.length >= 6) break;
      }
    }
    return results;
  }, [pins, query]);

  const drawGlobe = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const w = Math.max(container.clientWidth, 280);
    const h = Math.max(container.clientHeight, 240);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2 + 10;
    const baseRadius = Math.min(w, h) * (compact ? 0.36 : 0.39) * viewRef.current.zoom;
    const { lat: cLat, lng: cLng } = viewRef.current;

    // Ocean circle with warm Camino shading
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
    const oceanGrad = ctx.createRadialGradient(
      cx - baseRadius * 0.3,
      cy - baseRadius * 0.3,
      baseRadius * 0.1,
      cx,
      cy,
      baseRadius
    );
    oceanGrad.addColorStop(0, '#f4ead8');
    oceanGrad.addColorStop(0.65, '#e6d6ba');
    oceanGrad.addColorStop(1, '#d3be9a');
    ctx.fillStyle = oceanGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(198, 113, 57, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.clip();

    // Graticule meridians and parallels
    ctx.strokeStyle = 'rgba(122, 138, 94, 0.16)';
    ctx.lineWidth = 0.8;
    for (let lng = -150; lng <= 180; lng += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -85; lat <= 85; lat += 5) {
        const pt = projectOrtho(lat, lng, cLat, cLng, baseRadius, cx, cy);
        if (pt.cosC > 0) {
          if (!started) {
            ctx.moveTo(pt.x, pt.y);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lng = -180; lng <= 180; lng += 5) {
        const pt = projectOrtho(lat, lng, cLat, cLng, baseRadius, cx, cy);
        if (pt.cosC > 0) {
          if (!started) {
            ctx.moveTo(pt.x, pt.y);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // Continents
    ctx.fillStyle = '#7a8a5e';
    ctx.strokeStyle = '#5f6f44';
    ctx.lineWidth = 1.1;
    for (const poly of WORLD_LAND_POLYGONS) {
      if (poly.length < 3) continue;
      const pts = poly.map(([plat, plng]) => projectOrtho(plat, plng, cLat, cLng, baseRadius, cx, cy));
      if (!pts.some((p) => p.cosC > 0)) continue;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        // Clamp horizon edge cleanly onto circumference
        let px = p.x;
        let py = p.y;
        if (p.cosC < 0) {
          const dx = px - cx;
          const dy = py - cy;
          const len = Math.hypot(dx, dy) || 1;
          px = cx + (dx / len) * baseRadius;
          py = cy + (dy / len) * baseRadius;
        }
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Pins on front hemisphere
    const visible: { pin: GlobePin; x: number; y: number }[] = [];
    for (const pin of pins) {
      const pt = projectOrtho(pin.lat, pin.lng, cLat, cLng, baseRadius, cx, cy);
      if (pt.cosC <= 0.14) continue;
      visible.push({ pin, x: pt.x, y: pt.y });

      const isHovered = hoverIdRef.current === pin.id;
      const isTrip = pin.kind === 'trip';
      const isPalestine = pin.countryId === 'ps';

      if (isHovered) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isTrip ? 10 : 8, 0, Math.PI * 2);
        ctx.strokeStyle = '#c67139';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isTrip ? 5.5 : isPalestine ? 4.2 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = isTrip ? '#c67139' : '#fff8ee';
      ctx.fill();
      ctx.strokeStyle = isTrip ? '#7d3b12' : '#c67139';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    screenPinsRef.current = visible;
  }, [compact, pins]);

  useEffect(() => {
    let raf = 0;
    const step = () => {
      if (goalRef.current.active) {
        viewRef.current.lat += (goalRef.current.lat - viewRef.current.lat) * 0.16;
        // Shortest longitudinal wrap
        let dLng = goalRef.current.lng - viewRef.current.lng;
        if (dLng > 180) dLng -= 360;
        if (dLng < -180) dLng += 360;
        viewRef.current.lng += dLng * 0.16;
        viewRef.current.zoom += (goalRef.current.zoom - viewRef.current.zoom) * 0.16;
        if (
          Math.abs(goalRef.current.lat - viewRef.current.lat) < 0.2 &&
          Math.abs(dLng) < 0.2
        ) {
          viewRef.current = { lat: goalRef.current.lat, lng: goalRef.current.lng, zoom: goalRef.current.zoom };
          goalRef.current.active = false;
        }
        drawGlobe();
        raf = requestAnimationFrame(step);
      }
    };
    drawGlobe();
    const ro = new ResizeObserver(() => drawGlobe());
    if (containerRef.current) ro.observe(containerRef.current);

    if (goalRef.current.active) raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [drawGlobe]);

  const animateTo = useCallback(
    (lat: number, lng: number, zoom = 1) => {
      goalRef.current = { lat, lng, zoom, active: true };
      const tick = () => {
        if (!goalRef.current.active) return;
        viewRef.current.lat += (goalRef.current.lat - viewRef.current.lat) * 0.18;
        let dLng = goalRef.current.lng - viewRef.current.lng;
        if (dLng > 180) dLng -= 360;
        if (dLng < -180) dLng += 360;
        viewRef.current.lng += dLng * 0.18;
        viewRef.current.zoom += (goalRef.current.zoom - viewRef.current.zoom) * 0.18;
        if (
          Math.abs(goalRef.current.lat - viewRef.current.lat) < 0.25 &&
          Math.abs(dLng) < 0.25 &&
          Math.abs(goalRef.current.zoom - viewRef.current.zoom) < 0.01
        ) {
          viewRef.current = { lat: goalRef.current.lat, lng: goalRef.current.lng, zoom: goalRef.current.zoom };
          goalRef.current.active = false;
          drawGlobe();
          return;
        }
        drawGlobe();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    },
    [drawGlobe]
  );

  const pickAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    let best: { pin: GlobePin; x: number; y: number } | null = null;
    let bestScore = Infinity;
    for (const sp of screenPinsRef.current) {
      const dist = Math.hypot(sp.x - lx, sp.y - ly);
      if (dist <= 22) {
        const bonus = sp.pin.kind === 'trip' ? 7 : 0;
        if (dist - bonus < bestScore) {
          bestScore = dist - bonus;
          best = sp;
        }
      }
    }
    return best;
  };

  const dragRef = useRef<{ x: number; y: number; startX: number; startY: number; pin: GlobePin | null } | null>(
    null
  );

  return (
    <div ref={containerRef} className={styles.stage} style={{ height }}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        aria-label="Interactive Camino world atlas globe (2D)"
        onPointerDown={(e) => {
          goalRef.current.active = false;
          const hit = pickAt(e.clientX, e.clientY);
          dragRef.current = {
            x: e.clientX,
            y: e.clientY,
            startX: e.clientX,
            startY: e.clientY,
            pin: hit?.pin ?? null,
          };
        }}
        onPointerMove={(e) => {
          if (dragRef.current) {
            const dx = e.clientX - dragRef.current.x;
            const dy = e.clientY - dragRef.current.y;
            dragRef.current.x = e.clientX;
            dragRef.current.y = e.clientY;
            viewRef.current.lng -= dx * 0.32;
            viewRef.current.lat = Math.max(-75, Math.min(75, viewRef.current.lat + dy * 0.32));
            drawGlobe();
            return;
          }
          const hit = pickAt(e.clientX, e.clientY);
          const nextId = hit?.pin.id ?? null;
          if (hoverIdRef.current !== nextId) {
            hoverIdRef.current = nextId;
            drawGlobe();
            setHoverInfo(hit ? { pin: hit.pin, x: hit.x, y: hit.y } : null);
          }
        }}
        onPointerUp={(e) => {
          const d = dragRef.current;
          dragRef.current = null;
          if (!d) return;
          if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) <= 10) {
            const pin = d.pin ?? pickAt(e.clientX, e.clientY)?.pin;
            if (pin) onSelectRef.current?.(pin);
          }
        }}
        onPointerLeave={() => {
          dragRef.current = null;
          if (hoverIdRef.current !== null) {
            hoverIdRef.current = null;
            drawGlobe();
            setHoverInfo(null);
          }
        }}
      />

      <div className={styles.hudTopBar}>
        <div className={styles.hudGroup}>
          {REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`${styles.hudPill} ${activeRegion === r.id ? styles.hudPillActive : ''}`}
              onClick={() => {
                setActiveRegion(r.id);
                setFocusedPin(null);
                animateTo(r.lat, r.lng, r.id === 'all' ? 0.92 : 1.1);
              }}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className={styles.hudGroup}>
          <div className={styles.searchWrap}>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find country or city…"
              aria-label="Find country or city on globe"
              className={styles.hudSearch}
            />
            {searchMatches.length > 0 && (
              <div className={styles.searchDropdown} role="listbox" aria-label="Matching destinations">
                {searchMatches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="option"
                    aria-selected={focusedPin?.id === m.id}
                    className={styles.searchOption}
                    onClick={() => {
                      setFocusedPin(m);
                      setQuery('');
                      hoverIdRef.current = m.id;
                      animateTo(m.lat, m.lng, 1.2);
                    }}
                  >
                    <span>{m.label}</span>
                    <span className={styles.searchOptionSub}>{m.sublabel}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {onRetry3D && (
            <button type="button" className={styles.hudPill} onClick={onRetry3D}>
              Try 3D view
            </button>
          )}
        </div>
      </div>

      <div className={styles.hudBottom}>
        {focusedPin ? (
          <button
            type="button"
            className={`${styles.hudPill} ${styles.hudPillActive}`}
            onClick={() => onSelectRef.current?.(focusedPin)}
          >
            Open {focusedPin.label} ({focusedPin.sublabel}) →
          </button>
        ) : (
          !compact && (
            <span className={styles.caption}>
              Drag to rotate · Click any highlighted pin ({pins.length} destinations)
            </span>
          )
        )}
      </div>

      {hoverInfo && (
        <div
          className={styles.tooltip}
          style={{ left: hoverInfo.x, top: hoverInfo.y }}
          role="tooltip"
        >
          <div>{hoverInfo.pin.label}</div>
          <div className={styles.tooltipSub}>{hoverInfo.pin.sublabel}</div>
        </div>
      )}
    </div>
  );
}
