import { beforeEach, describe, expect, it, vi } from 'vitest';
import { installFakeTelegram } from './tgFake';

const cfg = vi.hoisted(() => ({ GC_CODE: 'kris' }));
vi.mock('../src/analytics/config', () => ({
  get GC_CODE() { return cfg.GC_CODE; },
  STATS_KEY_ENC: '',
  ALL_TIME_START: '2026-12-08',
  gcBase: () => `https://${cfg.GC_CODE}.goatcounter.com`,
}));

import { track, trackDeps } from '../src/analytics/track';

describe('track', () => {
  let send: ReturnType<typeof vi.fn<(url: string) => Promise<unknown>>>;
  beforeEach(() => {
    cfg.GC_CODE = 'kris';
    send = vi.fn<(url: string) => Promise<unknown>>().mockResolvedValue(undefined);
    trackDeps.send = send;
    trackDeps.dev = false;
  });

  it('sends event to goatcounter', () => {
    installFakeTelegram({ user: { id: 777123, first_name: 'Аня', username: 'anya' } });
    track('write/home');
    expect(send).toHaveBeenCalledTimes(1);
    const url: string = send.mock.calls[0][0];
    expect(url.startsWith('https://kris.goatcounter.com/count?')).toBe(true);
    const q = new URL(url).searchParams;
    expect(url).toContain('p=write%2Fhome');
    expect(q.get('e')).toBe('1');
    expect(q.get('rnd')).toBeTruthy();
    expect(url).not.toContain('777123');
    expect(url).not.toContain('anya');
  });

  it('admins are never counted', () => {
    installFakeTelegram({ user: { id: 1, first_name: 'Крис', username: 'kristina_shklianik' } });
    track('app-open');
    expect(send).not.toHaveBeenCalled();
  });

  it('nothing outside Telegram', () => {
    track('app-open');
    expect(send).not.toHaveBeenCalled();
  });

  it('dev logs instead of sending', () => {
    installFakeTelegram();
    trackDeps.dev = true;
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
    track('spin');
    expect(send).not.toHaveBeenCalled();
    expect(debug).toHaveBeenCalledWith('[track]', 'spin');
  });

  it('not configured', () => {
    installFakeTelegram();
    cfg.GC_CODE = '';
    track('spin');
    expect(send).not.toHaveBeenCalled();
  });

  it('network failure is swallowed', async () => {
    installFakeTelegram();
    send.mockRejectedValue(new Error('offline'));
    expect(() => track('spin')).not.toThrow();
    await Promise.resolve();
    await new Promise((r) => setTimeout(r, 0));
  });

  it('sync send failure is swallowed', () => {
    installFakeTelegram();
    send.mockImplementation(() => { throw new Error('boom'); });
    expect(() => track('spin')).not.toThrow();
  });
});
