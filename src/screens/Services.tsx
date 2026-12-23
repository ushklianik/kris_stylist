import { ArrowRight } from '../components/icons';
import { img, Page, ScreenHeader, Spacer, WriteKris } from '../components/ui';
import { useNav } from '../nav';

const thumb = { display: 'block', width: 104, height: 128, objectFit: 'cover', borderRadius: '52px 52px 2px 2px' } as const;
const card = { display: 'grid', gridTemplateColumns: '104px minmax(0, 1fr) 22px', gap: 16, alignItems: 'center', padding: '16px 0', minHeight: 0 } as const;
const tag = { fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--burgundy)' } as const;

export default function Services() {
  const { push } = useNav();
  return (
    <Page name="services">
      <ScreenHeader label="КРИС" wordmark />
      <h1 className="h1" style={{ marginTop: 20 }}>Мои услуги</h1>
      <p className="lead" style={{ marginTop: 10 }}>Онлайн из любого города или вживую в Минске и Гомеле.</p>

      <div className="section-head" style={{ marginTop: 32 }}>
        <h2>Онлайн</h2>
        <span>готово за 1–3 дня</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <button type="button" className="row" style={card} onClick={() => push('svc-revision')}>
          <img src={img('services/revision-premium.webp')} alt="" style={thumb} />
          <span className="row__main" style={{ gap: 6 }}>
            <span className="row__title" style={{ lineHeight: 1.2 }}>Ревизия гардероба</span>
            <span className="steps__text">Разбираем Ваши вещи и собираем из них новый стиль</span>
            <span style={tag}>Standard | Premium</span>
          </span>
          <ArrowRight />
        </button>
        <button type="button" className="row" style={card} onClick={() => push('svc-capsule')}>
          <img src={img('services/capsule.webp')} alt="" style={thumb} />
          <span className="row__main" style={{ gap: 6 }}>
            <span className="row__title" style={{ lineHeight: 1.2 }}>Капсульный гардероб</span>
            <span className="steps__text">Подбор гардеробной капсулы, где все вещи сочетаются друг с другом и собираются гармоничные образы</span>
            <span style={tag}>Онлайн-шопинг</span>
          </span>
          <ArrowRight />
        </button>
      </div>

      <div className="section-head" style={{ marginTop: 40 }}>
        <h2>Офлайн</h2>
        <span>Минск | Гомель</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <button type="button" className="row" style={{ minHeight: 72, padding: '14px 0' }} onClick={() => push('svc-offline')}>
          <span className="row__main">
            <span className="row__title">Разбор гардероба</span>
            <span className="steps__text">Личная встреча, разбираем все вещи с Вами вместе</span>
          </span>
          <ArrowRight />
        </button>
        <button type="button" className="row" style={{ minHeight: 72, padding: '14px 0' }} onClick={() => push('svc-offline')}>
          <span className="row__main">
            <span className="row__title">Шопинг</span>
            <span className="steps__text">Личная встреча, я сопровождаю Вас по магазинам, заранее сделав самостоятельный прешопинг</span>
          </span>
          <ArrowRight />
        </button>
      </div>
      <button type="button" className="package" style={{ marginTop: 20, cursor: 'pointer' }} onClick={() => push('svc-offline')}>
        <span className="package__tag">Пакет</span>
        <span className="package__title">Разбор + шопинг</span>
        <span className="package__text">Шопинг после разбора выходит выгоднее, чем по отдельности</span>
      </button>

      <Spacer min={28} />
      <p style={{ margin: '0 0 14px', textAlign: 'center', fontSize: 14, color: 'var(--body)' }}>Не знаете, что выбрать? Напишите, подскажу.</p>
      <WriteKris />
    </Page>
  );
}
