import * as THREE from 'three';
import { PLAYER_STARTER_HOUSE, PROPERTY_CATALOG } from '../game/economyData';
import {
  BuildingCollider,
  VILLAGES,
  ROADS,
  isWaterAt,
  rawTerrainHeightAt,
  getRoadProximity,
} from './goaMapData';
import { GoaTextures } from './textures';

const RESERVED_PROPERTY_SPOTS: Array<{ x: number; z: number }> = [
  { x: PLAYER_STARTER_HOUSE.x, z: PLAYER_STARTER_HOUSE.z },
  ...PROPERTY_CATALOG.map((p) => ({ x: p.spawnPoint.x, z: p.spawnPoint.z })),
];

export interface CitiesBuildResult {
  group: THREE.Group;
  colliders: BuildingCollider[];
  nightEmissiveMaterials: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

interface BoxInstance {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  rotY: number;
  color: string;
}

// Deterministic pseudo-random generator
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildGoaCities(textures: GoaTextures): CitiesBuildResult {
  const group = new THREE.Group();
  const colliders: BuildingCollider[] = [];
  const disposables: Array<{ dispose: () => void }> = [];
  const nightEmissiveMaterials: THREE.MeshStandardMaterial[] = [];
  const rand = mulberry32(202604);

  const portugueseBodies: BoxInstance[] = [];
  const portugueseRoofs: BoxInstance[] = [];
  const apartmentBodies: BoxInstance[] = [];
  const marketStalls: BoxInstance[] = [];
  const containers: BoxInstance[] = [];
  const lampPosts: Array<{ x: number; y: number; z: number; rotY: number }> = [];

  const portuguesePalette = ['#eab308', '#d97706', '#c2410c', '#2563eb', '#0d9488', '#e11d48', '#f5f0e1', '#65a30d'];
  const apartmentPalette = ['#f1f5f9', '#e2e8f0', '#fef3c7', '#ffedd5', '#dbeafe', '#fae8ff'];
  const marketPalette = ['#ef4444', '#f97316', '#eab308', '#10b981', '#0ea5e9', '#ec4899'];
  const containerPalette = ['#b91c1c', '#1d4ed8', '#0f766e', '#c2410c', '#4338ca', '#b45309'];

  const canPlaceBuilding = (x: number, z: number, halfSpan: number): boolean => {
    if (isWaterAt(x, z).inWater) return false;
    const prox = getRoadProximity(x, z);
    if (prox.segment && prox.dist < prox.segment.width * 0.58 + halfSpan) return false;
    for (let i = 0; i < RESERVED_PROPERTY_SPOTS.length; i++) {
      const rp = RESERVED_PROPERTY_SPOTS[i];
      if (Math.hypot(x - rp.x, z - rp.z) < 26 + halfSpan) return false;
    }
    return true;
  };

  const addCollider = (x: number, z: number, sx: number, sy: number, sz: number, groundY: number) => {
    const r = Math.max(sx, sz) * 0.5;
    colliders.push({
      minX: x - r,
      maxX: x + r,
      minZ: z - r,
      maxZ: z + r,
      maxY: groundY + sy,
    });
  };

  const pushPortugueseHouse = (x: number, z: number, sx: number, sy: number, sz: number, rotY: number, color: string) => {
    const gy = rawTerrainHeightAt(x, z);
    portugueseBodies.push({ x, y: gy + sy * 0.5 - 0.3, z, sx, sy: sy + 0.6, sz, rotY, color });
    portugueseRoofs.push({
      x,
      y: gy + sy + Math.min(sx, sz) * 0.2,
      z,
      sx: sx + 1.4,
      sy: Math.min(sx, sz) * 0.42,
      sz: sz + 1.4,
      rotY,
      color: '#ffffff',
    });
    addCollider(x, z, sx, sy, sz, gy);
  };

  const pushApartment = (x: number, z: number, sx: number, sy: number, sz: number, rotY: number, color: string) => {
    const gy = rawTerrainHeightAt(x, z);
    apartmentBodies.push({ x, y: gy + sy * 0.5 - 0.3, z, sx, sy: sy + 0.6, sz, rotY, color });
    // Rooftop parapet / water tank cap
    portugueseRoofs.push({
      x,
      y: gy + sy + 0.6,
      z,
      sx: sx * 0.4,
      sy: 1.4,
      sz: sz * 0.4,
      rotY,
      color: '#cbd5e1',
    });
    addCollider(x, z, sx, sy, sz, gy);
  };

  // =====================================================================
  // 1. PANJIM (PANAJI) — Fontainhas Latin Quarter, MG Road & Riverfront
  // =====================================================================
  // Dense Portuguese townhouses in Fontainhas & MG Road grid
  for (let gx = -680; gx <= -250; gx += 34) {
    for (let gz = 95; gz <= 370; gz += 34) {
      if (Math.hypot(gx + 460, gz - 210) < 62) continue; // Keep church plaza clear
      const px = gx + (rand() - 0.5) * 6;
      const pz = gz + (rand() - 0.5) * 6;
      if (!canPlaceBuilding(px, pz, 11)) continue;
      const isModern = px < -520 && rand() > 0.45;
      const sx = 12 + rand() * 8;
      const sz = 11 + rand() * 7;
      if (isModern) {
        const sy = 14 + rand() * 14;
        pushApartment(px, pz, sx, sy, sz, (Math.floor(rand() * 4) * Math.PI) / 2, apartmentPalette[Math.floor(rand() * apartmentPalette.length)]);
      } else {
        const sy = 6.5 + rand() * 5.5;
        pushPortugueseHouse(px, pz, sx, sy, sz, (Math.floor(rand() * 4) * Math.PI) / 2, portuguesePalette[Math.floor(rand() * portuguesePalette.length)]);
      }
    }
  }

  // Hero: Our Lady of the Immaculate Conception Church (Panjim)
  group.add(buildPanjimChurch(-460, 210, disposables, colliders));
  // Hero: Mandovi River Cruise / Casino Boats moored off Panjim riverfront
  group.add(buildRiverBoat(-540, -25, 0.25, disposables));
  group.add(buildRiverBoat(-380, -35, -0.15, disposables));

  // =====================================================================
  // 2. CALANGUTE & BAGA COASTAL REGION — Beaches, Shacks & Resorts
  // =====================================================================
  // Beach Shacks & Coloured Umbrellas along golden sands (-1295 to -1245)
  for (let bz = -1760; bz <= -1020; bz += 42) {
    const bx = -1260 + (rand() - 0.5) * 14;
    if (!isWaterAt(bx, bz).inWater) {
      const gy = rawTerrainHeightAt(bx, bz);
      // Thatched beach shack
      marketStalls.push({
        x: bx,
        y: gy + 1.8,
        z: bz,
        sx: 11,
        sy: 3.6,
        sz: 7,
        rotY: Math.PI * 0.5,
        color: marketPalette[Math.floor(rand() * marketPalette.length)],
      });
      // Beach umbrellas toward the surf
      for (let u = 0; u < 3; u++) {
        const ux = bx - 16 - u * 7;
        const uz = bz + (u - 1) * 6;
        if (!isWaterAt(ux, uz).inWater) {
          const uy = rawTerrainHeightAt(ux, uz);
          marketStalls.push({
            x: ux,
            y: uy + 2.2,
            z: uz,
            sx: 3.4,
            sy: 0.45,
            sz: 3.4,
            rotY: rand() * Math.PI,
            color: marketPalette[(u + Math.floor(bz)) % marketPalette.length],
          });
        }
      }
    }
  }

  // Coastal Hotels, Resorts & Tito's Lane Nightlife buildings
  for (let gx = -1210; gx <= -880; gx += 42) {
    for (let gz = -1720; gz <= -1060; gz += 42) {
      const px = gx + (rand() - 0.5) * 8;
      const pz = gz + (rand() - 0.5) * 8;
      if (!canPlaceBuilding(px, pz, 13)) continue;
      if (rand() < 0.28) continue; // Airy coastal resort gardens
      const sx = 14 + rand() * 10;
      const sz = 12 + rand() * 9;
      if (px > -1060 && rand() > 0.4) {
        pushApartment(px, pz, sx, 11 + rand() * 11, sz, 0, apartmentPalette[Math.floor(rand() * apartmentPalette.length)]);
      } else {
        pushPortugueseHouse(px, pz, sx, 6 + rand() * 4.5, sz, (Math.floor(rand() * 2) * Math.PI) / 2, portuguesePalette[Math.floor(rand() * portuguesePalette.length)]);
      }
    }
  }

  // Hero: Baga Nightlife Club Strip & Neon Arch
  const neonMat = new THREE.MeshStandardMaterial({
    color: 0xff2e93,
    emissive: 0xff2e93,
    emissiveIntensity: 0.85,
    roughness: 0.3,
  });
  nightEmissiveMaterials.push(neonMat);
  disposables.push(neonMat);
  group.add(buildBagaNightlife(-1220, -1580, neonMat, disposables));
  // Hero: Aguada Coastal Lighthouse
  group.add(buildAguadaLighthouse(-1360, -520, disposables, colliders));

  // =====================================================================
  // 3. MAPUSA — Traditional Markets & Tight Residential Lanes
  // =====================================================================
  // Covered Friday Market Bazaar stalls in central Mapusa square
  for (let mx = 310; mx <= 450; mx += 18) {
    for (let mz = -1460; mz <= -1340; mz += 22) {
      if (!canPlaceBuilding(mx, mz, 5)) continue;
      const gy = rawTerrainHeightAt(mx, mz);
      marketStalls.push({
        x: mx,
        y: gy + 1.6,
        z: mz,
        sx: 7.5,
        sy: 3.2,
        sz: 5.5,
        rotY: 0,
        color: marketPalette[Math.floor(rand() * marketPalette.length)],
      });
    }
  }

  // Mapusa Commercial & Residential Neighbourhoods
  for (let gx = 160; gx <= 590; gx += 32) {
    for (let gz = -1610; gz <= -1210; gz += 32) {
      if (Math.hypot(gx - 380, gz + 1400) < 88) continue;
      const px = gx + (rand() - 0.5) * 5;
      const pz = gz + (rand() - 0.5) * 5;
      if (!canPlaceBuilding(px, pz, 10)) continue;
      const sx = 11 + rand() * 7;
      const sz = 10 + rand() * 7;
      if (rand() > 0.55) {
        pushApartment(px, pz, sx, 10 + rand() * 8, sz, 0, apartmentPalette[Math.floor(rand() * apartmentPalette.length)]);
      } else {
        pushPortugueseHouse(px, pz, sx, 5.5 + rand() * 4, sz, (Math.floor(rand() * 4) * Math.PI) / 2, portuguesePalette[Math.floor(rand() * portuguesePalette.length)]);
      }
    }
  }
  group.add(buildMapusaClockArch(380, -1355, disposables));

  // =====================================================================
  // 4. VASCO DA GAMA — Mormugao Port, Cargo Ships & Dabolim Airport
  // =====================================================================
  // Port Cargo Container Yard (stacked 1-3 high)
  for (let cx = -1380; cx <= -1230; cx += 24) {
    for (let cz = 1030; cz <= 1220; cz += 14) {
      if (!canPlaceBuilding(cx, cz, 8)) continue;
      const gy = rawTerrainHeightAt(cx, cz);
      const stack = 1 + Math.floor(rand() * 3);
      for (let s = 0; s < stack; s++) {
        containers.push({
          x: cx,
          y: gy + 1.5 + s * 3.05,
          z: cz,
          sx: 12,
          sy: 2.9,
          sz: 4.5,
          rotY: 0,
          color: containerPalette[Math.floor(rand() * containerPalette.length)],
        });
      }
      addCollider(cx, cz, 12, stack * 3, 4.5, gy);
    }
  }

  // Vasco Town Apartments & Industrial Warehouses
  for (let gx = -1220; gx <= -760; gx += 38) {
    for (let gz = 1010; gz <= 1390; gz += 38) {
      const px = gx + (rand() - 0.5) * 6;
      const pz = gz + (rand() - 0.5) * 6;
      if (!canPlaceBuilding(px, pz, 12)) continue;
      const isWarehouse = px < -1080;
      const sx = isWarehouse ? 18 : 13 + rand() * 8;
      const sz = isWarehouse ? 14 : 12 + rand() * 7;
      const sy = isWarehouse ? 8.5 : 13 + rand() * 14;
      pushApartment(px, pz, sx, sy, sz, 0, isWarehouse ? '#cbd5e1' : apartmentPalette[Math.floor(rand() * apartmentPalette.length)]);
    }
  }

  // Hero: Mormugao Port Gantry Cranes & Docked Ocean Cargo Vessels
  group.add(buildMormugaoPort(-1380, 1080, disposables));
  // Hero: Dabolim International Airport (Runway, ATC Tower, Terminal, Jetliner)
  group.add(buildDabolimAirport(-440, 1380, textures, disposables, colliders));

  // =====================================================================
  // 5. MARGAO — Dense Residential, Markets & Madgaon Railway Station
  // =====================================================================
  for (let gx = 620; gx <= 1120; gx += 34) {
    for (let gz = 1040; gz <= 1460; gz += 34) {
      // Leave room for Madgaon Railway Station & Municipal Garden
      if (Math.hypot(gx - 1030, gz - 1280) < 90) continue;
      if (Math.hypot(gx - 800, gz - 1220) < 55) continue;
      const px = gx + (rand() - 0.5) * 6;
      const pz = gz + (rand() - 0.5) * 6;
      if (!canPlaceBuilding(px, pz, 12)) continue;
      const sx = 13 + rand() * 9;
      const sz = 12 + rand() * 8;
      if (rand() > 0.3) {
        pushApartment(px, pz, sx, 14 + rand() * 18, sz, (Math.floor(rand() * 2) * Math.PI) / 2, apartmentPalette[Math.floor(rand() * apartmentPalette.length)]);
      } else {
        pushPortugueseHouse(px, pz, sx, 7 + rand() * 4, sz, 0, portuguesePalette[Math.floor(rand() * portuguesePalette.length)]);
      }
    }
  }

  // Margao Market Stalls
  for (let mx = 755; mx <= 845; mx += 18) {
    for (let mz = 1190; mz <= 1255; mz += 18) {
      if (!canPlaceBuilding(mx, mz, 5)) continue;
      const gy = rawTerrainHeightAt(mx, mz);
      marketStalls.push({
        x: mx,
        y: gy + 1.6,
        z: mz,
        sx: 7,
        sy: 3.2,
        sz: 5,
        rotY: 0,
        color: marketPalette[Math.floor(rand() * marketPalette.length)],
      });
    }
  }

  // Hero: Madgaon Railway Station + Express Train
  group.add(buildMadgaonRailwayStation(1030, 1280, disposables, colliders));

  // =====================================================================
  // 6. COUNTRYSIDE VILLAGES, OLD GOA BASILICA & HIGHWAY SIGN GANTRIES
  // =====================================================================
  for (const v of VILLAGES) {
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + rand() * 0.4;
      const dist = 25 + rand() * (v.radius - 25);
      const px = v.x + Math.cos(ang) * dist;
      const pz = v.z + Math.sin(ang) * dist;
      if (!canPlaceBuilding(px, pz, 9)) continue;
      pushPortugueseHouse(px, pz, 10 + rand() * 5, 5 + rand() * 3, 9 + rand() * 4, ang, portuguesePalette[Math.floor(rand() * portuguesePalette.length)]);
    }
  }
  group.add(buildOldGoaBasilica(360, 160, disposables, colliders));

