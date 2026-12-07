// DEV only: fake Telegram.WebApp so the app runs in a normal browser.
import type { TgUser, WebApp } from './telegram';

export function installDevMock(user: TgUser = { id: 1, first_name: 'Аня', username: 'anya_test' }): void {
  const params = new URLSearchParams(window.location.search);
  if (params.has('admin')) user = { ...user, username: 'kristina_shklianik' };
  const backHandlers = new Set<() => void>();
  const store = (k: string) => 'kris-dev-cloud:' + k;
  const wa: WebApp = {
    initData: 'dev=1',
    initDataUnsafe: { user, start_param: params.get('startapp') ?? undefined },
    version: '9.0',
    isVersionAtLeast: () => true,
    ready() {},
    expand() {},
    disableVerticalSwipes() {},
    setHeaderColor(c) { console.log('[tg] header', c); },
    setBackgroundColor() {},
    setBottomBarColor() {},
    openTelegramLink(url) { console.log('[tg] openTelegramLink', url); },
    openLink(url) { console.log('[tg] openLink', url); window.open(url, '_blank'); },
    shareToStory(url, p) { console.log('[tg] shareToStory', url, p); },
    BackButton: {
      show() { document.body.dataset.tgBack = '1'; },
      hide() { delete document.body.dataset.tgBack; },
      onClick(cb) { backHandlers.add(cb); },
      offClick(cb) { backHandlers.delete(cb); },
    },
    CloudStorage: {
      getItem(key, cb) { setTimeout(() => cb(null, localStorage.getItem(store(key)) ?? ''), 50); },
      setItem(key, value, cb) { setTimeout(() => { localStorage.setItem(store(key), value); cb?.(null, true); }, 50); },
    },
  };
  window.Telegram = { WebApp: wa };
  // Escape acts as Telegram's Back button in dev.
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.dataset.tgBack) backHandlers.forEach((h) => h());
  });
}
