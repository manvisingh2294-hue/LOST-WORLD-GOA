import { CityId } from '../world/goaMapData';

export type TrafficVehicleKind =
  | 'hatchback'
  | 'sedan'
  | 'suv'
  | 'taxi'
  | 'rickshaw'
  | 'scooter'
  | 'motorcycle'
  | 'bus';

export type LuxuryVehicleKind =
  | 'bmw_m4'
  | 'bmw_x5'
  | 'huracan'
  | 'aventador'
  | 'porsche_911'
  | 'g_wagon'
  | 'audi_r8';

export type VehicleKind = TrafficVehicleKind | LuxuryVehicleKind;

export interface VehicleCatalogItem {
  kind: VehicleKind;
  name: string;
  brand: string;
  category: 'Supercar' | 'Sports Coupe' | 'Luxury SUV' | 'Indian Classic' | 'Two-Wheeler';
  price: number;
  topSpeedKmh: number;
  accelRating: number; // 1-100
  handlingRating: number; // 1-100
  defaultColor: string;
  colors: Array<{ name: string; hex: string }>;
  description: string;
  hasOpeningDoors: boolean;
  scissorDoors?: boolean;
}

export const VEHICLE_CATALOG: VehicleCatalogItem[] = [
  {
    kind: 'bmw_m4',
    name: 'BMW M4 Competition',
    brand: 'Bavarian Motors',
    category: 'Sports Coupe',
    price: 95000,
    topSpeedKmh: 255,
    accelRating: 86,
    handlingRating: 88,
    defaultColor: '#0284c7',
    colors: [
      { name: 'Isle of Man Green', hex: '#0f766e' },
      { name: 'Marina Bay Blue', hex: '#0284c7' },
      { name: 'Sao Paulo Yellow', hex: '#eab308' },
      { name: 'Obsidian Black', hex: '#18181b' },
    ],
    description: 'Twin-turbo widebody coupe with carbon roof, quad exhausts, and precision track chassis.',
    hasOpeningDoors: true,
  },
  {
    kind: 'bmw_x5',
    name: 'BMW X5 M Sport',
    brand: 'Bavarian Motors',
    category: 'Luxury SUV',
    price: 115000,
    topSpeedKmh: 225,
    accelRating: 78,
    handlingRating: 76,
    defaultColor: '#1e293b',
    colors: [
      { name: 'Carbon Black', hex: '#1e293b' },
      { name: 'Alpine White', hex: '#f8fafc' },
      { name: 'Phytonic Blue', hex: '#1d4ed8' },
      { name: 'Bronze Metallic', hex: '#92400e' },
    ],
    description: 'Commanding luxury SUV tuned for Goan coastal highways and Western Ghats climbs.',
    hasOpeningDoors: true,
  },
  {
    kind: 'porsche_911',
    name: 'Porsche 911 Carrera',
    brand: 'Stuttgart Sport',
    category: 'Sports Coupe',
    price: 155000,
    topSpeedKmh: 278,
    accelRating: 90,
    handlingRating: 95,
    defaultColor: '#dc2626',
    colors: [
      { name: 'Guards Red', hex: '#dc2626' },
      { name: 'GT Silver', hex: '#cbd5e1' },
      { name: 'Miami Blue', hex: '#06b6d4' },
      { name: 'Racing Yellow', hex: '#facc15' },
    ],
    description: 'Iconic rear-engine fastback silhouette with razor-sharp cornering across Goa.',
    hasOpeningDoors: true,
  },
  {
    kind: 'g_wagon',
    name: 'Mercedes-Benz G-Wagon G63',
    brand: 'Stuttgart Luxury',
    category: 'Luxury SUV',
    price: 185000,
    topSpeedKmh: 215,
    accelRating: 80,
    handlingRating: 74,
    defaultColor: '#111827',
    colors: [
      { name: 'Obsidian Matte', hex: '#111827' },
      { name: 'Polar White', hex: '#f1f5f9' },
      { name: 'Desert Sand', hex: '#b48a5a' },
      { name: 'Emerald Green', hex: '#065f46' },
    ],
    description: 'Unmistakable boxy luxury 4x4 with side chrome exhausts and flagship road presence.',
    hasOpeningDoors: true,
  },
  {
    kind: 'audi_r8',
    name: 'Audi R8 V10 Performance',
    brand: 'Ingolstadt Quattro',
    category: 'Supercar',
    price: 210000,
    topSpeedKmh: 295,
    accelRating: 93,
    handlingRating: 94,
    defaultColor: '#e2e8f0',
    colors: [
      { name: 'Suzuka Grey', hex: '#e2e8f0' },
      { name: 'Tango Red', hex: '#b91c1c' },
      { name: 'Ascari Blue', hex: '#2563eb' },
      { name: 'Vegas Yellow', hex: '#eab308' },
    ],
    description: 'All-wheel-drive V10 supercar with signature carbon sideblades and glass engine deck.',
    hasOpeningDoors: true,
  },
  {
    kind: 'huracan',
    name: 'Lamborghini Huracan EVO',
    brand: 'Sant’Agata Toro',
    category: 'Supercar',
    price: 265000,
    topSpeedKmh: 312,
    accelRating: 96,
    handlingRating: 94,
    defaultColor: '#f97316',
    colors: [
      { name: 'Arancio Borealis', hex: '#f97316' },
      { name: 'Verde Mantis', hex: '#65a30d' },
      { name: 'Giallo Inti', hex: '#facc15' },
      { name: 'Nero Noctis', hex: '#18181b' },
    ],
    description: 'Sharp wedge mid-engine Italian supercar engineered for Atal Setu highway sprints.',
    hasOpeningDoors: true,
  },
  {
    kind: 'aventador',
    name: 'Lamborghini Aventador SVJ',
    brand: 'Sant’Agata Toro',
    category: 'Supercar',
    price: 420000,
    topSpeedKmh: 340,
    accelRating: 99,
    handlingRating: 92,
    defaultColor: '#eab308',
    colors: [
      { name: 'Giallo Orion', hex: '#eab308' },
      { name: 'Rosso Mars', hex: '#dc2626' },
      { name: 'Bianco Isis', hex: '#f8fafc' },
      { name: 'Blu Nethuns', hex: '#1d4ed8' },
    ],
    description: 'Flagship V12 hyper-wedge with articulated upward scissor doors and active rear wing.',
    hasOpeningDoors: true,
    scissorDoors: true,
  },
  {
    kind: 'suv',
    name: 'Goan Coastal 4x4 Jeep',
    brand: 'Desi Motors',
    category: 'Indian Classic',
    price: 28000,
    topSpeedKmh: 155,
    accelRating: 64,
    handlingRating: 70,
    defaultColor: '#b91c1c',
    colors: [
      { name: 'Crimson Red', hex: '#b91c1c' },
      { name: 'Forest Green', hex: '#15803d' },
      { name: 'Sandstone', hex: '#b48a5a' },
    ],
    description: 'Rugged open-coast Indian off-roader built for beaches and red laterite trails.',
    hasOpeningDoors: true,
  },
  {
    kind: 'sedan',
    name: 'Goan City Sedan',
    brand: 'Bharat Auto',
    category: 'Indian Classic',
    price: 18500,
    topSpeedKmh: 162,
    accelRating: 60,
    handlingRating: 74,
    defaultColor: '#cbd5e1',
    colors: [
      { name: 'Pearl Silver', hex: '#cbd5e1' },
      { name: 'Deep Blue', hex: '#1e40af' },
      { name: 'Burgundy', hex: '#881337' },
    ],
    description: 'Smooth four-door Indian touring sedan suited for Panjim to Margao commutes.',
    hasOpeningDoors: true,
  },
  {
    kind: 'hatchback',
    name: 'Goan Swift Hatch',
    brand: 'Bharat Auto',
    category: 'Indian Classic',
    price: 12000,
    topSpeedKmh: 150,
    accelRating: 62,
    handlingRating: 80,
    defaultColor: '#ef4444',
    colors: [
      { name: 'Rally Red', hex: '#ef4444' },
      { name: 'Arctic White', hex: '#f8fafc' },
      { name: 'Electric Blue', hex: '#0284c7' },
    ],
    description: 'Nimble city hatchback ideal for Mapusa lanes and Fontainhas streets.',
    hasOpeningDoors: true,
  },
  {
    kind: 'motorcycle',
    name: 'Goan Cruiser 350',
    brand: 'Royal Heritage',
    category: 'Two-Wheeler',
    price: 6500,
    topSpeedKmh: 165,
    accelRating: 76,
    handlingRating: 84,
    defaultColor: '#1e293b',
    colors: [
      { name: 'Stealth Black', hex: '#1e293b' },
      { name: 'Chrome Teal', hex: '#0f766e' },
      { name: 'Maroon Classic', hex: '#7f1d1d' },
    ],
    description: 'Iconic thumping cruiser motorcycle for coastal sunsets from Calangute to Aguada.',
    hasOpeningDoors: false,
  },
  {
    kind: 'scooter',
    name: 'Goan Rental Scooter',
    brand: 'Coast Ride',
    category: 'Two-Wheeler',
    price: 2500,
    topSpeedKmh: 105,
    accelRating: 58,
    handlingRating: 90,
    defaultColor: '#f8fafc',
    colors: [
      { name: 'Pearl White', hex: '#f8fafc' },
      { name: 'Coral Sunset', hex: '#f97316' },
      { name: 'Aqua Mint', hex: '#14b8a6' },
    ],
    description: 'Classic Goan beach-hopping automatic scooter with agile turning.',
    hasOpeningDoors: false,
  },
];

