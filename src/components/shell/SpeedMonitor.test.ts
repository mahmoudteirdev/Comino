import { expect, it } from 'vitest';
import { withoutPersonalData } from './SpeedMonitor';

it('strips names and query strings from speed readings', () => {
  expect(
    withoutPersonalData({
      url: 'https://camino.test/messages/Ben%20Ito?show=100',
      route: '/messages/Ben%20Ito',
    })
  ).toEqual({ url: 'https://camino.test/messages/[name]', route: '/messages/[name]' });

  expect(
    withoutPersonalData({ url: 'https://camino.test/login?token=secret#x', route: '/login' })
  ).toEqual({ url: 'https://camino.test/login', route: '/login' });
});
