import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fantasy Map Forge — Procedural World Generator',
  description: 'Generate infinite procedural fantasy worlds with terrain, biomes, rivers, cities and lore',
  keywords: ['fantasy map', 'procedural generation', 'world builder', 'map generator'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">{children}</body>
    </html>
  );
}