export interface PropertyItem {
  id: string;
  name: string;
  cityId: CityId;
  type: 'Villa' | 'Penthouse' | 'Garage' | 'Bungalow' | 'Estate';
  price: number;
  garageSlots: number;
  spawnPoint: { x: number; z: number; yaw: number };
  description: string;
}

export const PROPERTY_CATALOG: PropertyItem[] = [
  {
    id: 'prop_mapusa_bungalow',
    name: 'Mapusa Courtyard Bungalow',
    cityId: 'mapusa',
    type: 'Bungalow',
    price: 95000,
    garageSlots: 2,
    spawnPoint: { x: 320, z: -1290, yaw: 0 },
    description: 'Portuguese-tiled residential bungalow steps from Mapusa Friday Market.',
  },
  {
    id: 'prop_panjim_villa',
    name: 'Fontainhas Heritage Villa',
    cityId: 'panjim',
    type: 'Villa',
    price: 155000,
    garageSlots: 3,
    spawnPoint: { x: -330, z: 185, yaw: Math.PI * 0.5 },
    description: 'Restored ochre Latin Quarter villa with private courtyard near Mandovi promenade.',
  },
  {
    id: 'prop_vasco_garage',
    name: 'Mormugao Harbour 6-Car Garage',
    cityId: 'vasco',
    type: 'Garage',
    price: 190000,
    garageSlots: 6,
    spawnPoint: { x: -960, z: 1120, yaw: -Math.PI * 0.5 },
    description: 'Industrial-luxury loft and spacious multi-bay supercar garage near Dabolim Airport.',
  },
  {
    id: 'prop_margao_estate',
    name: 'Margao Grand Estate & Garage',
    cityId: 'margao',
    type: 'Estate',
    price: 235000,
    garageSlots: 5,
    spawnPoint: { x: 785, z: 1155, yaw: 0 },
    description: 'South Goa luxury residence adjacent to Margao Auto Plaza and Station Ring.',
  },
  {
    id: 'prop_calangute_penthouse',
    name: 'Calangute Oceanfront Penthouse',
    cityId: 'calangute',
    type: 'Penthouse',
    price: 320000,
    garageSlots: 4,
    spawnPoint: { x: -1100, z: -1370, yaw: Math.PI * 0.5 },
    description: 'Panoramic Arabian Sea penthouse suite with private valet supercar parking.',
  },
];

