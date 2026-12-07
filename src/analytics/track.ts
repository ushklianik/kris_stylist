// Fire-and-forget event counter (GoatCounter pixel endpoint).
// Never sends Telegram id/name/username; never counts admins; never throws.
import { getWebApp, isAdmin } from '../tg/telegram';
import { GC_CODE, gcBase } from './config';

export type WriteSource = 'home' | 'about' | 'services' | 'svc-revision' | 'svc-capsule' | 'svc-offline' | 'gift';
export type EventName =
  | 'app-open' | `write/${WriteSource}` | 'about-open' | 'services-open'
  | 'svc/revision' | 'svc/capsule' | 'svc/offline'
  | 'roulette-open' | 'spin' | 'gift-open' | 'scratch-done' | 'story-share';

export const trackDeps: { dev: boolean; send(url: string): Promise<unknown> } = {
  dev: import.meta.env.DEV,
  send: (url) => fetch(url, { mode: 'no-cors', keepalive: true }),
};

export function track(name: EventName): void {
  try {
    if (!getWebApp() || isAdmin()) return;
    if (trackDeps.dev) {
      console.debug('[track]', name);
      return;
    }
    if (!GC_CODE) return;
    const q = new URLSearchParams({ p: name, e: '1', rnd: Math.random().toString(36).slice(2) });
    trackDeps.send(`${gcBase()}/count?${q}`).catch(() => {});
  } catch {
    // counter must never break the app
  }
}
