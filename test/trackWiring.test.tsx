import { StrictMode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installFakeTelegram } from './tgFake';

vi.mock('../src/analytics/track', () => ({ track: vi.fn() }));

import App from '../src/App';
import { track } from '../src/analytics/track';
import { screenEvent } from '../src/analytics/screenEvent';
import { __setStore, type Store } from '../src/data';
import { rouletteDeps } from '../src/roulette/useRoulette';

const store: Store = {
  getMe: async () => ({ result: null, promo: null }),
  saveResult: async (lookId: string) => ({ lookId, name: 'x' }),
  revealDiscount: async () => ({ code: 'KRIS-AAAA', validUntil: '2027-01-31', percent: 10 }),
};

const calls = () => vi.mocked(track).mock.calls.map((c) => c[0]);

beforeEach(() => {
  vi.mocked(track).mockReset();
  rouletteDeps.minSpinMs = 0;
  __setStore(store);
});
afterEach(() => __setStore(null));

describe('screenEvent', () => {
  it('maps screens to events', () => {
    expect(screenEvent('about')).toBe('about-open');
    expect(screenEvent('services')).toBe('services-open');
    expect(screenEvent('svc-revision')).toBe('svc/revision');
    expect(screenEvent('svc-capsule')).toBe('svc/capsule');
    expect(screenEvent('svc-offline')).toBe('svc/offline');
    expect(screenEvent('roulette')).toBe('roulette-open');
    expect(screenEvent('gift')).toBe('gift-open');
    for (const s of ['home', 'stats', 'spin', 'result'] as const) expect(screenEvent(s)).toBeNull();
  });
});

describe('event wiring', () => {
  it('app-open once', async () => {
    vi.resetModules();
    const { default: FreshApp } = await import('../src/App');
    const { track: freshTrack } = await import('../src/analytics/track');
    installFakeTelegram();
    const { unmount } = render(<StrictMode><FreshApp /></StrictMode>);
    unmount();
    render(<StrictMode><FreshApp /></StrictMode>);
    expect(vi.mocked(freshTrack).mock.calls.filter((c) => c[0] === 'app-open')).toHaveLength(1);
  });

  it('write from home', async () => {
    const wa = installFakeTelegram();
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Написать Крис' }));
    expect(track).toHaveBeenCalledWith('write/home');
    expect(wa.openTelegramLink).toHaveBeenCalled();
  });

  it('write from service', async () => {
    installFakeTelegram();
    render(<App />);
    await userEvent.click(screen.getByText('Мои услуги'));
    await userEvent.click(screen.getByText('Капсульный гардероб'));
    await userEvent.click(screen.getByRole('button', { name: 'Записаться' }));
    const c = calls();
    expect(c).toContain('services-open');
    expect(c).toContain('svc/capsule');
    expect(c[c.length - 1]).toBe('write/svc-capsule');
  });

  it('write from about', async () => {
    installFakeTelegram();
    render(<App />);
    await userEvent.click(screen.getByText('Обо мне'));
    await userEvent.click(screen.getByRole('button', { name: 'Написать Крис' }));
    expect(calls()).toEqual(expect.arrayContaining(['about-open', 'write/about']));
  });

  it('deep link counts roulette', () => {
    installFakeTelegram({ start_param: 'roulette' });
    render(<App />);
    expect(track).toHaveBeenCalledWith('roulette-open');
  });

  it('spin and story share', async () => {
    installFakeTelegram({ start_param: 'roulette' });
    render(<App />);
    await userEvent.click(await screen.findByRole('button', { name: 'Крутить' }));
    await waitFor(() => expect(document.querySelector('[data-screen]')?.getAttribute('data-screen')).toBe('result'));
    expect(calls().filter((c) => c === 'spin')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'В сторис' }));
    expect(track).toHaveBeenCalledWith('story-share');
  });
});
