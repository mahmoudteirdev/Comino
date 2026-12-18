'use client';

/* Chrome that wraps every screen: the header, the mobile tab bar and the toast.

   The prototype hid the header and tab bar on the public entry screens and the
   admin console, keyed off the pathname. Reading the pathname here would make
   this root-layout component bail every route out of its static shell once Cache
   Components is enabled, so visibility is structural instead: the chrome always
   renders, and a screen that wants it gone drops a <ChromeOff /> marker whose
   `:has()` rule (shell.css) hides the header and tab bar in the server HTML —
   no pathname, no client round-trip, no flash. */

import { Suspense } from 'react';
import { useCamino } from '@/lib/state/store';
import { THEME } from '@/lib/theme';
import { GuidedTour } from './GuidedTour';
import { MobileTabbar } from './MobileTabbar';
import { Toast } from './Toast';
import { TopNav } from './TopNav';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { hydrated } = useCamino();

  /* The three data-* knobs replace the inline custom properties the design tool
     wrote on its root element; shell.css turns each into the matching tokens.

     `data-hydrated` is separate: until it flips, the markup is server HTML and
     click handlers are not attached. End-to-end tests wait on it so they cannot
     click a dead button. */
  return (
    <div
      className="app-root"
      data-mood={THEME.imageMood}
      data-corner={THEME.cornerStyle}
      data-density={THEME.spaciousness}
      data-hydrated={hydrated ? 'true' : undefined}
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Suspense fallback={null}>
        <TopNav />
      </Suspense>
      <div id="main-content" tabIndex={-1} style={{ outline: 'none' }}>
        {children}
      </div>
      <Suspense fallback={null}>
        <MobileTabbar />
        <GuidedTour />
        <Toast />
      </Suspense>
    </div>
  );
}
