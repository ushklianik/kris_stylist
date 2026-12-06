import { describe, expect, it } from 'vitest';
import { pickLook } from '../src/roulette/pick';
import { LOOKS } from '../tgcloud/lib/looks.js';

describe('pickLook', () => {
  it('never returns the previous look, even when rand points at it', () => {
    expect(pickLook('look-01', () => 0).id).not.toBe('look-01');
    expect(pickLook('look-27', () => 0.9999).id).not.toBe('look-27');
  });

  it('500 spins in a row never repeat the previous look', () => {
    let prev: string | null = null;
    for (let i = 0; i < 500; i++) {
      const next: string = pickLook(prev).id;
      expect(next).not.toBe(prev);
      prev = next;
    }
  });

  it('can return any look when there is no previous one', () => {
    expect(pickLook(null, () => 0).id).toBe(LOOKS[0].id);
    expect(pickLook(null, () => 0.9999).id).toBe(LOOKS[LOOKS.length - 1].id);
  });
});
