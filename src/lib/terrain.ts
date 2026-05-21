import { Cell, Point } from '../types/map';
import { PerlinNoise } from './noise';

export function computeIslandMask(point: Point, width: number, height: number): number {
  const cx = width / 2;
  const cy = height / 2;
  const dx = (point.x - cx) / (width * 0.5);
  const dy = (point.y - cy) / (height * 0.5);
  const dist = Math.sqrt(dx * dx + dy * dy);
  return Math.max(0, 1 - dist * 1.1);
}

export function computeHeights(
  cells: Cell[],
  heightNoise: PerlinNoise,
  moistureNoise: PerlinNoise,
  width: number,
  height: number,
  scale = 3.5
): void {
  for (const cell of cells) {
    const nx = cell.center.x / width;
    const ny = cell.center.y / height;

    const raw = heightNoise.fbm(nx * scale, ny * scale, 6, 2.0, 0.5);
    const normalized = (raw + 1) * 0.5;
    const mask = computeIslandMask(cell.center, width, height);
    cell.height = Math.max(0, Math.min(1, normalized * mask * 1.2));

    const mRaw = moistureNoise.fbm(nx * scale * 0.8, ny * scale * 0.8, 4, 2.0, 0.5);
    cell.moisture = Math.max(0, Math.min(1, (mRaw + 1) * 0.5));
  }
}

export function redistributeHeights(cells: Cell[]): void {
  const land = cells.filter(c => c.height >= 0.4);
  land.sort((a, b) => a.height - b.height);
  land.forEach((cell, i) => {
    cell.height = 0.4 + (i / land.length) * 0.6;
  });
}
