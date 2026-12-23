import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { __setStore } from '../src/data';
import type { Store } from '../src/data';
import { installFakeTelegram } from './tgFake';

const emptyStore: Store = {
  getMe: async () => ({ result: null, promo: null }),
  saveResult: async () => ({ lookId: 'look-01', name: 'x' }),
  revealDiscount: async () => ({ code: 'KRIS-AAAA', validUntil: '2027-01-31', percent: 10 }),
};

afterEach(() => __setStore(null));

function renderApp(opts: Parameters<typeof installFakeTelegram>[0] = {}) {
  const wa = installFakeTelegram(opts);
  __setStore(emptyStore);
  render(<App />);
  return wa;
}

const currentScreen = () => document.querySelector('[data-screen]')?.getAttribute('data-screen');

describe('navigation and Kris pages', () => {
  it('shows "open in Telegram" outside Telegram', () => {
    installFakeTelegram({ initData: '' });
    render(<App />);
    expect(screen.getByText(/Откройте эту страницу в Telegram/)).toBeInTheDocument();
    expect(screen.getByText(/@kris_stylist_bot/)).toBeInTheDocument();
  });

  it('home lists the sections and the CTA', () => {
    renderApp();
    for (const t of ['Рулетка образа', 'Обо мне', 'Мои услуги', 'Написать Крис']) {
      expect(screen.getByText(t)).toBeInTheDocument();
    }
    expect(currentScreen()).toBe('home');
  });

  it('services opens, Telegram back button returns home', async () => {
    const wa = renderApp();
    expect(wa.BackButton.isVisible).toBe(false);
    await userEvent.click(screen.getByText('Мои услуги'));
    expect(screen.getByText('Онлайн из любого города или вживую в Минске и Гомеле.')).toBeInTheDocument();
    expect(wa.BackButton.isVisible).toBe(true);
    act(() => wa.BackButton.click());
    expect(currentScreen()).toBe('home');
    expect(wa.BackButton.isVisible).toBe(false);
  });

  it('revision tariff switch changes the CTA', async () => {
    renderApp();
    await userEvent.click(screen.getByText('Мои услуги'));
    await userEvent.click(screen.getByText('Ревизия гардероба'));
    expect(screen.getByRole('button', { name: 'Записаться на Premium' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Standard' }));
    expect(screen.getByRole('button', { name: 'Записаться на Standard' })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Shopping/);
    expect(screen.getByText('Шопинг-лист')).toBeInTheDocument();
  });

  it('CTA opens Kris chat', async () => {
    const wa = renderApp();
    await userEvent.click(screen.getByText('Написать Крис'));
    expect(wa.openTelegramLink).toHaveBeenCalledWith('https://t.me/kristina_shklianik');
  });

  it('startapp=roulette opens the roulette, back goes home', () => {
    const wa = renderApp({ start_param: 'roulette' });
    expect(currentScreen()).toBe('roulette');
    act(() => wa.BackButton.click());
    expect(currentScreen()).toBe('home');
  });

  it('no Latin "Shopping" anywhere in capsule page', async () => {
    renderApp();
    await userEvent.click(screen.getByText('Мои услуги'));
    await userEvent.click(screen.getByText('Капсульный гардероб'));
    expect(document.body.textContent).not.toMatch(/Shopping/);
  });
});
