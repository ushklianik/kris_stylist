/**
 * Share of sampled pixels whose alpha < 32 in an RGBA buffer.
 * `step` is the pixel stride: every `step`-th pixel is sampled.
 */
export function clearedRatio(alpha: Uint8ClampedArray, step = 4): number {
  const pixels = Math.floor(alpha.length / 4);
  if (pixels === 0) return 0;
  let seen = 0;
  let clear = 0;
  for (let p = 0; p < pixels; p += step) {
    seen++;
    if (alpha[p * 4 + 3] < 32) clear++;
  }
  return clear / seen;
}

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

/** '2027-01-31' → '31 января'. */
export function dayMonth(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}
