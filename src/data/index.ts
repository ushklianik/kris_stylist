import { currentUser } from '../tg/telegram';
import { createLocalStore } from './localStore';
import type { Store } from './store';

let cached: Store | null = null;
let override: Store | null = null;

/** Phase 1: always the CloudStorage-backed store. */
export function getStore(): Store {
  if (override) return override;
  if (!cached) {
    const user = currentUser();
    if (!user) throw new Error('getStore() called outside Telegram');
    cached = createLocalStore(user);
  }
  return cached;
}

/** Tests only. */
export function __setStore(s: Store | null): void {
  override = s;
  cached = null;
}

export * from './store';