  // Highway Sign Gantries
  group.add(buildHighwayGantry(-200, -520, 0.2, textures.roadSigns.get('panjim_north')!, disposables));
  group.add(buildHighwayGantry(-110, 1020, 0.1, textures.roadSigns.get('margao_south')!, disposables));
  group.add(buildHighwayGantry(-680, -1360, Math.PI * 0.5, textures.roadSigns.get('calangute_west')!, disposables));
  group.add(buildHighwayGantry(-620, 1200, Math.PI * 0.5, textures.roadSigns.get('vasco_port')!, disposables));
  group.add(buildHighwayGantry(360, -1620, 0.05, textures.roadSigns.get('mapusa_hub')!, disposables));

  // Streetlamps along major roads & bridges
  for (const road of ROADS) {
    const spacing = road.type === 'bridge' ? 38 : road.type === 'highway' ? 95 : 58;
    for (let i = 0; i < road.points.length - 1; i++) {
      const a = road.points[i];
      const b = road.points[i + 1];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      const steps = Math.max(1, Math.floor(len / spacing));
      const tx = (b.x - a.x) / len;
      const tz = (b.z - a.z) / len;
      const nx = -tz;
      const nz = tx;
      for (let s = 0; s < steps; s++) {
        const t = (s + 0.5) / steps;
        const side = s % 2 === 0 ? 1 : -1;
        const lx = a.x + (b.x - a.x) * t + nx * (road.width * 0.5 + 1.2) * side;
        const lz = a.z + (b.z - a.z) * t + nz * (road.width * 0.5 + 1.2) * side;
        const deckY = road.type === 'bridge' ? 3.2 + (a.bridgeY ?? 0) + ((b.bridgeY ?? 0) - (a.bridgeY ?? 0)) * t : rawTerrainHeightAt(lx, lz);
        if (deckY < 0.2) continue;
        lampPosts.push({ x: lx, y: deckY, z: lz, rotY: Math.atan2(tx, tz) });
      }
    }
  }

