import { describe, it, expect } from 'vitest';
import { generateName, generateCityName, generateRegionNames } from '../src/lib/naming';
import { SeededRandom } from '../src/lib/noise';

describe('generateName', () => {
  it('produces a non-empty string', () => {
    const rng = new SeededRandom('naming-test');
    const name = generateName(rng);
    expect(typeof name).toBe('string');
    expect(name.length).toBeGreaterThan(0);
  });

  it('starts with an uppercase letter', () => {
    const rng = new SeededRandom('naming-caps');
    for (let i = 0; i < 10; i++) {
      const name = generateName(rng);
      expect(name[0]).toBe(name[0].toUpperCase());
    }
  });

  it('generates mountain names with a suffix word', () => {
    const rng = new SeededRandom('mountain-names');
    const suffixWords = ['Peak', 'Spire', 'Crown', 'Fang', 'Crag', 'Pinnacle', 'Summit', 'Tor', 'Heights', 'Ridge'];
    for (let i = 0; i < 10; i++) {
      const name = generateName(rng, 'mountain');
      const hasWord = suffixWords.some(w => name.endsWith(w));
      expect(hasWord).toBe(true);
    }
  });

  it('generates sea names with a prefix word', () => {
    const rng = new SeededRandom('sea-names');
    const prefixWords = ['Sea', 'Bay', 'Gulf', 'Strait', 'Sound', 'Reach', 'Bight', 'Waters', 'Deep', 'Abyss'];
    for (let i = 0; i < 10; i++) {
      const name = generateName(rng, 'sea');
      const hasWord = prefixWords.some(w => name.startsWith(w));
      expect(hasWord).toBe(true);
    }
  });

  it('is deterministic with same seed', () => {
    const rng1 = new SeededRandom('same-seed');
    const rng2 = new SeededRandom('same-seed');
    for (let i = 0; i < 5; i++) {
      expect(generateName(rng1)).toBe(generateName(rng2));
    }
  });
});

describe('generateCityName', () => {
  it('produces valid city names', () => {
    const rng = new SeededRandom('city-names');
    for (let i = 0; i < 15; i++) {
      const name = generateCityName(rng);
      expect(name.length).toBeGreaterThan(2);
      expect(name[0]).toBe(name[0].toUpperCase());
    }
  });
});

describe('generateRegionNames', () => {
  it('produces the requested count of names', () => {
    const rng = new SeededRandom('regions');
    const names = generateRegionNames(rng, 5);
    expect(names).toHaveLength(5);
    names.forEach(name => {
      expect(typeof name).toBe('string');
      expect(name.length).toBeGreaterThan(0);
    });
  });

  it('generates region names with suffix words', () => {
    const rng = new SeededRandom('region-suffix');
    const suffixWords = ['Lands', 'Vale', 'March', 'Realm', 'Domain', 'Province', 'Expanse', 'Wastes', 'Reaches'];
    const names = generateRegionNames(rng, 10);
    names.forEach(name => {
      const hasSuffix = suffixWords.some(w => name.endsWith(w));
      expect(hasSuffix).toBe(true);
    });
  });
});
