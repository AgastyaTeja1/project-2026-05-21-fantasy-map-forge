import { describe, it, expect } from 'vitest';
import { classifyBiome, isOceanBiome, isLandBiome, getFantasyBiomeStyle, BIOME_STYLES } from '../src/lib/biomes';
import { Biome } from '../src/types/map';

describe('classifyBiome', () => {
  it('classifies deep water correctly', () => {
    expect(classifyBiome(0.1, 0.5)).toBe(Biome.DEEP_OCEAN);
    expect(classifyBiome(0.2, 0.5)).toBe(Biome.DEEP_OCEAN);
  });

  it('classifies shallow water correctly', () => {
    expect(classifyBiome(0.3, 0.5)).toBe(Biome.OCEAN);
    expect(classifyBiome(0.35, 0.5)).toBe(Biome.OCEAN);
  });

  it('classifies beach at low elevation', () => {
    expect(classifyBiome(0.43, 0.3)).toBe(Biome.BEACH);
  });

  it('classifies snow at high elevation', () => {
    expect(classifyBiome(0.9, 0.5)).toBe(Biome.SNOW);
    expect(classifyBiome(0.95, 0.2)).toBe(Biome.SNOW);
  });

  it('classifies mountains at very high elevation', () => {
    expect(classifyBiome(0.8, 0.5)).toBe(Biome.MOUNTAIN);
  });

  it('classifies desert at low moisture', () => {
    expect(classifyBiome(0.5, 0.05)).toBe(Biome.DESERT);
  });

  it('classifies forest at high moisture mid elevation', () => {
    expect(classifyBiome(0.5, 0.6)).toBe(Biome.FOREST);
  });

  it('classifies tropical forest at very high moisture', () => {
    expect(classifyBiome(0.5, 0.8)).toBe(Biome.TROPICAL_FOREST);
  });

  it('classifies grassland at moderate moisture', () => {
    expect(classifyBiome(0.5, 0.35)).toBe(Biome.GRASSLAND);
  });

  it('classifies savanna at low-moderate moisture', () => {
    expect(classifyBiome(0.5, 0.2)).toBe(Biome.SAVANNA);
  });
});

describe('isOceanBiome', () => {
  it('returns true for ocean biomes', () => {
    expect(isOceanBiome(Biome.OCEAN)).toBe(true);
    expect(isOceanBiome(Biome.DEEP_OCEAN)).toBe(true);
    expect(isOceanBiome(Biome.COAST)).toBe(true);
  });

  it('returns false for land biomes', () => {
    expect(isOceanBiome(Biome.FOREST)).toBe(false);
    expect(isOceanBiome(Biome.MOUNTAIN)).toBe(false);
    expect(isOceanBiome(Biome.DESERT)).toBe(false);
    expect(isOceanBiome(Biome.GRASSLAND)).toBe(false);
  });
});

describe('isLandBiome', () => {
  it('returns true for land biomes', () => {
    expect(isLandBiome(Biome.FOREST)).toBe(true);
    expect(isLandBiome(Biome.MOUNTAIN)).toBe(true);
    expect(isLandBiome(Biome.DESERT)).toBe(true);
  });

  it('returns false for ocean biomes', () => {
    expect(isLandBiome(Biome.OCEAN)).toBe(false);
    expect(isLandBiome(Biome.DEEP_OCEAN)).toBe(false);
  });
});

describe('getFantasyBiomeStyle', () => {
  it('returns a style object with fill and stroke', () => {
    const style = getFantasyBiomeStyle(Biome.FOREST);
    expect(style).toHaveProperty('fill');
    expect(style).toHaveProperty('stroke');
    expect(style).toHaveProperty('label');
    expect(typeof style.fill).toBe('string');
    expect(style.fill.length).toBeGreaterThan(0);
  });

  it('returns different colors for different biomes', () => {
    const forestStyle = getFantasyBiomeStyle(Biome.FOREST);
    const desertStyle = getFantasyBiomeStyle(Biome.DESERT);
    const oceanStyle = getFantasyBiomeStyle(Biome.OCEAN);
    expect(forestStyle.fill).not.toBe(desertStyle.fill);
    expect(desertStyle.fill).not.toBe(oceanStyle.fill);
  });

  it('covers all biomes in BIOME_STYLES', () => {
    for (const biome of Object.values(Biome)) {
      const style = BIOME_STYLES[biome];
      if (style) {
        expect(typeof style.fill).toBe('string');
      }
    }
  });
});