  // =====================================================================
  // INSTANCED MESH CREATION (Ultra-low draw calls!)
  // =====================================================================
  const addInstancedBoxes = (
    items: BoxInstance[],
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    castShadow = true
  ) => {
    if (items.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    im.castShadow = castShadow;
    im.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.rotY, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      col.set(it.color);
      im.setColorAt(i, col);
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  };

  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  const roofPrismGeo = new THREE.ConeGeometry(0.72, 1, 4);
  roofPrismGeo.rotateY(Math.PI * 0.25);

  const portMat = new THREE.MeshStandardMaterial({
    map: textures.portugueseFacade,
    roughness: 0.78,
    metalness: 0.04,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.terracottaRoof,
    roughness: 0.72,
    metalness: 0.05,
  });
  const aptMat = new THREE.MeshStandardMaterial({
    map: textures.apartmentFacade,
    roughness: 0.74,
    metalness: 0.08,
  });
  const stallMat = new THREE.MeshStandardMaterial({
    roughness: 0.85,
    metalness: 0.02,
  });
  const contMat = new THREE.MeshStandardMaterial({
    map: textures.containerMetal,
    roughness: 0.45,
    metalness: 0.55,
  });
  disposables.push(unitBoxGeo, roofPrismGeo, portMat, roofMat, aptMat, stallMat, contMat);

  addInstancedBoxes(portugueseBodies, unitBoxGeo, portMat, true);
  addInstancedBoxes(portugueseRoofs, roofPrismGeo, roofMat, true);
  addInstancedBoxes(apartmentBodies, unitBoxGeo, aptMat, true);
  addInstancedBoxes(marketStalls, unitBoxGeo, stallMat, false);
  addInstancedBoxes(containers, unitBoxGeo, contMat, true);

  // Instanced Streetlamps (poles + emissive warm bulbs)
  if (lampPosts.length > 0) {
    const poleGeo = new THREE.CylinderGeometry(0.12, 0.18, 6.2, 6);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.7 });
    const bulbGeo = new THREE.BoxGeometry(0.7, 0.25, 0.45);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xffb703,
      emissiveIntensity: 0.15,
      roughness: 0.2,
    });
    nightEmissiveMaterials.push(bulbMat);
    disposables.push(poleGeo, poleMat, bulbGeo, bulbMat);

    const poleIm = new THREE.InstancedMesh(poleGeo, poleMat, lampPosts.length);
    const bulbIm = new THREE.InstancedMesh(bulbGeo, bulbMat, lampPosts.length);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < lampPosts.length; i++) {
      const lp = lampPosts[i];
      dummy.position.set(lp.x, lp.y + 3.1, lp.z);
      dummy.rotation.set(0, lp.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poleIm.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lp.x, lp.y + 6.2, lp.z);
      dummy.updateMatrix();
      bulbIm.setMatrixAt(i, dummy.matrix);
    }
    poleIm.instanceMatrix.needsUpdate = true;
    bulbIm.instanceMatrix.needsUpdate = true;
    poleIm.computeBoundingSphere();
    bulbIm.computeBoundingSphere();
    group.add(poleIm, bulbIm);
  }

  return {
    group,
    colliders,
    nightEmissiveMaterials,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

// --- Hero Composite Landmarks ---

function buildPanjimChurch(
  x: number,
  z: number,
  disposables: Array<{ dispose: () => void }>,
  colliders: BuildingCollider[]
): THREE.Group {
  const g = new THREE.Group();
  const gy = rawTerrainHeightAt(x, z);
  g.position.set(x, gy, z);

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68, metalness: 0.04 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.5, metalness: 0.1 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85 });
  disposables.push(whiteMat, trimMat, roofMat, goldMat);

  // Raised plinth & grand zig-zag staircase
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(34, 4, 28), whiteMat);
  plinth.position.set(0, 2, 0);
  plinth.receiveShadow = true;
  g.add(plinth);

  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(16 - s * 2, 1, 6), whiteMat);
    step.position.set(0, 0.5 + s * 0.9, -15 + s * 2.5);
    g.add(step);
  }

  // Main Church Nave
  const nave = new THREE.Mesh(new THREE.BoxGeometry(18, 13, 22), whiteMat);
  nave.position.set(0, 10.5, 2);
  nave.castShadow = true;
  g.add(nave);

  // Twin Baroque Bell Towers + Domes
  for (const side of [-1, 1]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(5, 19, 5), whiteMat);
    tower.position.set(side * 8.5, 13.5, -7);
    tower.castShadow = true;
    g.add(tower);

    const dome = new THREE.Mesh(new THREE.ConeGeometry(3.2, 5.5, 8), whiteMat);
    dome.position.set(side * 8.5, 25.5, -7);
    g.add(dome);
  }

  // Central Gable & Cross
  const gable = new THREE.Mesh(new THREE.BoxGeometry(11, 5.5, 2), whiteMat);
  gable.position.set(0, 19, -8.5);
  g.add(gable);

  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.2, 0.4), goldMat);
  crossV.position.set(0, 23.2, -8.5);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 0.4), goldMat);
  crossH.position.set(0, 23.8, -8.5);
  g.add(crossV, crossH);

  // Roof & Blue trim door
  const roof = new THREE.Mesh(new THREE.BoxGeometry(17, 1.5, 21), roofMat);
  roof.position.set(0, 17.5, 2);
  g.add(roof);

  const door = new THREE.Mesh(new THREE.BoxGeometry(4, 6, 0.6), trimMat);
  door.position.set(0, 7, -9.2);
  g.add(door);

  colliders.push({ minX: x - 16, maxX: x + 16, minZ: z - 14, maxZ: z + 14, maxY: gy + 24 });
  return g;
}

