import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ClothingItem,
  ExpenseRecord,
  MissionDef,
  OwnedVehicleRecord,
  PROPERTY_CATALOG,
  PlayerEconomySave,
  PropertyItem,
  SHOP_CATALOG,
  VEHICLE_CATALOG,
  VehicleCatalogItem,
  WEAPON_CATALOG,
  WeaponCatalogItem,
  WeaponId,
  loadEconomySave,
  persistEconomySave,
} from './economyData';

export interface PurchaseResult {
  ok: boolean;
  message: string;
  spawnedVehicle?: OwnedVehicleRecord;
}

export interface MissionCompletionResult {
  mission: MissionDef;
  baseReward: number;
  timeBonus: number;
  vipBonus: number;
  totalEarned: number;
}

/**
 * Pure balance deduction helper (Cash first, then Bank) so all purchases
 * validate strictly and never fake deductions.
 */
export function deductFunds(
  save: PlayerEconomySave,
  price: number,
  label: string
): { next: PlayerEconomySave; ok: boolean; reason?: string } {
  const total = save.cash + save.bank;
  if (price > total) {
    return {
      next: save,
      ok: false,
      reason: `Insufficient funds ($${(price - total).toLocaleString()} short)`,
    };
  }

  let nextCash = save.cash;
  let nextBank = save.bank;
  let source: 'Cash' | 'Bank' = 'Cash';

  if (nextCash >= price) {
    nextCash -= price;
    source = 'Cash';
  } else {
    const rem = price - nextCash;
    nextCash = 0;
    nextBank -= rem;
    source = 'Bank';
  }

  const entry: ExpenseRecord = {
    id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label,
    amount: -price,
    source,
    timestamp: Date.now(),
  };

  return {
    ok: true,
    next: {
      ...save,
      cash: nextCash,
      bank: nextBank,
      ledger: [entry, ...save.ledger].slice(0, 40),
    },
  };
}

