'use client';

/* Carries a trip's photo from the card that was opened into the trip page.

   The same trip can sit in several lists on one screen, and two boundaries with
   the same view-transition name cancel the animation, so only the card that was
   opened last is named. */

import { useSyncExternalStore, ViewTransition } from 'react';
import type { Trip } from '@/lib/types';

let openedCard: string | null = null;
let openingTrip: Trip | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Call as a card starts navigating to its trip. */
export function openTrip(list: string, trip: Trip) {
  openedCard = `${list}:${trip.id}`;
  openingTrip = trip;
  listeners.forEach((l) => l());
}

/** The trip being navigated to, for the loading screen to show. */
export const getOpeningTrip = () => openingTrip;
export const clearOpeningTrip = () => {
  openingTrip = null;
};

/** `list` identifies the list a card is in; leave it out on the trip page. */
export function TripMorph({
  tripId,
  list,
  children,
}: {
  tripId: string;
  list?: string;
  children: React.ReactNode;
}) {
  const opened = useSyncExternalStore(
    subscribe,
    () => openedCard,
    () => null
  );
  const named = !list || opened === `${list}:${tripId}`;

  return (
    <ViewTransition
      name={named ? `trip-${tripId}` : undefined}
      share="trip-morph"
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
