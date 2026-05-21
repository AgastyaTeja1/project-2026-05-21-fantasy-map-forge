import { describe, it, expect } from 'vitest';
import { SeededRandom, PerlinNoise } from '../src/lib/noise';

describe('SeededRandom', () => {
  it('produces values between 0 and 1', () => {
    const rng = new SeededRandom('test');
    for (let i = 0; i < 100; i++) {
      const v = rng.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('is deterministic — same seed produces same sequence', () => {
    const rng1 = new SeededRandom('hello');
    const rng2 = new SeededRandom('hello');
    for (let i = 0; i < 20; i++) {
      expect(rng1.next()).toBe(rng2.next());
    }
  });

  it('different seeds produce different sequences', () => {
    const rng1 = new SeededRandom('abc');
    const rng2 = new SeededRandom('xyz');
    const seq1 = Array.from({ length: 10 }, () => rng1.next());
    const seq2 = Array.from({ length: 10 }, () => rng2.next());
    expect(seq1).not.toEqual(seq2);
  });

  it('between() returns value in range', () => {
    const rng = new SeededRandom(42);
    for (let i = 0; i < 50; i++) {
      const v = rng.between(5, 10);
      expect(v).toBeGreaterThanOrEqual(5);
      expect(v).toBeLessThanOrEqual(10);
    }
  });

  it('int() returns integer in range', () => {
    const rng = new SeededRandom('integers');
    for (let i = 0; i < 50; i++) {
      const v = rng.int(1, 6);
      expect(v).toBeGreaterThanOrEqual(1);
      expect(v).toBeLessThanOrEqual(6);
      expect(Number.isInteger(v)).toBe(true);
    }
  });

  it('pick() returns element from array', () => {
    const rng = new SeededRandom('pick');
    const arr = ['a', 'b', 'c', 'd'];
    for (let i = 0; i < 30; i++) {
      const v = rng.pick(arr);
      expect(arr).toContain(v);
    }
  });
});

describe('PerlinNoise', () => {
  it('produces finite values', () => {
    const rng = new SeededRandom('noise-test');
    const noise = new PerlinNoise(rng);
    for (let i = 0; i < 50; i++) {
      const v = noise.noise(i * 0.1, i * 0.13);
      expect(isFinite(v)).toBe(true);
      expect(isNaN(v)).toBe(false);
    }
  });

  it('fbm produces values roughly in [-1, 1]', () => {
    const rng = new SeededRandom('fbm-test');
    const noise = new PerlinNoise(rng);
    for (let i = 0; i < 50; i++) {
      const v = noise.fbm(i * 0.1, i * 0.17, 4);
      expect(v).toBeGreaterThan(-2);
      expect(v).toBeLessThan(2);
    }
  });

  it('is deterministic with same rng seed', () => {
    const rng1 = new SeededRandom('deterministic');
    const rng2 = new SeededRandom('deterministic');
    const n1 = new PerlinNoise(rng1);
    const n2 = new PerlinNoise(rng2);
    for (let i = 0; i < 20; i++) {
      expect(n1.noise(i * 0.3, i * 0.2)).toBe(n2.noise(i * 0.3, i * 0.2));
    }
  });
});
