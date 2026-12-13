'use client';

/* Interactive Three.js 3D Globe plotting Camino's real Atlas cities (355+) and
   active volunteer trips with spherical camera glide, pause-on-hover + 22px
   front-hemisphere magnetic picking, and quick country/city search. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createGreatCirclePoints, latLngToVector3 } from './geo';
import { ThreeCanvasHost, type ThreeSceneContext } from './ThreeCanvasHost';
import { Globe2DFallback } from './Globe2DFallback';
import { WORLD_LAND_POLYGONS } from './world-polygons';
import styles from './three.module.css';

export interface GlobePin {
  id: string;
  label: string;
  sublabel: string;
  lat: number;
  lng: number;
  kind: 'city' | 'trip';
  continentId?: string;
  countryId?: string;
  cityId?: string;
  tripId?: string;
}

export interface CaminoGlobeProps {
  pins: GlobePin[];
  height?: number;
  compact?: boolean;
  onSelectPin?: (pin: GlobePin) => void;
}

const CONTINENT_TARGETS: readonly {
  id: string;
  label: string;
  lat: number;
  lng: number;
  dist: number;
}[] = [
  { id: 'all', label: 'World', lat: 24, lng: 18, dist: 3.35 },
  { id: 'middleeast', label: 'Middle East', lat: 29, lng: 39, dist: 2.5 },
  { id: 'europe', label: 'Europe', lat: 48, lng: 12, dist: 2.45 },
  { id: 'americas', label: 'Americas', lat: 12, lng: -76, dist: 2.8 },
  { id: 'asia', label: 'Asia', lat: 28, lng: 98, dist: 2.7 },
  { id: 'africa', label: 'Africa', lat: 4, lng: 20, dist: 2.7 },
  { id: 'oceania', label: 'Oceania', lat: -22, lng: 152, dist: 2.7 },
];

function createEditorialGlobeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#efe3cd');
  grad.addColorStop(0.5, '#e6d6ba');
  grad.addColorStop(1, '#eddfc6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(122, 138, 94, 0.14)';
  ctx.lineWidth = 1;
  for (let lng = -150; lng <= 150; lng += 30) {
    const x = ((lng + 180) / 360) * canvas.width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * canvas.height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  const project = (lat: number, lng: number): [number, number] => [
    ((lng + 180) / 360) * canvas.width,
    ((90 - lat) / 180) * canvas.height,
  ];

  ctx.fillStyle = '#7a8a5e';
  ctx.strokeStyle = '#607046';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';

  for (const poly of WORLD_LAND_POLYGONS) {
    if (poly.length < 3) continue;
    ctx.beginPath();
    poly.forEach(([lat, lng], idx) => {
      const [x, y] = project(lat, lng);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export default function CaminoGlobe3D({
  pins,
  height = 460,
  compact = false,
  onSelectPin,
}: CaminoGlobeProps) {
  const [activeRegion, setActiveRegion] = useState('middleeast');
  const [spinEnabled, setSpinEnabled] = useState(true);
  const [query, setQuery] = useState('');
  const [focusedPin, setFocusedPin] = useState<GlobePin | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{
    pin: GlobePin;
    x: number;
    y: number;
  } | null>(null);

  const cameraGoalRef = useRef<{
    dir: THREE.Vector3;
    dist: number;
    active: boolean;
  }>({
    dir: new THREE.Vector3(0, 0, 1),
    dist: 2.85,
    active: false,
  });

  const onSelectRef = useRef(onSelectPin);
  useEffect(() => {
    onSelectRef.current = onSelectPin;
  }, [onSelectPin]);

  const spinEnabledRef = useRef(spinEnabled);
  useEffect(() => {
    spinEnabledRef.current = spinEnabled;
  }, [spinEnabled]);

  const invalidateRef = useRef<(() => void) | null>(null);

  const handleContextLost = useCallback(() => {
    setHoverInfo(null);
  }, []);

  const focusCoordinates = useCallback((lat: number, lng: number, dist: number) => {
    const v = latLngToVector3(lat, lng, 1);
    cameraGoalRef.current = {
      dir: new THREE.Vector3(v.x, v.y, v.z).normalize(),
      dist,
      active: true,
    };
    invalidateRef.current?.();
  }, []);

  const focusRegion = useCallback(
    (id: string) => {
      const target = CONTINENT_TARGETS.find((c) => c.id === id) ?? CONTINENT_TARGETS[0]!;
      setActiveRegion(target.id);
      setFocusedPin(null);
      focusCoordinates(target.lat, target.lng, target.dist);
    },
    [focusCoordinates]
  );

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

  const handleJumpToPin = useCallback(
    (pin: GlobePin) => {
      setFocusedPin(pin);
      setQuery('');
      focusCoordinates(pin.lat, pin.lng, compact ? 2.55 : 2.3);
    },
    [compact, focusCoordinates]
  );

  const tripPins = useMemo(() => pins.filter((p) => p.kind === 'trip'), [pins]);
  const cityPins = useMemo(() => pins.filter((p) => p.kind === 'city'), [pins]);

  const setup = useCallback(
    ({ canvas, scene, width, height: h, reducedMotion, invalidate }: ThreeSceneContext) => {
      invalidateRef.current = invalidate;
      const R = 1.05;
      const camera = new THREE.PerspectiveCamera(42, width / h, 0.1, 40);
      const startTarget = CONTINENT_TARGETS[1]!;
      const initPos = latLngToVector3(startTarget.lat, startTarget.lng, compact ? 3.0 : 2.8);
      camera.position.set(initPos.x, initPos.y, initPos.z);

      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.minDistance = 2.0;
      controls.maxDistance = 4.6;
      controls.rotateSpeed = 0.65;
      controls.autoRotate = !reducedMotion && spinEnabledRef.current;
      controls.autoRotateSpeed = compact ? 0.42 : 0.28;
      controls.addEventListener('change', invalidate);

      const hemi = new THREE.HemisphereLight('#fff9ee', '#b7a588', 1.35);
      const keyLight = new THREE.DirectionalLight('#fff2da', 1.2);
      keyLight.position.set(4, 3, 4);
      const rimLight = new THREE.DirectionalLight('#e6ccb0', 0.45);
      rimLight.position.set(-4, -2, -3);
      scene.add(hemi, keyLight, rimLight);

      const globeGroup = new THREE.Group();
      scene.add(globeGroup);

      // Core Earth sphere with warm parchment & sage coastline map
      const earthTex = createEditorialGlobeTexture();
      const earthGeo = new THREE.SphereGeometry(R, 48, 36);
      const earthMat = new THREE.MeshLambertMaterial({ map: earthTex });
      globeGroup.add(new THREE.Mesh(earthGeo, earthMat));

      // Soft atmospheric rim glow
      const haloGeo = new THREE.SphereGeometry(R * 1.05, 36, 28);
      const haloMat = new THREE.MeshBasicMaterial({
        color: '#f2cba7',
        transparent: true,
        opacity: 0.16,
        side: THREE.BackSide,
      });
      globeGroup.add(new THREE.Mesh(haloGeo, haloMat));

      // Subtle equatorial meridian ring
      const eqGeo = new THREE.RingGeometry(R * 1.07, R * 1.075, 72);
      const eqMat = new THREE.MeshBasicMaterial({
        color: '#c67139',
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
      });
      const eqRing = new THREE.Mesh(eqGeo, eqMat);
      eqRing.rotation.x = Math.PI / 2;
      globeGroup.add(eqRing);

      // Precomputed pick targets with surface normal + 3D world position (zero allocations on hover)
      interface PickEntry {
        pin: GlobePin;
        worldPos: THREE.Vector3;
        normal: THREE.Vector3;
        priorityPx: number;
      }
      const pickEntries: PickEntry[] = [];

      // Highlighted terracotta trip beacons
      const tripMeshes: { mesh: THREE.Mesh; pulse: THREE.Mesh }[] = [];
      const beaconGeo = new THREE.SphereGeometry(0.028, 12, 10);
      const ringGeo = new THREE.RingGeometry(0.036, 0.048, 20);
      tripPins.forEach((pin) => {
        const mat = new THREE.MeshLambertMaterial({
          color: '#c67139',
          emissive: '#a44b19',
          emissiveIntensity: 0.65,
        });
        const mesh = new THREE.Mesh(beaconGeo, mat);
        const pos = latLngToVector3(pin.lat, pin.lng, R + 0.02);
        const worldPos = new THREE.Vector3(pos.x, pos.y, pos.z);
        mesh.position.copy(worldPos);
        globeGroup.add(mesh);

        const pMat = new THREE.MeshBasicMaterial({
          color: '#c67139',
          transparent: true,
          opacity: 0.5,
          side: THREE.DoubleSide,
        });
        const pulse = new THREE.Mesh(ringGeo, pMat);
        const nPos = latLngToVector3(pin.lat, pin.lng, R + 0.008);
        pulse.position.set(nPos.x, nPos.y, nPos.z);
        pulse.lookAt(nPos.x * 2, nPos.y * 2, nPos.z * 2);
        globeGroup.add(pulse);

        tripMeshes.push({ mesh, pulse });
        pickEntries.push({
          pin,
          worldPos,
          normal: worldPos.clone().normalize(),
          priorityPx: 7,
        });
      });

      // Single draw-call InstancedMesh for all Atlas city pins (low-poly + larger clear beads)
      const cityGeo = new THREE.SphereGeometry(0.017, 8, 6);
      const cityMat = new THREE.MeshLambertMaterial({
        color: '#fff9ef',
        emissive: '#c67139',
        emissiveIntensity: 0.42,
      });
      const cityInstanced = new THREE.InstancedMesh(cityGeo, cityMat, Math.max(1, cityPins.length));
      const dummy = new THREE.Object3D();
      cityPins.forEach((pin, idx) => {
        const v = latLngToVector3(pin.lat, pin.lng, R + 0.012);
        const worldPos = new THREE.Vector3(v.x, v.y, v.z);
        dummy.position.copy(worldPos);
        const scale = pin.countryId === 'ps' ? 1.5 : 1;
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        cityInstanced.setMatrixAt(idx, dummy.matrix);

        pickEntries.push({
          pin,
          worldPos,
          normal: worldPos.clone().normalize(),
          priorityPx: pin.countryId === 'ps' ? 3 : 0,
        });
      });
      cityInstanced.instanceMatrix.needsUpdate = true;
      globeGroup.add(cityInstanced);

      // Sleek low-altitude route arcs (no distracting jittering dots)
      const hubAnchor: readonly [number, number] = [31.78, 35.23];
      const arcTargets = tripPins.map((t) => [t.lat, t.lng] as const);
      arcTargets.forEach((to, i) => {
        const from = i === 0 ? hubAnchor : arcTargets[(i - 1) % arcTargets.length]!;
        const raw = createGreatCirclePoints(from, to, R + 0.01, 24, 0.14);
        const vecs = raw.map((v) => new THREE.Vector3(v.x, v.y, v.z));
        const curve = new THREE.CatmullRomCurve3(vecs);
        const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.004, 5, false);
        const tubeMat = new THREE.MeshBasicMaterial({
          color: '#c67139',
          transparent: true,
          opacity: 0.38,
        });
        globeGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
      });

      // Immediate GPU hover halo ring (highlights caught country/city instantaneously)
      const hoverHaloGeo = new THREE.RingGeometry(0.028, 0.044, 24);
      const hoverHaloMat = new THREE.MeshBasicMaterial({
        color: '#c67139',
        side: THREE.DoubleSide,
      });
      const hoverHalo = new THREE.Mesh(hoverHaloGeo, hoverHaloMat);
      hoverHalo.visible = false;
      globeGroup.add(hoverHalo);

      // Scratch vectors for zero-GC picking and spherical camera slerp
      const _camDir = new THREE.Vector3();
      const _projected = new THREE.Vector3();
      const _curDir = new THREE.Vector3();
      const _rotAxis = new THREE.Vector3();

      let pointerInside = false;
      let resumeTimer: ReturnType<typeof setTimeout> | null = null;
      let pointerDownPos: { x: number; y: number } | null = null;
      let downCaughtPin: GlobePin | null = null;
      let lastHoverId: string | null = null;

      const clearHover = () => {
        if (hoverHalo.visible) {
          hoverHalo.visible = false;
          invalidate();
        }
        if (lastHoverId !== null) {
          lastHoverId = null;
          setHoverInfo(null);
        }
      };

      const pickAt = (clientX: number, clientY: number) => {
        const rect = canvas.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return null;
        const localX = clientX - rect.left;
        const localY = clientY - rect.top;

        _camDir.copy(camera.position).normalize();

        let bestEntry: PickEntry | null = null;
        let bestScore = Infinity;
        let bestSx = localX;
        let bestSy = localY;

        for (let i = 0; i < pickEntries.length; i++) {
          const entry = pickEntries[i]!;
          // Strict front-hemisphere occlusion: never pick destinations on the far side of Earth
          if (entry.normal.dot(_camDir) <= 0.14) continue;

          _projected.copy(entry.worldPos).project(camera);
          if (_projected.z > 1) continue;

          const sx = (_projected.x + 1) * 0.5 * rect.width;
          const sy = (1 - _projected.y) * 0.5 * rect.height;
          const distPx = Math.hypot(sx - localX, sy - localY);

          if (distPx <= 22) {
            const score = distPx - entry.priorityPx;
            if (score < bestScore) {
              bestScore = score;
              bestEntry = entry;
              bestSx = sx;
              bestSy = sy;
            }
          }
        }

        if (!bestEntry) return null;
        return { entry: bestEntry, x: bestSx, y: bestSy };
      };

      const applyHover = (hit: ReturnType<typeof pickAt>) => {
        if (!hit) {
          canvas.style.cursor = pointerDownPos ? 'grabbing' : 'grab';
          clearHover();
          return;
        }
        canvas.style.cursor = 'pointer';
        hoverHalo.visible = true;
        hoverHalo.position.copy(hit.entry.normal).multiplyScalar(R + 0.015);
        hoverHalo.lookAt(
          hit.entry.normal.x * 2,
          hit.entry.normal.y * 2,
          hit.entry.normal.z * 2
        );
        if (lastHoverId !== hit.entry.pin.id) {
          lastHoverId = hit.entry.pin.id;
          setHoverInfo({ pin: hit.entry.pin, x: hit.x, y: hit.y });
          invalidate();
        }
      };

      const onPointerEnter = () => {
        pointerInside = true;
        if (resumeTimer) {
          clearTimeout(resumeTimer);
          resumeTimer = null;
        }
        controls.autoRotate = false;
      };

      const onPointerMove = (e: PointerEvent) => {
        if (pointerDownPos) return;
        pointerInside = true;
        controls.autoRotate = false;
        applyHover(pickAt(e.clientX, e.clientY));
      };

      const onPointerDown = (e: PointerEvent) => {
        if (resumeTimer) {
          clearTimeout(resumeTimer);
          resumeTimer = null;
        }
        cameraGoalRef.current.active = false;
        controls.autoRotate = false;
        pointerDownPos = { x: e.clientX, y: e.clientY };
        const hit = pickAt(e.clientX, e.clientY);
        downCaughtPin = hit?.entry.pin ?? null;
        canvas.style.cursor = downCaughtPin ? 'pointer' : 'grabbing';
      };

      const onPointerUp = (e: PointerEvent) => {
        const moved = pointerDownPos
          ? Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y)
          : 999;
        const captured = downCaughtPin;
        pointerDownPos = null;
        downCaughtPin = null;

        if (moved <= 10) {
          const hit = captured ? { pin: captured } : (() => {
            const p = pickAt(e.clientX, e.clientY);
            return p ? { pin: p.entry.pin } : null;
          })();
          if (hit) {
            onSelectRef.current?.(hit.pin);
            return;
          }
        }
        applyHover(pickAt(e.clientX, e.clientY));
      };

      const onPointerLeave = () => {
        pointerInside = false;
        pointerDownPos = null;
        downCaughtPin = null;
        canvas.style.cursor = 'grab';
        clearHover();
        if (!reducedMotion && spinEnabledRef.current) {
          resumeTimer = setTimeout(() => {
            if (!pointerInside && spinEnabledRef.current) {
              controls.autoRotate = true;
            }
          }, 1200);
        }
      };

      canvas.addEventListener('pointerenter', onPointerEnter);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointerleave', onPointerLeave);
      canvas.style.cursor = 'grab';

      return {
        camera,
        onResize: (w: number, nextH: number) => {
          camera.aspect = w / nextH;
          camera.updateProjectionMatrix();
        },
        onFrame: (_dt: number, elapsed: number) => {
          let activeMotion = false;
          const goal = cameraGoalRef.current;
          if (goal.active) {
            activeMotion = true;
            const curDist = Math.max(0.01, camera.position.length());
            _curDir.copy(camera.position).divideScalar(curDist);
            const angle = _curDir.angleTo(goal.dir);

            if (angle > 1e-4) {
              _rotAxis.crossVectors(_curDir, goal.dir);
              if (_rotAxis.lengthSq() < 1e-6) {
                // Antipodal safe axis so 180-deg continent jumps never NaN or cross the center
                _rotAxis.set(0, 1, 0);
                if (Math.abs(_curDir.y) > 0.92) _rotAxis.set(1, 0, 0);
              }
              _rotAxis.normalize();
              const step = reducedMotion ? angle : Math.min(angle, Math.max(0.018, angle * 0.14));
              _curDir.applyAxisAngle(_rotAxis, step).normalize();
            }

            const nextDist = reducedMotion
              ? goal.dist
              : THREE.MathUtils.lerp(curDist, goal.dist, 0.14);
            camera.position.copy(_curDir).multiplyScalar(nextDist);

            if (angle < 0.01 && Math.abs(nextDist - goal.dist) < 0.02) {
              camera.position.copy(goal.dir).multiplyScalar(goal.dist);
              goal.active = false;
            }
          }

          const spinning = !pointerInside && !pointerDownPos && !goal.active && spinEnabledRef.current && !reducedMotion;
          controls.autoRotate = spinning;
          if (controls.update() || spinning) {
            activeMotion = true;
          }

          if (spinning) {
            for (let i = 0; i < tripMeshes.length; i++) {
              const s = 1 + Math.sin(elapsed * 2 + i) * 0.16;
              tripMeshes[i]!.pulse.scale.setScalar(s);
            }
          }
          return activeMotion;
        },
        onDispose: () => {
          invalidateRef.current = null;
          if (resumeTimer) clearTimeout(resumeTimer);
          controls.removeEventListener('change', invalidate);
          canvas.removeEventListener('pointerenter', onPointerEnter);
          canvas.removeEventListener('pointermove', onPointerMove);
          canvas.removeEventListener('pointerdown', onPointerDown);
          canvas.removeEventListener('pointerup', onPointerUp);
          canvas.removeEventListener('pointerleave', onPointerLeave);
          earthTex.dispose();
          controls.dispose();
        },
      };
    },
    [cityPins, tripPins, compact]
  );

  return (
    <ThreeCanvasHost
      height={height}
      ariaLabel="Interactive 3D Camino world atlas globe"
      setup={setup}
      onContextLost={handleContextLost}
      fallback={
        <Globe2DFallback
          pins={pins}
          height={height}
          compact={compact}
          onSelectPin={(pin) => onSelectRef.current?.(pin)}
        />
      }
      contextLostFallback={(retry3D) => (
        <Globe2DFallback
          pins={pins}
          height={height}
          compact={compact}
          onSelectPin={(pin) => onSelectRef.current?.(pin)}
          onRetry3D={retry3D}
        />
      )}
    >
      <div className={styles.hudTopBar}>
        <div className={styles.hudGroup}>
          {CONTINENT_TARGETS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`${styles.hudPill} ${activeRegion === c.id ? styles.hudPillActive : ''}`}
              onClick={() => focusRegion(c.id)}
            >
              {c.label}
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
                    onClick={() => handleJumpToPin(m)}
                  >
                    <span>{m.label}</span>
                    <span className={styles.searchOptionSub}>{m.sublabel}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            className={`${styles.hudPill} ${!spinEnabled ? styles.hudPillActive : ''}`}
            aria-pressed={!spinEnabled}
            onClick={() => setSpinEnabled((v) => !v)}
          >
            {spinEnabled ? 'Pause spin' : 'Spin paused'}
          </button>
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
              Hover pauses rotation · Click any highlighted pin ({cityPins.length} cities &amp;{' '}
              {tripPins.length} trips)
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
    </ThreeCanvasHost>
  );
}
