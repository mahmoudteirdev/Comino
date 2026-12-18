import { initBotId } from 'botid/client/core';

/* BotID challenge scripts are injected at Vercel's edge proxy (`/.vercel` / hosted
   domains). Avoid intercepting fetch under local `next start` (localhost/127.0.0.1)
   where no edge BotID endpoint exists. */
const isHostedOnVercel =
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

if (isHostedOnVercel) {
  initBotId({
    protect: [
      { path: '/api/upload', method: 'POST' },
      { path: '/api/chat', method: 'POST' },
      { path: '/signup', method: 'POST' },
      { path: '/trips/*/request', method: 'POST' },
    ],
  });
}
