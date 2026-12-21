import { useState } from 'react';
import { Clock, Plus } from '../components/icons';
import { Cta, img, Page, ScreenHeader, Spacer } from '../components/ui';

type Step = { title: string; text?: string; plus?: boolean };

function stepsFor(isPrem: boolean): Step[] {
  const ask = { title: 'Онлайн-анкетирование', text: 'Знакомимся, определяем цели и задачи для желаемого стиля' };
  const sort = {
    title: 'Сортируем вещи',
    text: isPrem ? 'Что оставляем, что видоизменяем, от чего избавляемся' : 'Что оставляем, от чего избавляемся, что видоизменяем',
  };
  const tips = { title: 'Советы по одежде, обуви и аксессуарам', text: 'По типу фигуры и новому стилю' };
  const shop = { title: 'Шопинг-лист', text: 'Список покупок с визуализацией: что докупить для полноты образов и нового стиля' };
  const qa = { title: 'Ответы на вопросы' };
  const outfits = {
    title: 'Аутфиты в электронном виде',
    text: 'Даём старым вещам второй шанс и раскрываем их потенциал + готовые аутфиты из старых и новых вещей',
    plus: true,
  };
  const psy = { title: 'Определение личности в психологии стиля', plus: true };
  return isPrem ? [ask, sort, outfits, tips, shop, psy, qa] : [ask, sort, tips, shop, qa];
}

export default function SvcRevision() {
  const [tier, setTier] = useState<'standard' | 'premium'>('premium');
  const isPrem = tier === 'premium';
  const tierName = isPrem ? 'Premium' : 'Standard';
  return (
    <Page name="svc-revision">
      <ScreenHeader label="Онлайн" />
      <div className="photo-hero">
        <img src={img(isPrem ? 'services/revision-premium.webp' : 'services/revision-standard.webp')} alt="" style={{ objectPosition: '50% 40%' }} />
      </div>
      <h1 className="h1 h1--34" style={{ marginTop: 24 }}>Ревизия гардероба</h1>
      <p className="lead" style={{ marginTop: 10 }}>Разбираем то, что уже есть в шкафу, и собираем из этого новый стиль.</p>

      <div className="tabs" role="group" aria-label="Тариф">
        <button type="button" className="tab" aria-pressed={!isPrem} onClick={() => setTier('standard')}>Standard</button>
        <button type="button" className="tab" aria-pressed={isPrem} onClick={() => setTier('premium')}>Premium</button>
      </div>

      <ol className="steps">
        {stepsFor(isPrem).map((s, i) => (
          <li key={s.title}>
            <span className="steps__n">{i + 1}</span>
            <span className="steps__body">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="steps__title">{s.title}</span>
                {s.plus && <span className="badge">Premium</span>}
              </span>
              {s.text && <span className="steps__text">{s.text}</span>}
            </span>
          </li>
        ))}
      </ol>

      <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="note-row"><Clock /><span>Презентация будет готова за <b>{isPrem ? '2–3 дня' : '1–2 дня'}</b></span></div>
        {isPrem && <div className="note-row"><Plus /><span>По желанию: подбор артикулов (+50 руб.)</span></div>}
      </div>
      <Spacer min={24} />
      <Cta>Записаться на {tierName}</Cta>
    </Page>
  );
}
