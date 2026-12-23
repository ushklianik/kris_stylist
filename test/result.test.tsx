import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { __setStore, type Store } from '../src/data';
import { rouletteDeps } from '../src/roulette/useRoulette';
import { installFakeTelegram } from './tgFake';

function makeStore(over: Partial<Store> = {}, saved: string | null = null): Store {
  return {
    getMe: vi.fn(async () => ({ result: saved ? { lookId: saved, name: 'Сохранённый' } : null, promo: null })),
    saveResult: vi.fn(async (lookId: string) => ({ lookId, name: 'Сохранённый' })),
    revealDiscount: vi.fn(async () => ({ code: 'KRIS-AAAA', validUntil: '2027-01-31', percent: 10 })),
    ...over,
  };
}

beforeEach(() => {
  rouletteDeps.minSpinMs = 0;
  rouletteDeps.rand = Math.random;
});
afterEach(() => __setStore(null));

const currentScreen = () => document.querySelector('[data-screen]')?.getAttribute('data-screen');

describe('roulette flow', () => {
  it('spins from the start screen to a result with the user handle', async () => {
    installFakeTelegram({ start_param: 'roulette' });
    const store = makeStore();
    __setStore(store);
    render(<App />);
    await userEvent.click(await screen.findByRole('button', { name: 'Крутить' }));
    await waitFor(() => expect(currentScreen()).toBe('result'));
    expect(screen.getByText('Ваш образ на Новый год')).toBeInTheDocument();
    expect(screen.getByText('@anya · Рулетка образа Крис')).toBeInTheDocument();
    expect(store.saveResult).toHaveBeenCalledTimes(1);
  });

  it('shows first_name when the user has no username', async () => {
    installFakeTelegram({ start_param: 'roulette', user: { id: 5, first_name: 'Оля' } });
    __setStore(makeStore({}, 'look-03'));
    render(<App />);
    expect(await screen.findByText('Оля · Рулетка образа Крис')).toBeInTheDocument();
    expect(currentScreen()).toBe('result');
  });

  it('keeps the look on screen when saving fails and blocks the gift until a retry succeeds', async () => {
    installFakeTelegram({ start_param: 'roulette' });
    const saveResult = vi
      .fn()
      .mockRejectedValueOnce(new Error('STORAGE_ERROR'))
      .mockImplementation(async (lookId: string) => ({ lookId, name: 'x' }));
    __setStore(makeStore({ saveResult }));
    render(<App />);
    await userEvent.click(await screen.findByRole('button', { name: 'Крутить' }));
    expect(await screen.findByText('Не получилось сохранить, попробуйте ещё раз')).toBeInTheDocument();
    expect(currentScreen()).toBe('result');
    expect(screen.getByRole('button', { name: /Подарок от Крис/ })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Повторить' }));
    await waitFor(() => expect(screen.getByRole('button', { name: /Подарок от Крис/ })).toBeEnabled());
    expect(saveResult).toHaveBeenCalledTimes(2);
    expect(saveResult.mock.calls[1][0]).toBe(saveResult.mock.calls[0][0]);
  });

  it('the reel hides look photos while spinning and shows only the picked one when it stops', async () => {
    installFakeTelegram({ start_param: 'roulette' });
    const store = makeStore();
    __setStore(store);
    rouletteDeps.minSpinMs = 1500;
    render(<App />);
    await userEvent.click(await screen.findByRole('button', { name: 'Крутить' }));
    await waitFor(() => expect(currentScreen()).toBe('spin'));
    expect(document.querySelectorAll('.reel img')).toHaveLength(0);
    await new Promise((r) => setTimeout(r, 500));
    expect(document.querySelectorAll('.reel img')).toHaveLength(0);
    const picked = vi.mocked(store.saveResult).mock.calls[0][0];
    await waitFor(() => expect(document.querySelectorAll('.reel img')).toHaveLength(1), { timeout: 1500 });
    expect(document.querySelector('.reel img')!.getAttribute('src')).toContain(`looks/${picked}.webp`);
    await waitFor(() => expect(currentScreen()).toBe('result'), { timeout: 1500 });
  });

  it('a re-spin never repeats the saved look', async () => {
    installFakeTelegram({ start_param: 'roulette' });
    const store = makeStore({}, 'look-05');
    __setStore(store);
    // Without exclusion this would land on index 4 = look-05.
    rouletteDeps.rand = () => 4.5 / 27;
    render(<App />);
    await userEvent.click(await screen.findByRole('button', { name: 'Перекрутить' }));
    await waitFor(() => expect(store.saveResult).toHaveBeenCalled());
    expect(vi.mocked(store.saveResult).mock.calls[0][0]).not.toBe('look-05');
  });

  it('story button is shown only when the client supports it', async () => {
    const wa = installFakeTelegram({ start_param: 'roulette', version: '7.8' });
    __setStore(makeStore({}, 'look-07'));
    render(<App />);
    await userEvent.click(await screen.findByRole('button', { name: 'В сторис' }));
    expect(wa.shareToStory).toHaveBeenCalledTimes(1);
    const [url, params] = wa.shareToStory.mock.calls[0];
    expect(url).toMatch(/^http.*\/looks\/story\/look-07\.jpg$/);
    expect(params.text).toContain('t.me/kris_stylist_bot?startapp=roulette');
  });

  it('hides the story button on old clients', async () => {
    installFakeTelegram({ start_param: 'roulette', version: '7.7' });
    __setStore(makeStore({}, 'look-07'));
    render(<App />);
    await screen.findByRole('button', { name: 'Перекрутить' });
    expect(screen.queryByRole('button', { name: 'В сторис' })).toBeNull();
  });

  it('gift card opens the gift screen', async () => {
    installFakeTelegram({ start_param: 'roulette' });
    __setStore(makeStore({}, 'look-07'));
    render(<App />);
    await userEvent.click(await screen.findByRole('button', { name: /Подарок от Крис/ }));
    expect(currentScreen()).toBe('gift');
    void act;
  });
});
