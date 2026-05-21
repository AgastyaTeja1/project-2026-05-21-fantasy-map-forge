'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapStyle } from '../types/map';

interface ControlPanelProps {
  seed: string;
  style: MapStyle;
  isLoading: boolean;
  onGenerate: (seed: string) => void;
  onStyleChange: (style: MapStyle) => void;
}

const STYLE_OPTIONS: { value: MapStyle; label: string; icon: string }[] = [
  { value: 'fantasy', label: 'Fantasy', icon: '🗺️' },
  { value: 'topographic', label: 'Topo', icon: '🏔️' },
  { value: 'political', label: 'Political', icon: '🏳️' },
];

const EXAMPLE_SEEDS = ['arda', 'westeros', 'faerûn', 'azeroth', 'tamriel', 'tyria'];

export default function ControlPanel({
  seed,
  style,
  isLoading,
  onGenerate,
  onStyleChange,
}: ControlPanelProps) {
  const [inputSeed, setInputSeed] = useState(seed);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(inputSeed.trim() || 'random');
  };

  const handleRandom = () => {
    const s = Math.random().toString(36).substring(2, 10);
    setInputSeed(s);
    onGenerate(s);
  };

  return (
    <motion.div
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="flex flex-col gap-4 p-5 rounded-2xl bg-slate-900/70 backdrop-blur-md border border-amber-800/20 shadow-xl"
    >
      <div>
        <h2 className="text-amber-400 font-serif text-lg font-bold mb-1">World Forge</h2>
        <p className="text-slate-400 text-xs">Enter a seed to craft your world</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <label className="text-xs text-slate-400 uppercase tracking-wide">World Seed</label>
        <input
          type="text"
          value={inputSeed}
          onChange={e => setInputSeed(e.target.value)}
          placeholder="e.g. arda, westeros..."
          className="w-full px-3 py-2 bg-slate-800/60 border border-slate-600/40 rounded-lg text-amber-100 text-sm placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 transition-all"
        />

        <div className="flex gap-2 flex-wrap">
          {EXAMPLE_SEEDS.map(s => (
            <button
              key={s}
              type="button"
              onClick={() => { setInputSeed(s); onGenerate(s); }}
              className="px-2 py-1 text-xs bg-slate-800/40 hover:bg-amber-900/30 text-slate-400 hover:text-amber-300 rounded border border-slate-700/30 hover:border-amber-700/30 transition-all"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex gap-2 mt-1">
          <motion.button
            type="submit"
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 py-2 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg shadow-lg transition-all active:scale-95"
          >
            {isLoading ? '✨ Forging...' : '✨ Forge World'}
          </motion.button>

          <motion.button
            type="button"
            onClick={handleRandom}
            disabled={isLoading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Random world"
            className="px-3 py-2 bg-slate-800/60 hover:bg-slate-700/60 disabled:opacity-50 text-slate-300 rounded-lg border border-slate-600/30 text-sm transition-all"
          >
            🎲
          </motion.button>
        </div>
      </form>

      <div>
        <label className="text-xs text-slate-400 uppercase tracking-wide block mb-2">Map Style</label>
        <div className="flex gap-2">
          {STYLE_OPTIONS.map(opt => (
            <motion.button
              key={opt.value}
              onClick={() => onStyleChange(opt.value)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className={`flex-1 py-2 text-xs rounded-lg border transition-all ${
                style === opt.value
                  ? 'bg-amber-700/50 border-amber-500/50 text-amber-200'
                  : 'bg-slate-800/40 border-slate-600/30 text-slate-400 hover:border-slate-500/40'
              }`}
            >
              <span className="block text-base leading-none mb-0.5">{opt.icon}</span>
              {opt.label}
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
