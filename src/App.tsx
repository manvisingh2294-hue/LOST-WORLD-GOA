import { useCallback, useEffect, useRef, useState } from 'react';
import { CityId } from './world/goaMapData';
import { GoaGameEngine, HudStateSnapshot, TouchInputState } from './game/GameEngine';
import { WeatherMode } from './world/weatherAndSky';
import { MissionDef, OwnedVehicleRecord, PROPERTY_CATALOG, VehicleCatalogItem, formatMoney } from './game/economyData';
import { MissionCompletionResult, useGameEconomy } from './game/useGameEconomy';
import { GameHUD } from './components/GameHUD';
import { FullMapModal } from './components/FullMapModal';
import { DealershipModal } from './components/DealershipModal';
import { GarageModal } from './components/GarageModal';
import { ShopModal } from './components/ShopModal';
import { InventoryModal } from './components/InventoryModal';
import { MissionsModal } from './components/MissionsModal';
import { MissionRewardOverlay } from './components/MissionRewardOverlay';

type ActiveModal = 'map' | 'dealership' | 'garage' | 'shop' | 'inventory' | 'missions' | null;
type ShopTab = 'properties' | 'wardrobe' | 'armory' | 'bank';

const INITIAL_HUD: HudStateSnapshot = {
  playerX: -440,
  playerY: 3.2,
  playerZ: 162,
  playerYaw: Math.PI,
  cameraYaw: 0,
  regionName: 'Panjim (Panaji)',
  regionSubtitle: 'Capital City · Mandovi Riverfront',
  cityId: 'panjim',
  speedKmh: 0,
  inVehicle: false,
  vehicleLabel: null,
  nearbyVehicleLabel: null,
  doorsOpen: false,
  canOpenDoors: false,
  nearShowroom: null,
  nearProperty: null,
  equippedWeapon: 'viper_pistol',
  playerHp: 100,
  wantedLevel: 0,
  isWasted: false,
  activeMission: null,
  discoveredLandmarks: [],
  newlyDiscoveredLandmark: null,
  combatFeed: null,
  timeOfDay: 15.6,
  weather: 'clear',
  fps: 60,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GoaGameEngine | null>(null);

  const economy = useGameEconomy();
  const {
    save,
    totalGarageSlots,
    hasVipPass,
    equippedAppearance,
    depositToBank,
    withdrawFromBank,
    buyVehicle,
    updateVehicleParkedPosition,
    buyProperty,
    buyOrEquipClothing,
    buyWeapon,
    equipWeapon,
    claimLandmarkBonus,
    claimMissionReward,
    awardStreetCash,
    applyHospitalFee,
    saveGameLocation,
  } = economy;

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [shopTab, setShopTab] = useState<ShopTab>('properties');
  const [lowQuality, setLowQuality] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [hud, setHud] = useState<HudStateSnapshot>(INITIAL_HUD);
  const [gpsWaypoint, setGpsWaypoint] = useState<{ x: number; z: number; label: string } | null>(null);
  const [missionResult, setMissionResult] = useState<MissionCompletionResult | null>(null);
  const [missionFailedMsg, setMissionFailedMsg] = useState<string | null>(null);
  const [wastedFee, setWastedFee] = useState<number | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Refs for stable engine callback closures
  const hudRef = useRef(hud);
  hudRef.current = hud;
  const activeModalRef = useRef(activeModal);
  activeModalRef.current = activeModal;
  const economyActionsRef = useRef({
    claimLandmarkBonus,
    claimMissionReward,
    updateVehicleParkedPosition,
    awardStreetCash,
    applyHospitalFee,
    saveGameLocation,
  });
  economyActionsRef.current = {
    claimLandmarkBonus,
    claimMissionReward,
    updateVehicleParkedPosition,
    awardStreetCash,
    applyHospitalFee,
    saveGameLocation,
  };
  const initialSaveRef = useRef({ save, equippedAppearance });
  initialSaveRef.current = { save, equippedAppearance };

  const flashBanner = useCallback((msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => {
      setStatusBanner((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new GoaGameEngine(
      mount,
      {
        onHudUpdate: (snap) => setHud(snap),
        onLandmarkBonus: (id, name) => {
          economyActionsRef.current.claimLandmarkBonus(id, name);
        },
        onMissionComplete: (mission, bonusSec) => {
          const res = economyActionsRef.current.claimMissionReward(mission, bonusSec);
          setMissionFailedMsg(null);
          setMissionResult(res);
        },
        onMissionFail: (mission, reason) => {
          setMissionResult(null);
          setMissionFailedMsg(`${mission.title} — ${reason}. Try again from the Missions menu!`);
        },
        onOwnedVehicleMoved: (uid, x, z, yaw) => {
          economyActionsRef.current.updateVehicleParkedPosition(uid, x, z, yaw);
        },
        onStreetCashEarned: (amount, label) => {
          economyActionsRef.current.awardStreetCash(amount, label);
        },
        onSaveGame: (x, z, yaw, safehouseName) => {
          economyActionsRef.current.saveGameLocation(x, z, yaw, safehouseName);
          flashBanner(`Game Saved at ${safehouseName}`);
        },
        onPlayerWasted: () => {
          const fee = economyActionsRef.current.applyHospitalFee(2500);
          setWastedFee(fee);
        },
      },
      lowQuality
    );
    engineRef.current = engine;

    const snapSave = initialSaveRef.current.save;
    const app = initialSaveRef.current.equippedAppearance;
    engine.setDiscoveredLandmarks(snapSave.discoveredLandmarks);
    engine.setOwnedProperties(snapSave.ownedProperties);
    engine.applyAppearance(app.shirtHex, app.pantsHex, app.hasSunglasses);
    engine.equipWeapon(snapSave.equippedWeapon);

    // Restore any owned vehicles that were parked in Goa
    for (const veh of snapSave.ownedVehicles) {
      if (veh.parkedX !== undefined && veh.parkedZ !== undefined) {
        engine.spawnGarageVehicle(veh, false, false);
      }
    }

    if (isPlaying) {
      engine.setPlaying(true);
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // Re-create engine only when lowQuality mode is explicitly toggled
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lowQuality]);

  // Keep character outfit, owned properties & equipped weapon synced with economy save
  useEffect(() => {
    engineRef.current?.applyAppearance(
      equippedAppearance.shirtHex,
      equippedAppearance.pantsHex,
      equippedAppearance.hasSunglasses
    );
  }, [equippedAppearance]);

  useEffect(() => {
    engineRef.current?.equipWeapon(save.equippedWeapon);
  }, [save.equippedWeapon]);

  useEffect(() => {
    engineRef.current?.setOwnedProperties(save.ownedProperties);
  }, [save.ownedProperties]);

  const handleSaveAtSafehouse = useCallback(() => {
    engineRef.current?.saveAtSafehouse();
  }, []);

  const handleBuyNearProperty = useCallback(() => {
    const np = hudRef.current.nearProperty;
    if (!np || np.isOwned) return;
    const prop = PROPERTY_CATALOG.find((p) => p.id === np.id);
    if (!prop) return;
    const res = buyProperty(prop);
    if (res.ok) {
      flashBanner(res.message);
    } else {
      flashBanner(res.message);
      setShopTab('properties');
      setActiveModal('shop');
    }
  }, [buyProperty, flashBanner]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying) return;
      if (e.code === 'Escape') {
        setActiveModal(null);
        setMissionResult(null);
        setMissionFailedMsg(null);
        return;
      }
      if (e.code === 'KeyM') {
        setActiveModal((m) => (m === 'map' ? null : 'map'));
      } else if (e.code === 'KeyB') {
        setActiveModal((m) => (m === 'dealership' ? null : 'dealership'));
      } else if (e.code === 'KeyG') {
        if (hudRef.current.canOpenDoors && activeModalRef.current === null) {
          engineRef.current?.toggleDoors();
        } else {
          setActiveModal((m) => (m === 'garage' ? null : 'garage'));
        }
      } else if (e.code === 'KeyI') {
        setActiveModal((m) => (m === 'inventory' ? null : 'inventory'));
      } else if (e.code === 'KeyN') {
        setActiveModal((m) => (m === 'missions' ? null : 'missions'));
      } else if (e.code === 'KeyH') {
        const np = hudRef.current.nearProperty;
        if (np) {
          if (np.isOwned) handleSaveAtSafehouse();
          else handleBuyNearProperty();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPlaying, handleSaveAtSafehouse, handleBuyNearProperty]);

  const handleStartGame = useCallback((startCity: CityId) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.teleportToCity(startCity);
    eng.setPlaying(true);
    setIsPlaying(true);
  }, []);

  const handleContinueSavedGame = useCallback(() => {
    const eng = engineRef.current;
    if (!eng || !save.savedLocation) return;
    eng.teleportTo(save.savedLocation.x, save.savedLocation.z, save.savedLocation.yaw);
    eng.setPlaying(true);
    setIsPlaying(true);
    flashBanner(`Resumed at ${save.savedLocation.safehouseName}`);
  }, [save.savedLocation, flashBanner]);

  const handleTeleportCity = useCallback((cityId: CityId) => {
    engineRef.current?.teleportToCity(cityId);
  }, []);

  const handleTeleportCoords = useCallback((x: number, z: number, yaw = 0) => {
    engineRef.current?.teleportTo(x, z, yaw);
  }, []);

  const handleSetWaypoint = useCallback((wp: { x: number; z: number; label: string } | null) => {
    setGpsWaypoint(wp);
    engineRef.current?.setGpsWaypoint(wp);
  }, []);

  const handleTouchInputChange = useCallback((patch: Partial<TouchInputState>) => {
    if (!engineRef.current) return;
    Object.assign(engineRef.current.touchInput, patch);
  }, []);

  const handleBuyVehicle = useCallback(
    (item: VehicleCatalogItem, colorHex: string) => {
      const res = buyVehicle(item, colorHex);
      if (res.ok && res.spawnedVehicle && engineRef.current) {
        const spawned = engineRef.current.spawnGarageVehicle(res.spawnedVehicle, true, false);
        updateVehicleParkedPosition(res.spawnedVehicle.uid, spawned.x, spawned.z, spawned.yaw);
      }
      return res;
    },
    [buyVehicle, updateVehicleParkedPosition]
  );

  const handleSpawnGarageVehicle = useCallback(
    (record: OwnedVehicleRecord) => {
      const eng = engineRef.current;
      if (!eng) return;
      const spawned = eng.spawnGarageVehicle(record, true, true);
      updateVehicleParkedPosition(record.uid, spawned.x, spawned.z, spawned.yaw);
    },
    [updateVehicleParkedPosition]
  );

  const handleStartMission = useCallback((m: MissionDef) => {
    engineRef.current?.startMission(m);
    const first = m.checkpoints[0];
    if (first) {
      setGpsWaypoint({ x: first.x, z: first.z, label: first.label });
      engineRef.current?.setGpsWaypoint({ x: first.x, z: first.z, label: first.label });
    }
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      {/* Dedicated WebGL Mount Container */}
      <div ref={canvasMountRef} className="absolute inset-0 h-full w-full" />

      {/* Semantic HUD Overlay */}
      <GameHUD
        isPlaying={isPlaying}
        hud={hud}
        gpsWaypoint={gpsWaypoint}
        audioEnabled={audioEnabled}
        lowQuality={lowQuality}
        cash={save.cash}
        bank={save.bank}
        ownedVehiclesCount={save.ownedVehicles.length}
        totalGarageSlots={totalGarageSlots}
        savedLocation={save.savedLocation}
        onStartGame={handleStartGame}
        onContinueSavedGame={handleContinueSavedGame}
        onOpenFullMap={() => setActiveModal('map')}
        onOpenDealership={() => setActiveModal('dealership')}
        onOpenGarage={() => setActiveModal('garage')}
        onOpenShop={() => {
          setShopTab('properties');
          setActiveModal('shop');
        }}
        onOpenInventory={() => setActiveModal('inventory')}
        onOpenMissions={() => setActiveModal('missions')}
        onAbortMission={() => engineRef.current?.abortMission()}
        onToggleVehicle={() => engineRef.current?.toggleVehicle()}
        onToggleDoors={() => engineRef.current?.toggleDoors()}
        onTriggerWeapon={() => engineRef.current?.fireEquippedWeapon()}
        onSaveAtSafehouse={handleSaveAtSafehouse}
        onBuyNearProperty={handleBuyNearProperty}
        onSetTimeOfDay={(h) => engineRef.current?.setTimeOfDay(h)}
        onSetWeather={(w: WeatherMode) => engineRef.current?.setWeather(w)}
        onToggleAudio={() => {
          if (engineRef.current) {
            setAudioEnabled(engineRef.current.toggleAudio());
          }
        }}
        onToggleQuality={() => setLowQuality((q) => !q)}
        onTouchInputChange={handleTouchInputChange}
      />

      {statusBanner && (
        <div className="pointer-events-none fixed top-24 left-1/2 z-40 -translate-x-1/2 rounded-lg border border-emerald-400 bg-slate-950/95 px-5 py-2 text-sm font-bold text-emerald-300 shadow-2xl">
          {statusBanner}
        </div>
      )}

      {/* Interactive Full Goa World Map */}
      <FullMapModal
        isOpen={activeModal === 'map'}
        playerX={hud.playerX}
        playerZ={hud.playerZ}
        playerYaw={hud.playerYaw}
        gpsWaypoint={gpsWaypoint}
        discoveredLandmarks={hud.discoveredLandmarks}
        ownedVehicles={save.ownedVehicles}
        ownedProperties={save.ownedProperties}
        onClose={() => setActiveModal(null)}
        onTeleportCity={handleTeleportCity}
        onTeleportCoords={handleTeleportCoords}
        onSetWaypoint={handleSetWaypoint}
        onOpenDealership={() => setActiveModal('dealership')}
      />

      {/* Luxury Vehicle Dealership */}
      <DealershipModal
        isOpen={activeModal === 'dealership'}
        showroomName={hud.nearShowroom?.name}
        cash={save.cash}
        bank={save.bank}
        ownedCount={save.ownedVehicles.length}
        totalGarageSlots={totalGarageSlots}
        onClose={() => setActiveModal(null)}
        onBuyVehicle={handleBuyVehicle}
        onOpenProperties={() => {
          setShopTab('properties');
          setActiveModal('shop');
        }}
      />

      {/* Player Garage & Properties */}
      <GarageModal
        isOpen={activeModal === 'garage'}
        ownedVehicles={save.ownedVehicles}
        ownedProperties={save.ownedProperties}
        totalGarageSlots={totalGarageSlots}
        onClose={() => setActiveModal(null)}
        onSpawnVehicle={handleSpawnGarageVehicle}
        onOpenDealership={() => setActiveModal('dealership')}
        onTeleportProperty={handleTeleportCoords}
      />

      {/* Goa Shop: Properties, Wardrobe, 3D Armory, Bank */}
      <ShopModal
        isOpen={activeModal === 'shop'}
        initialTab={shopTab}
        save={save}
        onClose={() => setActiveModal(null)}
        onBuyProperty={buyProperty}
        onBuyOrEquipClothing={buyOrEquipClothing}
        onBuyWeapon={buyWeapon}
        onDeposit={depositToBank}
        onWithdraw={withdrawFromBank}
      />

      {/* Player Weapon & Gear Inventory */}
      <InventoryModal
        isOpen={activeModal === 'inventory'}
        save={save}
        onClose={() => setActiveModal(null)}
        onEquipWeapon={equipWeapon}
        onOpenArmory={() => {
          setShopTab('armory');
          setActiveModal('shop');
        }}
      />

      {/* Missions & Time Trials */}
      <MissionsModal
        isOpen={activeModal === 'missions'}
        activeMission={hud.activeMission}
        completedMissions={save.completedMissions}
        hasVipPass={hasVipPass}
        onClose={() => setActiveModal(null)}
        onStartMission={handleStartMission}
        onAbortMission={() => engineRef.current?.abortMission()}
      />

      {/* Mission Passed / Failed Overlay */}
      <MissionRewardOverlay
        result={missionResult}
        failedMessage={missionFailedMsg}
        onDismiss={() => {
          setMissionResult(null);
          setMissionFailedMsg(null);
        }}
      />

      {/* WASTED Hospital Respawn Overlay */}
      {wastedFee !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-6">
          <div className="max-w-md rounded-xl border border-rose-500/70 bg-slate-900 p-7 text-center shadow-2xl">
            <div className="font-display text-5xl font-black tracking-widest text-rose-500">
              WASTED
            </div>
            <p className="mt-3 text-sm text-slate-300">
              You were treated at Goa Medical Clinic. Wanted Level has been cleared and{' '}
              <span className="font-mono-num font-bold text-rose-400">
                {formatMoney(wastedFee)}
              </span>{' '}
              was billed for emergency care.
            </p>
            <button
              type="button"
              onClick={() => {
                setWastedFee(null);
                engineRef.current?.respawnAfterWasted();
              }}
              className="mt-6 w-full rounded-lg bg-emerald-500 py-3 font-display text-sm font-bold tracking-wide text-slate-950 hover:bg-emerald-400"
            >
              Respawn at Panjim Safehouse
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

