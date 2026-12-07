import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fixture from './fixtures/gc-hits.json';
import { installFakeTelegram } from './tgFake';

vi.mock('../src/analytics/config', () => ({
  GC_CODE: 'kris',
  STATS_KEY_ENC: 'v1.x.y.z',
  ALL_TIME_START: '2026-01-01',
  gcBase: () => 'https://kris.goatcounter.com',
}));
vi.mock('../src/analytics/statsKey', () => ({ loadKey: vi.fn(), unlock: vi.fn() }));
vi.mock('../src/analytics/statsApi', async (orig) => ({
  ...(await orig<typeof import('../src/analytics/statsApi')>()),
  fetchHits: vi.fn(),
}));

import App from '../src/App';
import { __setStore, type Store } from '../src/data';
import { WrongPasswordError } from '../src/analytics/crypto';
import { loadKey, unlock } from '../src/analytics/statsKey';
import { fetchHits, StatsError, type Hit } from '../src/analytics/statsApi';
import { rangeFor } from '../src/analytics/aggregate';

const emptyStore: Store = {
  getMe: async () => ({ result: null, promo: null }),
  saveResult: async () => ({ lookId: 'look-01', name: 'x' }),
  revealDiscount: async () => ({ code: 'KRIS-AAAA', validUntil: '2027-01-31', percent: 10 }),
};

const fx: Hit[] = fixture.hits.map((h) => ({ path: h.path, count: h.count, stats: h.stats.map((s) => ({ day: s.day, daily: s.daily })) }));
const KRIS = { id: 5, first_name: 'Крис', username: 'kristina_shklianik' };

beforeEach(() => {
  vi.mocked(loadKey).mockReset();
  vi.mocked(unlock).mockReset();
  vi.mocked(fetchHits).mockReset();
  __setStore(emptyStore);
});
afterEach(() => __setStore(null));

async function openStats() {
  const wa = installFakeTelegram({ user: KRIS });
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Статистика' }));
  return wa;
}

const visitorsValue = () => screen.getByTestId('visitors').textContent;

describe('stats screen', () => {
  it('admin sees the stats circle, others do not', async () => {
    installFakeTelegram();
    const { unmount } = render(<App />);
    expect(screen.queryByRole('button', { name: 'Статистика' })).toBeNull();
    unmount();

    vi.mocked(loadKey).mockResolvedValue({ status: 'not-configured' });
    await openStats();
    expect(screen.getByRole('heading', { name: 'Статистика' })).toBeInTheDocument();
    expect(screen.getByText('только для админов')).toBeInTheDocument();
    expect(await screen.findByText('Статистика ещё не настроена')).toBeInTheDocument();
  });

  it('asks for password when locked', async () => {
    vi.mocked(loadKey).mockResolvedValue({ status: 'locked' });
    vi.mocked(unlock).mockRejectedValueOnce(new WrongPasswordError()).mockResolvedValueOnce('tok');
    vi.mocked(fetchHits).mockResolvedValue(fx);
    await openStats();
    const input = await screen.findByLabelText('Пароль');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.type(input, 'не тот');
    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }));
    expect(await screen.findByText('Неверный пароль')).toBeInTheDocument();

    await userEvent.clear(input);
    await userEvent.type(input, 'верный');
    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }));
    await waitFor(() => expect(visitorsValue()).toBe('12'));
    expect(unlock).toHaveBeenLastCalledWith('верный');
    expect(fetchHits).toHaveBeenCalledWith('tok', expect.anything());
  });

  it('shows people counts from API', async () => {
    vi.mocked(loadKey).mockResolvedValue({ status: 'ready', token: 'tok' });
    vi.mocked(fetchHits).mockResolvedValue(fx);
    const wa = await openStats();
    expect(screen.getByText('Заходили в приложение')).toBeInTheDocument();
    await waitFor(() => expect(visitorsValue()).toBe('12'));
    // default period «7 дней»: one request serves both the cards and the chart
    expect(fetchHits).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: '7 дней' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByText('Крутили')).toHaveLength(2); // big number + funnel step
    expect(screen.getByText('Поделились в сторис')).toBeInTheDocument();
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/нажатия|прокрут|\d\s*раз/);
    expect(text).not.toMatch(/NaN|undefined/);
    expect(text).not.toContain('Цифры на макете');
    // chart: 7 bars, rightmost is today
    expect(screen.getAllByTestId('bar')).toHaveLength(7);

    await userEvent.click(screen.getByRole('button', { name: /Подробная статистика/ }));
    expect((wa as unknown as { openLink: ReturnType<typeof vi.fn> }).openLink).toHaveBeenCalledWith('https://kris.goatcounter.com');
  });

  it('shows dashes while loading', async () => {
    vi.mocked(loadKey).mockResolvedValue({ status: 'ready', token: 'tok' });
    vi.mocked(fetchHits).mockReturnValue(new Promise(() => {}));
    await openStats();
    await waitFor(() => expect(visitorsValue()).toBe('—'));
  });

  it('error and retry', async () => {
    vi.mocked(loadKey).mockResolvedValue({ status: 'ready', token: 'tok' });
    vi.mocked(fetchHits).mockRejectedValueOnce(new StatsError('network')).mockResolvedValue(fx);
    await openStats();
    expect(await screen.findByText('Не удалось загрузить статистику')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Повторить' }));
    await waitFor(() => expect(visitorsValue()).toBe('12'));
    expect(screen.queryByText('Не удалось загрузить статистику')).toBeNull();
  });

  it('rejected API key says so instead of looping to the password form', async () => {
    vi.mocked(loadKey).mockResolvedValue({ status: 'ready', token: 'tok' });
    vi.mocked(fetchHits).mockRejectedValue(new StatsError('auth'));
    await openStats();
    expect(await screen.findByText('Ключ статистики не подходит')).toBeInTheDocument();
    expect(screen.queryByLabelText('Пароль')).toBeNull();
  });

  it('trims the typed password like the encrypt script does', async () => {
    vi.mocked(loadKey).mockResolvedValue({ status: 'locked' });
    vi.mocked(unlock).mockResolvedValue('tok');
    vi.mocked(fetchHits).mockResolvedValue(fx);
    await openStats();
    await userEvent.type(await screen.findByLabelText('Пароль'), '  верный ');
    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }));
    expect(unlock).toHaveBeenCalledWith('верный');
  });

  it('latest period wins', async () => {
    vi.mocked(loadKey).mockResolvedValue({ status: 'ready', token: 'tok' });
    const today = rangeFor('today', new Date()).start;
    let releaseToday: (h: Hit[]) => void = () => {};
    vi.mocked(fetchHits).mockImplementation((_t, range) => {
      if (range.start === today && range.end === today) return new Promise((r) => (releaseToday = r));
      if (range.start === '2026-01-01') return Promise.resolve([{ path: 'app-open', count: 999, stats: [] }]);
      return Promise.resolve(fx);
    });
    await openStats();
    await waitFor(() => expect(visitorsValue()).toBe('12'));
    await userEvent.click(screen.getByRole('button', { name: 'Сегодня' }));
    await waitFor(() => expect(visitorsValue()).toBe('—'));
    await userEvent.click(screen.getByRole('button', { name: 'Всё время' }));
    await waitFor(() => expect(visitorsValue()).toBe('999'));
    await act(async () => releaseToday([{ path: 'app-open', count: 111, stats: [] }]));
    expect(visitorsValue()).toBe('999');
    expect(screen.getByRole('button', { name: 'Всё время' })).toHaveAttribute('aria-pressed', 'true');
  });
});
