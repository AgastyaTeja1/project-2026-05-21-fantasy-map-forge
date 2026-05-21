'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapData, MapStyle } from '../types/map';
import { MapRenderer } from '../lib/renderer';

interface MapCanvasProps {
  mapData: MapData | null;
  style: MapStyle;
  isLoading: boolean;
}

export default function MapCanvas({ mapData, style, isLoading }: MapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<MapRenderer | null>(null);
  const [canvasSize, setCanvasSize] = useState({ w: 1000, h: 680 });

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setCanvasSize({ w: Math.floor(rect.width), h: Math.floor(rect.height) });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!canvasRef.current || !mapData) return;
    const canvas = canvasRef.current;
    if (!rendererRef.current) {
      rendererRef.current = new MapRenderer(canvas);
    }
    rendererRef.current.render(mapData, style);
  }, [mapData, style, canvasSize]);

  const handleExport = useCallback(() => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `fantasy-map-${mapData?.seed ?? 'export'}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  }, [mapData]);

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[500px] rounded-xl overflow-hidden border border-amber-800/30">
      <canvas
        ref={canvasRef}
        width={canvasSize.w}
        height={canvasSize.h}
        className="w-full h-full"
        style={{ imageRendering: 'crisp-edges' }}
      />

      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
              <p className="text-amber-300 font-serif text-lg animate-pulse">Weaving the world...</p>
              <div className="flex gap-1">
                {['Terrain', 'Rivers', 'Cities', 'Lore'].map((step, i) => (
                  <motion.span
                    key={step}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.3 }}
                    className="text-xs text-amber-500/70 px-2 py-1 bg-amber-900/20 rounded"
                  >
                    {step}
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {mapData && !isLoading && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleExport}
          className="absolute top-3 right-3 px-3 py-1.5 bg-amber-800/80 hover:bg-amber-700/80 text-amber-100 text-xs font-medium rounded-lg backdrop-blur-sm border border-amber-600/30 transition-colors"
        >
          Export PNG
        </motion.button>
      )}
    </div>
  );
}
