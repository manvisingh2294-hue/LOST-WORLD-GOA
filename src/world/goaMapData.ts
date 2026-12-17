export type CityId = 'panjim' | 'margao' | 'vasco' | 'mapusa' | 'calangute';

export interface CityZone {
  id: CityId;
  name: string;
  subtitle: string;
  center: { x: number; z: number };
  radius: number;
  accentColor: string;
  description: string;
  spawnPoint: { x: number; z: number; yaw: number };
}

export interface Landmark {
  id: string;
  name: string;
  region: string;
  cityId: CityId | 'countryside';
  x: number;
  z: number;
  radius: number;
  description: string;
}

export type RoadType = 'highway' | 'arterial' | 'street' | 'bridge';

export interface RoadSegmentDef {
  id: string;
  name: string;
  type: RoadType;
  width: number;
  points: Array<{ x: number; z: number; bridgeY?: number }>;
  isOneWay?: boolean;
}

export interface BuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}

export interface VillageDef {
  name: string;
  x: number;
  z: number;
  radius: number;
}

export const WORLD_HALF_SIZE = 2200; // 4.4 km x 4.4 km playable area
export const TERRAIN_SIZE = 5200;
export const WATER_LEVEL = 0.0;

export const CITIES: CityZone[] = [
  {
    id: 'panjim',
    name: 'Panjim (Panaji)',
    subtitle: 'Capital City · Mandovi Riverfront',
    center: { x: -450, z: 160 },
    radius: 360,
    accentColor: '#f59e0b',
    description:
      'Portuguese-era Fontainhas Latin Quarter, Baroque church hill, Secretariat promenade, and Atal Setu crossing.',
    spawnPoint: { x: -450, z: 130, yaw: 0 },
  },
  {
    id: 'calangute',
    name: 'Calangute & Baga',
    subtitle: 'North Coast · Arabian Sea Beaches',
    center: { x: -1120, z: -1340 },
    radius: 390,
    accentColor: '#06b6d4',
    description:
      'Golden sand shoreline, beach shacks, coastal resorts, nightlife strips, and swaying coconut palm avenues.',
    spawnPoint: { x: -1140, z: -1320, yaw: Math.PI * 0.5 },
  },
  {
    id: 'mapusa',
    name: 'Mapusa',
    subtitle: 'North Goa · Traditional Market Town',
    center: { x: 380, z: -1400 },
    radius: 330,
    accentColor: '#10b981',
    description:
      'Bustling Goan market square, narrow commercial lanes, municipal arch, and residential neighbourhoods.',
    spawnPoint: { x: 380, z: -1390, yaw: 0 },
  },
  {
    id: 'vasco',
    name: 'Vasco da Gama',
    subtitle: 'Mormugao Port · Harbour & Airport',
    center: { x: -1000, z: 1200 },
    radius: 400,
    accentColor: '#3b82f6',
    description:
      'Deep-water cargo port, shipping cranes, ocean vessels, industrial docks, and Dabolim Airport plateau.',
    spawnPoint: { x: -980, z: 1180, yaw: -Math.PI * 0.5 },
  },
  {
    id: 'margao',
    name: 'Margao',
    subtitle: 'South Goa · Commercial & Rail Hub',
    center: { x: 860, z: 1250 },
    radius: 400,
    accentColor: '#ec4899',
    description:
      'Madgaon Railway Station, dense residential apartments, spice & fish markets, and busy intersections.',
    spawnPoint: { x: 860, z: 1220, yaw: 0 },
  },
];

export const VILLAGES: VillageDef[] = [
  { name: 'Porvorim Ridge', x: -140, z: -680, radius: 130 },
  { name: 'Parra Palm Village', x: -420, z: -1380, radius: 120 },
  { name: 'Old Goa Heritage', x: 360, z: 160, radius: 160 },
  { name: 'Ponda Spice Valley', x: 1080, z: 320, radius: 150 },
  { name: 'Cortalim Junction', x: 100, z: 1120, radius: 130 },
  { name: 'Colva Beach Village', x: -180, z: 1780, radius: 140 },
];