export interface ClothingItem {
  id: string;
  name: string;
  slot: 'shirt' | 'pants' | 'accessory' | 'item';
  price: number;
  colorHex: string;
  sunglasses?: boolean;
  description: string;
}

export const SHOP_CATALOG: ClothingItem[] = [
  { id: 'shirt_azure', name: 'Calangute Azure Linen Shirt', slot: 'shirt', price: 0, colorHex: '#0ea5e9', description: 'Crisp coastal blue resort shirt.' },
  { id: 'shirt_ochre', name: 'Fontainhas Ochre Jacket', slot: 'shirt', price: 1800, colorHex: '#d97706', description: 'Tailored heritage ochre street jacket.' },
  { id: 'shirt_coral', name: 'Baga Sunset Resort Shirt', slot: 'shirt', price: 2400, colorHex: '#e11d48', description: 'Vibrant sunset coral beachwear.' },
  { id: 'shirt_emerald', name: 'Ponda Tropical Polo', slot: 'shirt', price: 2100, colorHex: '#059669', description: 'Breathable emerald cotton polo.' },
  { id: 'shirt_obsidian', name: 'Panjim Midnight Suit Jacket', slot: 'shirt', price: 6500, colorHex: '#111827', description: 'Sleek tailored executive jacket.' },
  { id: 'shirt_ivory', name: 'White Goa Linen Blazer', slot: 'shirt', price: 5400, colorHex: '#f1f5f9', description: 'Sharp coastal luxury white blazer.' },

  { id: 'pants_navy', name: 'Classic Navy Chinos', slot: 'pants', price: 0, colorHex: '#1e293b', description: 'Everyday dark navy trousers.' },
  { id: 'pants_sand', name: 'Miramar Sand Trousers', slot: 'pants', price: 1400, colorHex: '#b49a78', description: 'Light linen beach trousers.' },
  { id: 'pants_charcoal', name: 'Tactical Charcoal Cargo', slot: 'pants', price: 2600, colorHex: '#27272a', description: 'Reinforced street cargo pants.' },
  { id: 'pants_denim', name: 'Indigo Coastal Denim', slot: 'pants', price: 1950, colorHex: '#1e3a8a', description: 'Relaxed indigo jeans.' },

  { id: 'acc_aviators', name: 'Gold Rim Aviators', slot: 'accessory', price: 0, colorHex: '#09090b', sunglasses: true, description: 'Classic Goa sun shades.' },
  { id: 'acc_clear', name: 'No Eyewear (Natural Look)', slot: 'accessory', price: 500, colorHex: '#09090b', sunglasses: false, description: 'Remove sunglasses for evening cruises.' },

  { id: 'item_vip_pass', name: 'Mandovi Yacht & VIP Lounge Pass', slot: 'item', price: 15000, colorHex: '#facc15', description: 'Grants collector status and +15% mission payouts.' },
  { id: 'item_toolkit', name: 'Pro Carbon Detailing & Repair Kit', slot: 'item', price: 8500, colorHex: '#38bdf8', description: 'Keeps garage supercars tuned to peak finish.' },
];

