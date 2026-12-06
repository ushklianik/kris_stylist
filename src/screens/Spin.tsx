import { useEffect, useState } from 'react';
import { Page, Spacer } from '../components/ui';
import DiscoBall from '../roulette/DiscoBall';
import { lookPhoto, rouletteDeps, useRoulette } from '../roulette/useRoulette';

const STEPS = 10;

/** Back of a card: the look stays a secret until the reel stops. */
const CardBack = () => (
  <div className="reel__back" aria-hidden="true">
    <span>?</span>
  </div>
);

/**
 * A reel of face-down cards that slows down; only the card it stops on
 * turns over to show the picked look.
 */
function Reel({ targetId }: { targetId: string | null }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    setI(0);
    const total = Math.max(800, rouletteDeps.minSpinMs - 900);
    // Ease-out: step k happens at total * (1 - (1 - k/steps)^2).
    const timers = Array.from({ length: STEPS }, (_, k) =>
      setTimeout(() => setI(k + 1), total * (1 - (1 - (k + 1) / STEPS) ** 2)),
    );
    return () => timers.forEach(clearTimeout);
  }, [targetId]);

  const stopped = i >= STEPS && targetId !== null;
  return (
    <div className="reel">
      <div className="reel__card reel__side ph"><CardBack /></div>
      <div key={i} className={'reel__card reel__main ph' + (stopped ? ' reel__main--open' : ' reel__main--moving')}>
        {stopped ? <img src={lookPhoto(targetId)} alt="" /> : <CardBack />}
      </div>
      <div className="reel__card reel__side ph"><CardBack /></div>
    </div>
  );
}

export default function Spin() {
  const { pending } = useRoulette();
  return (
    <Page name="spin" className="page--dark">
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: -20 }}>
        <DiscoBall width={180} height={131} r={36} cx={90} cy={66} speed={0.8} burst stars={10} />
      </div>
      <div className="kicker" style={{ marginTop: 8 }}>Секунду</div>
      <h1 className="serif" style={{ marginTop: 12, fontSize: 32, lineHeight: 1.15, textAlign: 'center' }}>
        Подбираем<br />твой образ
      </h1>
      <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', marginInline: -24 }}>
        <div style={{ width: 1, height: 28, background: 'var(--ivory)' }} />
        <div style={{ marginTop: 12, width: '100%' }}>
          <Reel targetId={pending?.id ?? null} />
        </div>
        <div style={{ marginTop: 12, width: 1, height: 28, background: 'var(--ivory)' }} />
      </div>
      <Spacer min={24} />
      <button type="button" className="btn-line" disabled>Крутится…</button>
    </Page>
  );
}
