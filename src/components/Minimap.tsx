import React, { useEffect, useRef } from 'react';
import {
  CITIES,
  LANDMARKS,
  ROADS,
  WORLD_HALF_SIZE,
  isWaterAt,
  rawTerrainHeightAt,
} from '../world/goaMapData';

interface MinimapProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  gpsWaypoint: { x: number; z: number; label: string } | null;
  discoveredLandmarks: string[];
  onOpenFullMap: () => void;
}

let cachedMapCanvas: HTMLCanvasElement | null = null;

export function getOrBuildGoaBaseMap(): HTMLCanvasElement {
  if (cachedMapCanvas) return cachedMapCanvas;
  const size = 640;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const span = WORLD_HALF_SIZE * 2;
  for (let py = 0; py < size; py++) {
    const wz = -WORLD_HALF_SIZE + (py / size) * span;
    for (let px = 0; px < size; px++) {
      const wx = -WORLD_HALF_SIZE + (px / size) * span;
      const idx = (py * size + px) * 4;
      const w = isWaterAt(wx, wz);
      if (w.inWater) {
        const shade = Math.max(0, 1 - w.depth / 12);
        data[idx] = Math.round(14 + shade * 18);
        data[idx + 1] = Math.round(62 + shade * 45);
        data[idx + 2] = Math.round(92 + shade * 38);
        data[idx + 3] = 255;
      } else {
        const h = rawTerrainHeightAt(wx, wz);
        if (h < 2.2) {
          // Beach sand
          data[idx] = 194;
          data[idx + 1] = 172;
          data[idx + 2] = 122;
        } else {
          const g = Math.min(1, h / 45);
          data[idx] = Math.round(42 + g * 45);
          data[idx + 1] = Math.round(86 - g * 18);
          data[idx + 2] = Math.round(44 - g * 8);
        }
        data[idx + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);

  const toPx = (wx: number, wz: number) => ({
    x: ((wx + WORLD_HALF_SIZE) / span) * size,
    y: ((wz + WORLD_HALF_SIZE) / span) * size,
  });

  // Draw city footprints
  for (const city of CITIES) {
    const p = toPx(city.center.x, city.center.z);
    const r = (city.radius / span) * size;
    ctx.fillStyle = 'rgba(203, 213, 225, 0.22)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw roads & bridges
  for (const road of ROADS) {
    ctx.beginPath();
    road.points.forEach((pt, i) => {
      const p = toPx(pt.x, pt.z);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = road.type === 'bridge' ? '#f59e0b' : road.type === 'highway' ? '#e2e8f0' : '#94a3b8';
    ctx.lineWidth = road.type === 'highway' || road.type === 'bridge' ? 2.8 : 1.7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  cachedMapCanvas = canvas;
  return canvas;
}

export const Minimap: React.FC<MinimapProps> = ({
  playerX,
  playerZ,
  playerYaw,
  gpsWaypoint,
  discoveredLandmarks,
  onOpenFullMap,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const base = getOrBuildGoaBaseMap();
    const w = canvas.width;
    const h = canvas.height;
    const viewRadiusMeters = 780;
    const span = WORLD_HALF_SIZE * 2;
    const baseSize = base.width;
    const scale = w / ((viewRadiusMeters * 2 * baseSize) / span);

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#091826';
    ctx.fillRect(0, 0, w, h);

    const pBaseX = ((playerX + WORLD_HALF_SIZE) / span) * baseSize;
    const pBaseY = ((playerZ + WORLD_HALF_SIZE) / span) * baseSize;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(scale, scale);
    ctx.drawImage(base, -pBaseX, -pBaseY);

    // Draw GPS line if active
    if (gpsWaypoint) {
      const gBaseX = ((gpsWaypoint.x + WORLD_HALF_SIZE) / span) * baseSize;
      const gBaseY = ((gpsWaypoint.z + WORLD_HALF_SIZE) / span) * baseSize;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.4 / scale;
      ctx.setLineDash([6 / scale, 4 / scale]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(gBaseX - pBaseX, gBaseY - pBaseY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(gBaseX - pBaseX, gBaseY - pBaseY, 4.5 / scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Landmark pins
    for (const lm of LANDMARKS) {
      const lx = ((lm.x + WORLD_HALF_SIZE) / span) * baseSize - pBaseX;
      const ly = ((lm.z + WORLD_HALF_SIZE) / span) * baseSize - pBaseY;
      const found = discoveredLandmarks.includes(lm.id);
      ctx.fillStyle = found ? '#34d399' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(lx, ly, 3 / scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // City labels
    ctx.font = `600 ${Math.round(10 / scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    for (const city of CITIES) {
      const cx = ((city.center.x + WORLD_HALF_SIZE) / span) * baseSize - pBaseX;
      const cy = ((city.center.z + WORLD_HALF_SIZE) / span) * baseSize - pBaseY;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.75)';
      ctx.fillText(city.name.split(' ')[0], cx + 1 / scale, cy + 1 / scale);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(city.name.split(' ')[0], cx, cy);
    }

    ctx.restore();

    // Player heading arrow in center
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    // Three.js yaw: 0 faces +Z (down on map), PI/2 faces +X (right on map)
    ctx.rotate(-playerYaw + Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 3.5);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }, [playerX, playerZ, playerYaw, gpsWaypoint, discoveredLandmarks]);

  return (
    <button
      type="button"
      onClick={onOpenFullMap}
      title="Open Full Goa Map (M)"
      className="group relative overflow-hidden rounded-lg border-2 border-slate-700/90 bg-slate-950 shadow-xl transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-amber-400"
    >
      <canvas ref={canvasRef} width={196} height={148} className="block h-[132px] w-[176px] sm:h-[148px] sm:w-[196px]" />
      <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-300">
        <span>Goa Radar</span>
        <span className="font-mono-num text-amber-400">M · Map</span>
      </div>
    </button>
  );
};
