// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { decryptSecret, encryptSecret, WrongPasswordError } from '../src/analytics/crypto';

const PASS = 'четыре слова ёлка шар';

describe('stats key crypto', () => {
  it('round trip', async () => {
    expect(await decryptSecret(await encryptSecret('tok-123', PASS), PASS)).toBe('tok-123');
  });

  it('wrong password', async () => {
    const blob = await encryptSecret('tok-123', PASS);
    await expect(decryptSecret(blob, 'другой')).rejects.toBeInstanceOf(WrongPasswordError);
  });

  it('random salt and iv', async () => {
    const a = await encryptSecret('tok', PASS);
    const b = await encryptSecret('tok', PASS);
    expect(a).not.toBe(b);
    for (const s of [a, b]) {
      expect(s.startsWith('v1.')).toBe(true);
      expect(s.split('.')).toHaveLength(4);
      expect(s).toMatch(/^[A-Za-z0-9._-]+$/);
    }
  });

  it('garbage blob', async () => {
    await expect(decryptSecret('мусор', 'x')).rejects.toBeInstanceOf(WrongPasswordError);
    await expect(decryptSecret('v1.!!.??.**', 'x')).rejects.toBeInstanceOf(WrongPasswordError);
  });
});
