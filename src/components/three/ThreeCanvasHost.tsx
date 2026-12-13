'use client';

/* Shared WebGL canvas lifecycle helper:
   - Probes WebGL cleanly without leaking a throwaway GPU context
   - Creates/removes the <canvas> imperatively so unmount reclaims WebGL slots at once
   - Keeps <canvas> mounted (hidden) on webglcontextlost so webglcontextrestored recovers
   - Supports on-demand rendering (onFrame returning false skips idle GPU draws)
   - Suspends animation loop when scrolled offscreen or document is hidden. */

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import * as THREE from 'three';
import styles from './three.module.css';

export interface ThreeSceneContext {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  width: number;
  height: number;
  reducedMotion: boolean;
  invalidate: () => void;
}

export interface ThreeSceneLifecycle {
  camera: THREE.Camera;
  onResize?: (width: number, height: number) => void;
  /** Return `false` to skip redundant `renderer.render()` when scene is idle. */
  onFrame?: (dt: number, elapsed: number) => boolean | void;
  onDispose?: () => void;
}

interface ThreeCanvasHostProps {
  height: number | string;
  ariaLabel: string;
  dark?: boolean;
  setup: (ctx: ThreeSceneContext) => ThreeSceneLifecycle;
  fallback?: React.ReactNode;
  contextLostFallback?: (retry3D: () => void) => React.ReactNode;
  onContextLost?: () => void;
  children?: React.ReactNode;
}

function hasWebglSupport(): boolean {
  if (typeof window === 'undefined') return true;
  if (!window.WebGLRenderingContext) return false;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    // Immediately release the capability-probe context so Chrome's 8-16 context pool isn't drained.
    const lose = gl.getExtension('WEBGL_lose_context');
    lose?.loseContext();
    return true;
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
  contextLostFallback,
  onContextLost,
  children,
}: ThreeCanvasHostProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasSlotRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);
  const [initFailed, setInitFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const onContextLostRef = useRef(onContextLost);
  useEffect(() => {
    onContextLostRef.current = onContextLost;
  }, [onContextLost]);

  const webglReady = useSyncExternalStore(
    () => () => {},
    () => hasWebglSupport(),
    () => true
  );

  useEffect(() => {
    if (!webglReady) return;
    const stage = stageRef.current;
    const slot = canvasSlotRef.current;
    if (!stage || !slot) return;

    const canvas = document.createElement('canvas');
    canvas.className = styles.canvas;
    canvas.setAttribute('aria-label', ariaLabel);
    slot.replaceChildren(canvas);

    let lost = false;
    let dirty = true;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      canvas.style.display = 'none';
      onContextLostRef.current?.();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      lost = false;
      dirty = true;
      canvas.style.display = 'block';
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      canvas.remove();
      queueMicrotask(() => setInitFailed(true));
      return;
    }

    let lastW = Math.max(stage.clientWidth, 300);
    let lastH = Math.max(stage.clientHeight, 240);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(lastW, lastH, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const invalidate = () => {
      dirty = true;
    };
    const lifecycle = setup({
      canvas,
      renderer,
      scene,
      width: lastW,
      height: lastH,
      reducedMotion,
      invalidate,
    });

    let inView = true;
    let visible = !document.hidden;
    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      if (nextW === lastW && nextH === lastH) return;
      lastW = nextW;
      lastH = nextH;
      renderer.setSize(nextW, nextH, false);
      lifecycle.onResize?.(nextW, nextH);
      dirty = true;
    });
    ro.observe(stage);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) dirty = true;
      },
      { threshold: 0.05 }
    );
    io.observe(stage);

    const onVisibility = () => {
      visible = !document.hidden;
      lastTime = performance.now();
      if (visible) dirty = true;
    };
    document.addEventListener('visibilitychange', onVisibility);

    function tick(now: number) {
      rafId = requestAnimationFrame(tick);
      if (!inView || !visible || lost) {
        lastTime = now;
        return;
      }
      const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.1));
      lastTime = now;
      const frameResult = lifecycle.onFrame?.(dt, Math.max(0, (now - startTime) / 1000));
      if (dirty || frameResult !== false) {
        dirty = false;
        renderer.render(scene, lifecycle.camera);
      }
    }

    // Draw initial frame synchronously so the globe is ready at first paint
    renderer.render(scene, lifecycle.camera);
    dirty = false;
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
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
      // Free Chrome's underlying WebGL slot immediately on unmount so multi-page hops don't exhaust the pool.
      try {
        renderer.forceContextLoss();
      } catch {
        // Already lost
      }
      canvas.remove();
    };
  }, [setup, webglReady, ariaLabel, retryCount]);

  if ((!webglReady || initFailed) && fallback) {
    return <>{fallback}</>;
  }

  const handleRetry3D = () => {
    setInitFailed(false);
    setContextLost(false);
    setRetryCount((c) => c + 1);
  };

  if (contextLost && contextLostFallback) {
    return (
      <div
        ref={stageRef}
        className={`${styles.stage} ${dark ? styles.stageDark : ''}`}
        style={{ height }}
      >
        <div ref={canvasSlotRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
        {contextLostFallback(handleRetry3D)}
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className={`${styles.stage} ${dark ? styles.stageDark : ''}`}
      style={{ height }}
    >
      <div ref={canvasSlotRef} style={{ position: 'absolute', inset: 0 }} />
      {contextLost ? (
        <div className={styles.contextLostBox}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>3D view paused by browser graphics</div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ fontSize: 13, padding: '6px 14px' }}
            onClick={handleRetry3D}
          >
            Reload 3D view
          </button>
        </div>
      ) : (
        children
      )}
    </div>
  );
}
