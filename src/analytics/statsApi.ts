// GoatCounter read API (GET /api/v0/stats/hits), straight from the browser.
// Requests go one at a time with a gap, to stay under the 4 req/s limit.
import { gcBase } from './config';

export type HitDay = { day: string; daily: number }; // 'YYYY-MM-DD'
export type Hit = { path: string; count: number; stats: HitDay[] };

export class StatsError extends Error {
  kind: 'auth' | 'network';
  constructor(kind: 'auth' | 'network', message: string = kind) {
    super(message);
    this.name = 'StatsError';
    this.kind = kind;
  }
}

export const statsApiDeps: { fetch: typeof fetch; sleep(ms: number): Promise<void>; timeoutMs: number } = {
  timeoutMs: 15_000, // a hung request must not block the queue forever
  fetch: (...args) => fetch(...args),
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
};

const GAP_MS = 250;
const PAGE_LIMIT = 100;
const MAX_PAGES = 10;

type RawHit = { path_id: number; path: string; count?: number; stats?: { day: string; daily?: number }[] };
type RawResponse = { hits?: RawHit[]; more?: boolean };

// One shared queue for the module.
let queue: Promise<unknown> = Promise.resolve();
let lastAt = 0;

function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = lastAt + GAP_MS - Date.now();
    if (wait > 0) await statsApiDeps.sleep(wait);
    try {
      return await job();
    } finally {
      lastAt = Date.now();
    }
  });
  queue = run.catch(() => {});
  return run;
}

async function request(url: string, token: string): Promise<Response> {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await enqueue(() => statsApiDeps.fetch(url, { headers, signal: AbortSignal.timeout(statsApiDeps.timeoutMs) }));
    } catch {
      throw new StatsError('network');
    }
    if (res.status === 429 && attempt === 0) {
      // GoatCounter does not expose this header to browsers (no Expose-Headers), so usually 1s.
      const reset = Number(res.headers.get('X-Rate-Limit-Reset'));
      await statsApiDeps.sleep((Number.isFinite(reset) && reset > 0 ? reset : 1) * 1000);
      continue;
    }
    if (res.status === 401 || res.status === 403) throw new StatsError('auth');
    if (!res.ok) throw new StatsError('network', `HTTP ${res.status}`);
    return res;
  }
}

// Days are Minsk dates; send full day bounds with an explicit +03:00 offset.
const dayStart = (d: string) => `${d}T00:00:00+03:00`;
const dayEnd = (d: string) => `${d}T23:59:59+03:00`;

export async function fetchHits(token: string, range: { start: string; end: string }): Promise<Hit[]> {
  const out: Hit[] = [];
  const seen: number[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const q = new URLSearchParams({ start: dayStart(range.start), end: dayEnd(range.end), daily: 'true', limit: String(PAGE_LIMIT) });
    if (seen.length) q.set('exclude_paths', seen.join(','));
    const res = await request(`${gcBase()}/api/v0/stats/hits?${q}`, token);
    let body: RawResponse;
    try {
      body = (await res.json()) as RawResponse;
    } catch {
      throw new StatsError('network', 'bad json');
    }
    for (const h of body.hits ?? []) {
      seen.push(h.path_id);
      out.push({
        path: h.path,
        count: h.count ?? 0,
        stats: (h.stats ?? []).map((s) => ({ day: s.day, daily: s.daily ?? 0 })),
      });
    }
    if (!body.more || !body.hits?.length) break;
  }
  return out;
}
