import { Biome, BiomeStyle } from '../types/map';

export function classifyBiome(height: number, moisture: number): Biome {
  if (height < 0.25) return Biome.DEEP_OCEAN;
  if (height < 0.4) return Biome.OCEAN;
  if (height < 0.42) return Biome.COAST;
  if (height < 0.45) return Biome.BEACH;

  if (height > 0.85) return Biome.SNOW;
  if (height > 0.75) return Biome.MOUNTAIN;
  if (height > 0.65) {
    if (moisture > 0.5) return Biome.TAIGA;
    return Biome.BARE;
  }

  if (height > 0.55) {
    if (moisture > 0.66) return Biome.TAIGA;
    if (moisture > 0.33) return Biome.SHRUBLAND;
    return Biome.TUNDRA;
  }

  if (moisture > 0.75) return Biome.TROPICAL_FOREST;
  if (moisture > 0.5) return Biome.FOREST;
  if (moisture > 0.3) return Biome.GRASSLAND;
  if (moisture > 0.15) return Biome.SAVANNA;
  return Biome.DESERT;
}

export const BIOME_STYLES: Record<Biome, BiomeStyle> = {
  [Biome.DEEP_OCEAN]: { fill: '#1a4a7a', stroke: '#153e6b', label: 'Deep Ocean' },
  [Biome.OCEAN]: { fill: '#2268a2', stroke: '#1e5a8c', label: 'Ocean' },
  [Biome.COAST]: { fill: '#3480bf', stroke: '#2a6aa0', label: 'Coastal Waters' },
  [Biome.BEACH]: { fill: '#e8d5a3', stroke: '#d4bc85', label: 'Beach' },
  [Biome.GRASSLAND]: { fill: '#88c057', stroke: '#72a845', label: 'Grassland' },
  [Biome.FOREST]: { fill: '#2d6a2d', stroke: '#245524', label: 'Forest' },
  [Biome.TROPICAL_FOREST]: { fill: '#1a6b1a', stroke: '#145514', label: 'Tropical Forest' },
  [Biome.SHRUBLAND]: { fill: '#8ca86a', stroke: '#768f55', label: 'Shrubland' },
  [Biome.SAVANNA]: { fill: '#c4b562', stroke: '#a89a4d', label: 'Savanna' },
  [Biome.DESERT]: { fill: '#d9c080', stroke: '#c4a85c', label: 'Desert' },
  [Biome.TUNDRA]: { fill: '#b5c8b5', stroke: '#9aad9a', label: 'Tundra' },
  [Biome.TAIGA]: { fill: '#4a7a5a', stroke: '#3a6248', label: 'Taiga' },
  [Biome.SNOW]: { fill: '#f0f0f0', stroke: '#d8d8d8', label: 'Snow' },
  [Biome.BARE]: { fill: '#9a9a8a', stroke: '#7a7a6a', label: 'Bare Rock' },
  [Biome.MOUNTAIN]: { fill: '#8a8a7a', stroke: '#6a6a5a', label: 'Mountains' },
};

export function isOceanBiome(biome: Biome): boolean {
  return biome === Biome.OCEAN || biome === Biome.DEEP_OCEAN || biome === Biome.COAST;
}

export function isLandBiome(biome: Biome): boolean {
  return !isOceanBiome(biome);
}

export function getFantasyBiomeStyle(biome: Biome): BiomeStyle {
  return BIOME_STYLES[biome] ?? BIOME_STYLES[Biome.GRASSLAND];
}
