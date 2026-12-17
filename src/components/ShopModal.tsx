import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  Crosshair,
  Landmark,
  Shirt,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  ClothingItem,
  PROPERTY_CATALOG,
  PlayerEconomySave,
  PropertyItem,
  SHOP_CATALOG,
  WEAPON_CATALOG,
  WeaponCatalogItem,
  formatMoney,
} from '../game/economyData';
import { PurchaseResult } from '../game/useGameEconomy';
import { StudioModelPreview } from './StudioModelPreview';

type ShopTab = 'properties' | 'wardrobe' | 'armory' | 'bank';

interface ShopModalProps {
  isOpen: boolean;
  initialTab?: ShopTab;
  save: PlayerEconomySave;
  onClose: () => void;
  onBuyProperty: (prop: PropertyItem) => PurchaseResult;
  onBuyOrEquipClothing: (item: ClothingItem) => PurchaseResult;
  onBuyWeapon: (weapon: WeaponCatalogItem) => PurchaseResult;
  onDeposit: (amount: number) => PurchaseResult;
  onWithdraw: (amount: number) => PurchaseResult;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  initialTab = 'properties',
  save,
  onClose,
  onBuyProperty,
  onBuyOrEquipClothing,
  onBuyWeapon,
  onDeposit,
  onWithdraw,
}) => {
  const [tab, setTab] = useState<ShopTab>(initialTab);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [previewWeapon, setPreviewWeapon] = useState<WeaponCatalogItem>(WEAPON_CATALOG[0]);
  const [transferAmount, setTransferAmount] = useState<number>(25000);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setFeedback(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const totalFunds = save.cash + save.bank;

  const handleFeedback = (res: PurchaseResult) => {
    setFeedback({ ok: res.ok, msg: res.message });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-3 sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-emerald-400 uppercase">
              Goa Commerce &amp; Lifestyle
            </div>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Properties, Wardrobe, Armory &amp; Bank
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs">
              <div>
                <span className="text-slate-400">Cash </span>
                <span className="font-mono-num font-bold text-emerald-400">{formatMoney(save.cash)}</span>
              </div>
              <div className="h-3.5 w-px bg-slate-800" />
              <div>
                <span className="text-slate-400">Bank </span>
                <span className="font-mono-num font-bold text-sky-400">{formatMoney(save.bank)}</span>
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

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 bg-slate-950/70 px-5 py-2.5">
          {(
            [
              { id: 'properties', label: 'Houses & Garages', icon: Building2 },
              { id: 'wardrobe', label: 'Clothes & Gear', icon: Shirt },
              { id: 'armory', label: '3D Weapon Armory', icon: Crosshair },
              { id: 'bank', label: 'Bank & Expenses', icon: Landmark },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setFeedback(null);
                }}
                className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {feedback && (
          <div
            className={`mx-5 mt-3 flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium ${
              feedback.ok
                ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                : 'border-rose-500/60 bg-rose-950/60 text-rose-300'
            }`}
          >
            {feedback.ok && <Check className="h-4 w-4 shrink-0" />}
            <span>{feedback.msg}</span>
          </div>
        )}

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {tab === 'properties' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {PROPERTY_CATALOG.map((prop) => {
                const owned = save.ownedProperties.includes(prop.id);
                const affordable = totalFunds >= prop.price;
                return (
                  <div
                    key={prop.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-amber-400 uppercase">{prop.type} · {prop.cityId}</span>
                        <span className="rounded bg-slate-800 px-2 py-0.5 font-mono-num text-sky-300">
                          +{prop.garageSlots} Garage Bays
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-white">{prop.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{prop.description}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                      <div className="font-mono-num text-lg font-bold text-emerald-400">
                        {formatMoney(prop.price)}
                      </div>
                      <button
                        type="button"
                        disabled={owned || !affordable}
                        onClick={() => handleFeedback(onBuyProperty(prop))}
                        className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                          owned
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                            : affordable
                              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {owned ? 'Owned' : affordable ? 'Buy Property' : 'Insufficient Funds'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'wardrobe' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SHOP_CATALOG.map((item) => {
                const owned = save.ownedClothing.includes(item.id);
                const equipped =
                  save.equippedShirt === item.id ||
                  save.equippedPants === item.id ||
                  save.equippedAccessory === item.id;
                const affordable = totalFunds >= item.price;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-amber-400 uppercase">{item.slot}</span>
                        <span
                          className="h-4 w-4 rounded-full border border-white/30"
                          style={{ backgroundColor: item.colorHex }}
                        />
                      </div>
                      <h4 className="mt-1 font-display text-sm font-bold text-white">{item.name}</h4>
                      <p className="mt-1 text-xs text-slate-400">{item.description}</p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-800 pt-2.5">
                      <span className="font-mono-num text-sm font-bold text-emerald-400">
                        {owned ? 'Owned' : formatMoney(item.price)}
                      </span>
                      <button
                        type="button"
                        disabled={!owned && !affordable}
                        onClick={() => handleFeedback(onBuyOrEquipClothing(item))}
                        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold ${
                          equipped
                            ? 'border border-emerald-500 bg-emerald-950 text-emerald-300'
                            : owned
                              ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                              : affordable
                                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="h-3 w-3" />
                        <span>
                          {equipped
                            ? 'Equipped'
                            : owned
                              ? item.slot === 'item'
                                ? 'Active'
                                : 'Equip'
                              : 'Buy'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'armory' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-5">
                {WEAPON_CATALOG.map((w) => {
                  const owned = save.ownedWeapons.includes(w.id);
                  const isSel = previewWeapon.id === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setPreviewWeapon(w)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left ${
                        isSel
                          ? 'border-amber-400 bg-slate-800'
                          : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="text-[11px] font-semibold text-amber-400">{w.category}</div>
                        <div className="font-display text-sm font-bold text-white">{w.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono-num text-sm font-bold text-emerald-400">
                          {owned ? 'Owned' : formatMoney(w.price)}
                        </div>
                        <div className="text-[11px] text-slate-400">{w.rangeMeters}m range</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4 lg:col-span-7">
                <div className="space-y-3">
                  <StudioModelPreview mode="weapon" weaponId={previewWeapon.id} heightClass="h-56" />
                  <div>
                    <div className="text-xs font-semibold text-amber-400">{previewWeapon.materialsDesc}</div>
                    <h3 className="font-display text-xl font-bold text-white">{previewWeapon.name}</h3>
                    <p className="mt-1 text-xs text-slate-300">{previewWeapon.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                  <div className="font-mono-num text-lg font-bold text-emerald-400">
                    {save.ownedWeapons.includes(previewWeapon.id)
                      ? 'In Inventory'
                      : formatMoney(previewWeapon.price)}
                  </div>
                  <button
                    type="button"
                    disabled={
                      !save.ownedWeapons.includes(previewWeapon.id) &&
                      totalFunds < previewWeapon.price
                    }
                    onClick={() => handleFeedback(onBuyWeapon(previewWeapon))}
                    className={`rounded-lg px-5 py-2.5 font-display text-sm font-bold ${
                      save.ownedWeapons.includes(previewWeapon.id)
                        ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                        : totalFunds >= previewWeapon.price
                          ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {save.ownedWeapons.includes(previewWeapon.id)
                      ? save.equippedWeapon === previewWeapon.id
                        ? 'Equipped'
                        : 'Equip Weapon'
                      : `Purchase · ${formatMoney(previewWeapon.price)}`}
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'bank' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/75 p-4 lg:col-span-5">
                <h3 className="font-display text-base font-bold text-white">Maze Bank Goa · ATM</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
                    <div className="text-[11px] text-slate-400">Cash on Hand</div>
                    <div className="font-mono-num text-lg font-bold text-emerald-400">
                      {formatMoney(save.cash)}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
                    <div className="text-[11px] text-slate-400">Bank Account</div>
                    <div className="font-mono-num text-lg font-bold text-sky-400">
                      {formatMoney(save.bank)}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400">Transfer Amount</label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {[10000, 25000, 50000, 100000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTransferAmount(amt)}
                        className={`rounded-md px-2.5 py-1 text-xs font-mono-num font-semibold ${
                          transferAmount === amt
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {formatMoney(amt)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleFeedback(onDeposit(transferAmount))}
                    className="rounded-lg bg-sky-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                  >
                    Deposit Cash → Bank
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFeedback(onWithdraw(transferAmount))}
                    className="rounded-lg bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    Withdraw Bank → Cash
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 lg:col-span-7">
                <h3 className="mb-3 font-display text-base font-bold text-white">
                  Recent Transactions &amp; Shopping Expenses
                </h3>
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {save.ledger.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/80 px-3 py-2 text-xs"
                    >
                      <div>
                        <div className="font-medium text-white">{tx.label}</div>
                        <div className="text-[11px] text-slate-400">
                          {tx.source} · {new Date(tx.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                      <div
                        className={`font-mono-num font-bold ${
                          tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {tx.amount >= 0 ? '+' : '-'}
                        {formatMoney(Math.abs(tx.amount))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