export const LANDMARKS: Landmark[] = [
  {
    id: 'immaculate_conception',
    name: 'Our Lady of the Immaculate Conception Church',
    region: 'Panjim',
    cityId: 'panjim',
    x: -460,
    z: 210,
    radius: 75,
    description: 'Iconic white stepped Baroque church overlooking Panjim square.',
  },
  {
    id: 'fontainhas',
    name: 'Fontainhas Latin Quarter',
    region: 'Panjim',
    cityId: 'panjim',
    x: -310,
    z: 185,
    radius: 85,
    description: 'Vibrant ochre, cobalt, and terracotta Portuguese townhouses.',
  },
  {
    id: 'atal_setu',
    name: 'Atal Setu · Mandovi Cable Bridge',
    region: 'Mandovi Crossing',
    cityId: 'panjim',
    x: -240,
    z: -115,
    radius: 95,
    description: 'Twin-pylon cable-stayed highway bridge spanning the Mandovi River.',
  },
  {
    id: 'baga_shacks',
    name: 'Baga Nightlife & Beach Shacks',
    region: 'Calangute & Baga',
    cityId: 'calangute',
    x: -1240,
    z: -1580,
    radius: 90,
    description: 'Neon-lit coastal shacks, music lounges, and Arabian Sea surf.',
  },
  {
    id: 'calangute_shore',
    name: 'Calangute Queen of Beaches',
    region: 'Calangute & Baga',
    cityId: 'calangute',
    x: -1290,
    z: -1280,
    radius: 95,
    description: 'Wide golden sands lined with coconut palms and beach resorts.',
  },
  {
    id: 'fort_aguada',
    name: 'Aguada Coastal Lighthouse',
    region: 'Aguada Headland',
    cityId: 'calangute',
    x: -1360,
    z: -520,
    radius: 80,
    description: 'Historic laterite sea fort and lighthouse above the Mandovi mouth.',
  },
  {
    id: 'mapusa_market',
    name: 'Mapusa Friday Market Square',
    region: 'Mapusa',
    cityId: 'mapusa',
    x: 380,
    z: -1400,
    radius: 85,
    description: 'Traditional Goan spice, textile, and produce bazaar.',
  },
  {
    id: 'mormugao_port',
    name: 'Mormugao Cargo Harbour',
    region: 'Vasco da Gama',
    cityId: 'vasco',
    x: -1320,
    z: 1120,
    radius: 105,
    description: 'Deep-water shipping berths, container stacks, and gantry cranes.',
  },
  {
    id: 'dabolim_airport',
    name: 'Dabolim International Runway',
    region: 'Vasco da Gama',
    cityId: 'vasco',
    x: -440,
    z: 1380,
    radius: 120,
    description: 'Coastal plateau runway, ATC tower, and passenger terminal.',
  },
  {
    id: 'zuari_bridge',
    name: 'Zuari Cable-Stayed Bridge',
    region: 'Zuari Crossing',
    cityId: 'vasco',
    x: -120,
    z: 760,
    radius: 110,
    description: 'Monumental highway crossing linking North and South Goa.',
  },
  {
    id: 'madgaon_station',
    name: 'Madgaon Konkan Railway Station',
    region: 'Margao',
    cityId: 'margao',
    x: 1030,
    z: 1280,
    radius: 95,
    description: 'Major South Goa rail junction with arched platforms and express train.',
  },
  {
    id: 'margao_plaza',
    name: 'Margao Municipal Garden & Market',
    region: 'Margao',
    cityId: 'margao',
    x: 800,
    z: 1220,
    radius: 85,
    description: 'Commercial heart of South Goa with busy intersections and shops.',
  },
  {
    id: 'old_goa_basilica',
    name: 'Old Goa Basilica Ridge',
    region: 'Countryside',
    cityId: 'countryside',
    x: 360,
    z: 160,
    radius: 85,
    description: 'Heritage laterite basilica surrounded by lush palms along the Mandovi.',
  },
];

// --- Coastline & River Analytical Geometry ---

