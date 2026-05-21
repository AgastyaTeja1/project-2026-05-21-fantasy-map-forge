import { MapData, Cell, River, City, MapStyle, Biome } from '../types/map';
import { getFantasyBiomeStyle } from './biomes';

export class MapRenderer {
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2D context');
    this.ctx = ctx;
    this.width = canvas.width;
    this.height = canvas.height;
  }

  render(map: MapData, style: MapStyle = 'fantasy'): void {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.drawBackground();
    this.drawCells(map.cells, style);
    this.drawRivers(map.rivers, map.cells);
    this.drawMountainGlyphs(map.cells);
    this.drawForestGlyphs(map.cells);
    this.drawCities(map.cities, map.cells, style);
    this.drawRegionLabels(map);
    this.drawCompassRose();
    this.drawBorder();
  }

  private drawBackground(): void {
    const grad = this.ctx.createLinearGradient(0, 0, this.width, this.height);
    grad.addColorStop(0, '#0d2b4e');
    grad.addColorStop(1, '#1a4a7a');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawCells(cells: Cell[], style: MapStyle): void {
    for (const cell of cells) {
      if (cell.vertices.length < 3) continue;

      this.ctx.beginPath();
      this.ctx.moveTo(cell.vertices[0].x, cell.vertices[0].y);
      for (let i = 1; i < cell.vertices.length; i++) {
        this.ctx.lineTo(cell.vertices[i].x, cell.vertices[i].y);
      }
      this.ctx.closePath();

      if (style === 'political' && !cell.isOcean) {
        this.ctx.fillStyle = this.getPoliticalColor(cell.id);
      } else if (style === 'topographic') {
        this.ctx.fillStyle = this.getTopoColor(cell.height);
      } else {
        this.ctx.fillStyle = getFantasyBiomeStyle(cell.biome).fill;
      }

      this.ctx.fill();

      this.ctx.strokeStyle = style === 'fantasy'
        ? 'rgba(0,0,0,0.12)'
        : 'rgba(0,0,0,0.08)';
      this.ctx.lineWidth = 0.4;
      this.ctx.stroke();
    }
  }

  private getPoliticalColor(id: number): string {
    const colors = ['#e74c5e', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#84cc16'];
    return colors[id % colors.length] + '88';
  }

  private getTopoColor(height: number): string {
    if (height < 0.25) return '#1a4a7a';
    if (height < 0.4) return '#2268a2';
    if (height < 0.45) return '#e8d5a3';
    if (height < 0.55) return '#88c057';
    if (height < 0.65) return '#5a9940';
    if (height < 0.75) return '#8a8a7a';
    if (height < 0.85) return '#aaaaaa';
    return '#f0f0f0';
  }

  private drawRivers(rivers: River[], cells: Cell[]): void {
    for (const river of rivers) {
      if (river.cells.length < 2) continue;

      this.ctx.beginPath();
      const firstCell = cells[river.cells[0]];
      if (!firstCell) continue;

      this.ctx.moveTo(firstCell.center.x, firstCell.center.y);

      for (let i = 1; i < river.cells.length; i++) {
        const cell = cells[river.cells[i]];
        if (!cell) continue;

        const prev = cells[river.cells[i - 1]];
        if (!prev) continue;

        const cpx = (prev.center.x + cell.center.x) / 2;
        const cpy = (prev.center.y + cell.center.y) / 2;
        this.ctx.quadraticCurveTo(prev.center.x, prev.center.y, cpx, cpy);
      }

      const width = Math.min(3.5, 0.8 + river.flow * 0.1);
      this.ctx.strokeStyle = `rgba(70, 130, 200, ${Math.min(0.85, 0.4 + river.flow * 0.03)})`;
      this.ctx.lineWidth = width;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      this.ctx.stroke();
    }
  }

  private drawMountainGlyphs(cells: Cell[]): void {
    const mountainCells = cells.filter(c => c.biome === Biome.MOUNTAIN || c.biome === Biome.SNOW || c.biome === Biome.BARE);

    for (const cell of mountainCells) {
      const x = cell.center.x;
      const y = cell.center.y;
      const size = cell.biome === Biome.SNOW ? 9 : 7;

      this.ctx.beginPath();
      this.ctx.moveTo(x, y - size);
      this.ctx.lineTo(x - size * 0.7, y + size * 0.4);
      this.ctx.lineTo(x + size * 0.7, y + size * 0.4);
      this.ctx.closePath();

      this.ctx.fillStyle = cell.biome === Biome.SNOW ? '#e8e8e8' : '#7a7a6a';
      this.ctx.fill();
      this.ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      this.ctx.lineWidth = 0.5;
      this.ctx.stroke();

      if (cell.biome === Biome.SNOW) {
        this.ctx.beginPath();
        this.ctx.moveTo(x, y - size);
        this.ctx.lineTo(x - size * 0.3, y - size * 0.3);
        this.ctx.lineTo(x + size * 0.3, y - size * 0.3);
        this.ctx.closePath();
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fill();
      }
    }
  }

  private drawForestGlyphs(cells: Cell[]): void {
    const forestCells = cells.filter(c =>
      c.biome === Biome.FOREST || c.biome === Biome.TROPICAL_FOREST || c.biome === Biome.TAIGA
    );

    for (const cell of forestCells) {
      const x = cell.center.x;
      const y = cell.center.y;
      const r = 4;

      this.ctx.beginPath();
      this.ctx.arc(x, y - 1, r, 0, Math.PI * 2);
      const color = cell.biome === Biome.TAIGA ? '#2d5a3d' : '#1e4d1e';
      this.ctx.fillStyle = color;
      this.ctx.fill();

      this.ctx.beginPath();
      this.ctx.moveTo(x, y + r + 1);
      this.ctx.lineTo(x, y - 1);
      this.ctx.strokeStyle = '#3a2800';
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
    }
  }

  private drawCities(cities: City[], cells: Cell[], style: MapStyle): void {
    for (const city of cities) {
      const { position, name, type } = city;

      let radius: number;
      let fillColor: string;
      let dotColor: string;

      switch (type) {
        case 'capital':
          radius = 7; fillColor = '#ffd700'; dotColor = '#8b0000'; break;
        case 'city':
          radius = 5; fillColor = '#ff6b35'; dotColor = '#222'; break;
        case 'town':
          radius = 4; fillColor = '#c8a96e'; dotColor = '#444'; break;
        default:
          radius = 3; fillColor = '#aaaaaa'; dotColor = '#555'; break;
      }

      // Outer ring
      this.ctx.beginPath();
      this.ctx.arc(position.x, position.y, radius + 2, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(255,255,255,0.8)';
      this.ctx.fill();

      // Inner dot
      this.ctx.beginPath();
      this.ctx.arc(position.x, position.y, radius, 0, Math.PI * 2);
      this.ctx.fillStyle = fillColor;
      this.ctx.fill();
      this.ctx.strokeStyle = dotColor;
      this.ctx.lineWidth = 1;
      this.ctx.stroke();

      // Star for capital
      if (type === 'capital') {
        this.drawStar(position.x, position.y, 5, radius + 5, radius + 2);
      }

      // Label
      this.ctx.font = type === 'capital'
        ? 'bold 11px Georgia, serif'
        : type === 'city'
          ? 'bold 10px Georgia, serif'
          : '9px Georgia, serif';

      const textX = position.x + radius + 4;
      const textY = position.y + 4;

      this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
      this.ctx.fillText(name, textX + 1, textY + 1);
      this.ctx.fillStyle = type === 'capital' ? '#ffd700' : '#fff8e7';
      this.ctx.fillText(name, textX, textY);
    }
  }

  private drawStar(cx: number, cy: number, points: number, outerR: number, innerR: number): void {
    this.ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const angle = (i * Math.PI) / points - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      i === 0 ? this.ctx.moveTo(x, y) : this.ctx.lineTo(x, y);
    }
    this.ctx.closePath();
    this.ctx.fillStyle = '#ffd700';
    this.ctx.fill();
    this.ctx.strokeStyle = '#8b6914';
    this.ctx.lineWidth = 0.5;
    this.ctx.stroke();
  }

  private drawRegionLabels(map: MapData): void {
    for (const label of map.regionLabels) {
      const { position, name, labelType } = label;

      this.ctx.save();
      this.ctx.textAlign = 'center';

      switch (labelType) {
        case 'sea':
          this.ctx.font = 'italic 14px Georgia, serif';
          this.ctx.fillStyle = 'rgba(180,210,255,0.7)';
          break;
        case 'mountain':
          this.ctx.font = 'bold 11px Georgia, serif';
          this.ctx.fillStyle = 'rgba(200,190,170,0.85)';
          break;
        case 'region':
          this.ctx.font = 'italic 13px Georgia, serif';
          this.ctx.fillStyle = 'rgba(255,248,220,0.75)';
          break;
        default:
          this.ctx.font = '11px Georgia, serif';
          this.ctx.fillStyle = 'rgba(255,255,255,0.7)';
      }

      this.ctx.letterSpacing = '3px';
      const upperName = name.toUpperCase();
      this.ctx.fillText(upperName, position.x, position.y);
      this.ctx.restore();
    }
  }

  private drawCompassRose(): void {
    const cx = this.width - 60;
    const cy = this.height - 60;
    const r = 28;

    this.ctx.save();
    this.ctx.globalAlpha = 0.85;

    // Background circle
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    this.ctx.fillStyle = 'rgba(20, 40, 70, 0.7)';
    this.ctx.fill();
    this.ctx.strokeStyle = 'rgba(200, 170, 100, 0.6)';
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    const dirs = [
      { label: 'N', angle: -Math.PI / 2, color: '#ff4444' },
      { label: 'S', angle: Math.PI / 2, color: '#cccccc' },
      { label: 'E', angle: 0, color: '#cccccc' },
      { label: 'W', angle: Math.PI, color: '#cccccc' },
    ];

    for (const { angle, color } of dirs) {
      this.ctx.beginPath();
      this.ctx.moveTo(cx, cy);
      this.ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    }

    this.ctx.font = 'bold 9px Georgia, serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    for (const { label, angle, color } of dirs) {
      const lx = cx + Math.cos(angle) * (r + 12);
      const ly = cy + Math.sin(angle) * (r + 12);
      this.ctx.fillStyle = color;
      this.ctx.fillText(label, lx, ly);
    }

    this.ctx.restore();
  }

  private drawBorder(): void {
    const pad = 4;
    this.ctx.strokeStyle = 'rgba(200, 170, 100, 0.6)';
    this.ctx.lineWidth = 3;
    this.ctx.strokeRect(pad, pad, this.width - pad * 2, this.height - pad * 2);

    this.ctx.strokeStyle = 'rgba(200, 170, 100, 0.3)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(pad + 4, pad + 4, this.width - (pad + 4) * 2, this.height - (pad + 4) * 2);
  }
}