function buildRiverBoat(x: number, z: number, rotY: number, disposables: Array<{ dispose: () => void }>): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0.2, z);
  g.rotation.y = rotY;

  const hullMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.35 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.35, roughness: 0.3 });
  disposables.push(hullMat, deckMat, accentMat);

  const hull = new THREE.Mesh(new THREE.BoxGeometry(12, 3.6, 42), hullMat);
  hull.position.set(0, 1.4, 0);
  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.2, 32), deckMat);
  deck1.position.set(0, 4.8, 0);
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.8, 22), deckMat);
  deck2.position.set(0, 7.8, -1);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(11, 0.4, 33), accentMat);
  trim.position.set(0, 3.4, 0);
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 4.5, 10), accentMat);
  funnel.position.set(0, 10.5, 6);

  g.add(hull, deck1, deck2, trim, funnel);
  return g;
}

function buildBagaNightlife(
  x: number,
  z: number,
  neonMat: THREE.Material,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const g = new THREE.Group();
  const gy = rawTerrainHeightAt(x, z);
  g.position.set(x, gy, z);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 });
  const cyanMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.7 });
  disposables.push(steelMat, cyanMat);

  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 8, 8), steelMat);
    post.position.set(0, 4, side * 9);
    g.add(post);
  }
  const arch = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 20), steelMat);
  arch.position.set(0, 8, 0);
  const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, 18), neonMat);
  neonStrip.position.set(0, 8.2, 0);
  const cyanStrip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 16), cyanMat);
  cyanStrip.position.set(0, 7.2, 0);
  g.add(arch, neonStrip, cyanStrip);
  return g;
}

