'use client';

/* Camino's client store — now pure in-session UI state.

   The prototype held everything in one DCLogic component and mirrored a subset
   to localStorage. After the backend migration the store keeps only ephemeral UI
   state (open tab/section, draft filters, the tour position, a toast) and
   persists nothing — that all lives in Postgres. `hydrated` remains as the
   "client has mounted and handlers are attached" signal the E2E waits on, so a
   test never clicks a button whose handler is not wired yet. */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import { INITIAL_STATE } from './initial';
import { type CaminoState, type Patch } from './types';

const TOAST_MS = 2800;

interface Store {
  data: CaminoState;
  hydrated: boolean;
}

type Action =
  | { type: 'patch'; patch: Patch }
  | { type: 'update'; fn: (s: CaminoState) => Patch }
  | { type: 'hydrated' };

function reducer(store: Store, action: Action): Store {
  switch (action.type) {
    case 'patch':
      return { ...store, data: { ...store.data, ...action.patch } };
    case 'update':
      return { ...store, data: { ...store.data, ...action.fn(store.data) } };
    case 'hydrated':
      return { ...store, hydrated: true };
  }
}

interface CaminoContextValue {
  state: CaminoState;
  /** Mirrors the prototype's `set(patch)` / `setState(fn)` pair. */
  set: (patch: Patch) => void;
  update: (fn: (s: CaminoState) => Patch) => void;
  showToast: (msg: string) => void;
  /** False until the client has mounted, so screens avoid acting on dead markup. */
  hydrated: boolean;
}

const CaminoContext = createContext<CaminoContextValue | null>(null);

export function CaminoProvider({ children }: { children: ReactNode }) {
  const [store, dispatch] = useReducer(reducer, { data: INITIAL_STATE, hydrated: false });
  const { data: state, hydrated } = store;
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Flip `hydrated` once the client has mounted.
  useEffect(() => {
    dispatch({ type: 'hydrated' });
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const set = useCallback((patch: Patch) => dispatch({ type: 'patch', patch }), []);
  const update = useCallback(
    (fn: (s: CaminoState) => Patch) => dispatch({ type: 'update', fn }),
    []
  );

  const showToast = useCallback((msg: string) => {
    dispatch({ type: 'patch', patch: { toast: msg } });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(
      () => dispatch({ type: 'patch', patch: { toast: '' } }),
      TOAST_MS
    );
  }, []);

  const value = useMemo(
    () => ({ state, set, update, showToast, hydrated }),
    [state, set, update, showToast, hydrated]
  );

  return <CaminoContext.Provider value={value}>{children}</CaminoContext.Provider>;
}

export function useCamino(): CaminoContextValue {
  const ctx = useContext(CaminoContext);
  if (!ctx) throw new Error('useCamino must be used inside <CaminoProvider>');
  return ctx;
}
