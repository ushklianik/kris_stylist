import { Pin } from '../components/icons';
import { Cta, Page, ScreenHeader, Spacer } from '../components/ui';

const ITEMS = [
  { n: '01', title: 'Разбор гардероба', text: 'Полная ревизия: разбираю все вещи и все сезоны, составляю готовые образы из того, что отношу в категорию «оставляем», и формирую список покупок на будущее, которые раскроют потенциал Ваших вещей.' },
  { n: '02', title: 'Шопинг', text: 'Идём по магазинам вместе и собираем то, чего не хватает. После разбора шопинг выходит дешевле.' },
];

export default function SvcOffline() {
  return (
    <Page name="svc-offline">
      <ScreenHeader label="Офлайн" />
      <h1 className="h1 h1--34" style={{ marginTop: 20 }}>Встречаемся<br />вживую</h1>
      <div className="note-row" style={{ marginTop: 16, gap: 10, fontSize: 15 }}><Pin /><span>Минск | Гомель</span></div>
      <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', borderTop: '1px solid var(--ink)' }}>
        {ITEMS.map((it) => (
          <section key={it.n} style={{ padding: '22px 0', borderBottom: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="serif accent" style={{ fontSize: 16 }}>{it.n}</span>
            <h2 className="serif" style={{ fontSize: 24 }}>{it.title}</h2>
            <p className="lead">{it.text}</p>
          </section>
        ))}
      </div>
      <div className="package" style={{ marginTop: 24, padding: '24px 20px', gap: 10 }}>
        <span className="package__tag">Пакет</span>
        <span className="package__title" style={{ fontSize: 26, lineHeight: 1.15 }}>Разбор + шопинг</span>
        <span className="package__text" style={{ fontSize: 15, lineHeight: 1.5 }}>
          Сначала разбираем гардероб, потом вместе докупаем недостающее. Вместе выгоднее, чем по отдельности.
        </span>
      </div>
      <Spacer min={24} />
      <Cta>Договориться о встрече</Cta>
    </Page>
  );
}
