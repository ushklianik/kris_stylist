/** The hat stays on the home avatar through the last day of the promo (31 Jan 2027). */
export const HAT_UNTIL = new Date(2027, 1, 1); // local midnight, 1 Feb 2027

export function isHatSeason(now: Date = new Date()): boolean {
  return now < HAT_UNTIL;
}

/** Minimal burgundy hat with an ivory brim and pompom, line weight matching the avatar ring. */
export function SantaHat({ style }: { style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 100 84" width="100" height="84" aria-hidden="true" style={style}>
      <path d="M14 66 C 20 40 38 16 64 10 C 78 7 90 14 94 28 C 84 22 74 22 70 28 C 70 42 76 54 86 66 Z" fill="var(--burgundy)" />
      <rect x="6" y="60" width="88" height="17" rx="8.5" fill="var(--ivory)" stroke="var(--burgundy)" strokeWidth="1.4" />
      <circle cx="93" cy="31" r="7.5" fill="var(--ivory)" stroke="var(--burgundy)" strokeWidth="1.4" />
    </svg>
  );
}
