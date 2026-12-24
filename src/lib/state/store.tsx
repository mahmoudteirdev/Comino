'use client';

/* Camino's client store — now pure in-session UI state.

   The prototype held everything in one DCLogic component and mirrored a subset
   to localStorage. After the backend migration the store keeps only ephemeral UI
   state (open tab/section, draft filters, the tour position, a toast) and
   persists nothing — that all lives in Postgres. `hydrated` remains as the
   "client has mounted and handlers are attached" signal the E2E waits on, so a
   test never clicks a button whose handler is not wired yet.

   Three contexts, so a component re-renders only for what it reads: the state,
   the actions (which never change), and the toast. */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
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

interface CaminoStateValue {
  state: CaminoState;
  /** False until the client has mounted, so screens avoid acting on dead markup. */
  hydrated: boolean;
}

interface CaminoActions {
  /** Mirrors the prototype's `set(patch)` / `setState(fn)` pair. */
  set: (patch: Patch) => void;
  update: (fn: (s: CaminoState) => Patch) => void;
  /** Shows a message briefly; an empty one dismisses it. */
  showToast: (msg: string) => void;
}

const StateContext = createContext<CaminoStateValue | null>(null);
const ActionsContext = createContext<CaminoActions | null>(null);
const ToastContext = createContext('');

export function CaminoProvider({ children }: { children: ReactNode }) {
  const [store, dispatch] = useReducer(reducer, { data: INITIAL_STATE, hydrated: false });
  const { data: state, hydrated } = store;
  const [toast, setToast] = useState('');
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
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), TOAST_MS);
  }, []);

  const stateValue = useMemo(() => ({ state, hydrated }), [state, hydrated]);
  const actions = useMemo(() => ({ set, update, showToast }), [set, update, showToast]);

  return (
    <ActionsContext.Provider value={actions}>
      <StateContext.Provider value={stateValue}>
        <ToastContext.Provider value={toast}>{children}</ToastContext.Provider>
      </StateContext.Provider>
    </ActionsContext.Provider>
  );
}

/** State and actions. Re-renders on every state change; prefer useCaminoActions
    when the component only calls them. */
export function useCamino(): CaminoStateValue & CaminoActions {
  const ctx = useContext(StateContext);
  const actions = useCaminoActions();
  if (!ctx) throw new Error('useCamino must be used inside <CaminoProvider>');
  return { ...ctx, ...actions };
}

export function useCaminoActions(): CaminoActions {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error('useCaminoActions must be used inside <CaminoProvider>');
  return ctx;
}

export function useToast(): string {
  return useContext(ToastContext);
}