export function coastlineX(z: number): number {
  // West of this X coordinate is the Arabian Sea
  // Calangute-Baga sweeping bay in the north (-1900..-800)
  let base = -1260 + Math.sin(z * 0.0024) * 110 + Math.cos(z * 0.0055) * 45;

  // Aguada headland jutting west around z = -520
  const aguada = Math.exp(-Math.pow((z + 520) / 180, 2)) * 220;
  base -= aguada;

  // Mandovi estuary indentation around z = -120
  const mandoviBay = Math.exp(-Math.pow((z + 110) / 170, 2)) * 160;
  base += mandoviBay;

  // Dona Paula / Miramar headland around z = 340
  const donaPaula = Math.exp(-Math.pow((z - 340) / 160, 2)) * 140;
  base -= donaPaula;

  // Zuari estuary wide bay around z = 770
  const zuariBay = Math.exp(-Math.pow((z - 770) / 210, 2)) * 320;
  base += zuariBay;

  // Mormugao / Vasco port headland around z = 1150
  const vascoHeadland = Math.exp(-Math.pow((z - 1150) / 240, 2)) * 410;
  base -= vascoHeadland;

  // South Goa Colva coastline gently angles slightly east
  if (z > 1400) {
    base += (z - 1400) * 0.36;
  }

  return base;
}

export function mandoviRiverCenterZ(x: number): number {
  return -115 + Math.sin(x * 0.0019) * 48 + Math.max(0, x) * 0.045;
}

export function mandoviRiverHalfWidth(x: number): number {
  if (x < -900) return 125;
  if (x < 0) return 90 - (x + 900) * 0.025;
  return Math.max(48, 68 - x * 0.008);
}

export function zuariRiverCenterZ(x: number): number {
  return 760 + Math.cos(x * 0.0017) * 52 + Math.max(0, x) * 0.03;
}

export function zuariRiverHalfWidth(x: number): number {
  if (x < -600) return 155;
  if (x < 400) return 115 - (x + 600) * 0.045;
  return Math.max(52, 70 - (x - 400) * 0.008);
}

export function isWaterAt(x: number, z: number): { inWater: boolean; depth: number; type: 'sea' | 'river' | 'land' } {
  const coast = coastlineX(z);
  if (x < coast) {
    return { inWater: true, depth: Math.min(18, (coast - x) * 0.08), type: 'sea' };
  }

  const mDist = Math.abs(z - mandoviRiverCenterZ(x));
  const mHalf = mandoviRiverHalfWidth(x);
  if (mDist < mHalf) {
    const t = 1 - mDist / mHalf;
    return { inWater: true, depth: 1.5 + t * 5.5, type: 'river' };
  }

  const zDist = Math.abs(z - zuariRiverCenterZ(x));
  const zHalf = zuariRiverHalfWidth(x);
  if (zDist < zHalf) {
    const t = 1 - zDist / zHalf;
    return { inWater: true, depth: 1.5 + t * 6.5, type: 'river' };
  }

  return { inWater: false, depth: 0, type: 'land' };
}

// --- Road Network ---

