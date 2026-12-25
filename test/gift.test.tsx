import { StrictMode } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { __setStore, StoreError, type Promo, type Store } from '../src/data';
import { rouletteDeps } from '../src/roulette/useRoulette';
import { installFakeTelegram } from './tgFake';

const PROMO: Promo = { code: 'KRIS-7F3A', validUntil: '2027-01-31', percent: 10 };

function makeStore(over: Partial<Store> = {}, promo: Promo | null = null): Store {
  return {
    getMe: vi.fn(async () => ({ result: { lookId: 'look-03', name: 'Сохранённый' }, promo })),
    saveResult: vi.fn(async (lookId: string) => ({ lookId, name: 'Сохранённый' })),
    revealDiscount: vi.fn(async () => PROMO),
    ...over,
  };
}

beforeEach(() => {
  rouletteDeps.minSpinMs = 0;
});
afterEach(() => __setStore(null));

async function openGift(store: Store, user?: { id: number; first_name: string; username?: string }, strict = false) {
  installFakeTelegram({ start_param: 'roulette', ...(user ? { user } : {}) });
  __setStore(store);
  render(strict ? <StrictMode><App /></StrictMode> : <App />);
  const row = await screen.findByRole('button', { name: /Подарок от Крис/ });
  await waitFor(() => expect(row).toBeEnabled());
  await userEvent.click(row);
  await waitFor(() => expect(document.querySelector('[data-screen]')?.getAttribute('data-screen')).toBe('gift'));
}

describe('gift', () => {
  it('reveals the personal code under the user handle', async () => {
    const store = makeStore();
    await openGift(store);
    expect(await screen.findByText('KRIS-7F3A')).toBeInTheDocument();
    expect(screen.getByText('Ваш код · @anya')).toBeInTheDocument();
    expect(screen.getByText('−10%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Написать Крис/ })).toBeInTheDocument();
    expect(screen.getByText('Как получить скидку')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '@kristina_shklianik' })).toBeInTheDocument();
    expect(store.revealDiscount).toHaveBeenCalledTimes(1);
  });

  it('uses first_name when there is no username', async () => {
    await openGift(makeStore(), { id: 5, first_name: 'Оля' });
    expect(await screen.findByText('Ваш код · Оля')).toBeInTheDocument();
  });

  it('shows the foil on the first reveal', async () => {
    await openGift(makeStore());
    await screen.findByText('KRIS-7F3A');
    expect(screen.getByTestId('foil')).toBeInTheDocument();
  });

  it('shows the foil even when the promo already exists', async () => {
    await openGift(makeStore({}, PROMO));
    await screen.findByText('KRIS-7F3A');
    expect(screen.getByTestId('foil')).toBeInTheDocument();
  });

  it('stays scratched when reopened, and a new spin brings the foil back', async () => {
    const wa = installFakeTelegram({ start_param: 'roulette' });
    __setStore(makeStore({}, PROMO));
    render(<App />);
    const reopen = async () => {
      const row = await screen.findByRole('button', { name: /Подарок от Крис/ });
      await waitFor(() => expect(row).toBeEnabled());
      await userEvent.click(row);
      await screen.findByText('KRIS-7F3A');
    };
    await reopen();
    screen.getByTestId('foil').focus();
    await userEvent.keyboard('{Enter}');
    expect(await screen.findByText('Ваш подарок')).toBeInTheDocument();

    act(() => wa.BackButton.click());
    await reopen();
    expect(screen.queryByTestId('foil')).not.toBeInTheDocument();

    act(() => wa.BackButton.click());
    await userEvent.click(await screen.findByRole('button', { name: 'Перекрутить' }));
    await reopen();
    expect(screen.getByTestId('foil')).toBeInTheDocument();
    expect(screen.getByText('Сотрите, чтобы открыть')).toBeInTheDocument();
  });

  it('offers a retry when opening fails, and the retry calls revealDiscount again', async () => {
    const revealDiscount = vi.fn().mockRejectedValueOnce(new StoreError('STORAGE_ERROR')).mockResolvedValue(PROMO);
    await openGift(makeStore({ revealDiscount }));
    expect(await screen.findByText('Не получилось открыть подарок')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Попробовать ещё раз' }));
    expect(await screen.findByText('KRIS-7F3A')).toBeInTheDocument();
    expect(revealDiscount).toHaveBeenCalledTimes(2);
  });

  it('tells the user the promo has ended', async () => {
    const revealDiscount = vi.fn().mockRejectedValue(new StoreError('PROMO_ENDED'));
    await openGift(makeStore({ revealDiscount }));
    expect(await screen.findByText('Акция завершилась 31 января. Напишите Крис — что-нибудь придумаем')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Написать Крис/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Попробовать ещё раз' })).not.toBeInTheDocument();
  });

  it('opens the gift once under StrictMode and keeps the foil', async () => {
    let promo: Promo | null = null;
    const store = makeStore({
      getMe: vi.fn(async () => ({ result: { lookId: 'look-03', name: 'x' }, promo })),
      revealDiscount: vi.fn(async () => {
        await new Promise((r) => setTimeout(r, 5));
        promo = PROMO;
        return PROMO;
      }),
    });
    await openGift(store, undefined, true);
    await screen.findByText('KRIS-7F3A');
    await new Promise((r) => setTimeout(r, 30));
    expect(store.revealDiscount).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('foil')).toBeInTheDocument();
  });
});
