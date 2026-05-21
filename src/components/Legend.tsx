'use client';

import { motion } from 'framer-motion';
import { Biome } from '../types/map';
import { BIOME_STYLES } from '../lib/biomes';

const LEGEND_ITEMS = [
  { biome: Biome.DEEP_OCEAN, label: 'Deep Ocean' },
  { biome: Biome.OCEAN, label: 'Ocean' },
  { biome: Biome.BEACH, label: 'Beach' },
  { biome: Biome.GRASSLAND, label: 'Grassland' },
  { biome: Biome.FOREST, label: 'Forest' },
  { biome: Biome.DESERT, label: 'Desert' },
  { biome: Biome.MOUNTAIN, label: 'Mountains' },
  { biome: Biome.SNOW, label: 'Snow' },
];

interface LegendProps {
  mapData: { cities: { type: string }[] } | null;
}

export default function Legend({ mapData }: LegendProps) {
  const capitalCount = mapData?.cities.filter(c => c.type === 'capital').length ?? 0;
  const cityCount = mapData?.cities.filter(c => c.type === 'city').length ?? 0;
  const townCount = mapData?.cities.filter(c => c.type === 'town').length ?? 0;

  return (
    <motion.div
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="p-4 rounded-2xl bg-slate-900/70 backdrop-blur-md border border-amber-800/20 shadow-xl"
    >
      <h3 className="text-amber-400 font-serif text-sm font-bold mb-3 uppercase tracking-wide">Legend</h3>

      <div className="space-y-1 mb-4">
        {LEGEND_ITEMS.map(({ biome, label }) => (
          <div key={biome} className="flex items-center gap-2">
            <div
              className="w-4 h-3 rounded-sm flex-shrink-0 border border-black/20"
              style={{ backgroundColor: BIOME_STYLES[biome]?.fill ?? '#888' }}
            />
            <span className="text-xs text-slate-300">{label}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-700/30 pt-3 space-y-1">
        <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">Settlements</p>
        {[
          { icon: '⭐', label: `Capital (${capitalCount})`, color: 'text-yellow-400' },
          { icon: '●', label: `City (${cityCount})`, color: 'text-orange-400' },
          { icon: '●', label: `Town (${townCount})`, color: 'text-slate-300' },
        ].map(({ icon, label, color }) => (
          <div key={label} className="flex items-center gap-2">
            <span className={`text-xs ${color}`}>{icon}</span>
            <span className="text-xs text-slate-300">{label}</span>
          </div>
        ))}
      </div>

      {mapData && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border-t border-slate-700/30 mt-3 pt-3"
        >
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">World Info</p>
          <div className="space-y-0.5">
            <p className="text-xs text-slate-300">
              {mapData.cities.length} settlements
            </p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