export type WeaponId =
  | 'viper_pistol'
  | 'coast_shotgun'
  | 'kestrel_smg'
  | 'sahyadri_carbine'
  | 'mandovi_marksman'
  | 'flare_launcher';

export interface WeaponCatalogItem {
  id: WeaponId;
  name: string;
  category: 'Sidearm' | 'Shotgun' | 'SMG' | 'Carbine' | 'Marksman' | 'Utility';
  price: number;
  powerRating: number;
  damage: number;
  pellets: number;
  fireCooldownMs: number;
  rangeMeters: number;
  materialsDesc: string;
  description: string;
}

export const WEAPON_CATALOG: WeaponCatalogItem[] = [
  {
    id: 'viper_pistol',
    name: 'Viper-9 Tactical',
    category: 'Sidearm',
    price: 4500,
    powerRating: 58,
    damage: 45,
    pellets: 1,
    fireCooldownMs: 260,
    rangeMeters: 75,
    materialsDesc: '4K Brushed Steel Slide · Stippled Polymer Frame',
    description: 'Compact tactical sidearm with machined slide serrations, Picatinny rail, and crisp iron sights.',
  },
  {
    id: 'flare_launcher',
    name: 'Coastal Rescue Flare Launcher',
    category: 'Utility',
    price: 3200,
    powerRating: 45,
    damage: 65,
    pellets: 1,
    fireCooldownMs: 650,
    rangeMeters: 140,
    materialsDesc: '4K Anodized Safety Orange · Machined Brass Breech',
    description: 'High-intensity break-action marine flare launcher carried by Goa Coast Guard and adventure crews.',
  },
  {
    id: 'coast_shotgun',
    name: 'Goa Heritage 12G',
    category: 'Shotgun',
    price: 9800,
    powerRating: 86,
    damage: 34,
    pellets: 5,
    fireCooldownMs: 680,
    rangeMeters: 52,
    materialsDesc: '4K Oiled Walnut Stock · Blued Steel Barrel',
    description: 'Classic walnut-and-steel pump action shotgun with ventilated rib, tube magazine, and 5-pellet spread.',
  },
  {
    id: 'kestrel_smg',
    name: 'Kestrel SMG-45',
    category: 'SMG',
    price: 14500,
    powerRating: 74,
    damage: 34,
    pellets: 1,
    fireCooldownMs: 120,
    rangeMeters: 95,
    materialsDesc: '4K Matte Polymer · Carbon Magazine · Reflex Sight',
    description: 'Rapid-fire close-quarters tactical submachine gun with shrouded barrel and illuminated reflex optic.',
  },
  {
    id: 'sahyadri_carbine',
    name: 'Sahyadri MK-4 Carbine',
    category: 'Carbine',
    price: 24000,
    powerRating: 88,
    damage: 58,
    pellets: 1,
    fireCooldownMs: 170,
    rangeMeters: 180,
    materialsDesc: '4K Forged Gunmetal · Carbon Handguard · ACOG Scope',
    description: 'Precision modular assault carbine featuring full Picatinny rail, optical scope, and fluted steel barrel.',
  },
  {
    id: 'mandovi_marksman',
    name: 'Mandovi Long-Range DMR',
    category: 'Marksman',
    price: 36000,
    powerRating: 96,
    damage: 110,
    pellets: 1,
    fireCooldownMs: 520,
    rangeMeters: 340,
    materialsDesc: '4K Walnut Chassis · Stainless Barrel · Precision Optic',
    description: 'Long-range precision target rifle with folding bipod, muzzle brake, and sapphire-coated scope lens.',
  },
];