function buildAguadaLighthouse(
  x: number,
  z: number,
  disposables: Array<{ dispose: () => void }>,
  colliders: BuildingCollider[]
): THREE.Group {
  const g = new THREE.Group();
  const gy = rawTerrainHeightAt(x, z);
  g.position.set(x, gy, z);

  const fortMat = new THREE.MeshStandardMaterial({ color: 0x7c3f2c, roughness: 0.9 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.2 });
  disposables.push(fortMat, whiteMat, redMat, lampMat);

  const bastion = new THREE.Mesh(new THREE.CylinderGeometry(18, 22, 5.5, 8), fortMat);
  bastion.position.set(0, 2.5, 0);
  bastion.castShadow = true;
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.4, 18, 12), whiteMat);
  tower.position.set(0, 14, 0);
  tower.castShadow = true;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, 3.5, 12), redMat);
  band.position.set(0, 17, 0);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 2.8, 10), lampMat);
  lantern.position.set(0, 24.4, 0);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.9, 2.4, 10), redMat);
  cap.position.set(0, 27, 0);

  g.add(bastion, tower, band, lantern, cap);
  colliders.push({ minX: x - 18, maxX: x + 18, minZ: z - 18, maxZ: z + 18, maxY: gy + 28 });
  return g;
}

function buildMapusaClockArch(x: number, z: number, disposables: Array<{ dispose: () => void }>): THREE.Group {
  const g = new THREE.Group();
  const gy = rawTerrainHeightAt(x, z);
  g.position.set(x, gy, z);

  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  const ochreMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
  const dialMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 0.25 });
  disposables.push(creamMat, ochreMat, dialMat);

  for (const s of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(3.5, 10, 3.5), creamMat);
    pillar.position.set(s * 8, 5, 0);
    g.add(pillar);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(20, 3.5, 4), ochreMat);
  beam.position.set(0, 11.2, 0);
  const turret = new THREE.Mesh(new THREE.BoxGeometry(5, 6, 5), creamMat);
  turret.position.set(0, 16, 0);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 5.2, 16), dialMat);
  dial.rotation.x = Math.PI * 0.5;
  dial.position.set(0, 16, 0);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(3.4, 4.5, 4), ochreMat);
  spire.rotation.y = Math.PI * 0.25;
  spire.position.set(0, 21, 0);

  g.add(beam, turret, dial, spire);
  return g;
}

