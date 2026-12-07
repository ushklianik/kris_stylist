const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export const ArrowRight = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="1.4" {...base}><path d="M4 12h16" /><path d="M14 6l6 6-6 6" /></svg>
);
export const ArrowLeft = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="1.4" {...base}><path d="M20 12H4" /><path d="M10 6l-6 6 6 6" /></svg>
);
export const Plane = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.6" {...base}><path d="M21 3L3 10.5l7 2.5 2.5 7L21 3z" /><path d="M10 13l4-4" /></svg>
);
export const Clock = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.5" {...base} stroke="#6B1426"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const Plus = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.5" {...base} stroke="#6B1426"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
);
export const Pin = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.5" {...base} stroke="#6B1426"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const Bars = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.6" {...base}><path d="M5 20V12" /><path d="M12 20V5" /><path d="M19 20v-9" /></svg>
);
export const ArrowOut = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="1.6" {...base}><path d="M7 17L17 7" /><path d="M8 7h9v9" /></svg>
);
