import React, { useState } from 'react';
import { Car, Check, DoorOpen, ShoppingBag, X } from 'lucide-react';
import { VEHICLE_CATALOG, VehicleCatalogItem, formatMoney } from '../game/economyData';
import { PurchaseResult } from '../game/useGameEconomy';
import { StudioModelPreview } from './StudioModelPreview';

interface DealershipModalProps {
  isOpen: boolean;
  showroomName?: string;
  cash: number;
  bank: number;
  ownedCount: number;
  totalGarageSlots: number;
  onClose: () => void;
  onBuyVehicle: (item: VehicleCatalogItem, colorHex: string) => PurchaseResult;
  onOpenProperties: () => void;
}

export const DealershipModal: React.FC<DealershipModalProps> = ({
  isOpen,
  showroomName,
  cash,
  bank,
  ownedCount,
  totalGarageSlots,
  onClose,
  onBuyVehicle,
  onOpenProperties,
}) => {
  const [selected, setSelected] = useState<VehicleCatalogItem>(VEHICLE_CATALOG[6]); // Aventador default
  const [selectedColor, setSelectedColor] = useState<string>(VEHICLE_CATALOG[6].defaultColor);
  const [doorsPreview, setDoorsPreview] = useState(true);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [filterCat, setFilterCat] = useState<string>('All');

  if (!isOpen) return null;

  const totalFunds = cash + bank;
  const canAfford = totalFunds >= selected.price;
  const hasSlot = ownedCount < totalGarageSlots;
  const categories = ['All', 'Supercar', 'Sports Coupe', 'Luxury SUV', 'Indian Classic', 'Two-Wheeler'];
  const list =
    filterCat === 'All' ? VEHICLE_CATALOG : VEHICLE_CATALOG.filter((v) => v.category === filterCat);

  const handleSelect = (item: VehicleCatalogItem) => {
    setSelected(item);
    setSelectedColor(item.defaultColor);
    setFeedback(null);
  };

  const handlePurchase = () => {
    const res = onBuyVehicle(selected, selectedColor);
    setFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) {
      setTimeout(() => {
        onClose();
      }, 650);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-3 sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-amber-400 uppercase">
              {showroomName ?? 'Goa Prestige Auto Dealership'}
            </div>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Luxury &amp; Street Vehicle Showroom
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs">
              <div>
                <span className="text-slate-400">Cash </span>
                <span className="font-mono-num font-bold text-emerald-400">{formatMoney(cash)}</span>
              </div>
              <div className="h-3.5 w-px bg-slate-800" />
              <div>
                <span className="text-slate-400">Bank </span>
                <span className="font-mono-num font-bold text-sky-400">{formatMoney(bank)}</span>
              </div>
              <div className="h-3.5 w-px bg-slate-800" />
              <div>
                <span className="text-slate-400">Garage </span>
                <span className="font-mono-num font-bold text-amber-400">
                  {ownedCount}/{totalGarageSlots}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 bg-slate-950/60 px-5 py-2.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                filterCat === cat
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
          {/* Vehicle List */}
          <div className="space-y-2 overflow-y-auto border-b border-slate-800 p-4 lg:col-span-5 lg:border-r lg:border-b-0">
            {list.map((v) => {
              const active = v.kind === selected.kind;
              const affordable = totalFunds >= v.price;
              return (
                <button
                  key={v.kind}
                  type="button"
                  onClick={() => handleSelect(v)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-amber-400 bg-slate-800'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-amber-400">{v.brand} · {v.category}</div>
                    <div className="truncate font-display text-sm font-bold text-white">{v.name}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono-num text-sm font-bold ${
                        affordable ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {formatMoney(v.price)}
                    </div>
                    <div className="text-[11px] text-slate-400">{v.topSpeedKmh} km/h</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 3D Preview & Specs */}
          <div className="flex flex-col justify-between gap-4 overflow-y-auto p-5 lg:col-span-7">
            <div className="space-y-4">
              <div className="relative">
                <StudioModelPreview
                  mode="vehicle"
                  vehicleKind={selected.kind}
                  vehicleColor={selectedColor}
                  openDoors={doorsPreview && selected.hasOpeningDoors}
                  heightClass="h-60 sm:h-64"
                />
                {selected.hasOpeningDoors && (
                  <button
                    type="button"
                    onClick={() => setDoorsPreview((d) => !d)}
                    className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-950/90 px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400"
                  >
                    <DoorOpen className="h-3.5 w-3.5" />
                    <span>
                      {doorsPreview
                        ? selected.scissorDoors
                          ? 'Close Scissor Doors'
                          : 'Close Doors'
                        : selected.scissorDoors
                          ? 'Open Scissor Doors'
                          : 'Open Doors'}
                    </span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-amber-400">{selected.brand}</div>
                  <h3 className="font-display text-2xl font-bold text-white">{selected.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{selected.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Showroom Price</div>
                  <div className="font-mono-num text-2xl font-bold text-emerald-400">
                    {formatMoney(selected.price)}
                  </div>
                </div>
              </div>

              {/* Paint Swatches */}
              <div>
                <div className="mb-1.5 text-xs font-medium text-slate-400">Factory Paint Finish</div>
                <div className="flex flex-wrap items-center gap-2">
                  {selected.colors.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setSelectedColor(c.hex)}
                      className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs ${
                        selectedColor === c.hex
                          ? 'border-amber-400 bg-slate-800 text-white'
                          : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span
                        className="inline-block h-3.5 w-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Performance Bars */}
              <div className="grid grid-cols-3 gap-3 rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Top Speed</span>
                    <span className="font-mono-num text-white">{selected.topSpeedKmh} km/h</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{ width: `${Math.min(100, (selected.topSpeedKmh / 350) * 100)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Acceleration</span>
                    <span className="font-mono-num text-white">{selected.accelRating}/100</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: `${selected.accelRating}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Handling</span>
                    <span className="font-mono-num text-white">{selected.handlingRating}/100</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-sky-400"
                      style={{ width: `${selected.handlingRating}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-800 pt-3">
              {feedback && (
                <div
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                    feedback.ok
                      ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                      : 'border-rose-500/60 bg-rose-950/60 text-rose-300'
                  }`}
                >
                  {feedback.ok && <Check className="h-4 w-4 shrink-0" />}
                  <span>{feedback.msg}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                {!hasSlot ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenProperties();
                    }}
                    className="flex items-center gap-2 rounded-lg border border-amber-500 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-500/25"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Garage Full ({ownedCount}/{totalGarageSlots}) · Buy Garage Property</span>
                  </button>
                ) : (
                  <div className="text-xs text-slate-400">
                    Vehicle spawns delivered beside you and saves permanently to your Garage.
                  </div>
                )}

                <button
                  type="button"
                  disabled={!canAfford || !hasSlot}
                  onClick={handlePurchase}
                  className={`flex items-center gap-2 rounded-lg px-6 py-2.5 font-display text-sm font-bold transition-colors ${
                    canAfford && hasSlot
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'cursor-not-allowed bg-slate-800 text-slate-500'
                  }`}
                >
                  <Car className="h-4 w-4" />
                  <span>
                    {!hasSlot
                      ? 'Garage Full'
                      : !canAfford
                        ? 'Insufficient Funds'
                        : `Buy & Deliver · ${formatMoney(selected.price)}`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