export const PLAYER_STARTER_HOUSE = {
  id: 'prop_panjim_starter_house',
  name: 'Mandovi Riverside Safehouse (Home)',
  cityId: 'panjim' as CityId,
  x: -440,
  z: 162,
  yaw: Math.PI,
};

export interface MissionDef {
  id: string;
  title: string;
  region: string;
  reward: number;
  timeLimitSec: number;
  description: string;
  checkpoints: Array<{ x: number; z: number; label: string }>;
}

export const MISSIONS_CATALOG: MissionDef[] = [
  {
    id: 'mission_atal_sprint',
    title: 'Atal Setu Highway Sprint',
    region: 'Panjim → Porvorim',
    reward: 45000,
    timeLimitSec: 95,
    description: 'Race north from Panjim riverfront across the Atal Setu cable-stayed bridge to Porvorim Ridge.',
    checkpoints: [
      { x: -240, z: 100, label: 'Atal Setu South Approach' },
      { x: -240, z: -115, label: 'Mandovi Bridge Apex' },
      { x: -120, z: -680, label: 'Porvorim Flyover Plaza' },
    ],
  },
  {
    id: 'mission_coastal_express',
    title: 'Calangute Sunset VIP Delivery',
    region: 'Mapusa → Calangute & Baga',
    reward: 65000,
    timeLimitSec: 120,
    description: 'Pick up resort supplies at Mapusa Market and deliver them along the palm road to Baga Beach.',
    checkpoints: [
      { x: 380, z: -1400, label: 'Mapusa Friday Market' },
      { x: -420, z: -1380, label: 'Parra Coconut Corridor' },
      { x: -1180, z: -1580, label: 'Baga Nightlife Strip' },
    ],
  },
  {
    id: 'mission_port_run',
    title: 'Mormugao Port & Airport Run',
    region: 'Vasco da Gama',
    reward: 75000,
    timeLimitSec: 125,
    description: 'Inspect cargo docks at Mormugao Harbour and deliver manifests to Dabolim Terminal.',
    checkpoints: [
      { x: -1310, z: 1120, label: 'Mormugao Port Quay' },
      { x: -980, z: 1200, label: 'Swatantra Path Centre' },
      { x: -440, z: 1330, label: 'Dabolim Airport Terminal' },
    ],
  },
  {
    id: 'mission_south_rail',
    title: 'Konkan Express Courier',
    region: 'Margao → Old Goa',
    reward: 90000,
    timeLimitSec: 150,
    description: 'Collect priority rail parcels at Madgaon Station and drive through Ponda Valley to Old Goa.',
    checkpoints: [
      { x: 1005, z: 1280, label: 'Madgaon Railway Station' },
      { x: 1020, z: 790, label: 'Ponda River Bridge' },
      { x: 360, z: 160, label: 'Old Goa Basilica' },
    ],
  },
  {
    id: 'mission_grand_tour',
    title: 'Goa Five-City Grand Prix',
    region: 'Pan-Goa Circuit',
    reward: 160000,
    timeLimitSec: 260,
    description: 'High-speed endurance run linking Calangute, Mapusa, Panjim, Vasco, and Margao.',
    checkpoints: [
      { x: -1140, z: -1340, label: 'Calangute Beach' },
      { x: 380, z: -1400, label: 'Mapusa Hub' },
      { x: -450, z: 120, label: 'Panjim Promenade' },
      { x: -980, z: 1200, label: 'Vasco da Gama' },
      { x: 860, z: 1250, label: 'Margao Finish Line' },
    ],
  },
];

