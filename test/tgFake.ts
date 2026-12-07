// Test helper: a minimal fake Telegram.WebApp.
type Cb = (err: string | null, v?: unknown) => void;

export function fakeCloudStorage(opts: { fail?: boolean } = {}) {
  const data = new Map<string, string>();
  return {
    data,
    getItem(key: string, cb: Cb) {
      queueMicrotask(() => (opts.fail ? cb('STORAGE_ERROR') : cb(null, data.get(key) ?? '')));
    },
    setItem(key: string, value: string, cb?: Cb) {
      queueMicrotask(() => {
        if (opts.fail) return cb?.('STORAGE_ERROR');
        data.set(key, value);
        cb?.(null, true);
      });
    },
  };
}

export function installFakeTelegram(
  over: Partial<{
    initData: string;
    version: string;
    user: { id: number; first_name: string; username?: string } | null;
    start_param: string;
    CloudStorage: unknown;
  }> = {},
) {
  const version = over.version ?? '9.0';
  const cmp = (a: string, b: string) => {
    const pa = a.split('.').map(Number);
    const pb = b.split('.').map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const d = (pa[i] ?? 0) - (pb[i] ?? 0);
      if (d) return d;
    }
    return 0;
  };
  const backHandlers = new Set<() => void>();
  const wa = {
    initData: over.initData ?? 'query_id=x&hash=y',
    initDataUnsafe: {
      user: over.user === null ? undefined : (over.user ?? { id: 42, first_name: 'Аня', username: 'anya' }),
      start_param: over.start_param,
    },
    version,
    isVersionAtLeast: (v: string) => cmp(version, v) >= 0,
    CloudStorage: 'CloudStorage' in over ? over.CloudStorage : fakeCloudStorage(),
    BackButton: {
      isVisible: false,
      show() { this.isVisible = true; },
      hide() { this.isVisible = false; },
      onClick(cb: () => void) { backHandlers.add(cb); },
      offClick(cb: () => void) { backHandlers.delete(cb); },
      click() { backHandlers.forEach((h) => h()); },
    },
    openTelegramLink: vi.fn(),
    openLink: vi.fn(),
    shareToStory: vi.fn(),
    setHeaderColor: vi.fn(),
    setBackgroundColor: vi.fn(),
    setBottomBarColor: vi.fn(),
    ready: vi.fn(),
    expand: vi.fn(),
    disableVerticalSwipes: vi.fn(),
  };
  (window as unknown as { Telegram: unknown }).Telegram = { WebApp: wa };
  return wa;
}
import { vi } from 'vitest';
