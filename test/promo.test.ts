import { describe, expect, it } from 'vitest';
import { codeFor, generateCode, isPromoActive, PROMO_PERCENT, PROMO_VALID_UNTIL } from '../tgcloud/lib/promo.js';
import { displayName } from '../tgcloud/lib/display.js';

const CODE_RE = /^KRIS-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/;

describe('promo codes', () => {
  it('exposes the offer constants', () => {
    expect(PROMO_PERCENT).toBe(10);
    expect(PROMO_VALID_UNTIL).toBe('2027-01-31');
  });

  it('codeFor is deterministic and well-formed', () => {
    expect(codeFor(123)).toBe(codeFor(123));
    expect(codeFor(123)).toMatch(CODE_RE);
    expect(codeFor(123)).not.toBe(codeFor(124));
  });

  it('codeFor has fewer than 10 collisions over ids 1..2000', () => {
    const seen = new Set<string>();
    let collisions = 0;
    for (let id = 1; id <= 2000; id++) {
      const c = codeFor(id);
      if (seen.has(c)) collisions++;
      seen.add(c);
    }
    expect(collisions).toBeLessThan(10);
  });

  it('generateCode uses the injected random source', () => {
    expect(generateCode(() => 0)).toBe('KRIS-AAAA');
    expect(generateCode(() => 0.9999)).toBe('KRIS-9999');
    expect(generateCode()).toMatch(CODE_RE);
  });

  it('promo is active until end of 31 Jan in Minsk', () => {
    expect(isPromoActive(new Date('2027-01-31T20:59:59Z'))).toBe(true);
    expect(isPromoActive(new Date('2027-01-31T21:00:00Z'))).toBe(false);
  });
});

describe('displayName', () => {
  it('prefers @username, falls back to first_name', () => {
    expect(displayName({ id: 1, first_name: 'Аня', username: 'anya' })).toBe('@anya');
    expect(displayName({ id: 1, first_name: 'Аня' })).toBe('Аня');
  });
});
