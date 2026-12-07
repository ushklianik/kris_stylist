// Turns GoatCounter hits into the numbers on the «Статистика» screen.
// All counts are people (GoatCounter visits), never clicks.
import { ALL_TIME_START } from './config';
import type { Hit } from './statsApi';

export type Period = 'today' | 'week' | 'all';
export type Metric = 'write' | 'about' | 'services' | 'roulette';

export type StatsView = {
  visitors: number;
  write: { total: number; home: number; services: number; gift: number; about: number };
  about: number;
  services: { total: number; revision: number; capsule: number; offline: number };
  roulette: { opened: number; spun: number; gift: number; scratched: number; shared: number };
};

const DAY_MS = 86_400_000;
const MINSK_OFFSET_MS = 3 * 3600_000; // UTC+3 all year

function minskDay(now: Date, minusDays = 0): string {
  return new Date(now.getTime() + MINSK_OFFSET_MS - minusDays * DAY_MS).toISOString().slice(0, 10);
}

export function rangeFor(period: Period, now: Date): { start: string; end: string } {
  const end = minskDay(now);
  if (period === 'today') return { start: end, end };
  if (period === 'week') return { start: minskDay(now, 6), end };
  return { start: ALL_TIME_START, end };
}

export function last7Days(now: Date): string[] {
  return Array.from({ length: 7 }, (_, i) => minskDay(now, 6 - i));
}

const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
export const weekdayLabel = (day: string): string => WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()];

const isWrite = (p: string) => p.startsWith('write/');

export function buildStats(hits: Hit[]): StatsView {
  const by = new Map<string, number>();
  for (const h of hits) by.set(h.path, (by.get(h.path) ?? 0) + (Number(h.count) || 0));
  const n = (p: string) => by.get(p) ?? 0;
  let writeTotal = 0;
  for (const [p, c] of by) if (isWrite(p)) writeTotal += c;
  return {
    visitors: n('app-open'),
    write: {
      total: writeTotal,
      home: n('write/home'),
      services: n('write/services') + n('write/svc-revision') + n('write/svc-capsule') + n('write/svc-offline'),
      gift: n('write/gift'),
      about: n('write/about'),
    },
    about: n('about-open'),
    services: { total: n('services-open'), revision: n('svc/revision'), capsule: n('svc/capsule'), offline: n('svc/offline') },
    roulette: {
      opened: n('roulette-open'),
      spun: n('spin'),
      gift: n('gift-open'),
      scratched: n('scratch-done'),
      shared: n('story-share'),
    },
  };
}

const METRIC_OF: Record<Metric, (path: string) => boolean> = {
  write: isWrite,
  about: (p) => p === 'about-open',
  services: (p) => p === 'services-open',
  roulette: (p) => p === 'spin',
};

export function buildDaily(hits: Hit[], days: string[]): Record<Metric, number[]> {
  const idx = new Map(days.map((d, i) => [d, i]));
  const out = { write: [], about: [], services: [], roulette: [] } as unknown as Record<Metric, number[]>;
  for (const m of Object.keys(METRIC_OF) as Metric[]) {
    const row = days.map(() => 0);
    for (const h of hits) {
      if (!METRIC_OF[m](h.path)) continue;
      for (const s of h.stats) {
        const i = idx.get(s.day);
        if (i !== undefined) row[i] += Number(s.daily) || 0;
      }
    }
    out[m] = row;
  }
  return out;
}
