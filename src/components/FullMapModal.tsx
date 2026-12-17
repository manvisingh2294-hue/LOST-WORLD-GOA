import React, { useEffect, useRef } from 'react';
import { Car, Check, Compass, Home, MapPin, Navigation, Warehouse, X } from 'lucide-react';
import { CITIES, CityId, LANDMARKS, WORLD_HALF_SIZE } from '../world/goaMapData';
import { OwnedVehicleRecord, PLAYER_STARTER_HOUSE, PROPERTY_CATALOG, VEHICLE_CATALOG } from '../game/economyData';
import { getOrBuildGoaBaseMap } from './Minimap';

const SHOWROOM_LOCATIONS: Array<{
  id: string;
  name: string;
  city: string;
  x: number;
  z: number;
  yaw: number;
}> = [
  { id: 'sr_panjim', name: 'Mandovi Prestige Motors', city: 'Panjim', x: -515, z: 124, yaw: Math.PI },
  { id: 'sr_calangute', name: 'Calangute Exotic Collection', city: 'Calangute', x: -1061, z: -1385, yaw: -Math.PI * 0.5 },
  { id: 'sr_margao', name: 'Margao Grand Auto Plaza', city: 'Margao', x: 790, z: 1184, yaw: Math.PI },
];

interface FullMapModalProps {
  isOpen: boolean;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  gpsWaypoint: { x: number; z: number; label: string } | null;
  discoveredLandmarks: string[];
  ownedVehicles?: OwnedVehicleRecord[];
  ownedProperties?: string[];
  onClose: () => void;
  onTeleportCity: (cityId: CityId) => void;
  onTeleportCoords?: (x: number, z: number, yaw?: number) => void;
  onSetWaypoint: (wp: { x: number; z: number; label: string } | null) => void;
  onOpenDealership?: () => void;
}

