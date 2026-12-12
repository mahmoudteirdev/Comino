'use client';

/* What's left of the prototype's handlers after the backend migration.

   Every handler that mutated user data — join requests, chat, packing,
   favourites, the planner, onboarding, identity — is gone; those are Server
   Actions now. The draft-filter helper is gone too: discover/search/explore view
   state lives in the URL (useUrlState). Only the toast remains. `showToast` also
   lives on `useCamino`; it is re-exposed here so the call sites that used this
   hook keep working. */

import { useMemo } from 'react';
import { useCamino } from './store';

export function useCaminoActions() {
  const { showToast } = useCamino();

  return useMemo(() => ({ showToast }), [showToast]);
}
