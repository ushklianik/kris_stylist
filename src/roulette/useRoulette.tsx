import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getStore, type LookResult } from '../data';
import { useNav } from '../nav';
import { track } from '../analytics/track';
import { lookById, pickLook, type Look } from './pick';

/** Overridable in tests. */
export const rouletteDeps = { rand: Math.random as () => number, minSpinMs: 3000 };

type State = 'idle' | 'loading' | 'ready' | 'spinning' | 'done';

export interface Roulette {
  state: State;
  /** The look on screen (shown even if saving failed). */
  result: LookResult | null;
  /** Look being spun to. */
  pending: Look | null;
  saved: boolean;
  error: 'save' | null;
  /** The gift foil is scratched off; every new spin puts it back. */
  scratched: boolean;
  markScratched(): void;
  load(): void;
  spin(): void;
  retry(): void;
}

const Ctx = createContext<Roulette | null>(null);

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const lookPhoto = (id: string) => import.meta.env.BASE_URL + `looks/${id}.webp`;

function preload(src: string, timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    const done = () => resolve();
    img.onload = done;
    img.onerror = done;
    setTimeout(done, timeoutMs);
    img.src = src;
  });
}

export function RouletteProvider({ children }: { children: ReactNode }) {
  const nav = useNav();
  const screenRef = useRef(nav.screen);
  screenRef.current = nav.screen;
  const [state, setState] = useState<State>('idle');
  const [result, setResult] = useState<LookResult | null>(null);
  const [pending, setPending] = useState<Look | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<'save' | null>(null);
  const [scratched, setScratched] = useState(false);
  const markScratched = useCallback(() => setScratched(true), []);
  const prevId = useRef<string | null>(null);
  const busy = useRef(false);

  const load = useCallback(() => {
    if (state !== 'idle') {
      if (result && screenRef.current === 'roulette') nav.replace('result');
      return;
    }
    setState('loading');
    getStore()
      .getMe()
      .then((me) => {
        if (me.result && lookById(me.result.lookId)) {
          prevId.current = me.result.lookId;
          setResult(me.result);
          setSaved(true);
          setState('done');
          if (screenRef.current === 'roulette') nav.replace('result');
        } else setState('ready');
      })
      .catch(() => setState('ready'));
  }, [state, result, nav]);

  const spin = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    track('spin');
    const look = pickLook(prevId.current, rouletteDeps.rand);
    prevId.current = look.id;
    setPending(look);
    setScratched(false);
    setState('spinning');
    nav.replace('spin');
    const save = getStore()
      .saveResult(look.id)
      .then(() => true)
      .catch(() => false);
    Promise.all([delay(rouletteDeps.minSpinMs), save, preload(lookPhoto(look.id), rouletteDeps.minSpinMs)]).then(([, ok]) => {
      busy.current = false;
      setResult({ lookId: look.id, name: look.name });
      setSaved(ok);
      setError(ok ? null : 'save');
      setState('done');
      if (screenRef.current === 'spin') nav.replace('result');
    });
  }, [nav]);

  const retry = useCallback(() => {
    if (!result || busy.current) return;
    busy.current = true;
    getStore()
      .saveResult(result.lookId)
      .then(() => {
        setSaved(true);
        setError(null);
      })
      .catch(() => setError('save'))
      .finally(() => {
        busy.current = false;
      });
  }, [result]);

  const value = useMemo(
    () => ({ state, result, pending, saved, error, scratched, markScratched, load, spin, retry }),
    [state, result, pending, saved, error, scratched, markScratched, load, spin, retry],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useRoulette(): Roulette {
  const r = useContext(Ctx);
  if (!r) throw new Error('useRoulette outside RouletteProvider');
  return r;
}

/** Calls load() once on mount. */
export function useRouletteLoad() {
  const { load } = useRoulette();
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    load();
  }, [load]);
}
