import { img, Page, ScreenHeader, Spacer, WriteKris } from '../components/ui';
import { useNav } from '../nav';

const PATH = [
  { years: '2014–2016', title: 'Учёба', text: 'Школа Нагорного и школа «Арт-мода»: базовые основы стиля' },
  { years: '2017–2021', title: 'Съёмки и показы', text: 'Профессиональные съёмки и показы' },
  { years: '2019', title: 'Преподавание', text: 'Преподавала фотопозирование и стиль' },
  { years: '2020', title: 'Стилист', text: 'Начала работать стилистом с клиентами' },
  { years: '2026', title: '500+ клиентов', text: 'И каждый со своим стилем' },
];

const TEACHERS = ['Евгения Постникова', 'Елена Секач', 'Ольга Соколенко', 'Татьяна Тимофеева', 'Марианна Елисеева', 'Александр Рогов'];

export default function About() {
  const { push } = useNav();
  return (
    <Page name="about">
      <ScreenHeader label="КРИС" wordmark />
      <p className="eyebrow" style={{ marginTop: 20 }}>Обо мне</p>
      <h1 className="h1" style={{ marginTop: 10 }}>Привет,<br />я Крис</h1>
      <div style={{ marginTop: 24, height: 380, borderRadius: '171px 171px 4px 4px', overflow: 'hidden', background: '#E6DED3' }}>
        <img src={img('kris.webp')} alt="Крис, стилист" className="cover" style={{ objectPosition: '50% 25%' }} />
      </div>
      <p style={{ marginTop: 24, fontSize: 16, lineHeight: 1.55, color: '#3D2A2F' }}>
        Практикующий стилист с 2020 года. Помогаю раскрыть потенциал Ваших вещей на максимум. Считаю, что гардероб должен работать на Вас, а не Вы на него.
      </p>
      <p style={{ marginTop: 12, fontSize: 16, lineHeight: 1.55, color: '#3D2A2F' }}>
        Отражаю Ваш стиль с точки зрения психологии.
      </p>
      <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', borderTop: '1px solid var(--ink)', borderBottom: '1px solid var(--line)' }}>
        <div style={{ padding: '18px 0', display: 'flex', flexDirection: 'column', gap: 4, borderRight: '1px solid var(--line)' }}>
          <span className="serif accent" style={{ fontSize: 34, lineHeight: 1 }}>500+</span>
          <span className="row__sub">клиентов</span>
        </div>
        <div style={{ padding: '18px 0 18px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="serif accent" style={{ fontSize: 34, lineHeight: 1 }}>с 2014</span>
          <span className="row__sub">года в мире моды</span>
        </div>
      </div>
      <h2 className="serif" style={{ marginTop: 36, fontSize: 24 }}>Мой путь</h2>
      <ol style={{ margin: '18px 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
        {PATH.map((p) => (
          <li key={p.years} style={{ display: 'grid', gridTemplateColumns: '92px minmax(0, 1fr)', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--line)' }}>
            <span className="serif accent" style={{ fontSize: 16 }}>{p.years}</span>
            <span className="steps__body">
              <span style={{ fontSize: 15, fontWeight: 600 }}>{p.title}</span>
              <span className="steps__text">{p.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <h2 className="serif" style={{ marginTop: 36, fontSize: 24 }}>Мои учителя</h2>
      <p className="steps__text" style={{ marginTop: 10 }}>
        Прошла курсы ведущих стилистов, изучала в том числе психологию стиля.
      </p>
      <ul style={{ margin: '10px 0 0', padding: 0, listStyle: 'none' }}>
        {TEACHERS.map((t) => (
          <li key={t} style={{ padding: '12px 0', borderBottom: '1px solid var(--line)', fontSize: 15, fontWeight: 600 }}>{t}</li>
        ))}
      </ul>
      <Spacer min={28} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button type="button" className="ghost" onClick={() => push('services')}>Мои услуги</button>
        <WriteKris />
      </div>
    </Page>
  );
}
