import { beforeEach, describe, expect, it, vi } from 'vitest';
import fixture from './fixtures/gc-hits.json';

vi.mock('../src/analytics/config', () => ({
  GC_CODE: 'kris',
  STATS_KEY_ENC: '',
  ALL_TIME_START: '2026-12-08',
  gcBase: () => 'https://kris.goatcounter.com',
}));

import { fetchHits, StatsError, statsApiDeps } from '../src/analytics/statsApi';

const asHits = (raw: typeof fixture) =>
  raw.hits.map((h) => ({ path: h.path, count: h.count, stats: h.stats.map((s) => ({ day: s.day, daily: s.daily })) }));

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });

const range = { start: '2026-12-01', end: '2026-12-07' };

describe('fetchHits', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;
  let sleep: ReturnType<typeof vi.fn<(ms: number) => Promise<void>>>;
  beforeEach(() => {
    fetchMock = vi.fn<typeof fetch>();
    sleep = vi.fn<(ms: number) => Promise<void>>().mockResolvedValue(undefined);
    statsApiDeps.fetch = fetchMock;
    statsApiDeps.sleep = sleep;
  });

  it('sends bearer token and range', async () => {
    fetchMock.mockResolvedValue(json(fixture));
    const hits = await fetchHits('tok', range);
    expect(hits).toEqual(asHits(fixture));
    const [url, init] = fetchMock.mock.calls[0];
    const u = new URL(String(url));
    expect(u.origin + u.pathname).toBe('https://kris.goatcounter.com/api/v0/stats/hits');
    expect(u.searchParams.get('start')!.startsWith('2026-12-01T00:00:00')).toBe(true);
    expect(u.searchParams.get('end')!.startsWith('2026-12-07T')).toBe(true);
    expect(u.searchParams.get('daily')).toBe('true');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer tok');
  });

  it('retries once on 429', async () => {
    fetchMock
      .mockResolvedValueOnce(json({ error: 'slow down' }, 429, { 'X-Rate-Limit-Reset': '1' }))
      .mockResolvedValueOnce(json(fixture));
    expect(await fetchHits('tok', range)).toEqual(asHits(fixture));
    expect(sleep).toHaveBeenCalledWith(1000);
  });

  it('two 429 in a row → network error', async () => {
    fetchMock.mockImplementation(async () => json({ error: 'slow down' }, 429, { 'X-Rate-Limit-Reset': '1' }));
    const err = await fetchHits('tok', range).catch((e) => e);
    expect(err).toBeInstanceOf(StatsError);
    expect(err.kind).toBe('network');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([401, 403])('%i → auth', async (status) => {
    fetchMock.mockResolvedValue(json({ error: 'no' }, status));
    const err = await fetchHits('tok', range).catch((e) => e);
    expect(err).toBeInstanceOf(StatsError);
    expect(err.kind).toBe('auth');
  });

  it('fetch rejected → network', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const err = await fetchHits('tok', range).catch((e) => e);
    expect(err).toBeInstanceOf(StatsError);
    expect(err.kind).toBe('network');
  });

  it('follows "more"', async () => {
    const [a, b, c] = fixture.hits;
    fetchMock
      .mockResolvedValueOnce(json({ hits: [a, b], more: true, total: 0 }))
      .mockResolvedValueOnce(json({ hits: [c], more: false, total: 0 }));
    expect(await fetchHits('tok', range)).toEqual(asHits(fixture));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const second = new URL(String(fetchMock.mock.calls[1][0]));
    expect(second.searchParams.get('exclude_paths')).toBe('11,12');
  });

  it('hung request times out and does not block the queue', async () => {
    statsApiDeps.timeoutMs = 20;
    fetchMock.mockImplementationOnce(
      (_url, init) =>
        new Promise((_, reject) => init?.signal?.addEventListener('abort', () => reject(new DOMException('timeout', 'TimeoutError')))),
    );
    fetchMock.mockResolvedValue(json(fixture));
    const err = await fetchHits('tok', range).catch((e) => e);
    expect(err).toBeInstanceOf(StatsError);
    expect(err.kind).toBe('network');
    expect(await fetchHits('tok', range)).toEqual(asHits(fixture));
    statsApiDeps.timeoutMs = 15_000;
  });

  it('requests run one at a time', async () => {
    let active = 0;
    let peak = 0;
    fetchMock.mockImplementation(async () => {
      active++;
      peak = Math.max(peak, active);
      await new Promise((r) => setTimeout(r, 5));
      active--;
      return json(fixture);
    });
    await Promise.all([fetchHits('tok', range), fetchHits('tok', range), fetchHits('tok', range)]);
    expect(peak).toBe(1);
  });
});
