import React, { useRef, useState } from 'react';
import {
  Car,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Compass,
  Crosshair,
  DoorOpen,
  Flag,
  Gamepad2,
  Heart,
  Home,
  Map as MapIcon,
  Moon,
  Package,
  Save,
  ShieldAlert,
  ShoppingBag,
  Star,
  Sun,
  Sunset,
  Timer,
  Volume2,
  VolumeX,
  Warehouse,
} from 'lucide-react';
import { CITIES, CityId, LANDMARKS } from '../world/goaMapData';
import { HudStateSnapshot, TouchInputState } from '../game/GameEngine';
import { SavedPlayerLocation, WEAPON_CATALOG, formatMoney } from '../game/economyData';
import { WeatherMode } from '../world/weatherAndSky';
import { Minimap } from './Minimap';
import { PWAInstallButton } from './PWAInstallButton';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface GameHUDProps {
  isPlaying: boolean;
  hud: HudStateSnapshot;
  gpsWaypoint: { x: number; z: number; label: string } | null;
  audioEnabled: boolean;
  lowQuality: boolean;
  cash: number;
  bank: number;
  ownedVehiclesCount: number;
  totalGarageSlots: number;
  savedLocation?: SavedPlayerLocation;
  onStartGame: (startCity: CityId) => void;
  onContinueSavedGame: () => void;
  onOpenFullMap: () => void;
  onOpenDealership: () => void;
  onOpenGarage: () => void;
  onOpenShop: () => void;
  onOpenInventory: () => void;
  onOpenMissions: () => void;
  onAbortMission: () => void;
  onToggleVehicle: () => void;
  onToggleDoors: () => void;
  onTriggerWeapon: () => void;
  onSaveAtSafehouse: () => void;
  onBuyNearProperty: () => void;
  onSetTimeOfDay: (h: number) => void;
  onSetWeather: (w: WeatherMode) => void;
  onToggleAudio: () => void;
  onToggleQuality: () => void;
  onTouchInputChange: (patch: Partial<TouchInputState>) => void;
}

