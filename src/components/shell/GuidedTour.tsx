'use client';

/* The guided demo. Ported from the prototype's TOUR / _applyTour loop: it walks
   the app screen by screen on a timer, captioning each step, until it runs out
   of steps or the viewer exits.

   The prototype advanced by setting `screen`; here each step navigates to the
   route that `tourHref` maps it to. */

import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { TOUR } from '@/lib/content';
import { useCamino } from '@/lib/state/store';
import { routes, tourHref } from '@/lib/routes';
import { IconPlay } from '@/components/ui/Icon';
import styles from './GuidedTour.module.css';
import { useClientPathname } from './useClientPathname';

const STEP_MS = 2900;
const LAST_STEP_MS = 2600;

export function GuidedTour() {
  const { state, set, showToast } = useCamino();
  const { status } = useSession();
  const router = useRouter();
  const pathname = useClientPathname();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const stop = useCallback(() => {
    clearTimeout(timer.current);
    set({ tourOn: false, tourCaption: '' });
  }, [set]);

  const apply = useCallback(
    (i: number) => {
      const step = TOUR[i];
      if (!step) {
        stop();
        return;
      }

      const patch: Parameters<typeof set>[0] = { tourStep: i, tourCaption: step.caption };
      if (step.tab) patch.tab = step.tab;
      if (step.activeTrip) patch.activeTrip = step.activeTrip;
      set(patch);

      router.push(tourHref(step.screen, step.activeTrip ?? state.activeTrip, step.tab));
    },
    [set, router, state.activeTrip, stop]
  );

  // Drive the tour forward while it is running.
  useEffect(() => {
    if (!state.tourOn) return;
    const i = state.tourStep;
    const delay = i === TOUR.length - 1 ? LAST_STEP_MS : STEP_MS;
    timer.current = setTimeout(() => apply(i + 1), delay);
    return () => clearTimeout(timer.current);
  }, [state.tourOn, state.tourStep, apply]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Keep the floating demo launcher inside authenticated app screens on desktop only.
  const isAuthOrPublic =
    !pathname ||
    pathname === '/' ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup') ||
    pathname.startsWith('/landing') ||
    pathname.startsWith('/how-it-works');
  if (isAuthOrPublic && status !== 'authenticated') {
    return null;
  }
  if (pathname.startsWith('/admin') || pathname.startsWith('/login') || pathname.startsWith('/signup')) {
    return null;
  }

  if (!state.tourOn) {
    return (
      <button
        type="button"
        className={styles.launch}
        onClick={() => {
          if (status !== 'authenticated' && isAuthOrPublic) {
            showToast('Sign in with a demo account to run the full interactive tour');
            router.push(routes.login);
            return;
          }
          set({ tourOn: true, tourStep: 0 });
          apply(0);
        }}
      >
        <IconPlay size={17} /> Play demo
      </button>
    );
  }

  return (
    <div className={styles.bar} role="status" aria-live="polite">
      <span className={styles.pulseWrap}>
        <span className={styles.pulse} />
      </span>
      <div style={{ flex: 1 }}>
        <div className={styles.stepCount}>
          Guided demo · {state.tourStep + 1} / {TOUR.length}
        </div>
        <div className={styles.caption}>{state.tourCaption}</div>
      </div>
      <button type="button" className={styles.exit} onClick={stop}>
        Exit
      </button>
    </div>
  );
}
