import React, { useState } from 'react';
import { Backpack, Check, Crosshair, Shield, X } from 'lucide-react';
import {
  PlayerEconomySave,
  SHOP_CATALOG,
  WEAPON_CATALOG,
  WeaponId,
} from '../game/economyData';
import { StudioModelPreview } from './StudioModelPreview';

interface InventoryModalProps {
  isOpen: boolean;
  save: PlayerEconomySave;
  onClose: () => void;
  onEquipWeapon: (id: WeaponId | null) => void;
  onOpenArmory: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  isOpen,
  save,
  onClose,
  onEquipWeapon,
  onOpenArmory,
}) => {
  const [selectedWeapon, setSelectedWeapon] = useState<WeaponId>(
    save.equippedWeapon ?? save.ownedWeapons[0] ?? 'viper_pistol'
  );

  if (!isOpen) return null;

  const ownedWeaponItems = WEAPON_CATALOG.filter((w) => save.ownedWeapons.includes(w.id));
  const activeWeapon =
    ownedWeaponItems.find((w) => w.id === selectedWeapon) ?? ownedWeaponItems[0] ?? WEAPON_CATALOG[0];

  const ownedClothes = SHOP_CATALOG.filter((c) => save.ownedClothing.includes(c.id));

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-3 sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-amber-400 uppercase">
              3D Equipment &amp; Wardrobe Loadout
            </div>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Player Weapon &amp; Gear Inventory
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
          {/* Left: Owned Weapons + Owned Gear */}
          <div className="space-y-5 overflow-y-auto border-b border-slate-800 p-4 lg:col-span-5 lg:border-r lg:border-b-0">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Owned 3D Weapons ({ownedWeaponItems.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenArmory();
                  }}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300"
                >
                  + Armory Shop
                </button>
              </div>

              <div className="space-y-2">
                {ownedWeaponItems.map((w) => {
                  const isEquipped = save.equippedWeapon === w.id;
                  const isSel = activeWeapon?.id === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setSelectedWeapon(w.id)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left ${
                        isSel
                          ? 'border-amber-400 bg-slate-800'
                          : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="text-[11px] font-medium text-amber-400">{w.category}</div>
                        <div className="font-display text-sm font-bold text-white">{w.name}</div>
                      </div>
                      {isEquipped && (
                        <span className="flex items-center gap-1 rounded bg-emerald-950 px-2 py-0.5 text-[11px] font-bold text-emerald-300 border border-emerald-700">
                          <Check className="h-3 w-3" /> Equipped
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                <Backpack className="h-3.5 w-3.5" />
                <span>Owned Wardrobe &amp; Passes ({ownedClothes.length})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ownedClothes.map((c) => (
                  <span
                    key={c.id}
                    className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: c.colorHex }}
                    />
                    <span>{c.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: 3D Weapon Studio Inspection */}
          <div className="flex flex-col justify-between gap-4 p-5 lg:col-span-7">
            <div className="space-y-4">
              <StudioModelPreview mode="weapon" weaponId={activeWeapon.id} heightClass="h-64" />

              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                  <Shield className="h-3.5 w-3.5" />
                  <span>{activeWeapon.materialsDesc}</span>
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">{activeWeapon.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{activeWeapon.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Arcade Rating</span>
                    <span className="font-mono-num text-white">{activeWeapon.powerRating}/100</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{ width: `${activeWeapon.powerRating}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Effective Range</span>
                    <span className="font-mono-num text-white">{activeWeapon.rangeMeters} m</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-sky-400"
                      style={{ width: `${Math.min(100, (activeWeapon.rangeMeters / 350) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3">
              <div className="text-xs text-slate-400">
                Press <span className="font-mono-num font-bold text-white">Q</span> or{' '}
                <span className="font-mono-num font-bold text-white">Right-Click</span> on foot for arcade signal pulse.
              </div>
              <div className="flex items-center gap-2">
                {save.equippedWeapon && (
                  <button
                    type="button"
                    onClick={() => onEquipWeapon(null)}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
                  >
                    Holster
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onEquipWeapon(activeWeapon.id);
                    onClose();
                  }}
                  className="flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2 font-display text-sm font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Crosshair className="h-4 w-4" />
                  <span>{save.equippedWeapon === activeWeapon.id ? 'Equipped in Hand' : 'Equip in Hand'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
