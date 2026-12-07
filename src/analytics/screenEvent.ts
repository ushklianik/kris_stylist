import type { Screen } from '../nav';
import type { EventName, WriteSource } from './track';

const SCREEN_EVENTS: Partial<Record<Screen, EventName>> = {
  about: 'about-open',
  services: 'services-open',
  'svc-revision': 'svc/revision',
  'svc-capsule': 'svc/capsule',
  'svc-offline': 'svc/offline',
  roulette: 'roulette-open',
  gift: 'gift-open',
};

export function screenEvent(s: Screen): EventName | null {
  return SCREEN_EVENTS[s] ?? null;
}

const WRITE_SOURCES: readonly Screen[] = ['home', 'about', 'services', 'svc-revision', 'svc-capsule', 'svc-offline', 'gift'];

/** Which `write/*` event a «Написать Крис»-type button on this screen sends. */
export function writeEvent(s: Screen): EventName {
  return `write/${(WRITE_SOURCES.includes(s) ? s : 'home') as WriteSource}`;
}
