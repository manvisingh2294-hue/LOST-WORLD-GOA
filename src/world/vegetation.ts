import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  BuildingCollider,
  WORLD_HALF_SIZE,
  coastlineX,
  getRoadProximity,
  isWaterAt,
  rawTerrainHeightAt,
} from './goaMapData';
import { getSharedSurfaceMaps } from './surfaceMaterials';

export interface VegetationResult {
  group: THREE.Group;
  update: (elapsed: number) => void;
  dispose: () => void;
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildGoaVegetation(
  colliders: BuildingCollider[],
  isLowQuality: boolean
): VegetationResult {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const rand = mulberry32(918273);
  const surfaceMaps = getSharedSurfaceMaps();

  const mergeCompat = (parts: THREE.BufferGeometry[]): THREE.BufferGeometry => {
    const normalized = parts.map((g) => {
      if (g.index) {
        const nonIdx = g.toNonIndexed();
        g.dispose();
        return nonIdx;
      }
      return g;
    });
    const merged = mergeGeometries(normalized, false);
    normalized.forEach((g) => g.dispose());
    if (!merged) {
      throw new Error('Failed to merge vegetation geometries');
    }
    return merged;
  };

  // --- 1. Build Composite Curved Coconut Palm Geometries (Trunk + Multi-Frond Crown) ---
  const trunkParts: THREE.BufferGeometry[] = [];
  const segs = 5;
  for (let s = 0; s < segs; s++) {
    const seg = new THREE.CylinderGeometry(0.24 - s * 0.025, 0.28 - s * 0.025, 2.2, 6);
    const lean = s * s * 0.06;
    seg.rotateZ(-s * 0.045);
    seg.translate(lean, 1.0 + s * 2.0, 0);
    trunkParts.push(seg);
  }
  const palmTrunkGeo = mergeCompat(trunkParts);

  const frondParts: THREE.BufferGeometry[] = [];
  const frondCount = 7;
  for (let f = 0; f < frondCount; f++) {
    const ang = (f / frondCount) * Math.PI * 2;
    const frond = new THREE.ConeGeometry(0.85, 4.4, 4);
    frond.scale(1.0, 1.0, 0.25);
    frond.rotateZ(-Math.PI * 0.42);
    frond.translate(2.0, 0, 0);
    frond.rotateY(ang);
    frond.translate(0.95, 10.6, 0);
    frondParts.push(frond);
  }
  const nuts = new THREE.DodecahedronGeometry(0.45, 0);
  nuts.translate(0.95, 9.9, 0);
  frondParts.push(nuts);
  const palmCrownGeo = mergeCompat(frondParts);

  // --- 2. Build Tropical Banyan/Mango Tree Geometries ---
  const banyanTrunkGeo = new THREE.CylinderGeometry(0.42, 0.72, 4.5, 6);
  banyanTrunkGeo.translate(0, 2.25, 0);

  const canopy1 = new THREE.DodecahedronGeometry(3.2, 1);
  canopy1.translate(0, 6.5, 0);
  const canopy2 = new THREE.DodecahedronGeometry(2.3, 1);
  canopy2.translate(1.8, 5.6, 1.1);
  const canopy3 = new THREE.DodecahedronGeometry(2.4, 1);
  canopy3.translate(-1.7, 5.8, -1.0);
  const banyanCrownGeo = mergeCompat([canopy1, canopy2, canopy3]);

  // --- 3. Coastal Laterite Boulder Geometry ---
  const rockGeo = new THREE.DodecahedronGeometry(1.8, 1);
  rockGeo.scale(1.2, 0.75, 1.0);
  rockGeo.translate(0, 0.6, 0);

  // --- 4. Wind-Animated Hills Grass Clump Geometry (5 crossed tapered blades per tuft) ---
  const grassBladeParts: THREE.BufferGeometry[] = [];
  for (let b = 0; b < 5; b++) {
    const blade = new THREE.ConeGeometry(0.22, 1.15, 3, 1);
    blade.scale(1.0, 1.0, 0.16);
    blade.translate(0, 0.56, 0);
    blade.rotateX((b % 2 === 0 ? 1 : -1) * (0.14 + (b % 3) * 0.08));
    blade.rotateY((b / 5) * Math.PI * 2);
    blade.translate(Math.cos(b * 1.4) * 0.25, 0, Math.sin(b * 1.4) * 0.25);
    grassBladeParts.push(blade);
  }
  const grassClumpGeo = mergeCompat(grassBladeParts);

  // --- 5. Tropical Hillside Shrubs & Wildflower Bushes ---
  const shrub1 = new THREE.DodecahedronGeometry(0.75, 0);
  shrub1.scale(1.25, 0.68, 1.15);
  shrub1.translate(0, 0.42, 0);
  const shrub2 = new THREE.DodecahedronGeometry(0.55, 0);
  shrub2.translate(0.52, 0.34, 0.22);
  const shrubGeo = mergeCompat([shrub1, shrub2]);

  // --- 6. Beach Parasol Canopy & Pole (Calangute & Baga Coast) ---
  const pole = new THREE.CylinderGeometry(0.05, 0.05, 2.35, 6);
  pole.translate(0, 1.17, 0);
  const parasolTop = new THREE.ConeGeometry(1.55, 0.55, 8);
  parasolTop.translate(0, 2.35, 0);
  const parasolGeo = mergeCompat([pole, parasolTop]);

  // Materials
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.9 });
  const palmCrownMat = new THREE.MeshStandardMaterial({ color: 0x3f8f34, roughness: 0.78 });
  const banyanTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 });
  const banyanCrownMat = new THREE.MeshStandardMaterial({ color: 0x266328, roughness: 0.85 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x7c3f2c, roughness: 0.92 });
  const shrubMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.82 });
  const parasolMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });

  // Hills Grass Material with GPU Wind Sway Shader
  const grassUniforms = { uTime: { value: 0 } };
  const grassMat = new THREE.MeshStandardMaterial({
    map: surfaceMaps.grassBlade,
    roughness: 0.84,
    metalness: 0.02,
  });
  grassMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = grassUniforms.uTime;
    shader.vertexShader =
      `
      uniform float uTime;
      ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          vec4 instWorld = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float sway = sin(uTime * 2.1 + instWorld.x * 0.14 + instWorld.z * 0.11) * 0.22;
          float gust = cos(uTime * 1.15 - instWorld.z * 0.07) * 0.1;
          float tipFactor = clamp(position.y / 1.15, 0.0, 1.0);
          transformed.x += (sway + gust) * tipFactor * tipFactor;
          transformed.z += (sway * 0.65) * tipFactor * tipFactor;
        #endif
        `
      );
  };

  disposables.push(
    palmTrunkGeo,
    palmCrownGeo,
    banyanTrunkGeo,
    banyanCrownGeo,
    rockGeo,
    grassClumpGeo,
    shrubGeo,
    parasolGeo,
    palmTrunkMat,
    palmCrownMat,
    banyanTrunkMat,
    banyanCrownMat,
    rockMat,
    grassMat,
    shrubMat,
    parasolMat
  );

  // Spatial helper to reject roads, water, airport runway, and building interiors
  const isClearSpot = (x: number, z: number, margin = 4): boolean => {
    if (isWaterAt(x, z).inWater) return false;
    // Keep Dabolim airport runway clear
    if (Math.abs(x + 440) < 300 && Math.abs(z - 1380) < 110) return false;
    const prox = getRoadProximity(x, z);
    if (prox.segment && prox.dist < prox.segment.width * 0.5 + margin) return false;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (x >= c.minX - margin && x <= c.maxX + margin && z >= c.minZ - margin && z <= c.maxZ + margin) {
        return false;
      }
    }
    return true;
  };

  interface InstanceTransform {
    x: number;
    y: number;
    z: number;
    s: number;
    r: number;
    c: string;
  }

  const palmPositions: InstanceTransform[] = [];
  const treePositions: InstanceTransform[] = [];
  const rockPositions: InstanceTransform[] = [];
  const grassPositions: InstanceTransform[] = [];
  const shrubPositions: InstanceTransform[] = [];
  const parasolPositions: InstanceTransform[] = [];

  const palmCountTarget = isLowQuality ? 1200 : 2200;
  const treeCountTarget = isLowQuality ? 1000 : 1850;
  const rockCountTarget = isLowQuality ? 180 : 320;
  const grassCountTarget = isLowQuality ? 6500 : 14500;
  const shrubCountTarget = isLowQuality ? 550 : 1200;

  // Bias palms heavily along coastlines & countryside
  let attempts = 0;
  while (palmPositions.length < palmCountTarget && attempts < palmCountTarget * 6) {
    attempts++;
    const alongCoast = rand() < 0.52;
    const z = (rand() * 2 - 1) * (WORLD_HALF_SIZE - 80);
    const coast = coastlineX(z);
    const x = alongCoast
      ? coast + 26 + rand() * 190
      : (rand() * 2 - 1) * (WORLD_HALF_SIZE - 80);

    if (x < coast + 20) continue;
    if (!isClearSpot(x, z, 5)) continue;
    const gy = rawTerrainHeightAt(x, z);
    if (gy < 0.8 || gy > 32) continue;

    palmPositions.push({
      x,
      y: gy - 0.15,
      z,
      s: 0.82 + rand() * 0.45,
      r: rand() * Math.PI * 2,
      c: rand() > 0.5 ? '#439638' : '#357d2c',
    });
  }

  // Inland lush canopy trees on hills, Western Ghats, and countryside
  attempts = 0;
  while (treePositions.length < treeCountTarget && attempts < treeCountTarget * 5) {
    attempts++;
    const z = (rand() * 2 - 1) * (WORLD_HALF_SIZE - 60);
    const x = -800 + rand() * (WORLD_HALF_SIZE + 750);
    if (x < coastlineX(z) + 95) continue;
    if (!isClearSpot(x, z, 6)) continue;
    const gy = rawTerrainHeightAt(x, z);
    if (gy < 1.8) continue;

    treePositions.push({
      x,
      y: gy - 0.2,
      z,
      s: 0.85 + rand() * 0.6,
      r: rand() * Math.PI * 2,
      c: rand() > 0.4 ? '#2b6b29' : '#387d2e',
    });
  }

  // Coastal headlands & mountain laterite boulders
  attempts = 0;
  while (rockPositions.length < rockCountTarget && attempts < rockCountTarget * 6) {
    attempts++;
    const z = (rand() * 2 - 1) * (WORLD_HALF_SIZE - 80);
    const coast = coastlineX(z);
    const nearHeadland = rand() < 0.65;
    const x = nearHeadland ? coast + 4 + rand() * 35 : 1200 + rand() * 950;
    if (!isClearSpot(x, z, 4)) continue;
    const gy = rawTerrainHeightAt(x, z);
    if (gy < -0.5) continue;

    rockPositions.push({
      x,
      y: gy - 0.2,
      z,
      s: 0.8 + rand() * 1.6,
      r: rand() * Math.PI * 2,
      c: rand() > 0.5 ? '#854632' : '#6b5e58',
    });
  }

  // Hills Grass & Countryside Meadow Clusters (clustered organically around hills, slopes & green plains)
  const grassPalette = ['#68b842', '#4fa135', '#7ec84b', '#3e852c', '#95c447'];
  const patchSeeds: Array<{ cx: number; cz: number; rad: number }> = [];
  for (let p = 0; p < 140; p++) {
    const pz = (rand() * 2 - 1) * (WORLD_HALF_SIZE - 120);
    const coast = coastlineX(pz);
    const px = coast + 75 + rand() * (WORLD_HALF_SIZE - coast - 140);
    const gy = rawTerrainHeightAt(px, pz);
    if (gy > 2.4 && gy < 62 && !isWaterAt(px, pz).inWater) {
      patchSeeds.push({ cx: px, cz: pz, rad: 35 + rand() * 85 });
    }
  }

  attempts = 0;
  while (grassPositions.length < grassCountTarget && attempts < grassCountTarget * 4) {
    attempts++;
    let x: number;
    let z: number;
    if (patchSeeds.length > 0 && rand() < 0.82) {
      const patch = patchSeeds[Math.floor(rand() * patchSeeds.length)];
      const ang = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * patch.rad;
      x = patch.cx + Math.cos(ang) * dist;
      z = patch.cz + Math.sin(ang) * dist;
    } else {
      z = (rand() * 2 - 1) * (WORLD_HALF_SIZE - 90);
      const coast = coastlineX(z);
      x = coast + 70 + rand() * (WORLD_HALF_SIZE - coast - 120);
    }

    if (Math.abs(x) > WORLD_HALF_SIZE - 60 || Math.abs(z) > WORLD_HALF_SIZE - 60) continue;
    if (!isClearSpot(x, z, 2.2)) continue;
    const gy = rawTerrainHeightAt(x, z);
    if (gy < 2.1 || gy > 68) continue;

    grassPositions.push({
      x,
      y: gy - 0.08,
      z,
      s: 0.72 + rand() * 0.78,
      r: rand() * Math.PI * 2,
      c: grassPalette[Math.floor(rand() * grassPalette.length)],
    });
  }

  // Flowering Tropical Hillside Shrubs (Bougainvillea, wild hibiscus, coastal bushes)
  const flowerColors = ['#c026d3', '#e11d48', '#f59e0b', '#387d2e', '#65a30d', '#f97316'];
  attempts = 0;
  while (shrubPositions.length < shrubCountTarget && attempts < shrubCountTarget * 5) {
    attempts++;
    const z = (rand() * 2 - 1) * (WORLD_HALF_SIZE - 90);
    const coast = coastlineX(z);
    const x = coast + 48 + rand() * (WORLD_HALF_SIZE - coast - 120);
    if (!isClearSpot(x, z, 3)) continue;
    const gy = rawTerrainHeightAt(x, z);
    if (gy < 1.9 || gy > 52) continue;

    shrubPositions.push({
      x,
      y: gy - 0.1,
      z,
      s: 0.7 + rand() * 0.85,
      r: rand() * Math.PI * 2,
      c: flowerColors[Math.floor(rand() * flowerColors.length)],
    });
  }

  // Beach Umbrellas & Lounge Parasols along Calangute, Baga & Colva Beaches
  const parasolColors = ['#f97316', '#0ea5e9', '#eab308', '#ec4899', '#14b8a6', '#ef4444'];
  const beachZones = [
    { zMin: -1750, zMax: -1020 }, // Baga & Calangute
    { zMin: 1580, zMax: 1920 }, // Colva
  ];
  for (const bz of beachZones) {
    for (let z = bz.zMin; z <= bz.zMax; z += 26) {
      const coast = coastlineX(z);
      for (const offset of [16, 26]) {
        const px = coast + offset + (rand() - 0.5) * 4;
        const pz = z + (rand() - 0.5) * 6;
        if (!isClearSpot(px, pz, 2)) continue;
        const gy = rawTerrainHeightAt(px, pz);
        if (gy < 0.4 || gy > 3.2) continue;
        parasolPositions.push({
          x: px,
          y: gy - 0.05,
          z: pz,
          s: 0.95 + rand() * 0.15,
          r: rand() * Math.PI * 2,
          c: parasolColors[Math.floor(rand() * parasolColors.length)],
        });
      }
    }
  }

  const populate = (
    items: InstanceTransform[],
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    applyTint: boolean,
    castShadow: boolean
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
      dummy.rotation.set(0, it.r, 0);
      dummy.scale.setScalar(it.s);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      if (applyTint) {
        col.set(it.c);
        im.setColorAt(i, col);
      }
    }
    im.instanceMatrix.needsUpdate = true;
    if (applyTint && im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  };

  populate(palmPositions, palmTrunkGeo, palmTrunkMat, false, true);
  populate(palmPositions, palmCrownGeo, palmCrownMat, true, true);
  populate(treePositions, banyanTrunkGeo, banyanTrunkMat, false, false);
  populate(treePositions, banyanCrownGeo, banyanCrownMat, true, true);
  populate(rockPositions, rockGeo, rockMat, true, false);
  populate(grassPositions, grassClumpGeo, grassMat, true, false);
  populate(shrubPositions, shrubGeo, shrubMat, true, false);
  populate(parasolPositions, parasolGeo, parasolMat, true, true);

  // --- 7. Scenic Western Ghats Hilltop Wind Turbines & Soaring Tropical Sea Birds ---
  const turbineRotors: THREE.Group[] = [];
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.45 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const towerGeo = new THREE.CylinderGeometry(0.45, 0.95, 28, 8);
  const hubGeo = new THREE.SphereGeometry(0.85, 8, 8);
  const bladeGeo = new THREE.BoxGeometry(0.55, 11.5, 0.16);
  bladeGeo.translate(0, 5.75, 0);
  disposables.push(steelMat, bladeMat, towerGeo, hubGeo, bladeGeo);

  const turbineCoords: Array<[number, number]> = [
    [1520, -1100],
    [1580, -960],
    [1640, -820],
    [1540, 480],
    [1610, 620],
  ];
  for (const [tx, tz] of turbineCoords) {
    const ty = rawTerrainHeightAt(tx, tz);
    const turb = new THREE.Group();
    turb.position.set(tx, ty - 0.3, tz);
    const tower = new THREE.Mesh(towerGeo, steelMat);
    tower.position.y = 14;
    tower.castShadow = true;
    const rotor = new THREE.Group();
    rotor.position.set(0, 27.6, 0.95);
    const hub = new THREE.Mesh(hubGeo, steelMat);
    rotor.add(hub);
    for (let b = 0; b < 3; b++) {
      const bl = new THREE.Mesh(bladeGeo, bladeMat);
      bl.rotation.z = (b / 3) * Math.PI * 2;
      rotor.add(bl);
    }
    turb.add(tower, rotor);
    turb.rotation.y = -Math.PI * 0.42;
    group.add(turb);
    turbineRotors.push(rotor);
  }

  // Circling coastal sea-bird flocks above Baga, Panjim & Aguada
  const birdFlockGroup = new THREE.Group();
  const birdMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  const wingGeo = new THREE.BoxGeometry(0.85, 0.04, 0.24);
  disposables.push(birdMat, wingGeo);
  const birds: Array<{
    grp: THREE.Group;
    leftW: THREE.Mesh;
    rightW: THREE.Mesh;
    cx: number;
    cz: number;
    alt: number;
    rad: number;
    spd: number;
    phase: number;
  }> = [];

  const flockCenters: Array<[number, number, number]> = [
    [-1240, -1350, 42],
    [-420, -60, 48],
    [-1360, -520, 52],
    [-1080, 920, 45],
  ];
  flockCenters.forEach(([fcx, fcz, falt], fi) => {
    for (let b = 0; b < 5; b++) {
      const bGrp = new THREE.Group();
      const leftW = new THREE.Mesh(wingGeo, birdMat);
      leftW.position.x = -0.4;
      const rightW = new THREE.Mesh(wingGeo, birdMat);
      rightW.position.x = 0.4;
      bGrp.add(leftW, rightW);
      birdFlockGroup.add(bGrp);
      birds.push({
        grp: bGrp,
        leftW,
        rightW,
        cx: fcx,
        cz: fcz,
        alt: falt + (b % 3) * 5,
        rad: 45 + b * 14,
        spd: 0.24 + (b % 3) * 0.05,
        phase: fi * 1.4 + b * 1.25,
      });
    }
  });
  group.add(birdFlockGroup);

  return {
    group,
    update: (elapsed: number) => {
      grassUniforms.uTime.value = elapsed;
      for (let i = 0; i < turbineRotors.length; i++) {
        turbineRotors[i].rotation.z = elapsed * 0.85 + i * 0.9;
      }
      for (let i = 0; i < birds.length; i++) {
        const bd = birds[i];
        const ang = elapsed * bd.spd + bd.phase;
        bd.grp.position.set(
          bd.cx + Math.cos(ang) * bd.rad,
          bd.alt + Math.sin(elapsed * 1.4 + bd.phase) * 1.8,
          bd.cz + Math.sin(ang) * bd.rad
        );
        bd.grp.rotation.y = -ang;
        const flap = Math.sin(elapsed * 6.5 + bd.phase) * 0.42;
        bd.leftW.rotation.z = flap;
        bd.rightW.rotation.z = -flap;
      }
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
