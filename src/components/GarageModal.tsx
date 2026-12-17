import React, { useState } from 'react';
import { Car, DoorOpen, KeyRound, MapPin, Warehouse, X } from 'lucide-react';
import {
  OwnedVehicleRecord,
  PROPERTY_CATALOG,
  VEHICLE_CATALOG,
  formatMoney,
} from '../game/economyData';
import { StudioModelPreview } from './StudioModelPreview';

interface GarageModalProps {
  isOpen: boolean;
  ownedVehicles: OwnedVehicleRecord[];
  ownedProperties: string[];
  totalGarageSlots: number;
  onClose: () => void;
  onSpawnVehicle: (record: OwnedVehicleRecord) => void;
  onOpenDealership: () => void;
  onTeleportProperty: (x: number, z: number, yaw: number) => void;
}

export const GarageModal: React.FC<GarageModalProps> = ({
  isOpen,
  ownedVehicles,
  ownedProperties,
  totalGarageSlots,
  onClose,
  onSpawnVehicle,
  onOpenDealership,
  onTeleportProperty,
}) => {
  const [selectedUid, setSelectedUid] = useState<string>(ownedVehicles[0]?.uid ?? '');
  const [doorsOpen, setDoorsOpen] = useState(false);

  if (!isOpen) return null;

  const activeRecord = ownedVehicles.find((v) => v.uid === selectedUid) ?? ownedVehicles[0];
  const activeMeta = activeRecord
    ? VEHICLE_CATALOG.find((c) => c.kind === activeRecord.kind)
    : undefined;

  const myProperties = PROPERTY_CATALOG.filter((p) => ownedProperties.includes(p.id));

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-3 sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-sky-400 uppercase">
              Personal Fleet · {ownedVehicles.length} / {totalGarageSlots} Bays Occupied
            </div>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Player Garage &amp; Owned Properties
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
          {/* Owned Vehicles List + Properties */}
          <div className="flex flex-col gap-5 overflow-y-auto border-b border-slate-800 p-4 lg:col-span-5 lg:border-r lg:border-b-0">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Saved Vehicles
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDealership();
                  }}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300"
                >
                  + Buy More
                </button>
              </div>

              <div className="space-y-2">
                {ownedVehicles.map((rec) => {
                  const meta = VEHICLE_CATALOG.find((c) => c.kind === rec.kind);
                  const isSel = activeRecord?.uid === rec.uid;
                  return (
                    <button
                      key={rec.uid}
                      type="button"
                      onClick={() => setSelectedUid(rec.uid)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left ${
                        isSel
                          ? 'border-sky-400 bg-slate-800'
                          : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-white/30"
                          style={{ backgroundColor: rec.color }}
                        />
                        <div className="min-w-0">
                          <div className="truncate font-display text-sm font-bold text-white">
                            {meta?.name ?? rec.kind}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {rec.parkedX !== undefined
                              ? `Parked at (${Math.round(rec.parkedX)}, ${Math.round(rec.parkedZ ?? 0)})`
                              : 'Ready in Storage'}
                          </div>
                        </div>
                      </div>
                      <Car className="h-4 w-4 shrink-0 text-slate-400" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Owned Properties ({myProperties.length})
              </div>
              {myProperties.length === 0 ? (
                <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-3 text-xs text-slate-400">
                  No real estate owned yet. Purchase houses or multi-car garages in the Goa Shop to expand capacity.
                </div>
              ) : (
                <div className="space-y-2">
                  {myProperties.map((prop) => (
                    <div
                      key={prop.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                          <Warehouse className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="truncate">{prop.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          +{prop.garageSlots} Garage Bays · {formatMoney(prop.price)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onTeleportProperty(prop.spawnPoint.x, prop.spawnPoint.z, prop.spawnPoint.yaw);
                          onClose();
                        }}
                        className="flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-700"
                      >
                        <MapPin className="h-3 w-3" />
                        <span>Visit</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Selected Garage Vehicle Inspector */}
          <div className="flex flex-col justify-between gap-4 p-5 lg:col-span-7">
            {activeRecord && activeMeta ? (
              <>
                <div className="space-y-4">
                  <div className="relative">
                    <StudioModelPreview
                      mode="vehicle"
                      vehicleKind={activeRecord.kind}
                      vehicleColor={activeRecord.color}
                      openDoors={doorsOpen && activeMeta.hasOpeningDoors}
                      heightClass="h-64"
                    />
                    {activeMeta.hasOpeningDoors && (
                      <button
                        type="button"
                        onClick={() => setDoorsOpen((d) => !d)}
                        className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-950/90 px-2.5 py-1.5 text-xs font-semibold text-amber-300"
                      >
                        <DoorOpen className="h-3.5 w-3.5" />
                        <span>{doorsOpen ? 'Close Doors' : 'Inspect Doors'}</span>
                      </button>
                    )}
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-sky-400">
                      {activeMeta.brand} · {activeMeta.category}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white">{activeMeta.name}</h3>
                    <p className="mt-1 text-xs text-slate-300">{activeMeta.description}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
                  <div className="text-xs text-slate-400">
                    Spawns directly beside you in Goa and saves where you park it.
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSpawnVehicle(activeRecord);
                      onClose();
                    }}
                    className="flex items-center gap-2 rounded-lg bg-sky-500 px-6 py-2.5 font-display text-sm font-bold text-slate-950 hover:bg-sky-400"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>Deliver &amp; Drive Now</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Select a vehicle from your garage.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
