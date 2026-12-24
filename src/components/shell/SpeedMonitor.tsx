'use client';

import { SpeedInsights } from '@vercel/speed-insights/next';

const maskName = (path: string) => path.replace(/^\/messages\/.+/, '/messages/[name]');

/** Query strings can hold reset tokens, invite codes and searches, and message
    paths hold a person's name. None of that may leave with a speed reading. */
export function withoutPersonalData<T extends { url: string; route?: string }>(event: T): T {
  const { origin, pathname } = new URL(event.url);
  return {
    ...event,
    url: origin + maskName(pathname),
    route: event.route && maskName(event.route),
  };
}

export function SpeedMonitor() {
  return <SpeedInsights beforeSend={withoutPersonalData} />;
}
