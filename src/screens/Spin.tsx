import { useEffect, useMemo, useState } from 'react';
import { Page, Spacer } from '../components/ui';
import DiscoBall from '../roulette/DiscoBall';
import { LOOKS } from '../../tgcloud/lib/looks.js';
import { lookPhoto, rouletteDeps, useRoulette } from '../roulette/useRoulette';

/** A reel of look photos that slows down and stops on the picked one. */
function Reel({ targetId }: { targetId: string | null }) {
  const order = useMemo(() => {
    const others = LOOKS.map((l) => l.id).filter((id) => id !== targetId);
    for (let i = others.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [others[i], others[j]] = [others[j], others[i]];
    }
    return targetId ? [...others.slice(0, 9), targetId] : others.slice(0, 10);
  }, [targetId]);
  const [i, setI] = useState(0);

  useEffect(() => {
    const total = Math.max(800, rouletteDeps.minSpinMs - 200);
    const steps = order.length - 1;
    // Ease-out: step k happens at total * (1 - (1 - k/steps)^2).
    const timers = Array.from({ length: steps }, (_, k) =>
      setTimeout(() => setI(k + 1), total * (1 - (1 - (k + 1) / steps) ** 2)),
    );
    return () => timers.forEach(clearTimeout);
  }, [order]);

  const at = (k: number) => order[(k + order.length) % order.length];
  const moving = i < order.length - 1;
  return (
    <div className="reel">
      <div className="reel__card reel__side ph"><img src={lookPhoto(at(i - 1))} alt="" /></div>
      <div className={'reel__card reel__main ph' + (moving ? ' reel__main--moving' : '')}>
        <img src={lookPhoto(at(i))} alt="" />
      </div>
      <div className="reel__card reel__side ph"><img src={lookPhoto(at(i + 1))} alt="" /></div>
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
