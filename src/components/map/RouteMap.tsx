'use client';

/* The group route map. Ported from the prototype's _syncMap(): an OSM tile
   layer, a dashed accent polyline through the stops, and numbered pin markers.

   Leaflet touches `window` on import, so this module is only ever loaded
   through a `dynamic(..., { ssr: false })` wrapper — see RouteMapLazy. */

import { useEffect, useRef } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface RouteMapProps {
  points: [number, number][];
  names: string[];
  height?: number;
}

export default function RouteMap({ points, names, height = 440 }: RouteMapProps) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el || mapRef.current || points.length === 0) return;

    let cancelled = false;

    void (async () => {
      const L = await import('leaflet');
      if (cancelled || !elRef.current) return;

      /* Leaflet styles the polyline and pins through its JS API, which cannot
         read CSS custom properties. Resolve the design-system tokens once here
         so the map follows the theme instead of hard-coding its colours. */
      const css = getComputedStyle(document.documentElement);
      const token = (name: string, fallback: string) =>
        css.getPropertyValue(name).trim() || fallback;
      const accent = token('--color-accent', '#c67139');
      const surface = token('--color-surface', '#ebddc5');

      const map = L.map(el, { scrollWheelZoom: false, attributionControl: true });
      mapRef.current = map;

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 12,
      }).addTo(map);

      L.polyline(points, {
        color: accent,
        weight: 4,
        opacity: 0.9,
        dashArray: '1 10',
        lineCap: 'round',
      }).addTo(map);

      points.forEach((p, i) => {
        const icon = L.divIcon({
          className: '',
          html: `<div style="width:30px;height:30px;border-radius:999px;background:${accent};color:#fff;font:700 14px var(--font-body),sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.35);border:2px solid ${surface}">${i + 1}</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });
        const popup = document.createElement('b');
        popup.textContent = names[i] ?? '';
        L.marker(p, { icon })
          .addTo(map)
          .bindPopup(popup);
      });

      map.fitBounds(points, { padding: [45, 45] });
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [points, names]);

  return (
    <div
      ref={elRef}
      style={{
        height,
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        background: 'var(--color-neutral-100)',
      }}
    />
  );
}
