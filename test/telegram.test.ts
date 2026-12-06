import { describe, expect, it } from 'vitest';
import { cloudGet, cloudSet, currentUser, getWebApp, openKrisChat, startParam, canShareToStory } from '../src/tg/telegram';
import { fakeCloudStorage, installFakeTelegram } from './tgFake';

describe('telegram bridge', () => {
  it('returns null outside Telegram (no initData)', () => {
    installFakeTelegram({ initData: '' });
    expect(getWebApp()).toBeNull();
    expect(currentUser()).toBeNull();
  });

  it('returns null when the script is not loaded at all', () => {
    expect(getWebApp()).toBeNull();
  });

  it('reads user and start param', () => {
    installFakeTelegram({ start_param: 'roulette' });
    expect(currentUser()).toEqual({ id: 42, first_name: 'Аня', username: 'anya' });
    expect(startParam()).toBe('roulette');
  });

  it('round-trips a value through CloudStorage', async () => {
    const cs = fakeCloudStorage();
    installFakeTelegram({ CloudStorage: cs });
    await cloudSet('result', '{"a":1}');
    expect(cs.data.get('result')).toBe('{"a":1}');
    expect(await cloudGet('result')).toBe('{"a":1}');
    expect(await cloudGet('missing')).toBeNull();
    expect(localStorage.getItem('kris:result')).toBeNull();
  });

  it('rejects when the CloudStorage callback reports an error', async () => {
    installFakeTelegram({ CloudStorage: fakeCloudStorage({ fail: true }) });
    await expect(cloudSet('k', 'v')).rejects.toThrow('STORAGE_ERROR');
    await expect(cloudGet('k')).rejects.toThrow('STORAGE_ERROR');
  });

  it('falls back to localStorage on clients older than 6.9', async () => {
    const cs = fakeCloudStorage();
    installFakeTelegram({ version: '6.0', CloudStorage: cs });
    await cloudSet('result', 'x');
    expect(localStorage.getItem('kris:result')).toBe('x');
    expect(cs.data.size).toBe(0);
    expect(await cloudGet('result')).toBe('x');
  });

  it('opens Kris chat via openTelegramLink', () => {
    const wa = installFakeTelegram();
    openKrisChat();
    expect(wa.openTelegramLink).toHaveBeenCalledWith('https://t.me/kristina_shklianik');
  });

  it('allows story sharing only from 7.8', () => {
    installFakeTelegram({ version: '7.7' });
    expect(canShareToStory()).toBe(false);
    installFakeTelegram({ version: '7.8' });
    expect(canShareToStory()).toBe(true);
  });
});
