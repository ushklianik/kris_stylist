// API key for the stats screen: decrypted with the admins' password,
// which is remembered in Telegram CloudStorage after the first unlock.
import { cloudGet, cloudSet } from '../tg/telegram';
import { STATS_KEY_ENC } from './config';
import { decryptSecret } from './crypto';

export type KeyState = { status: 'not-configured' } | { status: 'locked' } | { status: 'ready'; token: string };

const PASS_KEY = 'stats_pass';

export async function loadKey(enc: string = STATS_KEY_ENC): Promise<KeyState> {
  if (!enc) return { status: 'not-configured' };
  try {
    const pass = await cloudGet(PASS_KEY);
    if (!pass) return { status: 'locked' };
    return { status: 'ready', token: await decryptSecret(enc, pass) };
  } catch {
    // no storage or the saved password no longer fits (key re-encrypted)
    return { status: 'locked' };
  }
}

/** Throws WrongPasswordError; on success remembers the password. */
export async function unlock(password: string, enc: string = STATS_KEY_ENC): Promise<string> {
  const token = await decryptSecret(enc, password);
  await cloudSet(PASS_KEY, password).catch(() => {});
  return token;
}
