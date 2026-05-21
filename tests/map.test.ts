import { describe, it, expect } from 'vitest';
import { generateMap } from '../src/lib/mapGenerator';

describe('generateMap', () => {
  it('generates a valid MapData structure', async () => {
    const map = await generateMap('test-seed', 600, 400);
    expect(map).toBeDefined();
    expect(map.seed).toBe('test-seed');
    expect(map.width).toBe(600);
    expect(map.height).toBe(400);
  });

  it('generates cells', async () => {
    const map = await generateMap('cells-test', 400, 300);
    expect(Array.isArray(map.cells)).toBe(true);
    expect(map.cells.length).toBeGreaterThan(10);
  });

  it('all cells have required fields', async () => {
    const map = await generateMap('fields-test', 400, 300);
    for (const cell of map.cells.slice(0, 10)) {
      expect(typeof cell.id).toBe('number');
      expect(typeof cell.height).toBe('number');
      expect(typeof cell.moisture).toBe('number');
      expect(typeof cell.isOcean).toBe('boolean');
      expect(typeof cell.biome).toBe('string');
      expect(cell.height).toBeGreaterThanOrEqual(0);
      expect(cell.height).toBeLessThanOrEqual(1);
      expect(cell.moisture).toBeGreaterThanOrEqual(0);
      expect(cell.moisture).toBeLessThanOrEqual(1);
    }
  });

  it('generates rivers array', async () => {
    const map = await generateMap('rivers-test', 600, 400);
    expect(Array.isArray(map.rivers)).toBe(true);
  });

  it('generates cities array', async () => {
    const map = await generateMap('cities-test', 600, 400);
    expect(Array.isArray(map.cities)).toBe(true);
  });

  it('cities have valid names and positions', async () => {
    const map = await generateMap('city-fields', 600, 400);
    for (const city of map.cities) {
      expect(typeof city.name).toBe('string');
      expect(city.name.length).toBeGreaterThan(0);
      expect(['capital', 'city', 'town', 'village']).toContain(city.type);
      expect(typeof city.position.x).toBe('number');
      expect(typeof city.position.y).toBe('number');
    }
  });

  it('is deterministic — same seed yields same cell count', async () => {
    const map1 = await generateMap('same', 500, 350);
    const map2 = await generateMap('same', 500, 350);
    expect(map1.cells.length).toBe(map2.cells.length);
    expect(map1.cities.length).toBe(map2.cities.length);
  });

  it('different seeds produce different worlds', async () => {
    const map1 = await generateMap('world-a', 500, 350);
    const map2 = await generateMap('world-b', 500, 350);
    const h1 = map1.cells.slice(0, 5).map(c => c.height);
    const h2 = map2.cells.slice(0, 5).map(c => c.height);
    expect(h1).not.toEqual(h2);
  });

  it('has at least some ocean and some land cells', async () => {
    const map = await generateMap('balance-test', 600, 400);
    const oceanCount = map.cells.filter(c => c.isOcean).length;
    const landCount = map.cells.filter(c => !c.isOcean).length;
    expect(oceanCount).toBeGreaterThan(0);
    expect(landCount).toBeGreaterThan(0);
  });
}, 30000);
