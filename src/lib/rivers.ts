import { Cell, River } from '../types/map';

export function computeRivers(cells: Cell[], riverCount = 12): River[] {
  const landCells = cells.filter(c => !c.isOcean && c.height > 0.65);
  const oceanCells = new Set(cells.filter(c => c.isOcean).map(c => c.id));

  if (landCells.length === 0) return [];

  landCells.sort((a, b) => b.height - a.height);
  const rivers: River[] = [];
  const usedSources = new Set<number>();

  for (let i = 0; i < Math.min(riverCount * 3, landCells.length) && rivers.length < riverCount; i++) {
    const source = landCells[i];
    if (usedSources.has(source.id)) continue;

    const path = traceRiver(source, cells, oceanCells);
    if (path.length > 3) {
      rivers.push({ id: rivers.length, cells: path, flow: path.length });
      path.forEach(id => {
        usedSources.add(id);
        const cell = cells[id];
        if (cell) cell.riverFlow += 1;
      });
    }
  }

  return rivers;
}

function traceRiver(start: Cell, cells: Cell[], oceanCells: Set<number>): number[] {
  const path: number[] = [start.id];
  const visited = new Set<number>([start.id]);
  let current = start;
  const maxSteps = 200;

  for (let step = 0; step < maxSteps; step++) {
    if (oceanCells.has(current.id)) break;

    let lowestNeighbor: Cell | null = null;
    let lowestHeight = current.height;

    for (const neighborId of current.neighbors) {
      const neighbor = cells[neighborId];
      if (!neighbor || visited.has(neighbor.id)) continue;
      if (neighbor.height < lowestHeight) {
        lowestHeight = neighbor.height;
        lowestNeighbor = neighbor;
      }
    }

    if (!lowestNeighbor) break;

    path.push(lowestNeighbor.id);
    visited.add(lowestNeighbor.id);
    current = lowestNeighbor;

    if (oceanCells.has(lowestNeighbor.id)) break;
  }

  return path;
}
