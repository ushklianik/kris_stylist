import { ArrowRight, Bars } from '../components/icons';
import { img, Page, Spacer, WriteKris } from '../components/ui';
import { isHatSeason, SantaHat } from '../components/SantaHat';
import { useNav } from '../nav';
import { isAdmin } from '../tg/telegram';

export default function Home() {
  const { push } = useNav();
  const admin = isAdmin();
  const hat = isHatSeason();
  return (
    <Page name="home">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 8 }}>
        <span className="wordmark">КРИС</span>
        <span style={{ position: 'relative' }}>
          <span className="eyebrow">стилист</span>
          {admin && (
            <button type="button" className="stat-circle" aria-label="Статистика" onClick={() => push('stats')}>
              <Bars />
            </button>
          )}
        </span>
      </div>

      <div style={{ marginTop: hat ? 48 : 32, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <div style={{ position: 'relative', width: 168, height: 168, borderRadius: '50%', padding: 5, border: '1px solid var(--burgundy)' }}>
          <img src={img('kris.webp')} alt="Крис, стилист" className="cover" style={{ borderRadius: '50%', objectPosition: '50% 30%' }} />
          {hat && (
            <SantaHat style={{ position: 'absolute', top: -70, right: -44, transform: 'rotate(20deg)', pointerEvents: 'none' }} />
          )}
        </div>
        <h1 className="h1" style={{ marginTop: 32, fontSize: 30, lineHeight: 1.2 }}>
          Найди свой стиль<br />с точки зрения<br />психологии
        </h1>
        <p style={{ marginTop: 14, maxWidth: 320, fontSize: 15, lineHeight: 1.5, color: 'var(--body)' }}>
          Помогаю найти персональный стиль, который про тебя, опираясь на внутренний мир, используя современные подходы.
        </p>
      </div>

      <Spacer min={32} />

      <nav className="rows">
        <button type="button" className="row" style={{ minHeight: 76 }} onClick={() => push('roulette')}>
          <span className="row__main">
            <span className="row__title">Рулетка образа<span className="badge badge--new">NEW</span></span>
            <span className="row__sub">Новогодний выпуск</span>
          </span>
          <ArrowRight />
        </button>
        <button type="button" className="row" onClick={() => push('about')}>
          <span className="row__main"><span className="row__title">Обо мне</span></span>
          <ArrowRight />
        </button>
        <button type="button" className="row" onClick={() => push('services')}>
          <span className="row__main"><span className="row__title">Мои услуги</span></span>
          <ArrowRight />
        </button>
        {admin && (
          <div className="row row--soon" aria-disabled="true">
            <span className="row__main"><span className="row__title">Мои тесты</span></span>
            <span className="badge">скоро</span>
          </div>
        )}
      </nav>

      <div style={{ marginTop: 24 }}>
        <WriteKris />
      </div>
    </Page>
  );
}
