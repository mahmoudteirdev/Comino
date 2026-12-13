'use client';

/* Interactive Three.js 3D Impact Medallions Showcase.
   Renders each volunteer badge as a beveled 3D medallion — metallic bronze/sage
   for earned milestones and frosted stone for locked ones — with pointer tilt,
   raycast inspection, and click-to-spin. */

import { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeCanvasHost, type ThreeSceneContext, type ThreeSceneLifecycle } from './ThreeCanvasHost';
import styles from './three.module.css';

export interface MedalItem {
  name: string;
  earned: boolean;
  seed: string;
}

export interface ImpactMedalsProps {
  badges: MedalItem[];
  height?: number;
}

export default function ImpactMedals3D({ badges, height = 250 }: ImpactMedalsProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [hovered, setHovered] = useState<{ x: number; y: number; name: string; earned: boolean } | null>(
    null
  );
  const spinBoostRef = useRef<number[]>([]);

  const setup = useCallback(
    ({ canvas, scene, width, height: h, reducedMotion }: ThreeSceneContext): ThreeSceneLifecycle => {
      const camera = new THREE.PerspectiveCamera(36, width / h, 0.1, 30);
      camera.position.set(0, 0.35, 7.6);
      camera.lookAt(0, 0, 0);

      const ambient = new THREE.AmbientLight('#fff4e3', 1.2);
      const key = new THREE.DirectionalLight('#fff8eb', 2.2);
      key.position.set(4, 6, 6);
      const rim = new THREE.DirectionalLight('#c5d4ad', 0.9);
      rim.position.set(-5, -2, 3);
      scene.add(ambient, key, rim);

      const rack = new THREE.Group();
      scene.add(rack);

      const discGeo = new THREE.CylinderGeometry(0.54, 0.54, 0.11, 36);
      discGeo.rotateX(Math.PI / 2);
      const rimGeo = new THREE.TorusGeometry(0.54, 0.045, 14, 36);
      const coreGeo = new THREE.OctahedronGeometry(0.22, 0);
      coreGeo.scale(1, 1, 0.38);

      const medalGroups: THREE.Group[] = [];
      const hitMeshes: THREE.Mesh[] = [];
      spinBoostRef.current = badges.map(() => 0);

      const count = Math.max(1, badges.length);
      const spacing = Math.min(1.42, 6.4 / count);
      const offsetX = ((count - 1) * spacing) / 2;

      badges.forEach((b, i) => {
        const g = new THREE.Group();
        const x = i * spacing - offsetX;
        const arcZ = -Math.abs(x) * 0.14;
        g.position.set(x, 0, arcZ);

        const baseMat = new THREE.MeshStandardMaterial(
          b.earned
            ? {
                color: i % 2 === 0 ? '#c67139' : '#7a8a5e',
                metalness: 0.58,
                roughness: 0.28,
              }
            : {
                color: '#d6ccb9',
                metalness: 0.08,
                roughness: 0.85,
                transparent: true,
                opacity: 0.52,
              }
        );

        const rimMat = new THREE.MeshStandardMaterial(
          b.earned
            ? {
                color: '#f1c77d',
                metalness: 0.72,
                roughness: 0.22,
              }
            : {
                color: '#bfb39e',
                metalness: 0.1,
                roughness: 0.8,
                transparent: true,
                opacity: 0.52,
              }
        );

        const emblemMat = new THREE.MeshStandardMaterial(
          b.earned
            ? {
                color: '#fff6e4',
                emissive: i % 2 === 0 ? '#6e3410' : '#2d3a1c',
                emissiveIntensity: 0.2,
                metalness: 0.5,
                roughness: 0.25,
              }
            : {
                color: '#e5ddd0',
                roughness: 0.9,
                transparent: true,
                opacity: 0.55,
              }
        );

        const disc = new THREE.Mesh(discGeo, baseMat);
        disc.userData = { idx: i };
        const rimMesh = new THREE.Mesh(rimGeo, rimMat);
        const core = new THREE.Mesh(coreGeo, emblemMat);
        core.position.z = 0.075;

        g.add(disc, rimMesh, core);
        rack.add(g);
        medalGroups.push(g);
        hitMeshes.push(disc);
      });

      const pointer = new THREE.Vector2(0, 0);
      const raycaster = new THREE.Raycaster();
      let aimTiltX = 0;
      let aimTiltY = 0;

      const handlePointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        aimTiltY = nx * 0.22;
        aimTiltX = -ny * 0.14;

        pointer.set(nx, ny);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.idx as number;
          const b = badges[idx];
          if (b) {
            canvas.style.cursor = 'pointer';
            setHovered({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              name: b.name,
              earned: b.earned,
            });
            return;
          }
        }
        canvas.style.cursor = 'default';
        setHovered(null);
      };

      const handlePointerDown = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        pointer.set(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.idx as number;
          setActiveIdx(idx);
          spinBoostRef.current[idx] = Math.PI * 2;
        }
      };

      const handlePointerLeave = () => {
        aimTiltX = 0;
        aimTiltY = 0;
        setHovered(null);
      };

      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointerleave', handlePointerLeave);

      return {
        camera,
        onResize: (w: number, nextH: number) => {
          camera.aspect = w / nextH;
          camera.updateProjectionMatrix();
        },
        onFrame: (_dt: number, elapsed: number) => {
          if (!reducedMotion) {
            rack.rotation.y += (aimTiltY - rack.rotation.y) * 0.08;
            rack.rotation.x += (aimTiltX - rack.rotation.x) * 0.08;
          }

          medalGroups.forEach((g, idx) => {
            const b = badges[idx];
            const boost = spinBoostRef.current[idx] ?? 0;
            if (boost > 0.01) {
              const step = Math.min(boost, 0.22);
              g.rotation.y += step;
              spinBoostRef.current[idx] = boost - step;
            } else if (!reducedMotion && b?.earned) {
              g.rotation.y = Math.sin(elapsed * 1.1 + idx * 0.85) * 0.24;
              g.position.y = Math.sin(elapsed * 1.6 + idx * 0.9) * 0.045;
            }
          });
        },
        onDispose: () => {
          canvas.removeEventListener('pointermove', handlePointerMove);
          canvas.removeEventListener('pointerdown', handlePointerDown);
          canvas.removeEventListener('pointerleave', handlePointerLeave);
        },
      };
    },
    [badges]
  );

  const active = activeIdx != null ? (badges[activeIdx] ?? null) : null;

  return (
    <ThreeCanvasHost
      height={height}
      ariaLabel="Interactive 3D impact medallions gallery"
      setup={setup}
      fallback={<div aria-hidden="true" />}
    >
      {hovered && (
        <div className={styles.tooltip} style={{ left: hovered.x, top: hovered.y }}>
          <div>{hovered.name}</div>
          <div className={styles.tooltipSub}>{hovered.earned ? 'Earned' : 'Locked'}</div>
        </div>
      )}
      <div className={styles.hudBottom}>
        {active ? (
          <span className={styles.caption}>
            <b>{active.name}</b> · {active.earned ? 'Earned' : 'Locked — join a trip to unlock'}
          </span>
        ) : (
          <span className={styles.caption}>Hover to inspect · Click any 3D medallion to spin</span>
        )}
      </div>
    </ThreeCanvasHost>
  );
}
