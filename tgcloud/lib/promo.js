// Promo codes. Shared by the front (phase 1) and tgcloud endpoints (phase 2). Plain JS, no deps.

export const PROMO_PERCENT = 10;
export const PROMO_VALID_UNTIL = '2027-01-31';
// End of 31 Jan 2027 in Minsk (UTC+3).
const PROMO_END_MS = Date.parse('2027-01-31T21:00:00Z');

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const BASE = ALPHABET.length; // 31
const LEN = 4;

/** @param {string} str */
function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * Deterministic personal code for a Telegram user id.
 * @param {number} tgId
 * @returns {string}
 */
export function codeFor(tgId) {
  let n = fnv1a(`kris:${tgId}`) % BASE ** LEN;
  let out = '';
  for (let i = 0; i < LEN; i++) {
    out = ALPHABET[n % BASE] + out;
    n = Math.floor(n / BASE);
  }
  return 'KRIS-' + out;
}

/**
 * Random code, used on collisions in phase 2.
 * @param {() => number} [rand]
 * @returns {string}
 */
export function generateCode(rand = Math.random) {
  let out = '';
  for (let i = 0; i < LEN; i++) out += ALPHABET[Math.min(BASE - 1, Math.floor(rand() * BASE))];
  return 'KRIS-' + out;
}

/**
 * @param {Date} now
 * @returns {boolean}
 */
export function isPromoActive(now) {
  return now.getTime() < PROMO_END_MS;
}