function buildMormugaoPort(x: number, z: number, disposables: Array<{ dispose: () => void }>): THREE.Group {
  const g = new THREE.Group();
  const quayY = rawTerrainHeightAt(x, z);
  g.position.set(x, 0, z);

  const craneMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.55 });
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.4 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 });
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  const dockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  disposables.push(craneMat, hullMat, deckMat, bridgeMat, dockMat);

  // Concrete Harbour Pier
  const pier = new THREE.Mesh(new THREE.BoxGeometry(48, 6, 220), dockMat);
  pier.position.set(20, quayY - 2.2, 20);
  g.add(pier);

  // 3 Tall Port Gantry Cranes
  for (let i = 0; i < 3; i++) {
    const cz = -55 + i * 70;
    const crane = new THREE.Group();
    crane.position.set(8, quayY + 0.5, cz);
    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 34, 2.2), craneMat);
    leg1.position.set(-5, 17, -6);
    const leg2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 34, 2.2), craneMat);
    leg2.position.set(-5, 17, 6);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(42, 2.4, 3.2), craneMat);
    boom.position.set(-14, 32, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(5, 4, 5), bridgeMat);
    cab.position.set(-12, 28, 0);
    crane.add(leg1, leg2, boom, cab);
    g.add(crane);
  }

  // 2 Large Ocean Cargo Vessels docked beside pier
  for (const sz of [-40, 95]) {
    const ship = new THREE.Group();
    ship.position.set(-42, 0.2, sz);
    const hull = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 110), hullMat);
    hull.position.set(0, 4, 0);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(20, 1.5, 104), deckMat);
    deck.position.set(0, 9.5, 0);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(18, 16, 16), bridgeMat);
    bridge.position.set(0, 18, 36);
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(15, 7, 56), craneMat);
    cargo.position.set(0, 13.5, -10);
    ship.add(hull, deck, bridge, cargo);
    g.add(ship);
  }

  return g;
}

