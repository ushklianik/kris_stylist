import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getWebApp, startParam } from './tg/telegram';

export type Screen =
  | 'home' | 'about' | 'services' | 'svc-revision' | 'svc-capsule' | 'svc-offline'
  | 'roulette' | 'spin' | 'result' | 'gift' | 'stats';

type Nav = { screen: Screen; push(s: Screen): void; pop(): void; replace(s: Screen): void };

const NavContext = createContext<Nav | null>(null);

export function initialStack(): Screen[] {
  return startParam() === 'roulette' ? ['home', 'roulette'] : ['home'];
}

export function NavProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Screen[]>(initialStack);
  const push = useCallback((s: Screen) => setStack((st) => [...st, s]), []);
  const pop = useCallback(() => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)), []);
  const replace = useCallback((s: Screen) => setStack((st) => [...st.slice(0, -1), s]), []);
  const screen = stack[stack.length - 1];
  const depth = stack.length;

  useEffect(() => {
    const bb = getWebApp()?.BackButton;
    if (!bb) return;
    if (depth > 1) bb.show();
    else bb.hide();
    bb.onClick(pop);
    return () => bb.offClick(pop);
  }, [depth, pop]);

  useEffect(() => {
    window.scrollTo?.({ top: 0 });
  }, [screen, depth]);

  const value = useMemo(() => ({ screen, push, pop, replace }), [screen, push, pop, replace]);
  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useNav(): Nav {
  const nav = useContext(NavContext);
  if (!nav) throw new Error('useNav outside NavProvider');
  return nav;
}
