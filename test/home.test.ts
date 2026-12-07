import { describe, expect, it } from 'vitest';
import { isHatSeason } from '../src/components/SantaHat';
import { isAdmin } from '../src/tg/telegram';

describe('admin check', () => {
  it('recognises Kris and Vlad, case-insensitively', () => {
    expect(isAdmin({ id: 1, first_name: 'К', username: 'kristina_shklianik' })).toBe(true);
    expect(isAdmin({ id: 2, first_name: 'В', username: 'Vlad_Shklianik' })).toBe(true);
  });
  it('rejects everyone else and users without a username', () => {
    expect(isAdmin({ id: 3, first_name: 'А', username: 'anya' })).toBe(false);
    expect(isAdmin({ id: 4, first_name: 'А' })).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });
});

describe('santa hat season', () => {
  it('shows through 31 January 2027 and hides from 1 February', () => {
    expect(isHatSeason(new Date(2026, 11, 6))).toBe(true);
    expect(isHatSeason(new Date(2027, 0, 31, 23, 59))).toBe(true);
    expect(isHatSeason(new Date(2027, 1, 1, 0, 0))).toBe(false);
  });
});