export const ROADS: RoadSegmentDef[] = [
  // 1. NH-66 North-South Spine (Mapusa -> Atal Setu -> Panjim -> Zuari Bridge -> Margao)
  {
    id: 'nh66_north',
    name: 'NH-66 North Highway',
    type: 'highway',
    width: 16,
    points: [
      { x: 460, z: -2150 },
      { x: 410, z: -1750 },
      { x: 380, z: -1400 },
      { x: 180, z: -1020 },
      { x: -120, z: -680 },
      { x: -240, z: -360 },
    ],
  },
  {
    id: 'atal_setu_bridge',
    name: 'Atal Setu (Mandovi Bridge)',
    type: 'bridge',
    width: 16,
    points: [
      { x: -240, z: -360, bridgeY: 0 },
      { x: -240, z: -250, bridgeY: 9 },
      { x: -240, z: -115, bridgeY: 16 },
      { x: -240, z: 20, bridgeY: 9 },
      { x: -240, z: 120, bridgeY: 0 },
    ],
  },
  {
    id: 'nh66_central',
    name: 'NH-66 Central & Panjim Bypass',
    type: 'highway',
    width: 16,
    points: [
      { x: -240, z: 120 },
      { x: -180, z: 320 },
      { x: -120, z: 540 },
    ],
  },
  {
    id: 'zuari_bridge',
    name: 'Zuari Cable-Stayed Bridge',
    type: 'bridge',
    width: 18,
    points: [
      { x: -120, z: 540, bridgeY: 0 },
      { x: -120, z: 650, bridgeY: 11 },
      { x: -120, z: 770, bridgeY: 17 },
      { x: -120, z: 890, bridgeY: 11 },
      { x: -120, z: 1000, bridgeY: 0 },
    ],
  },
  {
    id: 'nh66_south',
    name: 'NH-66 South Highway',
    type: 'highway',
    width: 16,
    points: [
      { x: -120, z: 1000 },
      { x: 100, z: 1120 },
      { x: 460, z: 1180 },
      { x: 860, z: 1250 },
      { x: 1020, z: 1680 },
      { x: 1140, z: 2150 },
    ],
  },

  // 2. Calangute - Parra - Mapusa Arterial
  {
    id: 'calangute_mapusa',
    name: 'Calangute–Mapusa Coconut Road',
    type: 'arterial',
    width: 13,
    points: [
      { x: -1120, z: -1340 },
      { x: -780, z: -1360 },
      { x: -420, z: -1380 },
      { x: -20, z: -1400 },
      { x: 380, z: -1400 },
    ],
  },

  // 3. Coastal Calangute - Baga - Candolim - Aguada - Porvorim Loop
  {
    id: 'coastal_north',
    name: 'Calangute–Baga–Aguada Coastal Road',
    type: 'arterial',
    width: 12,
    points: [
      { x: -1220, z: -2040 },
      { x: -1190, z: -1720 },
      { x: -1160, z: -1340 },
      { x: -1160, z: -960 },
      { x: -1250, z: -560 },
      { x: -820, z: -520 },
      { x: -440, z: -600 },
      { x: -120, z: -680 },
    ],
  },

  // 4. Panjim - Old Goa - Ponda - Margao Scenic Highway
  {
    id: 'old_goa_highway',
    name: 'Mandovi Riverside & Ponda Highway',
    type: 'arterial',
    width: 13,
    points: [
      { x: -240, z: 120 },
      { x: 60, z: 140 },
      { x: 360, z: 160 },
      { x: 740, z: 220 },
      { x: 1080, z: 320 },
      { x: 1080, z: 580 },
    ],
  },
  {
    id: 'ponda_zuari_bridge',
    name: 'Ponda–Margao River Bridge',
    type: 'bridge',
    width: 13,
    points: [
      { x: 1080, z: 580, bridgeY: 0 },
      { x: 1050, z: 700, bridgeY: 9 },
      { x: 1020, z: 790, bridgeY: 13 },
      { x: 990, z: 880, bridgeY: 9 },
      { x: 960, z: 980, bridgeY: 0 },
    ],
  },
  {
    id: 'ponda_margao_south',
    name: 'Ponda–Margao Road',
    type: 'arterial',
    width: 13,
    points: [
      { x: 960, z: 980 },
      { x: 860, z: 1250 },
    ],
  },

  // 5. Vasco - Dabolim Airport - Cortalim Highway
  {
    id: 'vasco_highway',
    name: 'Vasco–Dabolim Port Highway',
    type: 'highway',
    width: 15,
    points: [
      { x: -1350, z: 1120 },
      { x: -1000, z: 1200 },
      { x: -640, z: 1200 },
      { x: -260, z: 1160 },
      { x: 100, z: 1120 },
    ],
  },

  // 6. South Goa Coastal Colva - Bogmalo - Vasco Loop
  {
    id: 'colva_coastal',
    name: 'Vasco–Bogmalo–Colva Coastal Road',
    type: 'arterial',
    width: 12,
    points: [
      { x: -1000, z: 1200 },
      { x: -860, z: 1520 },
      { x: -560, z: 1740 },
      { x: -180, z: 1780 },
      { x: 340, z: 1560 },
      { x: 860, z: 1250 },
    ],
  },

  // --- City Local Streets: PANJIM ---
  {
    id: 'panjim_riverfront',
    name: 'DB Bandodkar Mandovi Promenade',
    type: 'arterial',
    width: 13,
    points: [
      { x: -720, z: 380 },
      { x: -660, z: 140 },
      { x: -450, z: 80 },
      { x: -240, z: 120 },
    ],
  },
  {
    id: 'panjim_mg_road',
    name: 'MG Road & Fontainhas Avenue',
    type: 'street',
    width: 11,
    points: [
      { x: -650, z: 220 },
      { x: -450, z: 220 },
      { x: -260, z: 220 },
    ],
  },
  {
    id: 'panjim_18june',
    name: '18th June Road',
    type: 'street',
    width: 11,
    points: [
      { x: -560, z: 80 },
      { x: -560, z: 340 },
      { x: -320, z: 340 },
      { x: -240, z: 220 },
    ],
  },

  // --- City Local Streets: CALANGUTE & BAGA ---
  {
    id: 'calangute_titos',
    name: "Baga Tito's Lane",
    type: 'street',
    width: 10,
    points: [
      { x: -1290, z: -1580 },
      { x: -1160, z: -1580 },
      { x: -960, z: -1560 },
      { x: -960, z: -1350 },
    ],
  },
  {
    id: 'calangute_beach_rd',
    name: 'Calangute Beach Promenade',
    type: 'street',
    width: 10,
    points: [
      { x: -1290, z: -1340 },
      { x: -1120, z: -1340 },
      { x: -1120, z: -1140 },
      { x: -940, z: -1140 },
      { x: -940, z: -1350 },
    ],
  },

  // --- City Local Streets: MAPUSA ---
  {
    id: 'mapusa_loop_n',
    name: 'Mapusa Market North Lane',
    type: 'street',
    width: 10,
    points: [
      { x: 200, z: -1400 },
      { x: 200, z: -1540 },
      { x: 520, z: -1540 },
      { x: 520, z: -1400 },
    ],
  },
  {
    id: 'mapusa_loop_s',
    name: 'Mapusa Commercial Street',
    type: 'street',
    width: 10,
    points: [
      { x: 200, z: -1400 },
      { x: 200, z: -1260 },
      { x: 520, z: -1260 },
      { x: 520, z: -1400 },
      { x: 380, z: -1400 },
    ],
  },

  // --- City Local Streets: VASCO DA GAMA ---
  {
    id: 'vasco_grid_1',
    name: 'Swatantra Path',
    type: 'street',
    width: 11,
    points: [
      { x: -1180, z: 1060 },
      { x: -840, z: 1060 },
      { x: -840, z: 1340 },
      { x: -1180, z: 1340 },
      { x: -1180, z: 1060 },
    ],
  },
  {
    id: 'vasco_airport_rd',
    name: 'Dabolim Terminal Approach',
    type: 'street',
    width: 12,
    points: [
      { x: -560, z: 1200 },
      { x: -460, z: 1330 },
      { x: -260, z: 1330 },
      { x: -260, z: 1160 },
    ],
  },

  // --- City Local Streets: MARGAO ---
  {
    id: 'margao_ring',
    name: 'Margao Station & Market Ring',
    type: 'street',
    width: 12,
    points: [
      { x: 680, z: 1100 },
      { x: 1040, z: 1100 },
      { x: 1040, z: 1400 },
      { x: 680, z: 1400 },
      { x: 680, z: 1100 },
    ],
  },
  {
    id: 'margao_cross',
    name: 'Margao Municipal Avenue',
    type: 'street',
    width: 11,
    points: [
      { x: 860, z: 1100 },
      { x: 860, z: 1400 },
    ],
  },
];

