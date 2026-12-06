// Mirror-ball geometry: tiles on latitude rows, rotated around the vertical axis.
// Coordinates: x right, y down (screen), z toward the viewer.

export type Tile = { lat: number; lon: number; size: number; seed: number };

export type Projected = {
  x: number; y: number; w: number; h: number;
  visible: boolean;
  /** Lambert light from upper-left-front, 0..1. */
  shade: number;
  /** Quad corners in screen space (relative to the centre). */
  quad: [number, number][];
};

const LIGHT = (() => {
  const v = [-0.55, 0.6, 0.6]; // x right, y up, z to viewer
  const n = Math.hypot(...v);
  return v.map((c) => c / n);
})();

export function buildTiles(rows = 18): Tile[] {
  const tiles: Tile[] = [];
  const dLat = Math.PI / rows;
  let s = 1;
  for (let r = 0; r < rows; r++) {
    const lat = -Math.PI / 2 + dLat * (r + 0.5);
    const count = Math.max(4, Math.round(2 * rows * Math.cos(lat)));
    const dLon = (2 * Math.PI) / count;
    const offset = r % 2 ? dLon / 2 : 0;
    for (let i = 0; i < count; i++) {
      s = (s * 16807) % 2147483647;
      tiles.push({ lat, lon: offset + i * dLon, size: dLat, seed: s / 2147483647 });
    }
  }
  return tiles;
}

function point(lat: number, lon: number, r: number): [number, number, number] {
  return [r * Math.cos(lat) * Math.sin(lon), -r * Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

export function projectTile(t: Pick<Tile, 'lat' | 'lon' | 'size'>, rotation: number, r: number): Projected {
  const lon = t.lon + rotation;
  const cl = Math.cos(t.lat);
  const depth = cl * Math.cos(lon);
  const x = r * cl * Math.sin(lon);
  const y = -r * Math.sin(t.lat);
  const rowCount = Math.max(4, Math.round((2 * Math.PI) / t.size * cl));
  const dLon = (2 * Math.PI) / rowCount;
  const w = r * cl * dLon * Math.max(0, Math.cos(lon));
  const h = r * t.size * Math.max(0, Math.cos(t.lat));
  const n = [cl * Math.sin(lon), Math.sin(t.lat), depth];
  const shade = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
  const gap = 0.12;
  const hl = (t.size / 2) * (1 - gap);
  const hw = (dLon / 2) * (1 - gap);
  const quad = [
    point(t.lat + hl, lon - hw, r),
    point(t.lat + hl, lon + hw, r),
    point(t.lat - hl, lon + hw, r),
    point(t.lat - hl, lon - hw, r),
  ].map(([px, py]) => [px, py] as [number, number]);
  return { x, y, w, h, visible: depth > 0, shade, quad };
}
