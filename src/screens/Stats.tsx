import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowOut } from '../components/icons';
import { Page, ScreenHeader, Spacer } from '../components/ui';
import { buildDaily, buildStats, last7Days, rangeFor, weekdayLabel, type Metric, type Period, type StatsView } from '../analytics/aggregate';
import { gcBase } from '../analytics/config';
import { fetchHits, StatsError, type Hit } from '../analytics/statsApi';
import { loadKey, unlock, type KeyState } from '../analytics/statsKey';
import { openExternal } from '../tg/telegram';

const PERIODS: { id: Period; label: string }[] = [
  { id: 'today', label: 'Сегодня' },
  { id: 'week', label: '7 дней' },
  { id: 'all', label: 'Всё время' },
];

const METRICS: { id: Metric; label: string; aria: string }[] = [
  { id: 'write', label: 'Написать Крис', aria: '«Написать Крис»' },
  { id: 'about', label: 'Обо мне', aria: '«Обо мне»' },
  { id: 'services', label: 'Услуги', aria: '«Мои услуги»' },
  { id: 'roulette', label: 'Рулетка', aria: 'Крутили рулетку' },
];

/** 1 человек, 2 человека, 5 человек, 22 человека. */
export const people = (n: number) => (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'человека' : 'человек');

type Data = { view: StatsView; daily: Record<Metric, number[]> };

export default function Stats() {
  const [key, setKey] = useState<KeyState | null>(null);
  const [keyRejected, setKeyRejected] = useState(false);
  // 401/403 with a key that decrypted fine: the key itself is wrong or revoked,
  // asking for the password again would loop.
  const rejectKey = useCallback(() => setKeyRejected(true), []);

  useEffect(() => {
    let alive = true;
    loadKey().then((k) => alive && setKey(k));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Page name="stats">
      <ScreenHeader label="КРИС" wordmark />
      <span className="eyebrow" style={{ marginTop: 20, fontWeight: 600 }}>только для админов</span>
      <h1 className="h1" style={{ marginTop: 8 }}>Статистика</h1>
      <p className="lead" style={{ marginTop: 10 }}>Нажатия Крис и Влада не считаются.</p>

      {key?.status === 'not-configured' && <p className="lead" style={{ marginTop: 24 }}>Статистика ещё не настроена</p>}
      {key?.status === 'locked' && <PasswordForm onUnlocked={(token) => setKey({ status: 'ready', token })} />}
      {key?.status === 'ready' && keyRejected && (
        <p className="lead" role="alert" style={{ marginTop: 24 }}>Ключ статистики не подходит</p>
      )}
      {key?.status === 'ready' && !keyRejected && <Dashboard token={key.token} onAuthError={rejectKey} />}
    </Page>
  );
}

function PasswordForm({ onUnlocked }: { onUnlocked(token: string): void }) {
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const typed = pass.trim(); // the encrypt script trims too
    if (!typed || busy) return;
    setBusy(true);
    setWrong(false);
    try {
      onUnlocked(await unlock(typed));
    } catch {
      // unlock only fails with WrongPasswordError
      setWrong(true);
      setBusy(false);
    }
  }

  return (
    <form className="pass-form" onSubmit={submit}>
      <label htmlFor="stats-pass">Пароль</label>
      <input
        id="stats-pass"
        type="password"
        autoComplete="current-password"
        value={pass}
        onChange={(e) => setPass(e.target.value)}
      />
      {wrong && <span className="pass-form__err" role="alert">Неверный пароль</span>}
      <button type="submit" className="cta" disabled={busy || !pass.trim()}>Открыть</button>
    </form>
  );
}

