'use client';

/* Interactive Three.js 3D Trip Terrain & Route Explorer.
   Projects a trip's real GPS stops onto a seeded procedural elevation diorama
   (mountain, coastal, river, or city hills) with a terracotta route tube and
   interactive stop markers. */

import { useCallback, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { sampleTerrainHeight, type TerrainTheme } from './geo';
import { ThreeCanvasHost, type ThreeSceneContext, type ThreeSceneLifecycle } from './ThreeCanvasHost';
import styles from './three.module.css';

export interface TerrainStop {
  n: string | number;
  name: string;
  days: string;
  note: string;
  lat: number | null;
  lng: number | null;
}

export interface TripTerrainProps {
  tripId: string;
  tripName: string;
  stops: TerrainStop[];
  height?: number;
}

function inferTerrainTheme(tripId: string): { theme: TerrainTheme; label: string } {
  if (tripId === 'annapurna' || tripId === 'patagonia') {
    return { theme: 'mountain', label: 'Alpine & ridge relief' };
  }
  if (tripId === 'turtle' || tripId === 'algarve') {
    return { theme: 'coastal', label: 'Coastal shelf & dunes' };
  }
  if (tripId === 'mekong') {
    return { theme: 'river', label: 'River delta channels' };
  }
  return { theme: 'city', label: 'Hillside & urban relief' };
}

function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) h = (h * 31 + input.charCodeAt(i)) % 1000;
  return (h % 97) / 10;
}

