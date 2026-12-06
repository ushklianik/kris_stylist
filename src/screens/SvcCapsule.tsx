import { Clock } from '../components/icons';
import { Cta, img, Page, ScreenHeader, Spacer } from '../components/ui';

const STEPS: { title: string; text?: string }[] = [
  { title: 'Онлайн-анкетирование', text: 'Знакомимся, определяем цели и задачи для желаемого стиля' },
  { title: 'Определение личности в психологии стиля' },
  { title: 'Шопинг-лист', text: 'Список покупок с визуализацией: что докупить для полноты образов и нового стиля' },
  { title: 'Шопинг-карта', text: 'Ссылки на конкретные вещи и магазины, с актуальным наличием' },
  { title: 'Образы и гардеробные капсулы' },
  { title: 'Ответы на вопросы' },
];

export default function SvcCapsule() {
  return (
    <Page name="svc-capsule">
      <ScreenHeader label="Онлайн" />
      <div className="photo-hero">
        <img src={img('services/capsule.webp')} alt="" style={{ objectPosition: '50% 30%' }} />
      </div>
      <h1 className="h1 h1--34" style={{ marginTop: 24 }}>Капсульный гардероб</h1>
      <p className="lead" style={{ marginTop: 10 }}>Для тех, кто хочет собрать гардероб с нуля, и чтобы все вещи сочетались между собой.</p>
      <div style={{ marginTop: 18, padding: '14px 16px', borderRadius: 4, background: 'var(--sand)', fontSize: 14, lineHeight: 1.5, color: '#3D2A2F' }}>
        Мы «строим» новый гардероб, не разбирая старые вещи. Обычно к этому моменту клиент их уже убрал.
      </div>
      <ol className="steps" style={{ marginTop: 22 }}>
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <span className="steps__n">{i + 1}</span>
            <span className="steps__body">
              <span className="steps__title">{s.title}</span>
              {s.text && <span className="steps__text">{s.text}</span>}
            </span>
          </li>
        ))}
      </ol>
      <div className="note-row" style={{ marginTop: 20 }}><Clock /><span>Презентация будет готова за <b>2–3 дня</b></span></div>
      <Spacer min={24} />
      <Cta>Записаться</Cta>
    </Page>
  );
}