function formatClock(hours: number): string {
  const h = Math.floor(hours) % 24;
  const m = Math.floor((hours - Math.floor(hours)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  isPlaying,
  hud,
  gpsWaypoint,
  audioEnabled,
  lowQuality,
  cash,
  bank,
  ownedVehiclesCount,
  totalGarageSlots,
  savedLocation,
  onStartGame,
  onContinueSavedGame,
  onOpenFullMap,
  onOpenDealership,
  onOpenGarage,
  onOpenShop,
  onOpenInventory,
  onOpenMissions,
  onAbortMission,
  onToggleVehicle,
  onToggleDoors,
  onTriggerWeapon,
  onSaveAtSafehouse,
  onBuyNearProperty,
  onSetTimeOfDay,
  onSetWeather,
  onToggleAudio,
  onToggleQuality,
  onTouchInputChange,
}) => {
  const [dockOpen, setDockOpen] = useState(true);
  const [showTouchPad, setShowTouchPad] = useState(() =>
    typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0)
  );
  const [selectedStartCity, setSelectedStartCity] = useState<CityId>('panjim');
  const joyRef = useRef<HTMLDivElement | null>(null);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const isOnline = useOnlineStatus();

  if (!isPlaying) {
    return (
      <div className="pointer-events-auto fixed inset-0 z-30 flex items-end justify-start bg-gradient-to-t from-slate-950/92 via-slate-950/40 to-transparent p-6 sm:p-12">
        <div className="max-w-2xl space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
              Open-World Goa · 4.4 km × 4.4 km Seamless Map
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
              LOST WORLD: GOA
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              Drive supercars and scooters across the Atal Setu and Zuari bridges, explore Panjim,
              Margao, Vasco da Gama, Mapusa, and Calangute beaches, buy Goan houses &amp; garages to
              save your progress, and outrun Goa Police patrols.
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">Select Starting Region</div>
            <div className="flex flex-wrap gap-2">
              {CITIES.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => setSelectedStartCity(city.id)}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedStartCity === city.id
                      ? 'border-amber-400 bg-amber-500 text-slate-950'
                      : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {savedLocation && (
              <button
                type="button"
                onClick={onContinueSavedGame}
                className="flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3.5 font-display text-base font-bold tracking-wide text-slate-950 shadow-lg transition-colors hover:bg-emerald-400 whitespace-nowrap"
              >
                <Save className="h-4 w-4" />
                <span>Continue Saved Game</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartGame(selectedStartCity)}
              className="rounded-lg bg-amber-500 px-7 py-3.5 font-display text-base font-bold tracking-wide text-slate-950 shadow-lg transition-colors hover:bg-amber-400 whitespace-nowrap"
            >
              {savedLocation ? `Spawn at ${CITIES.find((c) => c.id === selectedStartCity)?.name ?? 'Goa'}` : 'Explore Goa'}
            </button>
            <PWAInstallButton />
            <div className="w-full text-xs text-slate-300">
              WASD Move · Shift Sprint · Space Jump/Brake · Q / Click Shoot · F Vehicle · H Save/Buy House · B Showroom · M Map
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleJoyPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = joyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.38;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    onTouchInputChange({ moveX: dx / maxR, moveY: -dy / maxR });
  };

  const resetJoy = () => {
    setJoyKnob({ x: 0, y: 0 });
    onTouchInputChange({ moveX: 0, moveY: 0 });
  };

  const equippedWeaponMeta = hud.equippedWeapon
    ? WEAPON_CATALOG.find((w) => w.id === hud.equippedWeapon)
    : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      {/* Top Row: Region + Health (Left) & Economy + Wanted Stars + Quick Menu (Right) */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950/92 px-3.5 py-2 shadow-lg">
            <div className="font-display text-base font-bold tracking-wide text-white sm:text-lg">
              {hud.regionName}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span>{hud.regionSubtitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-amber-400">{formatClock(hud.timeOfDay)}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{hud.weather}</span>
              {!isOnline && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-300">Offline</span>
                </>
              )}
            </div>
          </div>

          {/* Player Health Bar */}
          <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-950/92 px-3 py-1.5 shadow-lg">
            <Heart
              className={`h-3.5 w-3.5 shrink-0 ${
                hud.playerHp <= 30 ? 'text-rose-500' : 'text-emerald-400'
              }`}
            />
            <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all ${
                  hud.playerHp <= 30
                    ? 'bg-rose-500'
                    : hud.playerHp <= 60
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, hud.playerHp))}%` }}
              />
            </div>
            <span className="font-mono-num text-xs font-bold text-slate-200">{hud.playerHp}%</span>
          </div>
        </div>

        {/* Economy Balances, Wanted Stars & GTA Action Bar */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex flex-wrap items-center justify-end gap-2">
            {hud.wantedLevel > 0 && (
              <div className="flex items-center gap-1 rounded-lg border border-rose-500/70 bg-slate-950/95 px-3 py-1.5 shadow-lg">
                <ShieldAlert className="mr-1 h-4 w-4 text-rose-400" />
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= hud.wantedLevel
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>
            )}
            {/* Cash & Bank Balance Box */}
            <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/92 px-3 py-1.5 text-xs shadow-lg">
              <div>
                <span className="text-[11px] text-slate-400">CASH </span>
                <span className="font-mono-num text-sm font-bold text-emerald-400">
                  {formatMoney(cash)}
                </span>
              </div>
              <div className="h-3.5 w-px bg-slate-800" />
              <div>
                <span className="text-[11px] text-slate-400">BANK </span>
                <span className="font-mono-num text-sm font-bold text-sky-400">
                  {formatMoney(bank)}
                </span>
              </div>
            </div>

            <div className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/92 px-2.5 py-1.5 text-xs text-slate-200 md:flex">
              <Compass className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-mono-num">
                {hud.discoveredLandmarks.length}/{LANDMARKS.length}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenFullMap}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950/92 px-3 py-1.5 text-xs font-semibold text-white hover:border-amber-400"
            >
              <MapIcon className="h-3.5 w-3.5 text-amber-400" />
              <span>Map (M)</span>
            </button>

            <button
              type="button"
              onClick={onToggleAudio}
              title="Toggle Engine Audio"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-950/92 text-slate-200 hover:border-slate-500"
            >
              {audioEnabled ? (
                <Volume2 className="h-4 w-4 text-amber-400" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* GTA Quick Menu Bar */}
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={onOpenDealership}
              className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-slate-950/92 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400 hover:bg-slate-900"
            >
              <Car className="h-3.5 w-3.5" />
              <span>Dealership (B)</span>
            </button>
            <button
              type="button"
              onClick={onOpenGarage}
              className="flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-slate-950/92 px-2.5 py-1.5 text-xs font-semibold text-sky-300 hover:border-sky-400 hover:bg-slate-900"
            >
              <Warehouse className="h-3.5 w-3.5" />
              <span>
                Garage ({ownedVehiclesCount}/{totalGarageSlots})
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenShop}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-slate-950/92 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:border-emerald-400 hover:bg-slate-900"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Shop</span>
            </button>
            <button
              type="button"
              onClick={onOpenInventory}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950/92 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:bg-slate-900"
            >
              <Package className="h-3.5 w-3.5 text-amber-400" />
              <span>Inventory (I)</span>
            </button>
            <button
              type="button"
              onClick={onOpenMissions}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950/92 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-400 hover:bg-slate-900"
            >
              <Flag className="h-3.5 w-3.5 text-emerald-400" />
              <span>Missions (N)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Center Dynamic Alerts: Active Mission / Newly Discovered Landmark / Showroom Prompt */}
      <div className="flex flex-col items-center gap-2">
        {hud.activeMission && (
          <div className="pointer-events-auto flex flex-wrap items-center gap-4 rounded-xl border border-emerald-500/70 bg-slate-950/95 px-4 py-2.5 shadow-2xl">
            <div>
              <div className="text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
                Active Mission · Checkpoint {hud.activeMission.checkpointIndex + 1}/
                {hud.activeMission.totalCheckpoints}
              </div>
              <div className="font-display text-sm font-bold text-white">
                {hud.activeMission.title} →{' '}
                <span className="text-amber-300">{hud.activeMission.checkpointLabel}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="font-mono-num font-bold text-sky-300">
                {hud.activeMission.distanceMeters} m
              </span>
              <span className="flex items-center gap-1 font-mono-num font-bold text-amber-400">
                <Timer className="h-3.5 w-3.5" />
                {hud.activeMission.timeLeftSec}s
              </span>
              <button
                type="button"
                onClick={onAbortMission}
                className="rounded border border-rose-500/60 bg-rose-950 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-900"
              >
                Abort
              </button>
            </div>
          </div>
        )}

        {hud.newlyDiscoveredLandmark && (
          <div className="rounded-lg border border-emerald-500/60 bg-slate-950/95 px-5 py-2.5 text-center shadow-xl">
            <div className="text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
              Landmark Discovered · +$10,000 Cash Bonus
            </div>
            <div className="font-display text-base font-bold text-white">
              {hud.newlyDiscoveredLandmark}
            </div>
          </div>
        )}

        {hud.nearShowroom && (
          <button
            type="button"
            onClick={onOpenDealership}
            className="pointer-events-auto flex items-center gap-2 rounded-lg border border-amber-400 bg-slate-950/95 px-4 py-2 text-xs font-bold text-amber-300 shadow-xl hover:bg-slate-900"
          >
            <Car className="h-4 w-4 text-amber-400" />
            <span>Enter {hud.nearShowroom.name} Showroom (Press B)</span>
          </button>
        )}

        {hud.nearProperty && (
          hud.nearProperty.isOwned ? (
            <button
              type="button"
              onClick={onSaveAtSafehouse}
              className="pointer-events-auto flex items-center gap-2 rounded-lg border border-emerald-400 bg-slate-950/95 px-4 py-2 text-xs font-bold text-emerald-300 shadow-xl hover:bg-slate-900"
            >
              <Save className="h-4 w-4 text-emerald-400" />
              <span>Save Game &amp; Rest at {hud.nearProperty.name} (Press H)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onBuyNearProperty}
              className="pointer-events-auto flex items-center gap-2 rounded-lg border border-amber-400 bg-slate-950/95 px-4 py-2 text-xs font-bold text-amber-300 shadow-xl hover:bg-slate-900"
            >
              <Home className="h-4 w-4 text-amber-400" />
              <span>
                Buy {hud.nearProperty.name} · {formatMoney(hud.nearProperty.price)} (Press H)
              </span>
            </button>
          )
        )}

        {hud.combatFeed && (
          <div className="rounded-lg border border-slate-700 bg-slate-950/95 px-4 py-1.5 text-xs font-semibold text-amber-300 shadow-lg">
            {hud.combatFeed}
          </div>
        )}
      </div>

      {/* Bottom Area: Minimap (Left), Collapsible Controls Dock (Center), Speedometer & Weapon (Right) */}
      <div className="flex items-end justify-between gap-3">
        {/* Bottom-Left: Minimap + Vehicle & Door Prompts */}
        <div className="pointer-events-auto flex flex-col items-start gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {(hud.nearbyVehicleLabel || hud.inVehicle) && (
              <button
                type="button"
                onClick={onToggleVehicle}
                className="rounded-lg border border-amber-500/60 bg-slate-950/95 px-3 py-1.5 text-xs font-semibold text-amber-300 shadow-lg hover:bg-slate-900"
              >
                {hud.inVehicle
                  ? `Press F · Exit ${hud.vehicleLabel}`
                  : `Press F · Ride ${hud.nearbyVehicleLabel}`}
              </button>
            )}

            {hud.canOpenDoors && (
              <button
                type="button"
                onClick={onToggleDoors}
                className="flex items-center gap-1.5 rounded-lg border border-sky-500/60 bg-slate-950/95 px-3 py-1.5 text-xs font-semibold text-sky-300 shadow-lg hover:bg-slate-900"
              >
                <DoorOpen className="h-3.5 w-3.5" />
                <span>Press G · {hud.doorsOpen ? 'Close Doors' : 'Open Doors'}</span>
              </button>
            )}
          </div>

          {!showTouchPad && (
            <Minimap
              playerX={hud.playerX}
              playerZ={hud.playerZ}
              playerYaw={hud.playerYaw}
              gpsWaypoint={gpsWaypoint}
              discoveredLandmarks={hud.discoveredLandmarks}
              onOpenFullMap={onOpenFullMap}
            />
          )}
        </div>

        {/* Bottom-Center: Collapsible Environment & Utility Dock */}
        <div className="pointer-events-auto hidden flex-col items-center md:flex">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="flex items-center gap-1 rounded-t-lg border border-b-0 border-slate-700 bg-slate-950/90 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white"
          >
            {dockOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
            <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
          </button>

          {dockOpen && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/95 px-3.5 py-2 shadow-2xl">
              {/* Time presets */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSetTimeOfDay(6.8)}
                  title="Dawn"
                  className="rounded-md p-1.5 text-slate-300 hover:bg-slate-800 hover:text-amber-300"
                >
                  <Sun className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSetTimeOfDay(13.0)}
                  title="Tropical Noon"
                  className="rounded-md px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
                >
                  Noon
                </button>
                <button
                  type="button"
                  onClick={() => onSetTimeOfDay(17.8)}
                  title="Arabian Sea Sunset"
                  className="rounded-md p-1.5 text-slate-300 hover:bg-slate-800 hover:text-orange-400"
                >
                  <Sunset className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSetTimeOfDay(22.0)}
                  title="Goa Nightlife"
                  className="rounded-md p-1.5 text-slate-300 hover:bg-slate-800 hover:text-sky-300"
                >
                  <Moon className="h-4 w-4" />
                </button>
              </div>

              <div className="h-5 w-px bg-slate-800" />

              {/* Weather presets */}
              <div className="flex items-center gap-1">
                {(['clear', 'monsoon', 'storm'] as WeatherMode[]).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => onSetWeather(w)}
                    className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                      hud.weather === w ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {w !== 'clear' && <CloudRain className="h-3 w-3" />}
                    <span>{w}</span>
                  </button>
                ))}
              </div>

              <div className="h-5 w-px bg-slate-800" />

              <button
                type="button"
                onClick={onToggleQuality}
                className="rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-500"
              >
                {lowQuality ? 'Eco GPU' : '4K Detail'}
              </button>

              <button
                type="button"
                onClick={() => setShowTouchPad((v) => !v)}
                title="Toggle On-Screen Controls"
                className={`rounded-md p-1.5 ${
                  showTouchPad ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Gamepad2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom-Right: Equipped Weapon + Speedometer / GPS Distance */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          {equippedWeaponMeta && !hud.inVehicle && (
            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950/92 px-3 py-1.5 shadow-lg">
              <Crosshair className="h-3.5 w-3.5 text-amber-400" />
              <div className="text-xs">
                <div className="font-semibold text-white">{equippedWeaponMeta.name}</div>
              </div>
              <button
                type="button"
                onClick={onTriggerWeapon}
                className="ml-1 flex items-center gap-1 rounded bg-rose-500 px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-rose-400"
              >
                <Crosshair className="h-3 w-3" />
                <span>Fire (Q / Click)</span>
              </button>
            </div>
          )}

          {gpsWaypoint && (
            <div className="rounded-lg border border-amber-500/40 bg-slate-950/92 px-3 py-1.5 text-right text-xs">
              <div className="text-slate-400">GPS · {gpsWaypoint.label}</div>
              <div className="font-mono-num font-semibold text-amber-400">
                {(Math.hypot(gpsWaypoint.x - hud.playerX, gpsWaypoint.z - hud.playerZ) / 1000).toFixed(2)} km
              </div>
            </div>
          )}

          <div className="rounded-lg border border-slate-800 bg-slate-950/92 px-3.5 py-2 text-right shadow-lg">
            <div className="flex items-baseline justify-end gap-1.5">
              <span className="font-display font-mono-num text-2xl font-bold text-white sm:text-3xl">
                {hud.speedKmh}
              </span>
              <span className="text-xs font-medium text-slate-400">km/h</span>
            </div>
            <div className="text-[11px] text-slate-400">
              {hud.inVehicle ? hud.vehicleLabel : 'On Foot'} · {hud.fps} FPS
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Touch Virtual Controls Overlay */}
      {showTouchPad && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 flex items-end justify-between px-4 sm:px-8">
          {/* Left Analog Pad */}
          <div
            ref={joyRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              handleJoyPointer(e);
            }}
            onPointerMove={(e) => {
              if (e.buttons > 0) handleJoyPointer(e);
            }}
            onPointerUp={resetJoy}
            onPointerCancel={resetJoy}
            className="pointer-events-auto relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-slate-600/80 bg-slate-950/75"
          >
            <div
              className="h-11 w-11 rounded-full bg-amber-500 shadow-lg"
              style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
            />
          </div>

          {/* Right Action Buttons */}
          <div className="pointer-events-auto flex items-center gap-2.5">
            {equippedWeaponMeta && !hud.inVehicle && (
              <button
                type="button"
                onClick={onTriggerWeapon}
                className="flex h-14 w-14 items-center justify-center rounded-full border border-rose-400 bg-rose-600/90 text-xs font-bold text-white active:bg-rose-500"
              >
                Fire
              </button>
            )}
            <button
              type="button"
              onPointerDown={() => onTouchInputChange({ jump: true, brake: true })}
              onPointerUp={() => onTouchInputChange({ jump: false, brake: false })}
              onPointerCancel={() => onTouchInputChange({ jump: false, brake: false })}
              className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-600 bg-slate-950/85 text-xs font-bold text-white active:bg-slate-800"
            >
              {hud.inVehicle ? 'Brake' : 'Jump'}
            </button>
            <button
              type="button"
              onPointerDown={() => onTouchInputChange({ sprint: true, moveY: hud.inVehicle ? 1 : 0 })}
              onPointerUp={() => onTouchInputChange({ sprint: false, moveY: 0 })}
              onPointerCancel={() => onTouchInputChange({ sprint: false, moveY: 0 })}
              className="flex h-16 w-16 items-center justify-center rounded-full border border-amber-400 bg-amber-500/90 text-xs font-bold text-slate-950 active:bg-amber-400"
            >
              {hud.inVehicle ? 'Gas' : 'Sprint'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

