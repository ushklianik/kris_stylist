import { describe, expect, it } from 'vitest';
import fixture from './fixtures/gc-hits.json';
import { buildDaily, buildStats, last7Days, rangeFor, weekdayLabel } from '../src/analytics/aggregate';
import { ALL_TIME_START } from '../src/analytics/config';
import type { Hit } from '../src/analytics/statsApi';

const now = new Date('2026-12-07T22:30:00Z'); // 8 Dec in Minsk
const fx: Hit[] = fixture.hits.map((h) => ({ path: h.path, count: h.count, stats: h.stats.map((s) => ({ day: s.day, daily: s.daily })) }));
const hit = (path: string, count: number, stats: Hit['stats'] = []): Hit => ({ path, count, stats });

describe('periods', () => {
  it('rangeFor uses Minsk dates', () => {
    expect(rangeFor('today', now)).toEqual({ start: '2026-12-08', end: '2026-12-08' });
    expect(rangeFor('week', now)).toEqual({ start: '2026-12-02', end: '2026-12-08' });
    expect(rangeFor('all', now)).toEqual({ start: ALL_TIME_START, end: '2026-12-08' });
  });

  it('last7Days ends today', () => {
    expect(last7Days(now)).toEqual(['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08']);
    expect(last7Days(new Date('2026-12-31T12:00:00Z'))[0]).toBe('2026-12-25');
    expect(last7Days(new Date('2027-01-02T12:00:00Z'))[0]).toBe('2026-12-27');
  });

  it('weekdayLabel', () => {
    expect(weekdayLabel('2026-12-07')).toBe('пн');
    expect(weekdayLabel('2026-12-13')).toBe('вс');
  });
});

describe('buildStats', () => {
  it('groups paths into cards', () => {
    const s = buildStats([
      hit('app-open', 30),
      hit('write/home', 5), hit('write/about', 1), hit('write/services', 2),
      hit('write/svc-revision', 3), hit('write/svc-capsule', 4), hit('write/svc-offline', 1), hit('write/gift', 6),
      hit('about-open', 9), hit('services-open', 8),
      hit('svc/revision', 3), hit('svc/capsule', 2), hit('svc/offline', 1),
      hit('roulette-open', 20), hit('spin', 15), hit('gift-open', 10), hit('scratch-done', 7), hit('story-share', 2),
    ]);
    expect(s).toEqual({
      visitors: 30,
      write: { total: 22, home: 5, services: 10, gift: 6, about: 1 },
      about: 9,
      services: { total: 8, revision: 3, capsule: 2, offline: 1 },
      roulette: { opened: 20, spun: 15, gift: 10, scratched: 7, shared: 2 },
    });
  });

  it('missing paths are zero', () => {
    const empty = buildStats([]);
    expect(JSON.stringify(empty)).not.toMatch(/[1-9]|null|NaN/);
    expect(empty.visitors).toBe(0);
    const s = buildStats(fx);
    expect(s.roulette.shared).toBe(0);
    expect(s.visitors).toBe(12);
    expect(s.write.total).toBe(4);
    expect(s.roulette.spun).toBe(7);
  });
});

describe('buildDaily', () => {
  it('fills gaps with zero and sums write/*', () => {
    const days = ['2026-12-05', '2026-12-06', '2026-12-07'];
    const d = buildDaily(
      [...fx, hit('write/gift', 1, [{ day: '2026-12-06', daily: 2 }]), hit('services-open', 1, [{ day: '2026-12-05', daily: 1 }])],
      days,
    );
    expect(d.write).toEqual([0, 2, 4]);
    expect(d.roulette).toEqual([0, 3, 4]);
    expect(d.services).toEqual([1, 0, 0]);
    expect(d.about).toEqual([0, 0, 0]);
  });
});
