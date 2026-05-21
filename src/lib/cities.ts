import { Cell, City, CityType } from '../types/map';
import { SeededRandom } from './noise';
import { generateCityName } from './naming';

function scoreCellForCity(cell: Cell, cells: Cell[]): number {
  if (cell.isOcean) return -1;
  if (cell.height > 0.8) return -1;

  let score = 0;

  if (cell.isCoast) score += 30;
  if (cell.riverFlow > 0) score += cell.riverFlow * 15;
  if (cell.height > 0.45 && cell.height < 0.65) score += 20;
  if (cell.moisture > 0.4 && cell.moisture < 0.8) score += 15;

  const coastNeighbors = cell.neighbors.filter(id => cells[id]?.isCoast).length;
  score += coastNeighbors * 5;

  return score;
}

export function placeCities(cells: Cell[], rng: SeededRandom, count = 10): City[] {
  const scored = cells
    .map(cell => ({ cell, score: scoreCellForCity(cell, cells) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  const cities: City[] = [];
  const minDistance = 80;

  for (const { cell } of scored) {
    if (cities.length >= count) break;

    const tooClose = cities.some(c => {
      const dc = cells[c.cellId];
      if (!dc) return false;
      const dx = dc.center.x - cell.center.x;
      const dy = dc.center.y - cell.center.y;
      return Math.sqrt(dx * dx + dy * dy) < minDistance;
    });

    if (!tooClose) {
      let type: CityType;
      if (cities.length === 0) type = 'capital';
      else if (cities.length < 3) type = 'city';
      else if (cities.length < 7) type = 'town';
      else type = 'village';

      cities.push({
        id: cities.length,
        cellId: cell.id,
        name: generateCityName(rng),
        type,
        position: { ...cell.center },
      });
    }
  }

  return cities;
}