// Precompute dense road polyline segments for ultra-fast terrain flattening & minimap/AI lookup
export interface RoadSampleSegment {
  ax: number;
  az: number;
  ay: number;
  bx: number;
  bz: number;
  by: number;
  width: number;
  isBridge: boolean;
  roadId: string;
}

function buildSampledSegments(): RoadSampleSegment[] {
  const segs: RoadSampleSegment[] = [];
  for (const road of ROADS) {
    for (let i = 0; i < road.points.length - 1; i++) {
      const p0 = road.points[i];
      const p1 = road.points[i + 1];
      segs.push({
        ax: p0.x,
        az: p0.z,
        ay: p0.bridgeY ?? 0,
        bx: p1.x,
        bz: p1.z,
        by: p1.bridgeY ?? 0,
        width: road.width,
        isBridge: road.type === 'bridge',
        roadId: road.id,
      });
    }
  }
  return segs;
}

export const ROAD_SEGMENTS: RoadSampleSegment[] = buildSampledSegments();

// Deterministic 2D value noise for Goa hills & Western Ghats
function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm(x: number, z: number): number {
  return (
    noise2(x, z) * 0.55 +
    noise2(x * 2.03 + 11.4, z * 2.03 - 7.1) * 0.3 +
    noise2(x * 4.1 + 3.7, z * 4.1 + 19.2) * 0.15
  );
}

