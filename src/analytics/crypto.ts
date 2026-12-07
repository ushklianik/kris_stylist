// Password encryption for the GoatCounter API key.
// PBKDF2-SHA256 (600k) → AES-256-GCM; format `v1.<salt>.<iv>.<ct>` in base64url.
// No imports: Node runs this file directly from scripts/encrypt-stats-key.ts.

export class WrongPasswordError extends Error {
  constructor() {
    super('wrong password');
    this.name = 'WrongPasswordError';
  }
}

const ITERATIONS = 600_000;

function toB64url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(s: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]+$/.test(s)) throw new Error('bad base64url');
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const subtle = globalThis.crypto.subtle;
  const base = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptSecret(plain: string, password: string): Promise<string> {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const ct = await globalThis.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain));
  return ['v1', toB64url(salt), toB64url(iv), toB64url(new Uint8Array(ct))].join('.');
}

export async function decryptSecret(blob: string, password: string): Promise<string> {
  try {
    const [v, s, i, c] = blob.split('.');
    if (v !== 'v1' || !s || !i || !c || blob.split('.').length !== 4) throw new Error('bad format');
    const key = await deriveKey(password, fromB64url(s));
    const plain = await globalThis.crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64url(i) }, key, fromB64url(c));
    return new TextDecoder().decode(plain);
  } catch {
    throw new WrongPasswordError();
  }
}
