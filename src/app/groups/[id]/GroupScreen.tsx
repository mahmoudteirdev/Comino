'use client';

/* The group space: header + nine-tab strip synced with `?tab=` URL state. */

import { useEffect, useLayoutEffect, useRef } from 'react';
import type { Trip } from '@/lib/types';
import { useCamino } from '@/lib/state/store';
import { useUrlState } from '@/lib/url-state';
import { Photo } from '@/components/ui/Photo';
import { ChatTab } from './tabs/ChatTab';
import { MapTab } from './tabs/MapTab';
import { RouteTab } from './tabs/RouteTab';
import { MediaTab } from './tabs/MediaTab';
import { DetailsTab } from './tabs/DetailsTab';
import { ItineraryTab } from './tabs/ItineraryTab';
import { PackingTab } from './tabs/PackingTab';
import { BudgetTab } from './tabs/BudgetTab';
import { ActivityTab } from './tabs/ActivityTab';
import type { GroupData } from './types';
import styles from './GroupScreen.module.css';

const TABS = [
  { id: 'chat', label: 'Chat' },
  { id: 'map', label: 'Map' },
  { id: 'route', label: 'Route' },
  { id: 'media', label: 'Media' },
  { id: 'details', label: 'Details' },
  { id: 'itin', label: 'Itinerary' },
  { id: 'pack', label: 'Packing' },
  { id: 'budget', label: 'Budget' },
  { id: 'activity', label: 'Activity' },
] as const;

const VALID_TABS = new Set<string>(TABS.map((t) => t.id));

export function GroupScreen(props: GroupData & { trip: Trip }) {
  const { state, set } = useCamino();
  const { get, setLocal } = useUrlState();
  const urlTab = get('tab');

  /* Sync deep-linked `?tab=` (e.g. from Planner or Tour) into store on arrival. */
  useEffect(() => {
    if (urlTab && VALID_TABS.has(urlTab) && state.tab !== urlTab) {
      set({ tab: urlTab });
    }
  }, [urlTab, state.tab, set]);

  const tab = urlTab && VALID_TABS.has(urlTab) ? urlTab : state.tab;

  const selectTab = (nextTab: string) => {
    set({ tab: nextTab });
    // Always named, even for chat: the effect above follows the URL's tab.
    setLocal({ tab: nextTab });
  };

  /* Tell the sliding underline where the active tab is. */
  const tabsRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const list = tabsRef.current;
    const active = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !active) return;
    const place = () => {
      list.style.setProperty('--tab-x', `${active.offsetLeft}px`);
      list.style.setProperty('--tab-w', `${active.offsetWidth}px`);
      list.dataset.placed = 'true';
    };
    place();
    const observer = new ResizeObserver(place);
    list.querySelectorAll('[role="tab"]').forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [tab]);

  const { trip, members, confirmedRouteId, orgName } = props;
  const groupName = trip.id === 'turtle' ? 'Costa Rica Turtle Team' : trip.name;
  const organizer = members.find((m) => m.org);

  return (
    <main className={`st-fade ${styles.main}`}>
      <div className={styles.header}>
        <div className={`washed ${styles.cover}`}>
          <Photo src={trip.img} alt="" />
        </div>

        <div className={styles.headerBody}>
          <div style={{ flex: 1, minWidth: 240 }}>
            <h1 className={styles.h1}>{groupName}</h1>
            <div className={styles.meta}>
              <span style={{ display: 'flex' }}>
                {members.slice(0, 4).map((m) => (
                  <span key={m.id} className={styles.face}>
                    {m.initials}
                  </span>
                ))}
              </span>
              {members.length} {members.length === 1 ? 'member' : 'members'}
              {organizer && ` · Organized by ${organizer.name.split(' ')[0]} (${orgName})`}
            </div>
          </div>
        </div>

        <div ref={tabsRef} className={styles.tabs} role="tablist" aria-label="Group sections">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTab(t.id)}
                className={active ? styles.tabOn : styles.tabOff}
              >
                {t.label}
                {t.id === 'route' && !confirmedRouteId && <span className={styles.pip} />}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'chat' && <ChatTab {...props} />}
      {tab === 'map' && <MapTab {...props} />}
      {tab === 'route' && <RouteTab {...props} />}
      {tab === 'media' && <MediaTab {...props} />}
      {tab === 'details' && <DetailsTab {...props} />}
      {tab === 'itin' && <ItineraryTab {...props} />}
      {tab === 'pack' && <PackingTab {...props} />}
      {tab === 'budget' && <BudgetTab {...props} />}
      {tab === 'activity' && <ActivityTab {...props} />}
    </main>
  );
}