function buildDabolimAirport(
  x: number,
  z: number,
  textures: GoaTextures,
  disposables: Array<{ dispose: () => void }>,
  colliders: BuildingCollider[]
): THREE.Group {
  const g = new THREE.Group();
  const gy = 6.0;
  g.position.set(x, gy, z);

  const rwMat = new THREE.MeshStandardMaterial({
    map: textures.runway,
    roughness: 0.78,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const termMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15, metalness: 0.8 });
  const planeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.45 });
  const wingMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.4 });
  disposables.push(rwMat, termMat, glassMat, planeMat, wingMat);

  // Runway (540m long East-West)
  const runway = new THREE.Mesh(new THREE.PlaneGeometry(36, 540), rwMat);
  runway.rotation.x = -Math.PI / 2;
  runway.rotation.z = Math.PI / 2;
  runway.position.set(0, 0.22, 35);
  runway.receiveShadow = true;
  g.add(runway);

  // Passenger Terminal
  const terminal = new THREE.Mesh(new THREE.BoxGeometry(110, 12, 34), termMat);
  terminal.position.set(-20, 6, -52);
  terminal.castShadow = true;
  const termGlass = new THREE.Mesh(new THREE.BoxGeometry(106, 7, 35), glassMat);
  termGlass.position.set(-20, 6, -52);
  g.add(terminal, termGlass);
  colliders.push({ minX: x - 75, maxX: x + 35, minZ: z - 70, maxZ: z - 34, maxY: gy + 12 });

  // ATC Control Tower
  const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.5, 28, 8), termMat);
  towerShaft.position.set(62, 14, -48);
  const towerCab = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 4.8, 5, 10), glassMat);
  towerCab.position.set(62, 29, -48);
  const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(7, 2.5, 10), termMat);
  towerRoof.position.set(62, 32.5, -48);
  g.add(towerShaft, towerCab, towerRoof);

  // Parked Commercial Jetliner
  const jet = new THREE.Group();
  jet.position.set(-80, 2.4, -10);
  jet.rotation.y = Math.PI * 0.5;
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 34, 12), planeMat);
  fuselage.rotation.x = Math.PI * 0.5;
  const wings = new THREE.Mesh(new THREE.BoxGeometry(32, 0.45, 5.5), termMat);
  wings.position.set(0, -0.4, 1);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.5, 5.5), wingMat);
  tail.position.set(0, 3.8, -14);
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 3), wingMat);
  hStab.position.set(0, 0.8, -14);
  jet.add(fuselage, wings, tail, hStab);
  g.add(jet);

  return g;
}

