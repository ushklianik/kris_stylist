import { useEffect, useRef } from 'react';
import { buildTiles, projectTile } from './ballGeometry';

type Props = {
  /** Canvas box in CSS px. */
  width: number;
  height: number;
  /** Ball radius and centre in CSS px. */
  r: number;
  cx?: number;
  cy?: number;
  /** Idle speed, rad/s. */
  speed?: number;
  /** Fast start that slows down to `speed` over `burstMs`. */
  burst?: boolean;
  burstMs?: number;
  /** Number of sparkle stars around the ball. */
  stars?: number;
};

const TINTS: [number, number, number][] = [
  [251, 227, 234], // pink
  [230, 226, 250], // lavender
  [247, 238, 216], // champagne
];

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, alpha: number) {
  if (alpha <= 0.01) return;
  const t = size * 0.09;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + t, y - t);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x + t, y + t);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - t, y + t);
  ctx.lineTo(x - size, y);
  ctx.lineTo(x - t, y - t);
  ctx.closePath();
  ctx.fill();
  const g = ctx.createRadialGradient(x, y, 0, x, y, size * 0.6);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export default function DiscoBall({ width, height, r, cx = width / 2, cy = height / 2, speed = 0.35, burst = false, burstMs = 2400, stars = 14 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const tiles = buildTiles(Math.max(12, Math.round(r / 5)));
    const rand = rng(7);
    const glints = Array.from({ length: stars }, (_, i) => {
      const onBall = i < Math.ceil(stars / 2);
      const a = rand() * Math.PI * 2;
      const d = onBall ? Math.sqrt(rand()) * r * 0.8 : r * (1.15 + rand() * 0.6);
      return {
        x: cx + Math.cos(a) * d,
        y: cy + Math.sin(a) * d * (onBall ? 1 : 0.8),
        size: onBall ? r * (0.1 + rand() * 0.16) : 2 + rand() * 3,
        period: 2200 + rand() * 1400,
        phase: rand() * 3000,
      };
    }).filter((g) => g.x > 4 && g.x < width - 4 && g.y > 4 && g.y < height - 4);

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const shadow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    shadow.addColorStop(0.6, 'rgba(0,0,0,0)');
    shadow.addColorStop(1, 'rgba(58,10,22,0.28)');
    const spec = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.46, 0, cx - r * 0.34, cy - r * 0.46, r * 0.56);
    spec.addColorStop(0, 'rgba(255,255,255,0.85)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');

    let rotation = 0;
    let last = performance.now();
    const start = last;
    let raf = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let v = speed;
      if (burst) {
        const k = Math.min(1, (now - start) / burstMs);
        v = speed + (9 - speed) * (1 - k) * (1 - k);
      }
      rotation += v * dt;

      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = '#D3D6DB';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, cy - r);
      ctx.stroke();

      ctx.fillStyle = '#8E939B';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      for (const t of tiles) {
        const p = projectTile(t, rotation, r);
        if (!p.visible) continue;
        let lum = 0.42 + 0.58 * p.shade + (t.seed - 0.5) * 0.22;
        // A tile catching the light flashes white for a moment.
        const flash = Math.max(0, Math.sin(rotation * 3 + t.seed * 40)) ** 40 * p.shade;
        lum = Math.min(1, lum + flash);
        let rgb: [number, number, number];
        if (t.seed < 0.12) {
          const tint = TINTS[Math.floor(t.seed * 25) % 3];
          rgb = tint.map((c) => Math.round(c * (0.55 + 0.45 * lum))) as [number, number, number];
        } else {
          const g = Math.round(150 + 105 * lum);
          rgb = [g - 3, g - 3, Math.min(255, g + 2)];
        }
        ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
        ctx.beginPath();
        ctx.moveTo(cx + p.quad[0][0], cy + p.quad[0][1]);
        for (let i = 1; i < 4; i++) ctx.lineTo(cx + p.quad[i][0], cy + p.quad[i][1]);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = spec;
      ctx.fill();

      if (!reduced) {
        for (const g of glints) {
          const ph = ((now + g.phase) % g.period) / g.period;
          const a = ph < 0.15 ? ph / 0.15 : ph < 0.35 ? 1 - (ph - 0.15) / 0.2 : 0;
          star(ctx, g.x, g.y, g.size, a);
        }
        raf = requestAnimationFrame(draw);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [width, height, r, cx, cy, speed, burst, burstMs, stars]);

  return <canvas ref={ref} style={{ width, height, display: 'block' }} aria-hidden="true" />;
}
