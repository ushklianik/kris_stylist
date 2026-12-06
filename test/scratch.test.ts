import { describe, expect, it } from 'vitest';
import { clearedRatio } from '../src/gift/scratch';

const rgba = (n: number, alpha: number) => {
  const a = new Uint8ClampedArray(n * 4);
  for (let i = 3; i < a.length; i += 4) a[i] = alpha;
  return a;
};

describe('clearedRatio', () => {
  it('is 1 for a fully transparent foil', () => expect(clearedRatio(rgba(100, 0))).toBe(1));
  it('is 0 for an untouched foil', () => expect(clearedRatio(rgba(100, 255))).toBe(0));
  it('counts half-cleared foil', () => {
    const a = rgba(100, 255);
    for (let p = 0; p < 50; p++) a[p * 4 + 3] = 0;
    expect(clearedRatio(a, 1)).toBe(0.5);
  });
  it('is 0 for an empty array', () => expect(clearedRatio(new Uint8ClampedArray(0))).toBe(0));
});
