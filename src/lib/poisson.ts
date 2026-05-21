import { Point } from '../types/map';
import { SeededRandom } from './noise';

export function poissonDiscSample(
  width: number,
  height: number,
  minDist: number,
  rng: SeededRandom,
  maxAttempts = 30
): Point[] {
  const cellSize = minDist / Math.SQRT2;
  const gridW = Math.ceil(width / cellSize);
  const gridH = Math.ceil(height / cellSize);
  const grid: (Point | null)[] = new Array(gridW * gridH).fill(null);
  const active: Point[] = [];
  const result: Point[] = [];

  const gridIndex = (p: Point) =>
    Math.floor(p.x / cellSize) + Math.floor(p.y / cellSize) * gridW;

  const addPoint = (p: Point) => {
    grid[gridIndex(p)] = p;
    active.push(p);
    result.push(p);
  };

  const isValid = (p: Point): boolean => {
    if (p.x < 0 || p.x >= width || p.y < 0 || p.y >= height) return false;
    const gx = Math.floor(p.x / cellSize);
    const gy = Math.floor(p.y / cellSize);
    const x0 = Math.max(0, gx - 2);
    const x1 = Math.min(gridW - 1, gx + 2);
    const y0 = Math.max(0, gy - 2);
    const y1 = Math.min(gridH - 1, gy + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const neighbor = grid[x + y * gridW];
        if (neighbor) {
          const dx = neighbor.x - p.x;
          const dy = neighbor.y - p.y;
          if (dx * dx + dy * dy < minDist * minDist) return false;
        }
      }
    }
    return true;
  };

  addPoint({ x: rng.between(0, width), y: rng.between(0, height) });

  while (active.length > 0) {
    const idx = Math.floor(rng.next() * active.length);
    const base = active[idx];
    let found = false;
    for (let i = 0; i < maxAttempts; i++) {
      const angle = rng.next() * Math.PI * 2;
      const radius = minDist * (1 + rng.next());
      const candidate: Point = {
        x: base.x + Math.cos(angle) * radius,
        y: base.y + Math.sin(angle) * radius,
      };
      if (isValid(candidate)) {
        addPoint(candidate);
        found = true;
        break;
      }
    }
    if (!found) {
      active.splice(idx, 1);
    }
  }

  return result;
}
