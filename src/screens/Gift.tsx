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
  | { kind: 'ready'; promo: Promo }
  | { kind: 'ended' }
  | { kind: 'error' };

/** Kris's Instagram handle, tap to copy. */
const KRIS_INSTAGRAM = '@kristina_shklianik';

function KrisHandle() {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(KRIS_INSTAGRAM).then(() => setCopied(true), () => {});
  };
  return (
    <>
      <button type="button" className="terms__handle" onClick={copy}>{KRIS_INSTAGRAM}</button>
      {copied && <span role="status"> · скопировано</span>}
    </>
  );
}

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

// One in-flight open shared by remounts (StrictMode runs effects twice).
let inflight: Promise<State> | null = null;

function openOnce(): Promise<State> {
  if (!inflight) inflight = open().finally(() => (inflight = null));
  return inflight;
}

async function open(): Promise<State> {
  try {
    const promo = await getStore().revealDiscount();
    return { kind: 'ready', promo };
  } catch (e) {
    return e instanceof StoreError && e.code === 'PROMO_ENDED' ? { kind: 'ended' } : { kind: 'error' };
  }
}

export default function Gift() {
  const { pop } = useNav();
  const { result, scratched, markScratched } = useRoulette();
  const user = currentUser();
  const [state, setState] = useState<State>({ kind: 'loading' });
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
    markScratched();
  }, [markScratched]);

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
            <p className="sheet__text">Акция завершилась 31 января. Напишите Крис — что-нибудь придумаем</p>
            <WriteKrisDark style={{ marginTop: 24 }} />
          </>
        )}

        {state.kind === 'ready' && (
          <>
            <h2 className="sheet__title">{scratched ? 'Ваш подарок' : 'Сотрите, чтобы открыть'}</h2>
            <ScratchCard covered={!scratched} onRevealed={onRevealed}>
              <div className="prize">
                <div className="prize__value">{`−${state.promo.percent}%`}</div>
                <div className="prize__note">{`на услуги Крис · до ${dayMonth(state.promo.validUntil)}`}</div>
              </div>
            </ScratchCard>
            <div className="code-row">
              <span className="code-row__col">
                <span className="code-row__label">{user ? `Ваш код · ${displayName(user)}` : 'Ваш код'}</span>
                <span className="code-row__code">{state.promo.code}</span>
              </span>
              <span className="code-row__col code-row__col--end">
                <span className="code-row__label">Действует</span>
                <span className="code-row__until">{`до ${dayMonth(state.promo.validUntil)}`}</span>
              </span>
            </div>
            <div className="terms">
              <div className="terms__title">Как получить скидку</div>
              <ol className="terms__list">
                <li>Сделайте скрин своего образа</li>
                <li>Выложите в сторис Инстаграма и отметьте <KrisHandle /></li>
                <li>{`Пришлите Крис код до ${dayMonth(state.promo.validUntil)}`}</li>
              </ol>
            </div>
            <WriteKrisDark style={{ marginTop: 16 }} />
            <div className="sheet__foot">Один раз, на любую услугу</div>
          </>
        )}
      </section>
    </main>
  );
}
