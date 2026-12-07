import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { encryptSecret, WrongPasswordError } from '../src/analytics/crypto';
import { loadKey, unlock } from '../src/analytics/statsKey';
import { fakeCloudStorage, installFakeTelegram } from './tgFake';

const PASS = 'верный-пароль-123';
let blob = '';
let cs: ReturnType<typeof fakeCloudStorage>;

beforeAll(async () => {
  blob = await encryptSecret('tok', PASS);
});

beforeEach(() => {
  cs = fakeCloudStorage();
  installFakeTelegram({ user: { id: 1, first_name: 'Крис', username: 'kristina_shklianik' }, CloudStorage: cs });
});

describe('stats key', () => {
  it('not configured', async () => {
    expect(await loadKey('')).toEqual({ status: 'not-configured' });
  });

  it('locked without saved password', async () => {
    expect(await loadKey(blob)).toEqual({ status: 'locked' });
  });

  it('unlock saves password', async () => {
    expect(await unlock(PASS, blob)).toBe('tok');
    expect(cs.data.get('stats_pass')).toBe(PASS);
    expect(await loadKey(blob)).toEqual({ status: 'ready', token: 'tok' });
  });

  it('wrong password', async () => {
    await expect(unlock('нет', blob)).rejects.toBeInstanceOf(WrongPasswordError);
    expect(cs.data.has('stats_pass')).toBe(false);
  });

  it('stale saved password', async () => {
    cs.data.set('stats_pass', 'старый');
    expect(await loadKey(blob)).toEqual({ status: 'locked' });
  });

  it('storage failure means locked, not crash', async () => {
    installFakeTelegram({ CloudStorage: fakeCloudStorage({ fail: true }) });
    expect(await loadKey(blob)).toEqual({ status: 'locked' });
  });
});