export function rawTerrainHeightAt(x: number, z: number): number {
  const coast = coastlineX(z);
  const distFromCoast = x - coast;

  // Seabed slope west of coastline
  if (distFromCoast < 0) {
    return Math.max(-14, distFromCoast * 0.085);
  }

  // Gentle sandy beach transition for the first 75 meters
  let h = 0;
  if (distFromCoast < 75) {
    const t = distFromCoast / 75;
    h = t * t * (3 - 2 * t) * 2.2;
  } else {
    // Coastal plain rising slowly into Goa's red-laterite plateaus & Western Ghats in the east
    const inland = distFromCoast - 75;
    const baseSlope = Math.min(28, inland * 0.0085);
    const hillFactor = Math.min(1, inland / 700);
    const hills = (fbm(x * 0.0014, z * 0.0014) - 0.35) * 44 * hillFactor;
    // Western Ghats tall mountain wall along eastern edge (x > 1450)
    const ghats = x > 1450 ? Math.pow((x - 1450) / 750, 1.5) * 95 * (0.6 + fbm(x * 0.002, z * 0.002) * 0.7) : 0;
    // Aguada Fort scenic cliff promontory
    const aguadaCliff = Math.exp(-((x + 1360) ** 2 + (z + 520) ** 2) / (150 * 150)) * 16;
    // Panjim Altinho hillock (subtle)
    const altinho = Math.exp(-((x + 560) ** 2 + (z - 280) ** 2) / (110 * 110)) * 9;

    h = 2.2 + baseSlope + Math.max(-1.0, hills) + ghats + aguadaCliff + altinho;
  }

  // Flatten cities & airport plateau smoothly
  for (const city of CITIES) {
    const dx = x - city.center.x;
    const dz = z - city.center.z;
    const d = Math.hypot(dx, dz);
    if (d < city.radius + 140) {
      const targetH = city.id === 'calangute' ? 2.4 : city.id === 'vasco' ? 4.2 : 3.2;
      const blend = d < city.radius ? 1 : 1 - (d - city.radius) / 140;
      const smooth = blend * blend * (3 - 2 * blend);
      h = h * (1 - smooth) + targetH * smooth;
    }
  }

  // Flatten Dabolim Airport runway plateau
  const apDx = Math.abs(x + 440);
  const apDz = Math.abs(z - 1380);
  if (apDx < 320 && apDz < 140) {
    const bx = Math.max(0, 1 - Math.max(0, apDx - 240) / 80);
    const bz = Math.max(0, 1 - Math.max(0, apDz - 90) / 50);
    const b = bx * bz;
    h = h * (1 - b) + 6.0 * b;
  }

  // Carve Mandovi & Zuari river channels
  const mDist = Math.abs(z - mandoviRiverCenterZ(x));
  const mHalf = mandoviRiverHalfWidth(x);
  if (mDist < mHalf + 45) {
    const t = Math.max(0, Math.min(1, 1 - (mDist - mHalf + 15) / 60));
    const smooth = t * t * (3 - 2 * t);
    const bed = -5.5 + (mDist / mHalf) * 2.5;
    h = h * (1 - smooth) + bed * smooth;
  }

  const zDist = Math.abs(z - zuariRiverCenterZ(x));
  const zHalf = zuariRiverHalfWidth(x);
  if (zDist < zHalf + 55) {
    const t = Math.max(0, Math.min(1, 1 - (zDist - zHalf + 15) / 70));
    const smooth = t * t * (3 - 2 * t);
    const bed = -6.5 + (zDist / zHalf) * 2.5;
    h = h * (1 - smooth) + bed * smooth;
  }

  return h;
}

