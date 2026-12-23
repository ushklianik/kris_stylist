import { ArrowLeft } from '../components/icons';
import { Page, Spacer } from '../components/ui';
import { useNav } from '../nav';
import DiscoBall from '../roulette/DiscoBall';
import { useRoulette, useRouletteLoad } from '../roulette/useRoulette';

export default function RouletteStart() {
  const { pop } = useNav();
  const { state, spin } = useRoulette();
  useRouletteLoad();
  const ready = state === 'ready' || state === 'done';
  return (
    <Page name="roulette" className="page--dark">
      <button type="button" className="back-link" onClick={pop}>
        <ArrowLeft />
        Назад
      </button>
      <div style={{ marginTop: 4, display: 'flex', justifyContent: 'center' }}>
        <DiscoBall width={330} height={285} r={91} cx={165} cy={155} speed={0.45} stars={22} />
      </div>
      <div className="kicker" style={{ marginTop: 12 }}>Новогодний выпуск · 2027</div>
      <h1 className="serif" style={{ marginTop: 14, fontSize: 44, lineHeight: 1.08, textAlign: 'center' }}>
        Рулетка<br />образа
      </h1>
      <p style={{ margin: '16px 12px 0', fontSize: 15, lineHeight: 1.55, color: '#E3C9CD', textAlign: 'center' }}>
        Образы от Крис — от стильных до неожиданных. Крутите и узнайте, в чём встречать праздник.
      </p>
      <Spacer min={24} />
      <button type="button" className="btn-light" disabled={!ready} onClick={spin}>
        Крутить
      </button>
    </Page>
  );
}
