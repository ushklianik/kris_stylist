// Phase 1 store: Telegram CloudStorage (falls back to localStorage on old clients).
import { LOOKS } from '../../tgcloud/lib/looks.js';
import { codeFor, isPromoActive, PROMO_PERCENT, PROMO_VALID_UNTIL } from '../../tgcloud/lib/promo.js';
import { cloudGet, cloudSet, type TgUser } from '../tg/telegram';
import { StoreError, type LookResult, type Promo, type Store } from './store';

type SavedResult = { lookId: string; spins: number; updatedAt: number };
type SavedPromo = { code: string; lookId: string; createdAt: number };

const nameOf = (lookId: string) => LOOKS.find((l) => l.id === lookId)?.name;

async function read<T>(key: string): Promise<T | null> {
  const raw = await cloudGet(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

const toPromo = (p: SavedPromo): Promo => ({ code: p.code, validUntil: PROMO_VALID_UNTIL, percent: PROMO_PERCENT });

function toResult(r: SavedResult | null): LookResult | null {
  const name = r && nameOf(r.lookId);
  return r && name ? { lookId: r.lookId, name } : null;
}

export function createLocalStore(user: TgUser, now: () => Date = () => new Date()): Store {
  const unix = () => Math.floor(now().getTime() / 1000);
  return {
    async getMe() {
      const [r, p] = await Promise.all([read<SavedResult>('result'), read<SavedPromo>('promo')]);
      return { result: toResult(r), promo: p ? toPromo(p) : null };
    },

    async saveResult(lookId) {
      const name = nameOf(lookId);
      if (!name) throw new StoreError('UNKNOWN_LOOK');
      const prev = await read<SavedResult>('result');
      const next: SavedResult = { lookId, spins: (prev?.spins ?? 0) + 1, updatedAt: unix() };
      await cloudSet('result', JSON.stringify(next));
      return { lookId, name };
    },

    async revealDiscount() {
      const [r, existing] = await Promise.all([read<SavedResult>('result'), read<SavedPromo>('promo')]);
      if (!toResult(r)) throw new StoreError('NO_RESULT');
      if (existing) return toPromo(existing);
      if (!isPromoActive(now())) throw new StoreError('PROMO_ENDED');
      const promo: SavedPromo = { code: codeFor(user.id), lookId: r!.lookId, createdAt: unix() };
      await cloudSet('promo', JSON.stringify(promo));
      return toPromo(promo);
    },
  };
}