export function useGameEconomy() {
  const [save, setSave] = useState<PlayerEconomySave>(() => loadEconomySave());
  const saveRef = useRef<PlayerEconomySave>(save);
  saveRef.current = save;

  useEffect(() => {
    persistEconomySave(save);
  }, [save]);

  const commitSave = useCallback((next: PlayerEconomySave) => {
    saveRef.current = next;
    persistEconomySave(next);
    setSave(next);
  }, []);

  const totalBalance = save.cash + save.bank;
  const totalGarageSlots =
    2 +
    save.ownedProperties.reduce((acc, pid) => {
      const prop = PROPERTY_CATALOG.find((p) => p.id === pid);
      return acc + (prop?.garageSlots ?? 0);
    }, 0);

  const hasVipPass = save.ownedClothing.includes('item_vip_pass');

  const depositToBank = useCallback((amount: number): PurchaseResult => {
    const prev = saveRef.current;
    const val = Math.min(prev.cash, Math.max(0, Math.round(amount)));
    if (val <= 0) {
      return { ok: false, message: 'No cash available to deposit.' };
    }
    const entry: ExpenseRecord = {
      id: `dep_${Date.now()}`,
      label: 'ATM Cash Deposit',
      amount: val,
      source: 'Bank',
      timestamp: Date.now(),
    };
    commitSave({
      ...prev,
      cash: prev.cash - val,
      bank: prev.bank + val,
      ledger: [entry, ...prev.ledger].slice(0, 40),
    });
    return { ok: true, message: `Deposited $${val.toLocaleString()} to Bank.` };
  }, [commitSave]);

  const withdrawFromBank = useCallback((amount: number): PurchaseResult => {
    const prev = saveRef.current;
    const val = Math.min(prev.bank, Math.max(0, Math.round(amount)));
    if (val <= 0) {
      return { ok: false, message: 'No bank balance available to withdraw.' };
    }
    const entry: ExpenseRecord = {
      id: `wdr_${Date.now()}`,
      label: 'ATM Cash Withdrawal',
      amount: val,
      source: 'Cash',
      timestamp: Date.now(),
    };
    commitSave({
      ...prev,
      cash: prev.cash + val,
      bank: prev.bank - val,
      ledger: [entry, ...prev.ledger].slice(0, 40),
    });
    return { ok: true, message: `Withdrew $${val.toLocaleString()} to Cash.` };
  }, [commitSave]);

  const buyVehicle = useCallback((item: VehicleCatalogItem, colorHex: string): PurchaseResult => {
    const prev = saveRef.current;
    const slots =
      2 +
      prev.ownedProperties.reduce((acc, pid) => {
        const prop = PROPERTY_CATALOG.find((p) => p.id === pid);
        return acc + (prop?.garageSlots ?? 0);
      }, 0);
    if (prev.ownedVehicles.length >= slots) {
      return {
        ok: false,
        message: `Garage full (${prev.ownedVehicles.length}/${slots} slots). Buy a Property/Garage first!`,
      };
    }
    const ded = deductFunds(prev, item.price, `Vehicle: ${item.name}`);
    if (!ded.ok) {
      return { ok: false, message: ded.reason ?? 'Insufficient funds' };
    }
    const record: OwnedVehicleRecord = {
      uid: `veh_${item.kind}_${Date.now().toString(36)}`,
      kind: item.kind,
      color: colorHex,
      purchasedAt: Date.now(),
    };
    commitSave({
      ...ded.next,
      ownedVehicles: [record, ...ded.next.ownedVehicles],
    });
    return {
      ok: true,
      message: `Purchased ${item.name}! Delivered outside.`,
      spawnedVehicle: record,
    };
  }, [commitSave]);

  const updateVehicleParkedPosition = useCallback((uid: string, x: number, z: number, yaw: number) => {
    const prev = saveRef.current;
    commitSave({
      ...prev,
      ownedVehicles: prev.ownedVehicles.map((v) =>
        v.uid === uid ? { ...v, parkedX: x, parkedZ: z, parkedYaw: yaw } : v
      ),
    });
  }, [commitSave]);

  const buyProperty = useCallback((prop: PropertyItem): PurchaseResult => {
    const prev = saveRef.current;
    if (prev.ownedProperties.includes(prop.id)) {
      return { ok: false, message: 'Already owned.' };
    }
    const ded = deductFunds(prev, prop.price, `Property: ${prop.name}`);
    if (!ded.ok) {
      return { ok: false, message: ded.reason ?? 'Insufficient funds' };
    }
    commitSave({
      ...ded.next,
      ownedProperties: [...ded.next.ownedProperties, prop.id],
    });
    return { ok: true, message: `Purchased ${prop.name} (+${prop.garageSlots} garage slots)!` };
  }, [commitSave]);

  const buyOrEquipClothing = useCallback((item: ClothingItem): PurchaseResult => {
    const prev = saveRef.current;
    let next = prev;
    if (!prev.ownedClothing.includes(item.id)) {
      const ded = deductFunds(prev, item.price, `Shop: ${item.name}`);
      if (!ded.ok) {
        return { ok: false, message: ded.reason ?? 'Insufficient funds' };
      }
      next = {
        ...ded.next,
        ownedClothing: [...ded.next.ownedClothing, item.id],
      };
    }
    const updated = { ...next };
    if (item.slot === 'shirt') updated.equippedShirt = item.id;
    if (item.slot === 'pants') updated.equippedPants = item.id;
    if (item.slot === 'accessory') updated.equippedAccessory = item.id;
    commitSave(updated);
    return { ok: true, message: `Equipped ${item.name}` };
  }, [commitSave]);

  const buyWeapon = useCallback((weapon: WeaponCatalogItem): PurchaseResult => {
    const prev = saveRef.current;
    if (prev.ownedWeapons.includes(weapon.id)) {
      commitSave({ ...prev, equippedWeapon: weapon.id });
      return { ok: true, message: `Equipped ${weapon.name}` };
    }
    const ded = deductFunds(prev, weapon.price, `Armory: ${weapon.name}`);
    if (!ded.ok) {
      return { ok: false, message: ded.reason ?? 'Insufficient funds' };
    }
    commitSave({
      ...ded.next,
      ownedWeapons: [...ded.next.ownedWeapons, weapon.id],
      equippedWeapon: weapon.id,
    });
    return { ok: true, message: `Purchased & equipped ${weapon.name}!` };
  }, [commitSave]);

  const equipWeapon = useCallback((weaponId: WeaponId | null) => {
    const prev = saveRef.current;
    commitSave({
      ...prev,
      equippedWeapon: weaponId,
    });
  }, [commitSave]);

  const claimLandmarkBonus = useCallback((landmarkId: string, landmarkName: string): number => {
    const prev = saveRef.current;
    if (prev.discoveredLandmarks.includes(landmarkId)) return 0;
    const bonusPaid = 10000;
    const entry: ExpenseRecord = {
      id: `lm_${Date.now()}`,
      label: `Landmark Bonus: ${landmarkName}`,
      amount: bonusPaid,
      source: 'Cash',
      timestamp: Date.now(),
    };
    commitSave({
      ...prev,
      cash: prev.cash + bonusPaid,
      discoveredLandmarks: [...prev.discoveredLandmarks, landmarkId],
      ledger: [entry, ...prev.ledger].slice(0, 40),
    });
    return bonusPaid;
  }, [commitSave]);

  const claimMissionReward = useCallback(
    (mission: MissionDef, timeBonusSec: number): MissionCompletionResult => {
      const prev = saveRef.current;
      const timeBonus = Math.min(25000, timeBonusSec * 250);
      const vip = prev.ownedClothing.includes('item_vip_pass');
      const vipBonus = vip ? Math.round((mission.reward + timeBonus) * 0.15) : 0;
      const totalEarned = mission.reward + timeBonus + vipBonus;

      const completed = prev.completedMissions.includes(mission.id)
        ? prev.completedMissions
        : [...prev.completedMissions, mission.id];

      const entry: ExpenseRecord = {
        id: `mis_${Date.now()}`,
        label: `Mission: ${mission.title}`,
        amount: totalEarned,
        source: 'Bank',
        timestamp: Date.now(),
      };

      commitSave({
        ...prev,
        bank: prev.bank + totalEarned,
        completedMissions: completed,
        ledger: [entry, ...prev.ledger].slice(0, 40),
      });

      return {
        mission,
        baseReward: mission.reward,
        timeBonus,
        vipBonus,
        totalEarned,
      };
    },
    [commitSave]
  );

  const awardStreetCash = useCallback((amount: number, label = 'Street Pickup') => {
    if (amount <= 0) return;
    const prev = saveRef.current;
    const entry: ExpenseRecord = {
      id: `cash_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      label,
      amount,
      source: 'Cash',
      timestamp: Date.now(),
    };
    commitSave({
      ...prev,
      cash: prev.cash + amount,
      ledger: [entry, ...prev.ledger].slice(0, 40),
    });
  }, [commitSave]);

  const applyHospitalFee = useCallback((maxFee = 2500): number => {
    const prev = saveRef.current;
    const fee = Math.min(maxFee, prev.cash + prev.bank);
    if (fee <= 0) return 0;
    const ded = deductFunds(prev, fee, 'Goa Medical Clinic Fee (Wasted)');
    if (ded.ok) {
      commitSave(ded.next);
    }
    return fee;
  }, [commitSave]);

  const saveGameLocation = useCallback((x: number, z: number, yaw: number, safehouseName: string) => {
    const prev = saveRef.current;
    commitSave({
      ...prev,
      savedLocation: {
        x,
        z,
        yaw,
        safehouseName,
        savedAt: Date.now(),
      },
    });
  }, [commitSave]);

  // Derived equipped visuals
  const shirtItem = SHOP_CATALOG.find((c) => c.id === save.equippedShirt) ?? SHOP_CATALOG[0];
  const pantsItem = SHOP_CATALOG.find((c) => c.id === save.equippedPants) ?? SHOP_CATALOG[6];
  const accItem = SHOP_CATALOG.find((c) => c.id === save.equippedAccessory) ?? SHOP_CATALOG[10];

  return {
    save,
    totalBalance,
    totalGarageSlots,
    hasVipPass,
    equippedAppearance: {
      shirtHex: shirtItem.colorHex,
      pantsHex: pantsItem.colorHex,
      hasSunglasses: accItem.sunglasses ?? true,
    },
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
    vehicleCatalog: VEHICLE_CATALOG,
    weaponCatalog: WEAPON_CATALOG,
  };
}