function projectStopsToPlane(stops: TerrainStop[], theme: TerrainTheme, seedBias: number) {
  const validStops = stops.filter(
    (s): s is TerrainStop & { lat: number; lng: number } => s.lat != null && s.lng != null
  );
  if (validStops.length === 0) return [];
  const lats = validStops.map((s) => s.lat);
  const lngs = validStops.map((s) => s.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const spanLat = Math.max(0.05, maxLat - minLat);
  const spanLng = Math.max(0.05, maxLng - minLng);

  return validStops.map((stop, idx) => {
    const nx = validStops.length === 1 ? 0 : ((stop.lng - minLng) / spanLng - 0.5) * 4.8;
    const nz = validStops.length === 1 ? 0 : (0.5 - (stop.lat - minLat) / spanLat) * 3.2;
    const y = sampleTerrainHeight(nx, nz, theme, seedBias);
    return {
      ...stop,
      index: idx,
      x: nx,
      y,
      z: nz,
    };
  });
}

function vertexColorForHeight(h: number, theme: TerrainTheme): THREE.Color {
  const c = new THREE.Color();
  if (theme === 'mountain') {
    if (h < 0.45) c.set('#6e7f54');
    else if (h < 0.95) c.set('#969f78');
    else if (h < 1.35) c.set('#b8aa93');
    else c.set('#f5efe3');
    return c;
  }
  if (theme === 'coastal') {
    if (h < 0.16) c.set('#6c9b99');
    else if (h < 0.42) c.set('#e5d2ad');
    else if (h < 0.85) c.set('#81945f');
    else c.set('#596940');
    return c;
  }
  if (theme === 'river') {
    if (h < 0.18) c.set('#629194');
    else if (h < 0.42) c.set('#899b63');
    else c.set('#b5b97d');
    return c;
  }
  if (h < 0.28) c.set('#d8c7aa');
  else if (h < 0.44) c.set('#8d9968');
  else c.set('#c7926b');
  return c;
}

export default function TripTerrain3D({
  tripId,
  tripName,
  stops,
  height = 380,
}: TripTerrainProps) {
  const { theme, label: themeLabel } = useMemo(() => inferTerrainTheme(tripId), [tripId]);
  const seedBias = useMemo(() => hashSeed(tripId), [tripId]);
  const projectedStops = useMemo(
    () => projectStopsToPlane(stops, theme, seedBias),
    [stops, theme, seedBias]
  );

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [hovered, setHovered] = useState<{ x: number; y: number; name: string; days: string } | null>(
    null
  );
  const cameraGoalRef = useRef<{ target: THREE.Vector3; pos: THREE.Vector3 } | null>(null);

  const focusStop = useCallback(
    (index: number) => {
      setSelectedIdx(index);
      const st = projectedStops[index];
      if (!st) return;
      cameraGoalRef.current = {
        target: new THREE.Vector3(st.x, st.y + 0.15, st.z),
        pos: new THREE.Vector3(st.x + 1.8, st.y + 2.3, st.z + 2.6),
      };
    },
    [projectedStops]
  );

  const resetCamera = useCallback(() => {
    cameraGoalRef.current = {
      target: new THREE.Vector3(0, 0.3, 0),
      pos: new THREE.Vector3(0.4, 4.1, 5.4),
    };
  }, []);

  const setup = useCallback(
    ({ canvas, scene, width, height: h, reducedMotion }: ThreeSceneContext): ThreeSceneLifecycle => {
      const camera = new THREE.PerspectiveCamera(38, width / h, 0.1, 45);
      camera.position.set(0.4, 4.1, 5.4);

      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.minDistance = 2.8;
      controls.maxDistance = 10.5;
      controls.minPolarAngle = 0.35;
      controls.maxPolarAngle = Math.PI * 0.44;
      controls.target.set(0, 0.3, 0);
      controls.update();

      const ambient = new THREE.AmbientLight('#fff4e2', 1.25);
      const sun = new THREE.DirectionalLight('#fff8eb', 1.8);
      sun.position.set(5, 8, 4);
      const rim = new THREE.DirectionalLight('#bfd0a6', 0.65);
      rim.position.set(-5, 3, -4);
      scene.add(ambient, sun, rim);

      const group = new THREE.Group();
      scene.add(group);

      const terrainGeo = new THREE.PlaneGeometry(7.2, 5.0, 68, 48);
      terrainGeo.rotateX(-Math.PI / 2);
      const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
      const colors = new Float32Array(posAttr.count * 3);

      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const vy = sampleTerrainHeight(vx, vz, theme, seedBias);
        posAttr.setY(i, vy);
        const col = vertexColorForHeight(vy, theme);
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }
      terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      terrainGeo.computeVertexNormals();

      const terrainMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.88,
        metalness: 0.04,
        flatShading: true,
      });
      group.add(new THREE.Mesh(terrainGeo, terrainMat));

      const plinthGeo = new THREE.BoxGeometry(7.22, 0.35, 5.02);
      const plinthMat = new THREE.MeshStandardMaterial({
        color: '#dfd0b4',
        roughness: 0.9,
      });
      const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
      plinthMesh.position.y = -0.18;
      group.add(plinthMesh);

      if (projectedStops.length >= 2) {
        const curvePts = projectedStops.map(
          (st) => new THREE.Vector3(st.x, st.y + 0.09, st.z)
        );
        const curve = new THREE.CatmullRomCurve3(curvePts);
        const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.048, 8, false);
        const tubeMat = new THREE.MeshStandardMaterial({
          color: '#c67139',
          emissive: '#783310',
          emissiveIntensity: 0.22,
          roughness: 0.45,
        });
        group.add(new THREE.Mesh(tubeGeo, tubeMat));
      }

      const stopMeshes: THREE.Mesh[] = [];
      const poleGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8);
      const headGeo = new THREE.SphereGeometry(0.11, 16, 16);
      const haloGeo = new THREE.RingGeometry(0.14, 0.21, 24);
      haloGeo.rotateX(-Math.PI / 2);

      for (const st of projectedStops) {
        const poleMat = new THREE.MeshStandardMaterial({ color: '#493c33', roughness: 0.6 });
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(st.x, st.y + 0.17, st.z);

        const isFirst = st.index === 0;
        const headMat = new THREE.MeshStandardMaterial({
          color: isFirst ? '#c67139' : '#7a8a5e',
          emissive: isFirst ? '#9a4919' : '#3a4626',
          emissiveIntensity: 0.28,
          roughness: 0.35,
          metalness: 0.15,
        });
        const head = new THREE.Mesh(headGeo, headMat);
        head.position.set(st.x, st.y + 0.38, st.z);
        head.userData = { stopIndex: st.index };

        const haloMat = new THREE.MeshBasicMaterial({
          color: isFirst ? '#c67139' : '#7a8a5e',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.set(st.x, st.y + 0.05, st.z);

        group.add(pole, head, halo);
        stopMeshes.push(head);
      }

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let downPos = { x: 0, y: 0 };

      const handlePointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(stopMeshes, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.stopIndex as number;
          const st = projectedStops[idx];
          if (st) {
            canvas.style.cursor = 'pointer';
            setHovered({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              name: `${st.n}. ${st.name}`,
              days: st.days,
            });
            return;
          }
        }
        canvas.style.cursor = 'grab';
        setHovered(null);
      };

      const handlePointerDown = (e: PointerEvent) => {
        downPos = { x: e.clientX, y: e.clientY };
        cameraGoalRef.current = null;
      };

      const handlePointerUp = (e: PointerEvent) => {
        const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        if (dist > 6) return;
        const rect = canvas.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(stopMeshes, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.stopIndex as number;
          focusStop(idx);
        }
      };

      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointerup', handlePointerUp);
      canvas.style.cursor = 'grab';

      return {
        camera,
        onResize: (w: number, nextH: number) => {
          camera.aspect = w / nextH;
          camera.updateProjectionMatrix();
        },
        onFrame: (_dt: number, elapsed: number) => {
          const goal = cameraGoalRef.current;
          if (goal) {
            const lerpRate = reducedMotion ? 1 : 0.08;
            camera.position.lerp(goal.pos, lerpRate);
            controls.target.lerp(goal.target, lerpRate);
            if (camera.position.distanceTo(goal.pos) < 0.04) {
              cameraGoalRef.current = null;
            }
          }
          if (!reducedMotion) {
            for (let i = 0; i < stopMeshes.length; i++) {
              const m = stopMeshes[i];
              const st = projectedStops[i];
              if (m && st) {
                m.position.y = st.y + 0.38 + Math.sin(elapsed * 2.2 + i * 0.9) * 0.025;
              }
            }
          }
          controls.update();
        },
        onDispose: () => {
          canvas.removeEventListener('pointermove', handlePointerMove);
          canvas.removeEventListener('pointerdown', handlePointerDown);
          canvas.removeEventListener('pointerup', handlePointerUp);
          controls.dispose();
        },
      };
    },
    [focusStop, projectedStops, seedBias, theme]
  );

  const activeStop = projectedStops[selectedIdx] ?? projectedStops[0];

  return (
    <ThreeCanvasHost
      height={height}
      ariaLabel={`Interactive 3D terrain route for ${tripName}`}
      setup={setup}
      fallback={
        <div
          className="card"
          style={{
            padding: 20,
            color: 'var(--color-neutral-700)',
          }}
        >
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: 18, fontWeight: 700 }}>
            {tripName} — Route overview ({themeLabel})
          </div>
          <p style={{ fontSize: 14, color: 'var(--color-neutral-700)', margin: '6px 0 12px' }}>
            WebGL 3D relief is unavailable here — stops along the route:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {stops.map((st) => (
              <div key={st.n} style={{ fontSize: 13 }}>
                <b>
                  {st.n}. {st.name}
                </b>{' '}
                · {st.days} — {st.note}
              </div>
            ))}
          </div>
        </div>
      }
    >
      <div className={styles.hudTopLeft}>
        {projectedStops.map((st) => (
          <button
            key={st.n}
            type="button"
            className={`${styles.hudPill} ${selectedIdx === st.index ? styles.hudPillActive : ''}`}
            onClick={() => focusStop(st.index)}
          >
            {st.n}. {st.name}
          </button>
        ))}
      </div>

      <div className={styles.hudTopRight}>
        <button type="button" className={styles.hudPill} onClick={resetCamera}>
          Reset view
        </button>
      </div>

      {hovered && (
        <div className={styles.tooltip} style={{ left: hovered.x, top: hovered.y }}>
          <div>{hovered.name}</div>
          <div className={styles.tooltipSub}>{hovered.days}</div>
        </div>
      )}

      <div className={styles.hudBottom}>
        {activeStop ? (
          <span className={styles.caption}>
            <b>
              Stop {activeStop.n}: {activeStop.name}
            </b>{' '}
            ({activeStop.days}) — {activeStop.note}
          </span>
        ) : (
          <span className={styles.caption}>{themeLabel}</span>
        )}
        <span className={styles.caption}>{themeLabel}</span>
      </div>
    </ThreeCanvasHost>
  );
}
