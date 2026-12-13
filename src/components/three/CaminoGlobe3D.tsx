'use client';

/* Interactive Three.js 3D Globe plotting Camino's real Atlas cities (355+) and
   active volunteer trips with great-circle flight arcs, continent quick-jump,
   raycast hover tooltips, and click-to-explore navigation. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createGreatCirclePoints, latLngToVector3 } from './geo';
import { ThreeCanvasHost, type ThreeSceneContext } from './ThreeCanvasHost';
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
  { id: 'middleeast', label: 'Middle East', lat: 29, lng: 39, dist: 2.55 },
  { id: 'europe', label: 'Europe', lat: 48, lng: 12, dist: 2.55 },
  { id: 'americas', label: 'Americas', lat: 12, lng: -76, dist: 2.85 },
  { id: 'asia', label: 'Asia', lat: 28, lng: 98, dist: 2.75 },
  { id: 'africa', label: 'Africa', lat: 4, lng: 20, dist: 2.75 },
  { id: 'oceania', label: 'Oceania', lat: -22, lng: 152, dist: 2.75 },
];

function createEditorialGlobeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm parchment ocean backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#efe3cd');
  grad.addColorStop(0.5, '#e6d6ba');
  grad.addColorStop(1, '#eddfc6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle graticule lines every 30 degrees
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

  // Painted sage continents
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
  const [hoverInfo, setHoverInfo] = useState<{
    pin: GlobePin;
    x: number;
    y: number;
  } | null>(null);

  const cameraGoalRef = useRef<{ pos: THREE.Vector3; active: boolean }>({
    pos: new THREE.Vector3(),
    active: false,
  });
  const onSelectRef = useRef(onSelectPin);
  useEffect(() => {
    onSelectRef.current = onSelectPin;
  }, [onSelectPin]);

  const focusRegion = useCallback((id: string) => {
    const target = CONTINENT_TARGETS.find((c) => c.id === id) ?? CONTINENT_TARGETS[0]!;
    setActiveRegion(target.id);
    const v = latLngToVector3(target.lat, target.lng, target.dist);
    cameraGoalRef.current = {
      pos: new THREE.Vector3(v.x, v.y, v.z),
      active: true,
    };
  }, []);

  const tripPins = useMemo(() => pins.filter((p) => p.kind === 'trip'), [pins]);
  const cityPins = useMemo(() => pins.filter((p) => p.kind === 'city'), [pins]);

  const setup = useCallback(
    ({ canvas, scene, width, height: h, reducedMotion }: ThreeSceneContext) => {
      const R = 1.05;
      const camera = new THREE.PerspectiveCamera(42, width / h, 0.1, 40);
      const startTarget = CONTINENT_TARGETS[1]!; // Start angled toward Mediterranean / Middle East / Europe
      const initPos = latLngToVector3(startTarget.lat, startTarget.lng, compact ? 3.05 : 2.85);
      camera.position.set(initPos.x, initPos.y, initPos.z);

      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.minDistance = 2.05;
      controls.maxDistance = 4.6;
      controls.rotateSpeed = 0.65;
      controls.autoRotate = !reducedMotion;
      controls.autoRotateSpeed = compact ? 0.55 : 0.35;

      // Lighting matching Camino's sunlit cream warmth
      const hemi = new THREE.HemisphereLight('#fff9ee', '#b7a588', 1.35);
      scene.add(hemi);
      const keyLight = new THREE.DirectionalLight('#fff2da', 1.2);
      keyLight.position.set(4, 3, 4);
      scene.add(keyLight);
      const rimLight = new THREE.DirectionalLight('#e6ccb0', 0.45);
      rimLight.position.set(-4, -2, -3);
      scene.add(rimLight);

      const globeGroup = new THREE.Group();
      scene.add(globeGroup);

      // Core Earth sphere with procedural sage-and-parchment texture
      const earthTex = createEditorialGlobeTexture();
      const earthGeo = new THREE.SphereGeometry(R, 64, 48);
      const earthMat = new THREE.MeshStandardMaterial({
        map: earthTex,
        roughness: 0.88,
        metalness: 0.04,
      });
      const earthMesh = new THREE.Mesh(earthGeo, earthMat);
      globeGroup.add(earthMesh);

      // Soft atmospheric rim glow
      const haloGeo = new THREE.SphereGeometry(R * 1.055, 48, 36);
      const haloMat = new THREE.MeshBasicMaterial({
        color: '#f2cba7',
        transparent: true,
        opacity: 0.18,
        side: THREE.BackSide,
      });
      globeGroup.add(new THREE.Mesh(haloGeo, haloMat));

      // Subtle equatorial meridian ring
      const eqGeo = new THREE.RingGeometry(R * 1.08, R * 1.086, 96);
      const eqMat = new THREE.MeshBasicMaterial({
        color: '#c67139',
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
      });
      const eqRing = new THREE.Mesh(eqGeo, eqMat);
      eqRing.rotation.x = Math.PI / 2;
      globeGroup.add(eqRing);

      // InstancedMesh for all 355 Atlas city pins (1 draw call!)
      const cityGeo = new THREE.SphereGeometry(0.014, 10, 10);
      const cityMat = new THREE.MeshStandardMaterial({
        color: '#fff8ee',
        emissive: '#c67139',
        emissiveIntensity: 0.35,
        roughness: 0.3,
      });
      const cityInstanced = new THREE.InstancedMesh(cityGeo, cityMat, Math.max(1, cityPins.length));
      const dummy = new THREE.Object3D();
      cityPins.forEach((p, idx) => {
        const v = latLngToVector3(p.lat, p.lng, R + 0.01);
        dummy.position.set(v.x, v.y, v.z);
        const scale = p.countryId === 'ps' ? 1.55 : 1;
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        cityInstanced.setMatrixAt(idx, dummy.matrix);
      });
      cityInstanced.instanceMatrix.needsUpdate = true;
      globeGroup.add(cityInstanced);

      // Highlighted terracotta trip beacons
      const tripMeshes: { mesh: THREE.Mesh; pin: GlobePin; pulse: THREE.Mesh }[] = [];
      const beaconGeo = new THREE.SphereGeometry(0.028, 16, 16);
      const ringGeo = new THREE.RingGeometry(0.036, 0.049, 24);
      tripPins.forEach((pin) => {
        const mat = new THREE.MeshStandardMaterial({
          color: '#c67139',
          emissive: '#a44b19',
          emissiveIntensity: 0.55,
          roughness: 0.25,
        });
        const mesh = new THREE.Mesh(beaconGeo, mat);
        const pos = latLngToVector3(pin.lat, pin.lng, R + 0.022);
        mesh.position.set(pos.x, pos.y, pos.z);
        mesh.userData = { pin };
        globeGroup.add(mesh);

        const pMat = new THREE.MeshBasicMaterial({
          color: '#c67139',
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide,
        });
        const pulse = new THREE.Mesh(ringGeo, pMat);
        const nPos = latLngToVector3(pin.lat, pin.lng, R + 0.008);
        pulse.position.set(nPos.x, nPos.y, nPos.z);
        pulse.lookAt(nPos.x * 2, nPos.y * 2, nPos.z * 2);
        globeGroup.add(pulse);

        tripMeshes.push({ mesh, pin, pulse });
      });

      // Great-circle travel arcs connecting active trips + Palestine crossroads
      const hubAnchor: readonly [number, number] = [31.78, 35.23]; // Jerusalem
      const arcTargets = tripPins.map((t) => [t.lat, t.lng] as const);
      const travelers: { mesh: THREE.Mesh; pts: THREE.Vector3[]; offset: number }[] = [];
      const beadGeo = new THREE.SphereGeometry(0.016, 10, 10);
      const beadMat = new THREE.MeshBasicMaterial({ color: '#ffecd9' });

      arcTargets.forEach((to, i) => {
        const from = i === 0 ? hubAnchor : arcTargets[(i - 1) % arcTargets.length]!;
        const raw = createGreatCirclePoints(from, to, R + 0.012, 36, 0.3);
        const vecs = raw.map((v) => new THREE.Vector3(v.x, v.y, v.z));
        const curve = new THREE.CatmullRomCurve3(vecs);
        const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.0048, 6, false);
        const tubeMat = new THREE.MeshBasicMaterial({
          color: '#c67139',
          transparent: true,
          opacity: 0.52,
        });
        globeGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

        const bead = new THREE.Mesh(beadGeo, beadMat);
        globeGroup.add(bead);
        travelers.push({ mesh: bead, pts: vecs, offset: i * 0.17 });
      });

      // Pointer raycasting for tooltip hover & click navigation
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let pointerDownPos: { x: number; y: number } | null = null;
      let isHoveringPin = false;

      const pickAt = (clientX: number, clientY: number) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        const tripHits = raycaster.intersectObjects(
          tripMeshes.map((t) => t.mesh),
          false
        );
        if (tripHits[0]) {
          const pin = tripHits[0].object.userData.pin as GlobePin;
          return { pin, x: clientX - rect.left, y: clientY - rect.top };
        }

        const cityHits = raycaster.intersectObject(cityInstanced, false);
        if (cityHits[0] && typeof cityHits[0].instanceId === 'number') {
          const pin = cityPins[cityHits[0].instanceId];
          if (pin) return { pin, x: clientX - rect.left, y: clientY - rect.top };
        }
        return null;
      };

      const onPointerMove = (e: PointerEvent) => {
        const hit = pickAt(e.clientX, e.clientY);
        isHoveringPin = Boolean(hit);
        canvas.style.cursor = hit ? 'pointer' : 'grab';
        controls.autoRotate = !reducedMotion && !hit && !pointerDownPos;
        setHoverInfo(hit);
      };

      const onPointerDown = (e: PointerEvent) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
        cameraGoalRef.current.active = false;
        controls.autoRotate = false;
      };

      const onPointerUp = (e: PointerEvent) => {
        const moved = pointerDownPos
          ? Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y)
          : 999;
        pointerDownPos = null;
        controls.autoRotate = !reducedMotion && !isHoveringPin;
        if (moved < 6) {
          const hit = pickAt(e.clientX, e.clientY);
          if (hit) onSelectRef.current?.(hit.pin);
        }
      };

      const onPointerLeave = () => {
        isHoveringPin = false;
        pointerDownPos = null;
        setHoverInfo(null);
        controls.autoRotate = !reducedMotion;
      };

      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointerleave', onPointerLeave);

      return {
        camera,
        onResize: (w: number, nextH: number) => {
          camera.aspect = w / nextH;
          camera.updateProjectionMatrix();
        },
        onFrame: (_dt: number, elapsed: number) => {
          if (cameraGoalRef.current.active) {
            camera.position.lerp(cameraGoalRef.current.pos, 0.08);
            if (camera.position.distanceTo(cameraGoalRef.current.pos) < 0.03) {
              cameraGoalRef.current.active = false;
            }
          }
          controls.update();

          if (!reducedMotion) {
            tripMeshes.forEach((t, idx) => {
              const s = 1 + Math.sin(elapsed * 2.4 + idx) * 0.22;
              t.pulse.scale.setScalar(s);
            });
            travelers.forEach((tr) => {
              if (tr.pts.length === 0) return;
              const raw = elapsed * 0.22 + tr.offset;
              const t = ((raw % 1) + 1) % 1;
              const idx = Math.min(tr.pts.length - 1, Math.max(0, Math.floor(t * (tr.pts.length - 1))));
              const pt = tr.pts[idx];
              if (pt) tr.mesh.position.copy(pt);
            });
          }
        },
        onDispose: () => {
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
      fallback={
        <div
          className="card"
          style={{
            padding: 28,
            textAlign: 'center',
            color: 'var(--color-neutral-700)',
          }}
        >
          Interactive 3D globe requires WebGL. Browse countries and destinations in Grid mode above.
        </div>
      }
    >
      <div className={styles.hudTopLeft}>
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

      {!compact && (
        <div className={styles.hudBottom}>
          <span className={styles.caption}>
            Drag to rotate · Scroll to zoom · Click any glowing pin ({cityPins.length} cities &amp;{' '}
            {tripPins.length} trips)
          </span>
        </div>
      )}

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