export const FullMapModal: React.FC<FullMapModalProps> = ({
  isOpen,
  playerX,
  playerZ,
  playerYaw,
  gpsWaypoint,
  discoveredLandmarks,
  ownedVehicles = [],
  ownedProperties = [],
  onClose,
  onTeleportCity,
  onTeleportCoords,
  onSetWaypoint,
  onOpenDealership,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const base = getOrBuildGoaBaseMap();
    const w = canvas.width;
    const h = canvas.height;
    const span = WORLD_HALF_SIZE * 2;
    const toPx = (wx: number, wz: number) => ({
      x: ((wx + WORLD_HALF_SIZE) / span) * w,
      y: ((wz + WORLD_HALF_SIZE) / span) * h,
    });

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(base, 0, 0, w, h);

    // Draw Grid lines every 1 km
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let m = -2000; m <= 2000; m += 1000) {
      const p = toPx(m, m);
      ctx.beginPath();
      ctx.moveTo(p.x, 0);
      ctx.lineTo(p.x, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p.y);
      ctx.lineTo(w, p.y);
      ctx.stroke();
    }

    // GPS Route
    const pp = toPx(playerX, playerZ);
    if (gpsWaypoint) {
      const gp = toPx(gpsWaypoint.x, gpsWaypoint.z);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(pp.x, pp.y);
      ctx.lineTo(gp.x, gp.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(gp.x, gp.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Landmarks
    for (const lm of LANDMARKS) {
      const lp = toPx(lm.x, lm.z);
      const found = discoveredLandmarks.includes(lm.id);
      ctx.fillStyle = found ? '#34d399' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Luxury Showrooms (Amber Diamonds)
    for (const sr of SHOWROOM_LOCATIONS) {
      const sp = toPx(sr.x, sr.z);
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-5, -5, 10, 10);
      ctx.strokeRect(-5, -5, 10, 10);
      ctx.restore();
    }

    // Starter Home & Properties (Owned = Emerald Squares, For Sale = Amber Outlines)
    const sh = toPx(PLAYER_STARTER_HOUSE.x, PLAYER_STARTER_HOUSE.z);
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.fillRect(sh.x - 6, sh.y - 6, 12, 12);
    ctx.strokeRect(sh.x - 6, sh.y - 6, 12, 12);

    for (const prop of PROPERTY_CATALOG) {
      const owned = ownedProperties.includes(prop.id);
      const prp = toPx(prop.spawnPoint.x, prop.spawnPoint.z);
      ctx.fillStyle = owned ? '#10b981' : '#f59e0b';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.6;
      ctx.fillRect(prp.x - 5, prp.y - 5, 10, 10);
      ctx.strokeRect(prp.x - 5, prp.y - 5, 10, 10);
    }

    // Parked Owned Vehicles (Sky Circles)
    for (const veh of ownedVehicles) {
      if (veh.parkedX === undefined || veh.parkedZ === undefined) continue;
      const vp = toPx(veh.parkedX, veh.parkedZ);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(vp.x, vp.y, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // City Labels
    ctx.font = '700 13px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    for (const city of CITIES) {
      const cp = toPx(city.center.x, city.center.z);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(cp.x - 56, cp.y - 10, 112, 19);
      ctx.strokeStyle = city.accentColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(cp.x - 56, cp.y - 10, 112, 19);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(city.name.toUpperCase(), cp.x, cp.y + 4);
    }

    // Ocean & Ghats labels
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(186, 230, 253, 0.8)';
    ctx.fillText('ARABIAN SEA', 75, h * 0.45);
    ctx.fillStyle = 'rgba(167, 243, 208, 0.7)';
    ctx.fillText('WESTERN GHATS', w - 85, h * 0.52);

    // Player Marker
    ctx.save();
    ctx.translate(pp.x, pp.y);
    ctx.rotate(-playerYaw + Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, 8);
    ctx.lineTo(0, 4);
    ctx.lineTo(-7, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }, [isOpen, playerX, playerZ, playerYaw, gpsWaypoint, discoveredLandmarks, ownedVehicles, ownedProperties]);

  if (!isOpen) return null;

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const nz = (e.clientY - rect.top) / rect.height;
    const wx = -WORLD_HALF_SIZE + nx * (WORLD_HALF_SIZE * 2);
    const wz = -WORLD_HALF_SIZE + nz * (WORLD_HALF_SIZE * 2);
    onSetWaypoint({ x: wx, z: wz, label: 'Custom Pin' });
  };

  const myProperties = PROPERTY_CATALOG.filter((p) => ownedProperties.includes(p.id));
  const parkedVehicles = ownedVehicles.filter(
    (v) => v.parkedX !== undefined && v.parkedZ !== undefined
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-3 sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div>
            <h2 className="font-display text-lg font-bold tracking-wide text-white sm:text-xl">
              Goa World Atlas · 4.4 km × 4.4 km
            </h2>
            <p className="text-xs text-slate-400">
              Click anywhere on the map to set a GPS beacon, or fast-travel directly to Goan cities,
              showrooms &amp; properties.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
          {/* Interactive Map Canvas */}
          <div className="flex flex-col items-center justify-center gap-2 bg-slate-950 p-3 lg:col-span-7">
            <canvas
              ref={canvasRef}
              width={640}
              height={640}
              onClick={handleCanvasClick}
              className="aspect-square max-h-[64vh] w-full max-w-[600px] cursor-crosshair rounded-lg border border-slate-800"
            />
            <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rotate-45 bg-amber-400" /> Showrooms
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 bg-emerald-500" /> Owned Properties
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-400" /> Parked Vehicles
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-500" /> Landmarks
              </span>
            </div>
          </div>

          {/* Cities, Showrooms, Properties & Landmarks Panel */}
          <div className="flex flex-col gap-5 overflow-y-auto border-t border-slate-800 p-4 lg:col-span-5 lg:border-t-0 lg:border-l">
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Five Cities of Goa
                </h3>
                {gpsWaypoint && (
                  <button
                    type="button"
                    onClick={() => onSetWaypoint(null)}
                    className="text-xs font-medium text-amber-400 hover:text-amber-300"
                  >
                    Clear GPS ({gpsWaypoint.label})
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {CITIES.map((city) => {
                  const distKm = (
                    Math.hypot(city.center.x - playerX, city.center.z - playerZ) / 1000
                  ).toFixed(1);
                  return (
                    <div
                      key={city.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                            style={{ backgroundColor: city.accentColor }}
                          />
                          <span className="truncate text-sm font-semibold text-white">{city.name}</span>
                          <span className="font-mono-num text-xs text-slate-400">{distKm} km</span>
                        </div>
                        <p className="truncate text-xs text-slate-400">{city.subtitle}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSetWaypoint({ x: city.center.x, z: city.center.z, label: city.name })}
                          className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onTeleportCity(city.id);
                            onClose();
                          }}
                          className="rounded-md bg-amber-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap"
                        >
                          Travel
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Luxury Car Showrooms */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
                  Luxury Auto Showrooms
                </h3>
                {onOpenDealership && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDealership();
                    }}
                    className="text-xs font-semibold text-amber-400 hover:text-amber-300"
                  >
                    Open Catalog
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {SHOWROOM_LOCATIONS.map((sr) => (
                  <div
                    key={sr.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Car className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-white">{sr.name}</div>
                        <div className="text-[11px] text-slate-400">{sr.city}</div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSetWaypoint({ x: sr.x, z: sr.z, label: sr.name })}
                        className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
                      >
                        <Navigation className="h-3 w-3" />
                      </button>
                      {onTeleportCoords && (
                        <button
                          type="button"
                          onClick={() => {
                            onTeleportCoords(sr.x, sr.z, sr.yaw);
                            onClose();
                          }}
                          className="rounded bg-amber-500 px-2.5 py-1 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                        >
                          Visit
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Safehouses, Owned Properties & Parked Vehicles */}
            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                Safehouses &amp; Parked Fleet
              </h3>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/40 bg-slate-950/60 px-3 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Home className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span className="truncate text-xs font-semibold text-white">
                      {PLAYER_STARTER_HOUSE.name}
                    </span>
                  </div>
                  {onTeleportCoords && (
                    <button
                      type="button"
                      onClick={() => {
                        onTeleportCoords(
                          PLAYER_STARTER_HOUSE.x,
                          PLAYER_STARTER_HOUSE.z,
                          PLAYER_STARTER_HOUSE.yaw
                        );
                        onClose();
                      }}
                      className="rounded bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                    >
                      Home
                    </button>
                  )}
                </div>
                {myProperties.map((prop) => (
                  <div
                    key={prop.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Warehouse className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span className="truncate text-xs font-semibold text-white">{prop.name}</span>
                    </div>
                    {onTeleportCoords && (
                      <button
                        type="button"
                        onClick={() => {
                          onTeleportCoords(prop.spawnPoint.x, prop.spawnPoint.z, prop.spawnPoint.yaw);
                          onClose();
                        }}
                        className="rounded bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                      >
                        Visit
                      </button>
                    )}
                  </div>
                ))}
                  {parkedVehicles.map((veh) => {
                    const meta = VEHICLE_CATALOG.find((c) => c.kind === veh.kind);
                    return (
                      <div
                        key={veh.uid}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/40"
                            style={{ backgroundColor: veh.color }}
                          />
                          <span className="truncate text-xs font-semibold text-sky-300">
                            {meta?.name ?? veh.kind}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onSetWaypoint({
                              x: veh.parkedX!,
                              z: veh.parkedZ!,
                              label: meta?.name ?? 'Parked Car',
                            })
                          }
                          className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
                        >
                          Locate
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>


            <div>
              <h3 className="mb-2.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Discoverable Landmarks ({discoveredLandmarks.length} / {LANDMARKS.length})
              </h3>
              <div className="space-y-1.5">
                {LANDMARKS.map((lm) => {
                  const found = discoveredLandmarks.includes(lm.id);
                  return (
                    <button
                      key={lm.id}
                      type="button"
                      onClick={() => onSetWaypoint({ x: lm.x, z: lm.z, label: lm.name })}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/50 px-3 py-2 text-left hover:border-slate-700"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
                          {found ? (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                          )}
                          <span className="truncate">{lm.name}</span>
                        </div>
                        <div className="pl-5 text-[11px] text-slate-400">{lm.region}</div>
                      </div>
                      <Compass className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