export interface OwnedVehicleRecord {
  uid: string;
  kind: VehicleKind;
  color: string;
  parkedX?: number;
  parkedZ?: number;
  parkedYaw?: number;
  purchasedAt: number;
}

export interface ExpenseRecord {
  id: string;
  label: string;
  amount: number; // negative = expense, positive = income
  source: 'Cash' | 'Bank';
  timestamp: number;
}

export interface SavedPlayerLocation {
  x: number;
  z: number;
  yaw: number;
  safehouseName: string;
  savedAt: number;
}

export interface PlayerEconomySave {
  cash: number;
  bank: number;
  ownedVehicles: OwnedVehicleRecord[];
  ownedProperties: string[];
  ownedClothing: string[];
  ownedWeapons: WeaponId[];
  equippedShirt: string;
  equippedPants: string;
  equippedAccessory: string;
  equippedWeapon: WeaponId | null;
  completedMissions: string[];
  discoveredLandmarks: string[];
  ledger: ExpenseRecord[];
  savedLocation?: SavedPlayerLocation;
}

const SAVE_KEY = 'lost_world_goa_save_v2';

export const DEFAULT_ECONOMY_SAVE: PlayerEconomySave = {
  cash: 150000,
  bank: 350000,
  ownedVehicles: [
    {
      uid: 'starter_scooter',
      kind: 'scooter',
      color: '#f8fafc',
      purchasedAt: Date.now(),
    },
  ],
  ownedProperties: [],
  ownedClothing: ['shirt_azure', 'pants_navy', 'acc_aviators'],
  ownedWeapons: ['viper_pistol'],
  equippedShirt: 'shirt_azure',
  equippedPants: 'pants_navy',
  equippedAccessory: 'acc_aviators',
  equippedWeapon: 'viper_pistol',
  completedMissions: [],
  discoveredLandmarks: [],
  ledger: [
    {
      id: 'init_bonus',
      label: 'Goa Explorer Starting Funds',
      amount: 500000,
      source: 'Bank',
      timestamp: Date.now(),
    },
  ],
};

export function loadEconomySave(): PlayerEconomySave {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return structuredClone(DEFAULT_ECONOMY_SAVE);
    const parsed = JSON.parse(raw) as Partial<PlayerEconomySave>;
    return {
      ...structuredClone(DEFAULT_ECONOMY_SAVE),
      ...parsed,
      ownedVehicles: Array.isArray(parsed.ownedVehicles)
        ? parsed.ownedVehicles
        : structuredClone(DEFAULT_ECONOMY_SAVE.ownedVehicles),
      ownedProperties: Array.isArray(parsed.ownedProperties) ? parsed.ownedProperties : [],
      ownedClothing: Array.isArray(parsed.ownedClothing)
        ? parsed.ownedClothing
        : [...DEFAULT_ECONOMY_SAVE.ownedClothing],
      ownedWeapons: Array.isArray(parsed.ownedWeapons)
        ? parsed.ownedWeapons
        : [...DEFAULT_ECONOMY_SAVE.ownedWeapons],
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      discoveredLandmarks: Array.isArray(parsed.discoveredLandmarks) ? parsed.discoveredLandmarks : [],
      ledger: Array.isArray(parsed.ledger) ? parsed.ledger.slice(0, 40) : [],
    };
  } catch {
    return structuredClone(DEFAULT_ECONOMY_SAVE);
  }
}

export function persistEconomySave(save: PlayerEconomySave): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function formatMoney(amount: number): string {
  return '$' + Math.round(amount).toLocaleString('en-US');
}

