import { LOOKS } from '../../tgcloud/lib/looks.js';

export type Look = (typeof LOOKS)[number];

/** Random look that is never the previous one. */
export function pickLook(prevId: string | null, rand: () => number = Math.random): Look {
  const pool = prevId ? LOOKS.filter((l) => l.id !== prevId) : LOOKS;
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}

export const lookById = (id: string): Look | undefined => LOOKS.find((l) => l.id === id);
