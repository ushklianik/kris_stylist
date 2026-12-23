import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { clearedRatio } from './scratch';

const BRUSH = 28;
const REVEAL_AT = 0.5;

function paintFoil(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#D9DCE0';
  ctx.fillRect(0, 0, w, h);
  // 45° stripes, 5px wide, like the design's repeating gradient.
  ctx.strokeStyle = '#B9BDC3';
  ctx.lineWidth = 5;
  for (let x = -h; x < w + h; x += 10 * Math.SQRT2) {
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x + h, 0);
    ctx.stroke();
  }
}

/**
 * Content under a silver foil the user scratches off with a finger.
 * With `covered={false}` the content is shown without foil.
 */
export default function ScratchCard({
  covered,
  onRevealed,
  children,
}: {
  covered: boolean;
  onRevealed?: () => void;
  children: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [state, setState] = useState<'foil' | 'fading' | 'gone'>(covered ? 'foil' : 'gone');
  // Until the canvas is painted, CSS draws the foil; afterwards the CSS layer must go,
  // otherwise scratched pixels would show it instead of the prize.
  const [painted, setPainted] = useState(false);

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = c.getBoundingClientRect();
    c.width = Math.round(width * dpr);
    c.height = Math.round(height * dpr);
    ctx.scale(dpr, dpr);
    paintFoil(ctx, width, height);
    setPainted(true);
  }, []);

  const reveal = useCallback(() => {
    setState((s) => (s === 'foil' ? 'fading' : s));
  }, []);

  useEffect(() => {
    if (state !== 'fading') return;
    onRevealed?.();
    const t = setTimeout(() => setState('gone'), 450);
    return () => clearTimeout(t);
  }, [state, onRevealed]);

  const check = () => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx || !c.width || !c.height) return;
    if (clearedRatio(ctx.getImageData(0, 0, c.width, c.height).data) >= REVEAL_AT) reveal();
  };

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const r = c.getBoundingClientRect();
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = BRUSH;
    ctx.beginPath();
    const from = last.current ?? p;
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(p.x + 0.01, p.y);
    ctx.stroke();
    last.current = p;
  };

  return (
    <div className="scratch">
      {children}
      {state !== 'gone' && (
        <canvas
          ref={canvas}
          data-testid="foil"
          className={'scratch__foil' + (painted ? ' scratch__foil--painted' : '') + (state === 'fading' ? ' scratch__foil--fading' : '')}
          role="button"
          tabIndex={0}
          aria-label="Сотрите фольгу, чтобы открыть подарок"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            last.current = null;
            scratch(e);
          }}
          onPointerMove={(e) => {
            if (e.buttons || e.pointerType === 'touch') scratch(e);
          }}
          onPointerUp={() => {
            last.current = null;
            check();
          }}
          onPointerCancel={() => {
            last.current = null;
            check();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              reveal();
            }
          }}
        />
      )}
    </div>
  );
}
