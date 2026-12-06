import { describe, expect, it } from 'vitest';
import { buildTiles, projectTile } from '../src/roulette/ballGeometry';

describe('disco ball geometry', () => {
  it('builds rows with fewer tiles near the poles', () => {
    const tiles = buildTiles(18);
    const perRow = new Map<number, number>();
    for (const t of tiles) perRow.set(t.lat, (perRow.get(t.lat) ?? 0) + 1);
    const rows = [...perRow.entries()].sort((a, b) => a[0] - b[0]);
    expect(rows.length).toBe(18);
    const equator = Math.max(...rows.map((r) => r[1]));
    expect(rows[0][1]).toBeLessThan(equator);
    expect(rows[rows.length - 1][1]).toBeLessThan(equator);
  });

  it('a tile facing the viewer is visible at the centre', () => {
    const p = projectTile({ lat: 0, lon: 0, size: 0.2 }, 0, 100);
    expect(p.visible).toBe(true);
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(0);
  });

  it('the same tile is hidden after half a turn', () => {
    expect(projectTile({ lat: 0, lon: 0, size: 0.2 }, Math.PI, 100).visible).toBe(false);
  });

  it('rotation moves the tile along its longitude', () => {
    const t = { lat: 0.3, lon: 0, size: 0.2 };
    const a = projectTile(t, 0, 100);
    const b = projectTile(t, 0.1, 100);
    expect(b.x).toBeGreaterThan(a.x);
    expect(b.y).toBeCloseTo(a.y);
    expect(b.w).toBeLessThan(a.w);
  });

  it('upper-left tiles are lit brighter than lower-right ones', () => {
    const ul = projectTile({ lat: 0.5, lon: -0.5, size: 0.2 }, 0, 100);
    const lr = projectTile({ lat: -0.5, lon: 0.5, size: 0.2 }, 0, 100);
    expect(ul.shade).toBeGreaterThan(lr.shade);
  });
});
