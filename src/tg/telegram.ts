// Thin typed bridge over window.Telegram.WebApp (Bot API 10.1 docs, script ?65).

export type TgUser = { id: number; first_name: string; username?: string };

type StorageCb = (error: string | null, value?: unknown) => void;

export interface WebApp {
  initData: string;
  initDataUnsafe: { user?: TgUser & Record<string, unknown>; start_param?: string };
  version: string;
  isVersionAtLeast(v: string): boolean;
  ready(): void;
  expand(): void;
  disableVerticalSwipes?(): void;
  setHeaderColor?(c: string): void;
  setBackgroundColor?(c: string): void;
  setBottomBarColor?(c: string): void;
  openTelegramLink(url: string): void;
  openLink?(url: string): void;
  shareToStory?(mediaUrl: string, params?: { text?: string; widget_link?: { url: string; name?: string } }): void;
  BackButton: { show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void };
  CloudStorage?: {
    getItem(key: string, cb: StorageCb): void;
    setItem(key: string, value: string, cb?: StorageCb): void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: WebApp };
  }
}

export const KRIS_CHAT_URL = 'https://t.me/kristina_shklianik';
const LOCAL_PREFIX = 'kris:';

function rawWebApp(): WebApp | null {
  return window.Telegram?.WebApp ?? null;
}

/** WebApp only when actually launched inside Telegram (initData present). */
export function getWebApp(): WebApp | null {
  const wa = rawWebApp();
  return wa && wa.initData ? wa : null;
}

export function currentUser(): TgUser | null {
  const u = getWebApp()?.initDataUnsafe.user;
  if (!u) return null;
  return u.username ? { id: u.id, first_name: u.first_name, username: u.username } : { id: u.id, first_name: u.first_name };
}

/** Bot admins (Kris + Vlad). Client-side only: hides UI, not a security boundary. */
// TEMP: vlad_shklianik removed so Vlad's own clicks are counted while testing GoatCounter. Put back after.
const ADMIN_USERNAMES = ['kristina_shklianik'];

export function isAdmin(user: TgUser | null = currentUser()): boolean {
  const name = user?.username?.toLowerCase();
  return !!name && ADMIN_USERNAMES.includes(name);
}

export function startParam(): string | null {
  const wa = getWebApp();
  const fromInit = wa?.initDataUnsafe.start_param;
  if (fromInit) return fromInit;
  // Docs: startapp value is also passed as tgWebAppStartParam GET param.
  return new URLSearchParams(window.location.search).get('tgWebAppStartParam');
}

function cloud() {
  const wa = getWebApp();
  if (!wa || !wa.CloudStorage || !wa.isVersionAtLeast('6.9')) return null;
  return wa.CloudStorage;
}

export function cloudGet(key: string): Promise<string | null> {
  const cs = cloud();
  if (!cs) return Promise.resolve(localStorage.getItem(LOCAL_PREFIX + key));
  return new Promise((resolve, reject) => {
    cs.getItem(key, (err, value) => {
      if (err) reject(new Error(String(err)));
      else resolve(typeof value === 'string' && value !== '' ? value : null);
    });
  });
}

export function cloudSet(key: string, value: string): Promise<void> {
  const cs = cloud();
  if (!cs) {
    localStorage.setItem(LOCAL_PREFIX + key, value);
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    cs.setItem(key, value, (err) => (err ? reject(new Error(String(err))) : resolve()));
  });
}

export function openKrisChat(): void {
  const wa = getWebApp();
  if (wa) wa.openTelegramLink(KRIS_CHAT_URL);
  else window.open(KRIS_CHAT_URL, '_blank');
}

/** Opens an outside web page (in Telegram: the in-app/external browser). */
export function openExternal(url: string): void {
  const wa = getWebApp();
  if (wa?.openLink) wa.openLink(url);
  else window.open(url, '_blank', 'noopener');
}

export function canShareToStory(): boolean {
  const wa = getWebApp();
  return !!wa && wa.isVersionAtLeast('7.8') && typeof wa.shareToStory === 'function';
}

export function shareLookToStory(photoUrl: string, text: string): void {
  // Docs: text is limited to 200 chars for non-Premium users.
  getWebApp()?.shareToStory?.(photoUrl, { text: text.slice(0, 200) });
}

/** Header, background and bottom bar colour. */
export function setChrome(color: string): void {
  const wa = getWebApp();
  document.documentElement.style.setProperty('--chrome', color);
  if (!wa) return;
  if (wa.isVersionAtLeast('6.9')) {
    wa.setHeaderColor?.(color);
    wa.setBackgroundColor?.(color);
  }
  if (wa.isVersionAtLeast('7.10')) wa.setBottomBarColor?.(color);
}

export function setupApp(): void {
  const wa = getWebApp();
  if (!wa) return;
  wa.ready();
  wa.expand();
  if (wa.isVersionAtLeast('7.7')) wa.disableVerticalSwipes?.();
}
