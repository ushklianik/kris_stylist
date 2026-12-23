import { ArrowRight } from '../components/icons';
import { Page, Spacer } from '../components/ui';
import { useNav } from '../nav';
import WhiteTree from '../roulette/WhiteTree';
import { lookPhoto, useRoulette } from '../roulette/useRoulette';
import { canShareToStory, currentUser, shareLookToStory } from '../tg/telegram';
import { track } from '../analytics/track';
import { displayName } from '../../tgcloud/lib/display.js';

const GiftIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D3D6DB" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="8" width="18" height="4" />
    <path d="M12 8v13" />
    <path d="M19 12v9H5v-9" />
    <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
  </svg>
);

export const storyPhoto = (id: string) => new URL(import.meta.env.BASE_URL + `looks/story/${id}.jpg`, location.href).href;
export const storyText = (name: string) =>
  `Мой образ на Новый год — «${name}». Крути свой: t.me/kris_stylist_bot?startapp=roulette`;

export default function Result() {
  const { push } = useNav();
  const { result, saved, error, spin, retry } = useRoulette();
  const user = currentUser();
  const story = canShareToStory();
  if (!result) return <Page name="result" className="page--dark">{null}</Page>;
  return (
    <Page name="result" className="page--dark">
      <div className="kicker" style={{ paddingTop: 8 }}>Ваш образ на Новый год</div>
      <div className="result-photo ph rise">
        <img src={lookPhoto(result.lookId)} alt={result.name} />
        <div style={{ position: 'absolute', right: 14, top: 14 }}><WhiteTree /></div>
      </div>
      <div className="serif rise" style={{ marginTop: 22, fontSize: 30, lineHeight: 1.15, textAlign: 'center' }}>{result.name}</div>
      {user && (
        <div style={{ marginTop: 10, textAlign: 'center', fontSize: 12, letterSpacing: '0.08em', color: '#E3C9CD' }}>
          {`${displayName(user)} · Рулетка образа Крис`}
        </div>
      )}
      {error === 'save' && (
        <div className="alert" role="alert">
          <span>Не получилось сохранить, попробуйте ещё раз</span>
          <button type="button" onClick={retry}>Повторить</button>
        </div>
      )}
      <button type="button" className="gift-row" style={{ marginTop: 24 }} disabled={!saved} onClick={() => push('gift')}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <GiftIcon />
          <span>Подарок от Крис</span>
        </span>
        <ArrowRight />
      </button>
      <Spacer min={20} />
      <div style={{ display: 'grid', gridTemplateColumns: story ? 'repeat(2, minmax(0, 1fr))' : '1fr', gap: 10 }}>
        <button type="button" className="btn-line btn-sm" onClick={spin}>Перекрутить</button>
        {story && (
          <button type="button" className="btn-light btn-sm" onClick={() => {
              track('story-share');
              shareLookToStory(storyPhoto(result.lookId), storyText(result.name));
            }}>
            В сторис
          </button>
        )}
      </div>
      <div style={{ marginTop: 12, textAlign: 'center', fontSize: 12, color: '#C9A9AE' }}>Сохраняется только последний результат</div>
    </Page>
  );
}