function buildMadgaonRailwayStation(
  x: number,
  z: number,
  disposables: Array<{ dispose: () => void }>,
  colliders: BuildingCollider[]
): THREE.Group {
  const g = new THREE.Group();
  const gy = rawTerrainHeightAt(x, z);
  g.position.set(x, gy, z);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.55, metalness: 0.3 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.7 });
  const trainMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.4 });
  const locoMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.45 });
  disposables.push(wallMat, roofMat, railMat, trainMat, locoMat);

  // Station Main Building
  const hall = new THREE.Mesh(new THREE.BoxGeometry(18, 12, 68), wallMat);
  hall.position.set(-22, 6, 0);
  hall.castShadow = true;
  const facadeDome = new THREE.Mesh(new THREE.SphereGeometry(6, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), roofMat);
  facadeDome.position.set(-22, 12, 0);
  g.add(hall, facadeDome);
  colliders.push({ minX: x - 31, maxX: x - 13, minZ: z - 34, maxZ: z + 34, maxY: gy + 14 });

  // Covered Platform Canopy
  const platform = new THREE.Mesh(new THREE.BoxGeometry(12, 1.4, 130), wallMat);
  platform.position.set(0, 0.7, 0);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(14, 0.6, 125), roofMat);
  canopy.position.set(0, 6.2, 0);
  g.add(platform, canopy);

  // Steel Tracks running North-South
  for (const rx of [10, 14, 20, 24]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 220), railMat);
    rail.position.set(rx, 0.2, 0);
    g.add(rail);
  }

  // Konkan Railway Express Train (Locomotive + 4 Coaches)
  const loco = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.4, 18), locoMat);
  loco.position.set(12, 2.5, -45);
  loco.castShadow = true;
  g.add(loco);
  for (let c = 0; c < 4; c++) {
    const coach = new THREE.Mesh(new THREE.BoxGeometry(3.3, 4.1, 21), trainMat);
    coach.position.set(12, 2.3, -22 + c * 23);
    coach.castShadow = true;
    g.add(coach);
  }

  return g;
}

function buildOldGoaBasilica(
  x: number,
  z: number,
  disposables: Array<{ dispose: () => void }>,
  colliders: BuildingCollider[]
): THREE.Group {
  const g = new THREE.Group();
  const gy = rawTerrainHeightAt(x, z);
  g.position.set(x, gy, z);

  const lateriteMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.88 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.6 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.75 });
  disposables.push(lateriteMat, trimMat, roofMat);

  const body = new THREE.Mesh(new THREE.BoxGeometry(20, 15, 34), lateriteMat);
  body.position.set(0, 7.5, 0);
  body.castShadow = true;
  const facade = new THREE.Mesh(new THREE.BoxGeometry(21, 19, 3), lateriteMat);
  facade.position.set(0, 9.5, -16);
  const pediment = new THREE.Mesh(new THREE.ConeGeometry(8, 7, 4), trimMat);
  pediment.rotation.y = Math.PI * 0.25;
  pediment.position.set(0, 22, -16);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(19, 2, 32), roofMat);
  roof.position.set(0, 15.5, 0);
  g.add(body, facade, pediment, roof);

  colliders.push({ minX: x - 11, maxX: x + 11, minZ: z - 18, maxZ: z + 18, maxY: gy + 20 });
  return g;
}

function buildHighwayGantry(
  x: number,
  z: number,
  rotY: number,
  signTex: THREE.Texture,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const g = new THREE.Group();
  const gy = rawTerrainHeightAt(x, z);
  g.position.set(x, gy, z);
  g.rotation.y = rotY;

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.7 });
  const boardMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4, metalness: 0.1 });
  disposables.push(steelMat, boardMat);

  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 8.5, 8), steelMat);
    post.position.set(s * 10, 4.2, 0);
    g.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(21, 0.6, 0.6), steelMat);
  beam.position.set(0, 8.4, 0);
  const board = new THREE.Mesh(new THREE.BoxGeometry(11, 4.2, 0.35), boardMat);
  board.position.set(0, 8.2, 0.35);
  g.add(beam, board);
  return g;
}
