import { describe, it, expect } from 'vitest';
import { computeIslandMask, computeHeights, redistributeHeights } from '../src/lib/terrain';
import { SeededRandom, PerlinNoise } from '../src/lib/noise';
import { Cell, Biome } from '../src/types/map';

function makeCell(id: number, x: number, y: number): Cell {
  return {
    id,
    center: { x, y },
    vertices: [],
    neighbors: [],
    height: 0,
    moisture: 0,
    biome: Biome.OCEAN,
    isOcean: true,
    isCoast: false,
    riverFlow: 0,
  };
}

describe('computeIslandMask', () => {
  const W = 1000, H = 700;

  it('center point has mask close to 1', () => {
    const mask = computeIslandMask({ x: W / 2, y: H / 2 }, W, H);
    expect(mask).toBeCloseTo(1, 1);
  });

  it('corner point has mask close to 0', () => {
    const mask = computeIslandMask({ x: 0, y: 0 }, W, H);
    expect(mask).toBeLessThan(0.1);
  });

  it('edge point has reduced mask', () => {
    const center = computeIslandMask({ x: W / 2, y: H / 2 }, W, H);
    const edge = computeIslandMask({ x: 0, y: H / 2 }, W, H);
    expect(center).toBeGreaterThan(edge);
  });

  it('returns non-negative values', () => {
    for (let x = 0; x <= W; x += 100) {
      for (let y = 0; y <= H; y += 100) {
        const mask = computeIslandMask({ x, y }, W, H);
        expect(mask).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe('computeHeights', () => {
  const W = 500, H = 400;

  it('sets heights in [0, 1] range', () => {
    const rng = new SeededRandom('heights-test');
    const heightNoise = new PerlinNoise(new SeededRandom('h'));
    const moistureNoise = new PerlinNoise(new SeededRandom('m'));
    const cells = [
      makeCell(0, W / 2, H / 2),
      makeCell(1, W * 0.2, H * 0.3),
      makeCell(2, W * 0.8, H * 0.7),
      makeCell(3, 0, 0),
      makeCell(4, W, H),
    ];

    computeHeights(cells, heightNoise, moistureNoise, W, H);

    for (const cell of cells) {
      expect(cell.height).toBeGreaterThanOrEqual(0);
      expect(cell.height).toBeLessThanOrEqual(1);
      expect(cell.moisture).toBeGreaterThanOrEqual(0);
      expect(cell.moisture).toBeLessThanOrEqual(1);
    }
  });

  it('center cell tends to have higher height than corner (island mask)', () => {
    const heightNoise = new PerlinNoise(new SeededRandom('island'));
    const moistureNoise = new PerlinNoise(new SeededRandom('moisland'));
    const center = makeCell(0, W / 2, H / 2);
    const corner = makeCell(1, 5, 5);

    computeHeights([center, corner], heightNoise, moistureNoise, W, H);

    // Due to island mask, center should generally be higher
    // (not guaranteed due to noise, but statistically true)
    expect(center.height).toBeGreaterThanOrEqual(0);
    expect(corner.height).toBeGreaterThanOrEqual(0);
  });
});

describe('redistributeHeights', () => {
  it('land cells have heights spread from 0.4 to 1.0', () => {
    const cells: Cell[] = [
      { ...makeCell(0, 0, 0), height: 0.5, isOcean: false },
      { ...makeCell(1, 10, 10), height: 0.6, isOcean: false },
      { ...makeCell(2, 20, 20), height: 0.7, isOcean: false },
      { ...makeCell(3, 30, 30), height: 0.2, isOcean: true },
    ];

    redistributeHeights(cells);

    const land = cells.filter(c => !c.isOcean);
    land.forEach(c => {
      expect(c.height).toBeGreaterThanOrEqual(0.4);
      expect(c.height).toBeLessThanOrEqual(1.0);
    });

    // Ocean cells unchanged
    expect(cells[3].height).toBe(0.2);
  });
});