function Dashboard({ token, onAuthError }: { token: string; onAuthError(): void }) {
  const [period, setPeriod] = useState<Period>('week');
  const [metric, setMetric] = useState<Metric>('write');
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const days = useMemo(() => last7Days(new Date()), []);
  const cache = useRef(new Map<string, Promise<Hit[]>>());
  const latest = useRef(0);

  // One request per range, shared and remembered while the screen is open.
  const load = useCallback(
    (range: { start: string; end: string }) => {
      const k = `${range.start}..${range.end}`;
      let p = cache.current.get(k);
      if (!p) {
        p = fetchHits(token, range);
        cache.current.set(k, p);
        p.catch(() => cache.current.delete(k));
      }
      return p;
    },
    [token],
  );

  useEffect(() => {
    const id = ++latest.current;
    setData(null);
    setFailed(false);
    const week = { start: days[0], end: days[days.length - 1] };
    Promise.all([load(rangeFor(period, new Date())), load(week)]).then(
      ([hits, weekHits]) => {
        if (id !== latest.current) return;
        setData({ view: buildStats(hits), daily: buildDaily(weekHits, days) });
      },
      (err) => {
        if (id !== latest.current) return;
        if (err instanceof StatsError && err.kind === 'auth') onAuthError();
        else setFailed(true);
      },
    );
  }, [period, attempt, days, load, onAuthError]);

  useEffect(
    () => () => {
      latest.current++; // ignore answers after leaving the screen
    },
    [],
  );

  const v = data?.view;
  const num = (n: number | undefined) => (n === undefined ? '—' : String(n));
  const unit = (n: number | undefined) => people(n ?? 0);

  return (
    <>
      <div className="seg" role="group" aria-label="Период">
        {PERIODS.map((p) => (
          <button key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}>
            {p.label}
          </button>
        ))}
      </div>

      {failed && (
        <div className="stat-error" role="alert">
          <span>Не удалось загрузить статистику</span>
          <button type="button" onClick={() => setAttempt((a) => a + 1)}>Повторить</button>
        </div>
      )}

      <div className="stat-banner">
        <span>Заходили в приложение</span>
        <span style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span className="stat-banner__num" data-testid="visitors">{num(v?.visitors)}</span>
          <span className="stat-unit">{unit(v?.visitors)}</span>
        </span>
      </div>

      <section className="stat-sec">
        <h2>По дням</h2>
        <div className="chips" role="group" aria-label="Что показать на графике">
          {METRICS.map((m) => (
            <button key={m.id} type="button" aria-pressed={metric === m.id} onClick={() => setMetric(m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        <Chart days={days} values={data?.daily[metric]} title={METRICS.find((m) => m.id === metric)!.aria} />
      </section>

      <section className="stat-sec">
        <h2>Написать Крис</h2>
        <Big n={v?.write.total} />
        <span className="stat-sub">Откуда нажимали</span>
        <List
          rows={[
            ['Главная', v?.write.home],
            ['Услуги и «Записаться»', v?.write.services],
            ['Подарок', v?.write.gift],
            ['Обо мне', v?.write.about],
          ]}
        />
      </section>

      <section className="stat-sec">
        <h2>Обо мне</h2>
        <Big n={v?.about} />
      </section>

      <section className="stat-sec">
        <h2>Открыли услуги</h2>
        <Big n={v?.services.total} />
        <span className="stat-sub">Какие услуги смотрели</span>
        <List
          rows={[
            ['Ревизия гардероба', v?.services.revision],
            ['Капсульный гардероб', v?.services.capsule],
            ['Офлайн: разбор и шопинг', v?.services.offline],
          ]}
        />
      </section>

      <section className="stat-sec">
        <h2>Рулетка</h2>
        <Big n={v?.roulette.spun} label="Крутили" />
        <span className="stat-sub">Сколько людей дошло до шага</span>
        <Funnel
          steps={[
            ['Открыли рулетку', v?.roulette.opened],
            ['Крутили', v?.roulette.spun],
            ['Открыли подарок', v?.roulette.gift],
            ['Стёрли скидку', v?.roulette.scratched],
            ['Поделились в сторис', v?.roulette.shared],
          ]}
        />
      </section>

      <Spacer min={32} />
      <button type="button" className="out-link" onClick={() => openExternal(gcBase())}>
        Подробная статистика
        <ArrowOut />
      </button>
    </>
  );
}

function Big({ n, label }: { n: number | undefined; label?: string }) {
  return (
    <div className="stat-big">
      {label && <span className="stat-big__label">{label}</span>}
      <span className="stat-big__num">{n === undefined ? '—' : n}</span>
      <span className="stat-big__label">{people(n ?? 0)}</span>
    </div>
  );
}

function List({ rows }: { rows: [string, number | undefined][] }) {
  return (
    <div className="stat-list">
      {rows.map(([label, n]) => (
        <div key={label} className="stat-li">
          <span>{label}</span>
          <b>{n === undefined ? '—' : n}</b>
        </div>
      ))}
    </div>
  );
}

function Funnel({ steps }: { steps: [string, number | undefined][] }) {
  const max = Math.max(1, ...steps.map(([, n]) => n ?? 0));
  return (
    <div className="stat-list">
      {steps.map(([label, n]) => (
        <div key={label} className="stat-step">
          <div className="stat-step__head">
            <span>{label}</span>
            <b>{n === undefined ? '—' : n}</b>
          </div>
          <div className="stat-step__track">
            <div className="stat-step__fill" style={{ width: `${Math.round(((n ?? 0) / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

const BAR_MAX_PX = 120;

function Chart({ days, values, title }: { days: string[]; values: number[] | undefined; title: string }) {
  const vals = values ?? days.map(() => 0);
  const max = Math.max(0, ...vals);
  const labels = days.map(weekdayLabel);
  const aria = values
    ? `${title} по дням, человек: ${labels.map((l, i) => `${l} ${vals[i]}`).join(', ')}`
    : `${title} по дням: загрузка`;
  return (
    <>
      <div className="chart" role="img" aria-label={aria}>
        {vals.map((n, i) => (
          <div key={days[i]} className="chart__col" title={`${labels[i]}: ${values ? n : '—'}`}>
            <span className="chart__val" style={{ visibility: values && max > 0 && n === max ? 'visible' : 'hidden' }}>
              {n}
            </span>
            <div data-testid="bar" className="chart__bar" style={{ height: max > 0 ? Math.round((n / max) * BAR_MAX_PX) : 0 }} />
          </div>
        ))}
      </div>
      <div className="chart__days">
        {labels.map((l, i) => (
          <span key={days[i]}>{l}</span>
        ))}
      </div>
    </>
  );
}