// Compute nearest non-bridge road height & distance so roads sit flush and smoothly graded
export function getRoadProximity(x: number, z: number): {
  dist: number;
  segment: RoadSampleSegment | null;
  t: number;
  bridgeDeckY: number;
} {
  let bestDist = Infinity;
  let bestSeg: RoadSampleSegment | null = null;
  let bestT = 0;

  for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
    const seg = ROAD_SEGMENTS[i];
    const dx = seg.bx - seg.ax;
    const dz = seg.bz - seg.az;
    const lenSq = dx * dx + dz * dz;
    if (lenSq < 1e-4) continue;
    let t = ((x - seg.ax) * dx + (z - seg.az) * dz) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const px = seg.ax + t * dx;
    const pz = seg.az + t * dz;
    const d = Math.hypot(x - px, z - pz);
    if (d < bestDist) {
      bestDist = d;
      bestSeg = seg;
      bestT = t;
    }
  }

  let bridgeDeckY = 0;
  if (bestSeg && bestSeg.isBridge) {
    bridgeDeckY = bestSeg.ay + (bestSeg.by - bestSeg.ay) * bestT;
  }

  return { dist: bestDist, segment: bestSeg, t: bestT, bridgeDeckY };
}

// Ground height including bridge decks when the player/vehicle is on a bridge!
export function groundHeightAt(x: number, z: number, includeBridges = true): number {
  const baseH = rawTerrainHeightAt(x, z);

  if (includeBridges) {
    // Check if on any bridge deck
    for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
      const seg = ROAD_SEGMENTS[i];
      if (!seg.isBridge) continue;
      const dx = seg.bx - seg.ax;
      const dz = seg.bz - seg.az;
      const lenSq = dx * dx + dz * dz;
      let t = ((x - seg.ax) * dx + (z - seg.az) * dz) / lenSq;
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
      const px = seg.ax + t * dx;
      const pz = seg.az + t * dz;
      const d = Math.hypot(x - px, z - pz);
      if (d <= seg.width * 0.55) {
        const deckOffset = seg.ay + (seg.by - seg.ay) * t;
        // Anchor bridge ends to shoreline terrain height (~3.2m)
        const bridgeSurface = 3.2 + deckOffset;
        return Math.max(baseH, bridgeSurface);
      }
    }
  }

  return baseH;
}

export function getRegionAt(x: number, z: number): { name: string; subtitle: string; cityId: CityId | 'countryside' | 'ocean' } {
  const water = isWaterAt(x, z);
  if (water.type === 'sea' && water.depth > 1.2) {
    return { name: 'Arabian Sea', subtitle: 'West Coast of Goa', cityId: 'ocean' };
  }

  for (const city of CITIES) {
    if (Math.hypot(x - city.center.x, z - city.center.z) <= city.radius + 90) {
      return { name: city.name, subtitle: city.subtitle, cityId: city.id };
    }
  }

  for (const v of VILLAGES) {
    if (Math.hypot(x - v.x, z - v.z) <= v.radius + 50) {
      return { name: v.name, subtitle: 'Goan Village · Countryside', cityId: 'countryside' };
    }
  }

  if (x > 1350) {
    return { name: 'Western Ghats Foothills', subtitle: 'Sahyadri Tropical Forest', cityId: 'countryside' };
  }
  if (Math.abs(z - mandoviRiverCenterZ(x)) < 180) {
    return { name: 'Mandovi River Valley', subtitle: 'Central Goa', cityId: 'countryside' };
  }
  if (Math.abs(z - zuariRiverCenterZ(x)) < 210) {
    return { name: 'Zuari Estuary', subtitle: 'North–South Corridor', cityId: 'countryside' };
  }

  return { name: 'Goan Countryside', subtitle: 'Laterite Hills & Palm Groves', cityId: 'countryside' };
}
