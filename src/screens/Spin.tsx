import { useEffect, useState } from 'react';
import { Page, Spacer } from '../components/ui';
import DiscoBall from '../roulette/DiscoBall';
import { lookPhoto, rouletteDeps, useRoulette } from '../roulette/useRoulette';

const CARDS = 14;
const TARGET = CARDS - 3; // leaves face-down cards visible on both sides at the stop
const W = 176;
const GAP = 16;
const offset = (k: number) => -(k * (W + GAP) + W / 2);

/** Back of a card: the look stays a secret until the reel stops. */
const CardBack = () => (
  <div className="reel__back" aria-hidden="true">
    <span>?</span>
  </div>
);

/**
 * One continuous strip of face-down cards that glides and slows down
 * (a single compositor transition, so it stays smooth), then the card
 * under the frame turns over to show the picked look.
 */
function Reel({ targetId }: { targetId: string | null }) {
  const [phase, setPhase] = useState<'start' | 'moving' | 'stopped'>('start');
  const total = Math.max(800, rouletteDeps.minSpinMs - 900);

  useEffect(() => {
    setPhase('start');
    let raf2 = 0;
    // Two frames so the start position is painted before the transition begins.
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setPhase('moving'));
    });
    const stop = setTimeout(() => setPhase('stopped'), total);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(stop);
    };
  }, [targetId, total]);

  const k = phase === 'start' ? 0 : TARGET;
  const open = phase === 'stopped' && targetId !== null;
  return (
    <div className="reel">
      <div
        className="reel__track"
        style={{
          transform: `translate3d(${offset(k)}px, 0, 0)`,
          transition: phase === 'start' ? 'none' : `transform ${total}ms cubic-bezier(0.25, 0.8, 0.3, 1)`,
        }}
      >
        {Array.from({ length: CARDS }, (_, i) => (
          <div key={i} className={'reel__card ph' + (i === TARGET && open ? ' reel__card--open' : '')}>
            {i === TARGET && open ? <img src={lookPhoto(targetId)} alt="" /> : <CardBack />}
          </div>
        ))}
      </div>
      <div className="reel__frame" aria-hidden="true" />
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
