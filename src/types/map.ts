export interface Point {
  x: number;
  y: number;
}

export enum Biome {
  OCEAN = 'OCEAN',
  DEEP_OCEAN = 'DEEP_OCEAN',
  COAST = 'COAST',
  BEACH = 'BEACH',
  GRASSLAND = 'GRASSLAND',
  FOREST = 'FOREST',
  TROPICAL_FOREST = 'TROPICAL_FOREST',
  SHRUBLAND = 'SHRUBLAND',
  SAVANNA = 'SAVANNA',
  DESERT = 'DESERT',
  TUNDRA = 'TUNDRA',
  TAIGA = 'TAIGA',
  SNOW = 'SNOW',
  BARE = 'BARE',
  MOUNTAIN = 'MOUNTAIN',
}

export interface Cell {
  id: number;
  center: Point;
  vertices: Point[];
  neighbors: number[];
  height: number;
  moisture: number;
  biome: Biome;
  isOcean: boolean;
  isCoast: boolean;
  riverFlow: number;
}

export interface River {
  id: number;
  cells: number[];
  flow: number;
}

export type CityType = 'capital' | 'city' | 'town' | 'village';

export interface City {
  id: number;
  cellId: number;
  name: string;
  type: CityType;
  position: Point;
}

export interface RegionLabel {
  position: Point;
  name: string;
  labelType: 'sea' | 'region' | 'mountain' | 'forest';
}

export interface MapData {
  seed: string;
  width: number;
  height: number;
  cells: Cell[];
  rivers: River[];
  cities: City[];
  regionLabels: RegionLabel[];
}

export type MapStyle = 'fantasy' | 'topographic' | 'political';

export interface BiomeStyle {
  fill: string;
  stroke: string;
  label: string;
}
