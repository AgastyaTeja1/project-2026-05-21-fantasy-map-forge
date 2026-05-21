import { Cell, MapData, Point, RegionLabel } from '../types/map';
import { SeededRandom, PerlinNoise } from './noise';
import { poissonDiscSample } from './poisson';
import { computeHeights } from './terrain';
import { classifyBiome, isOceanBiome } from './biomes';
import { computeRivers } from './rivers';
import { placeCities } from './cities';
import { generateName } from './naming';

async function buildVoronoiCells(
  points: Point[],
  width: number,
  height: number
): Promise<Array<{ vertices: Point[]; neighbors: number[] }>> {
  const { Delaunay } = await import('d3-delaunay');

  const flat = new Float64Array(points.length * 2);
  for (let i = 0; i < points.length; i++) {
    flat[i * 2] = points[i].x;
    flat[i * 2 + 1] = points[i].y;
  }

  const delaunay = new Delaunay(flat);
  const voronoi = delaunay.voronoi([0, 0, width, height]);

  return points.map((_, i) => {
    const poly = voronoi.cellPolygon(i);
    const vertices: Point[] = [];
    if (poly) {
      for (let j = 0; j < poly.length - 2; j += 2) {
        vertices.push({ x: poly[j], y: poly[j + 1] });
      }
    }
    const neighbors: number[] = Array.from(delaunay.neighbors(i));
    return { vertices, neighbors };
  });
}

export async function generateMap(seed: string, width: number, height: number): Promise<MapData> {
  const rng = new SeededRandom(seed);
  const heightRng = new SeededRandom(seed + '_h');
  const moistureRng = new SeededRandom(seed + '_m');

  const heightNoise = new PerlinNoise(heightRng);
  const moistureNoise = new PerlinNoise(moistureRng);

  const minDist = Math.min(width, height) / 38;
  const points = poissonDiscSample(width, height, minDist, rng);

  const voronoiData = await buildVoronoiCells(points, width, height);

  const cells: Cell[] = points.map((p, i) => ({
    id: i,
    center: p,
    vertices: voronoiData[i].vertices,
    neighbors: voronoiData[i].neighbors,
    height: 0,
    moisture: 0,
    biome: 'OCEAN' as never,
    isOcean: false,
    isCoast: false,
    riverFlow: 0,
  }));

  computeHeights(cells, heightNoise, moistureNoise, width, height);

  for (const cell of cells) {
    cell.biome = classifyBiome(cell.height, cell.moisture);
    cell.isOcean = isOceanBiome(cell.biome);
  }

  for (const cell of cells) {
    if (!cell.isOcean) {
      cell.isCoast = cell.neighbors.some(id => cells[id]?.isOcean ?? false);
    }
  }

  const rivers = computeRivers(cells, 14);

  const cityRng = new SeededRandom(seed + '_cities');
  const cities = placeCities(cells, cityRng, 12);

  const labelRng = new SeededRandom(seed + '_labels');
  const regionLabels: RegionLabel[] = [];

  const oceanCells = cells.filter(c => c.isOcean);
  if (oceanCells.length > 0) {
    const avgX = oceanCells.reduce((s, c) => s + c.center.x, 0) / oceanCells.length;
    const avgY = oceanCells.reduce((s, c) => s + c.center.y, 0) / oceanCells.length;
    regionLabels.push({
      position: { x: avgX, y: avgY },
      name: generateName(labelRng, 'sea'),
      labelType: 'sea',
    });
  }

  const landCells = cells.filter(c => !c.isOcean && c.height < 0.65);
  const mountainCells = cells.filter(c => c.height > 0.75);

  if (landCells.length > 10) {
    const lc = landCells[Math.floor(landCells.length * 0.4)];
    regionLabels.push({
      position: { x: lc.center.x, y: lc.center.y - 30 },
      name: generateName(labelRng, 'region'),
      labelType: 'region',
    });
  }
  if (mountainCells.length > 3) {
    const mc = mountainCells[Math.floor(mountainCells.length / 2)];
    regionLabels.push({
      position: { x: mc.center.x, y: mc.center.y },
      name: generateName(labelRng, 'mountain'),
      labelType: 'mountain',
    });
  }

  return { seed, width, height, cells, rivers, cities, regionLabels };
}
