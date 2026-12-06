import { describe, expect, it } from 'vitest';
import { createLocalStore } from '../src/data/localStore';
import { StoreError } from '../src/data/store';
import { codeFor } from '../tgcloud/lib/promo.js';
import { fakeCloudStorage, installFakeTelegram } from './tgFake';

const user = { id: 777, first_name: 'Аня' };
const DEC = () => new Date('2026-12-20T12:00:00Z');
const FEB = () => new Date('2027-02-01T12:00:00Z');

function setup(now = DEC) {
  const cs = fakeCloudStorage();
  installFakeTelegram({ CloudStorage: cs, user });
  return { cs, store: createLocalStore(user, now) };
}

async function code(p: Promise<unknown>) {
  try {
    await p;
  } catch (e) {
    expect(e).toBeInstanceOf(StoreError);
    return (e as StoreError).code;
  }
  throw new Error('expected rejection');
}

describe('localStore', () => {
  it('new user has nothing', async () => {
    const { store } = setup();
    expect(await store.getMe()).toEqual({ result: null, promo: null });
  });

  it('saveResult returns the look name and persists it', async () => {
    const { store, cs } = setup();
    expect(await store.saveResult('look-07')).toEqual({ lookId: 'look-07', name: 'Курочка в фольге' });
    expect((await store.getMe()).result).toEqual({ lookId: 'look-07', name: 'Курочка в фольге' });
    const saved = JSON.parse(cs.data.get('result')!);
    expect(saved).toMatchObject({ lookId: 'look-07', spins: 1 });
    await store.saveResult('look-08');
    expect(JSON.parse(cs.data.get('result')!).spins).toBe(2);
  });

  it('rejects unknown looks', async () => {
    const { store } = setup();
    expect(await code(store.saveResult('look-99'))).toBe('UNKNOWN_LOOK');
  });

  it('revealDiscount without a result → NO_RESULT', async () => {
    const { store } = setup();
    expect(await code(store.revealDiscount())).toBe('NO_RESULT');
  });

  it('keeps the same code after a re-spin', async () => {
    const { store } = setup();
    await store.saveResult('look-01');
    const p1 = await store.revealDiscount();
    await store.saveResult('look-02');
    const p2 = await store.revealDiscount();
    expect(p1).toEqual({ code: codeFor(777), validUntil: '2027-01-31', percent: 10 });
    expect(p2.code).toBe(p1.code);
    expect((await store.getMe()).promo).toEqual(p1);
  });

  it('after the promo ends: new users get PROMO_ENDED, existing promo is still returned', async () => {
    const { store, cs } = setup(FEB);
    await store.saveResult('look-03');
    expect(await code(store.revealDiscount())).toBe('PROMO_ENDED');

    const early = createLocalStore(user, DEC);
    await early.revealDiscount();
    expect(cs.data.has('promo')).toBe(true);
    expect((await store.revealDiscount()).code).toBe(codeFor(777));
  });
});
