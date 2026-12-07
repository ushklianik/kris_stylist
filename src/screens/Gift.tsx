import { useCallback, useEffect, useRef, useState } from 'react';
import { Plane } from '../components/icons';
import { getStore, StoreError, type Promo } from '../data';
import ScratchCard from '../gift/ScratchCard';
import { dayMonth } from '../gift/scratch';
import { useNav } from '../nav';
import { lookPhoto, useRoulette } from '../roulette/useRoulette';
import { currentUser, openKrisChat } from '../tg/telegram';
import { track } from '../analytics/track';
import { displayName } from '../../tgcloud/lib/display.js';

type State =
  | { kind: 'loading' }
  | { kind: 'ready'; promo: Promo; fresh: boolean }
  | { kind: 'ended' }
  | { kind: 'error' };

const WriteKrisDark = ({ style }: { style?: React.CSSProperties }) => (
  <button
    type="button"
    className="btn-dark"
    style={style}
    onClick={() => {
      track('write/gift');
      openKrisChat();
    }}
  >
    <Plane />
    Написать Крис
  </button>
);

// One in-flight open shared by remounts (StrictMode runs effects twice): a second
// getMe() could see the promo the first call just created and hide the foil.
let inflight: Promise<State> | null = null;

function openOnce(): Promise<State> {
  if (!inflight) inflight = open().finally(() => (inflight = null));
  return inflight;
}

async function open(): Promise<State> {
  const before = await getStore()
    .getMe()
    .then((me) => me.promo)
    .catch(() => null);
  try {
    const promo = await getStore().revealDiscount();
    return { kind: 'ready', promo, fresh: !before };
  } catch (e) {
    return e instanceof StoreError && e.code === 'PROMO_ENDED' ? { kind: 'ended' } : { kind: 'error' };
  }
}

export default function Gift() {
  const { pop } = useNav();
  const { result } = useRoulette();
  const user = currentUser();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [revealed, setRevealed] = useState(false);
  const alive = useRef(true);

  const load = useCallback(() => {
    setState({ kind: 'loading' });
    openOnce().then((s) => alive.current && setState(s));
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  const onRevealed = useCallback(() => {
    track('scratch-done');
    setRevealed(true);
  }, []);

  return (
    <main data-screen="gift" className="gift">
      {result && (
        <div className="gift__photo ph">
          <img src={lookPhoto(result.lookId)} alt="" />
        </div>
      )}
      <button type="button" className="gift__dim" aria-label="Закрыть" onClick={pop} />
      <section className="sheet" aria-live="polite">
        <div className="sheet__grip" />
        <div className="sheet__kicker">Подарок от Крис</div>

        {state.kind === 'loading' && <h2 className="sheet__title">Открываю подарок…</h2>}

        {state.kind === 'error' && (
          <>
            <h2 className="sheet__title">Не получилось открыть подарок</h2>
            <button type="button" className="btn-dark" style={{ marginTop: 24 }} onClick={load}>
              Попробовать ещё раз
            </button>
          </>
        )}

        {state.kind === 'ended' && (
          <>
            <p className="sheet__text">Акция завершилась 31 января. Напиши Крис — что-нибудь придумаем</p>
            <WriteKrisDark style={{ marginTop: 24 }} />
          </>
        )}

        {state.kind === 'ready' && (
          <>
            <h2 className="sheet__title">{state.fresh && !revealed ? 'Сотри, чтобы открыть' : 'Твой подарок'}</h2>
            <ScratchCard covered={state.fresh} onRevealed={onRevealed}>
              <div className="prize">
                <div className="prize__value">{`−${state.promo.percent}%`}</div>
                <div className="prize__note">{`на услуги Крис · до ${dayMonth(state.promo.validUntil)}`}</div>
              </div>
            </ScratchCard>
            <div className="code-row">
              <span className="code-row__col">
                <span className="code-row__label">{user ? `Твой код · ${displayName(user)}` : 'Твой код'}</span>
                <span className="code-row__code">{state.promo.code}</span>
              </span>
              <span className="code-row__col code-row__col--end">
                <span className="code-row__label">Действует</span>
                <span className="code-row__until">{`до ${dayMonth(state.promo.validUntil)}`}</span>
              </span>
            </div>
            <WriteKrisDark style={{ marginTop: 20 }} />
            <div className="sheet__foot">Код привязан к твоему аккаунту</div>
          </>
        )}
      </section>
    </main>
  );
}
