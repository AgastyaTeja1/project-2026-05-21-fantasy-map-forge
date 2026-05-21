'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { MapData, MapStyle } from '../types/map';
import { generateMap } from '../lib/mapGenerator';
import ControlPanel from '../components/ControlPanel';
import Legend from '../components/Legend';
import StatsBar from '../components/StatsBar';

const MapCanvas = dynamic(() => import('../components/MapCanvas'), { ssr: false });

const DEFAULT_SEED = 'arda';

export default function Home() {
  const [seed, setSeed] = useState(DEFAULT_SEED);
  const [mapStyle, setMapStyle] = useState<MapStyle>('fantasy');
  const [mapData, setMapData] = useState<MapData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const forgeWorld = useCallback(async (newSeed: string) => {
    setIsLoading(true);
    setError(null);
    setSeed(newSeed);

    try {
      const data = await generateMap(newSeed, 1000, 660);
      setMapData(data);
    } catch (err) {
      console.error('Map generation failed:', err);
      setError('Failed to forge world. Please try a different seed.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    forgeWorld(DEFAULT_SEED);
  }, [forgeWorld]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-transparent">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center justify-between px-6 py-3 border-b border-amber-900/20 bg-slate-950/50 backdrop-blur-sm flex-shrink-0"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">🗺️</span>
          <div>
            <h1 className="text-xl font-bold font-serif bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent leading-none">
              Fantasy Map Forge
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">Procedural World Generator</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com/AgastyaTeja1"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-amber-400 transition-colors text-sm"
          >
            GitHub
          </a>
        </div>
      </motion.header>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden p-3 gap-3">
        {/* Left panel */}
        <div className="flex flex-col gap-3 w-52 flex-shrink-0 overflow-y-auto">
          <ControlPanel
            seed={seed}
            style={mapStyle}
            isLoading={isLoading}
            onGenerate={forgeWorld}
            onStyleChange={setMapStyle}
          />
          <Legend mapData={mapData} />
        </div>

        {/* Map area */}
        <div className="flex flex-col flex-1 gap-3 min-w-0 overflow-hidden">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-4 py-2 bg-red-900/30 border border-red-700/30 rounded-lg text-red-300 text-sm"
            >
              ⚠️ {error}
            </motion.div>
          )}

          <div className="flex-1 min-h-0">
            <MapCanvas mapData={mapData} style={mapStyle} isLoading={isLoading} />
          </div>

          <StatsBar mapData={mapData} />
        </div>
      </div>
    </div>
  );
}
