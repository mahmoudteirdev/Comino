'use client';

/* Shared WebGL canvas lifecycle helper:
   - Detects WebGL availability gracefully via useSyncExternalStore
   - Suspends animation loop when scrolled offscreen or document is hidden
   - Respects prefers-reduced-motion
   - Disposes renderer, geometries, and materials cleanly on unmount. */

import { useEffect, useRef, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import styles from './three.module.css';

export interface ThreeSceneContext {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  width: number;
  height: number;
  reducedMotion: boolean;
}

export interface ThreeSceneLifecycle {
  camera: THREE.Camera;
  onResize?: (width: number, height: number) => void;
  onFrame?: (dt: number, elapsed: number) => void;
  onDispose?: () => void;
}

interface ThreeCanvasHostProps {
  height: number | string;
  ariaLabel: string;
  dark?: boolean;
  setup: (ctx: ThreeSceneContext) => ThreeSceneLifecycle;
  fallback?: React.ReactNode;
  children?: React.ReactNode;
}

function hasWebglSupport(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function ThreeCanvasHost({
  height,
  ariaLabel,
  dark = false,
  setup,
  fallback,
  children,
}: ThreeCanvasHostProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const webglReady = useSyncExternalStore(
    () => () => {},
    () => hasWebglSupport(),
    () => true
  );

  useEffect(() => {
    if (!webglReady) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = Math.max(container.clientWidth, 300);
    const heightPx = Math.max(container.clientHeight, 260);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, heightPx, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lifecycle = setup({ canvas, renderer, scene, width, height: heightPx, reducedMotion });

    let inView = true;
    let visible = !document.hidden;
    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      renderer.setSize(rect.width, rect.height, false);
      lifecycle.onResize?.(rect.width, rect.height);
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibility = () => {
      visible = !document.hidden;
      lastTime = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    function tick(now: number) {
      rafId = requestAnimationFrame(tick);
      if (!inView || !visible) {
        lastTime = now;
        return;
      }
      const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.1));
      lastTime = now;
      lifecycle.onFrame?.(dt, Math.max(0, (now - startTime) / 1000));
      renderer.render(scene, lifecycle.camera);
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      lifecycle.onDispose?.();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
    };
  }, [setup, webglReady]);

  if (!webglReady && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div
      ref={containerRef}
      className={`${styles.stage} ${dark ? styles.stageDark : ''}`}
      style={{ height }}
    >
      <canvas ref={canvasRef} className={styles.canvas} aria-label={ariaLabel} />
      {children}
    </div>
  );
}
