import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOOKS } from '../tgcloud/lib/looks.js';

describe('looks catalog', () => {
  it('has 27 unique looks', () => {
    expect(LOOKS.length).toBe(27);
    expect(new Set(LOOKS.map((l) => l.id)).size).toBe(27);
  });

  it('has a webp file for every look', () => {
    for (const { id } of LOOKS) {
      expect(existsSync(resolve(__dirname, `../public/looks/${id}.webp`)), id).toBe(true);
    }
  });

  it('uses only Russian in look names', () => {
    for (const { name } of LOOKS) expect(name).not.toMatch(/[A-Za-z]/);
  });
});
