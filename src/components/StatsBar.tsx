'use client';

import { motion } from 'framer-motion';
import { MapData } from '../types/map';
import { Biome } from '../types/map';

interface StatsBarProps {
  mapData: MapData | null;
}

export default function StatsBar({ mapData }: StatsBarProps) {
  if (!mapData) return null;

  const oceanCells = mapData.cells.filter(c => c.isOcean).length;
  const landCells = mapData.cells.length - oceanCells;
  const mountainCells = mapData.cells.filter(c => c.biome === Biome.MOUNTAIN || c.biome === Biome.SNOW).length;
  const forestCells = mapData.cells.filter(c => c.biome === Biome.FOREST || c.biome === Biome.TROPICAL_FOREST || c.biome === Biome.TAIGA).length;

  const stats = [
    { label: 'Land', value: `${Math.round((landCells / mapData.cells.length) * 100)}%`, icon: '🌍' },
    { label: 'Ocean', value: `${Math.round((oceanCells / mapData.cells.length) * 100)}%`, icon: '🌊' },
    { label: 'Rivers', value: mapData.rivers.length, icon: '🏞️' },
    { label: 'Cities', value: mapData.cities.length, icon: '🏰' },
    { label: 'Mountains', value: mountainCells, icon: '⛰️' },
    { label: 'Forests', value: forestCells, icon: '🌲' },
  ];

  return (
    <motion.div
      initial={{ y: 10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="flex flex-wrap gap-3 px-4 py-2 rounded-xl bg-slate-900/50 backdrop-blur-sm border border-amber-800/10"
    >
      {stats.map(({ label, value, icon }) => (
        <div key={label} className="flex items-center gap-1.5">
          <span className="text-sm">{icon}</span>
          <div>
            <p className="text-xs text-slate-400 leading-none">{label}</p>
            <p className="text-sm font-bold text-amber-300 leading-none mt-0.5">{value}</p>
          </div>
        </div>
      ))}
      <div className="flex items-center gap-1.5 ml-auto">
        <span className="text-sm">🌱</span>
        <div>
          <p className="text-xs text-slate-400 leading-none">Seed</p>
          <p className="text-sm font-mono text-amber-300 leading-none mt-0.5">{mapData.seed}</p>
        </div>
      </div>
    </motion.div>
  );
}
