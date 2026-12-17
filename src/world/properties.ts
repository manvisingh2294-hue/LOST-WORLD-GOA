import * as THREE from 'three';
import { PLAYER_STARTER_HOUSE, PROPERTY_CATALOG } from '../game/economyData';
import { BuildingCollider, CityId, groundHeightAt } from './goaMapData';
import { getSharedSurfaceMaps } from './surfaceMaterials';
import { GoaTextures } from './textures';

export interface PropertyZone {
  id: string;
  name: string;
  cityId: CityId;
  isStarterHome: boolean;
  price: number;
  garageSlots: number;
  x: number;
  z: number;
  yaw: number;
  radius: number;
}

export interface PropertiesBuildResult {
  group: THREE.Group;
  colliders: BuildingCollider[];
  propertyZones: PropertyZone[];
  update: (elapsed: number, ownedPropertyIds: string[]) => void;
  dispose: () => void;
}

function makeHouseSignTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 236);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 512, 114);
  ctx.fillStyle = accent;
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 512, 178);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildGoaProperties(textures: GoaTextures): PropertiesBuildResult {
  const group = new THREE.Group();
  const colliders: BuildingCollider[] = [];
  const propertyZones: PropertyZone[] = [];
  const disposables: Array<{ dispose: () => void }> = [];
  const maps = getSharedSurfaceMaps();

  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.portugueseFacade,
    color: 0xfef3c7,
    roughness: 0.72,
    metalness: 0.04,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.terracottaRoof,
    roughness: 0.7,
    metalness: 0.05,
  });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88 });
  const woodDoorMat = new THREE.MeshStandardMaterial({ map: maps.walnutWood, roughness: 0.52 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    roughness: 0.14,
    clearcoat: 0.8,
  });
  const bayMat = new THREE.MeshStandardMaterial({ map: maps.parkingBay, roughness: 0.75 });
  disposables.push(wallMat, trimMat, roofMat, stoneMat, woodDoorMat, glassMat, bayMat);

  const roofGeo = new THREE.ConeGeometry(7.8, 3.2, 4);
  roofGeo.rotateY(Math.PI * 0.25);
  disposables.push(roofGeo);

  interface MarkerVisual {
    id: string;
    isStarter: boolean;
    ringMesh: THREE.Mesh;
    ringMat: THREE.MeshBasicMaterial;
    orbMesh: THREE.Mesh;
    orbMat: THREE.MeshStandardMaterial;
    signMesh: THREE.Mesh;
    ownedTex: THREE.CanvasTexture;
    saleTex: THREE.CanvasTexture;
    signMat: THREE.MeshStandardMaterial;
    baseY: number;
  }
  const markers: MarkerVisual[] = [];

  const allPlots: Array<{
    id: string;
    name: string;
    cityId: CityId;
    isStarterHome: boolean;
    price: number;
    garageSlots: number;
    x: number;
    z: number;
    yaw: number;
    tint: number;
  }> = [
    {
      id: PLAYER_STARTER_HOUSE.id,
      name: PLAYER_STARTER_HOUSE.name,
      cityId: PLAYER_STARTER_HOUSE.cityId,
      isStarterHome: true,
      price: 0,
      garageSlots: 2,
      x: PLAYER_STARTER_HOUSE.x,
      z: PLAYER_STARTER_HOUSE.z,
      yaw: PLAYER_STARTER_HOUSE.yaw,
      tint: 0xfde68a,
    },
    ...PROPERTY_CATALOG.map((p, idx) => ({
      id: p.id,
      name: p.name,
      cityId: p.cityId,
      isStarterHome: false,
      price: p.price,
      garageSlots: p.garageSlots,
      x: p.spawnPoint.x,
      z: p.spawnPoint.z,
      yaw: p.spawnPoint.yaw,
      tint: [0xffedd5, 0xfef08a, 0xe2e8f0, 0xdbeafe, 0xfce7f3][idx % 5],
    })),
  ];

  for (const plot of allPlots) {
    // House sits slightly behind the spawnPoint along local -Z so player spawns right on the front veranda
    const backOffset = 10.5;
    const houseX = plot.x - Math.sin(plot.yaw) * backOffset;
    const houseZ = plot.z - Math.cos(plot.yaw) * backOffset;
    const gy = groundHeightAt(houseX, houseZ, true);

    const houseGroup = new THREE.Group();
    houseGroup.position.set(houseX, gy, houseZ);
    houseGroup.rotation.y = plot.yaw;

    const plotWallMat = wallMat.clone();
    plotWallMat.color.setHex(plot.tint);
    disposables.push(plotWallMat);

    // 1. Stone Plinth & Steps
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.55, 11.2), stoneMat);
    plinth.position.set(0, 0.25, 0.4);
    plinth.receiveShadow = true;
    houseGroup.add(plinth);

    const steps = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 1.4), stoneMat);
    steps.position.set(0, 0.14, 6.4);
    houseGroup.add(steps);

    // 2. Main Goan Portuguese House Body & Terracotta Roof
    const body = new THREE.Mesh(new THREE.BoxGeometry(10.6, 4.6, 8.2), plotWallMat);
    body.position.set(-1.0, 2.8, -0.6);
    body.castShadow = true;
    body.receiveShadow = true;
    houseGroup.add(body);

    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(-1.0, 6.65, -0.6);
    roof.scale.set(1.06, 1.0, 0.88);
    roof.castShadow = true;
    houseGroup.add(roof);

    // 3. Veranda Porch Columns + Timber Entry Door + Warm Lit Windows
    const verandaRoof = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.28, 2.8), roofMat);
    verandaRoof.position.set(-1.0, 3.85, 4.7);
    houseGroup.add(verandaRoof);

    for (const cx of [-5.8, -2.5, 0.5, 3.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.3, 10), trimMat);
      col.position.set(cx, 2.15, 5.7);
      col.castShadow = true;
      houseGroup.add(col);
    }

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.5, 0.18), woodDoorMat);
    door.position.set(-1.0, 1.75, 3.55);
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.7, 0.12), trimMat);
    doorFrame.position.set(-1.0, 1.82, 3.5);
    houseGroup.add(doorFrame, door);

    for (const wx of [-4.1, 2.1]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 0.16), glassMat);
      win.position.set(wx, 2.2, 3.55);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 0.28), trimMat);
      sill.position.set(wx, 1.48, 3.6);
      houseGroup.add(win, sill);
    }

    // 4. Side Covered Garage Carport & Parking Pad
    const carportPad = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 7.6), bayMat);
    carportPad.rotation.x = -Math.PI / 2;
    carportPad.position.set(7.4, 0.08, 1.2);
    houseGroup.add(carportPad);

    const carportRoof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.24, 7.2), trimMat);
    carportRoof.position.set(7.4, 3.4, 0.2);
    houseGroup.add(carportRoof);
    for (const pz of [-2.8, 3.2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.3, 0.24), stoneMat);
      post.position.set(9.5, 1.7, pz);
      houseGroup.add(post);
    }

    // 5. Fascia Signboard (dynamically flips between SAVE GAME & FOR SALE)
    const ownedTex = makeHouseSignTexture(plot.name.toUpperCase(), 'SAVE GAME & GARAGE · WALK INTO RING', '#10b981');
    const saleTex = makeHouseSignTexture(
      plot.name.toUpperCase(),
      `FOR SALE · $${plot.price.toLocaleString()} · +${plot.garageSlots} SLOTS`,
      '#f59e0b'
    );
    disposables.push(ownedTex, saleTex);
    const signMat = new THREE.MeshStandardMaterial({
      map: plot.isStarterHome ? ownedTex : saleTex,
      emissiveMap: plot.isStarterHome ? ownedTex : saleTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    disposables.push(signMat);
    const signMesh = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.45, 0.18), signMat);
    signMesh.position.set(-1.0, 4.75, 5.2);
    houseGroup.add(signMesh);

    // 6. Front Porch Save/Purchase Beacon Ring & Floating Crystal
    const ringMat = new THREE.MeshBasicMaterial({
      color: plot.isStarterHome ? 0x10b981 : 0xf59e0b,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.9, 28), ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(0, 0.18, backOffset); // right at plot.x, plot.z!
    houseGroup.add(ringMesh);

    const orbMat = new THREE.MeshStandardMaterial({
      color: plot.isStarterHome ? 0x34d399 : 0xfbbf24,
      emissive: plot.isStarterHome ? 0x10b981 : 0xf59e0b,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.4,
    });
    const orbMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), orbMat);
    orbMesh.position.set(0, 1.35, backOffset);
    houseGroup.add(orbMesh);

    disposables.push(ringMat, orbMat);
    markers.push({
      id: plot.id,
      isStarter: plot.isStarterHome,
      ringMesh,
      ringMat,
      orbMesh,
      orbMat,
      signMesh,
      ownedTex,
      saleTex,
      signMat,
      baseY: 1.35,
    });

    // Main House Collider (bounding box around house body, clear of front veranda beacon & carport)
    const cosR = Math.abs(Math.cos(plot.yaw));
    const sinR = Math.abs(Math.sin(plot.yaw));
    const hx = 5.4 * cosR + 4.4 * sinR;
    const hz = 4.4 * cosR + 5.4 * sinR;
    const cx = houseX - Math.cos(plot.yaw) * 1.0 - Math.sin(plot.yaw) * (-0.6);
    const cz = houseZ + Math.sin(plot.yaw) * 1.0 - Math.cos(plot.yaw) * (-0.6);
    colliders.push({
      minX: cx - hx,
      maxX: cx + hx,
      minZ: cz - hz,
      maxZ: cz + hz,
      maxY: gy + 7.5,
    });

    propertyZones.push({
      id: plot.id,
      name: plot.name,
      cityId: plot.cityId,
      isStarterHome: plot.isStarterHome,
      price: plot.price,
      garageSlots: plot.garageSlots,
      x: plot.x,
      z: plot.z,
      yaw: plot.yaw,
      radius: 7.5,
    });

    group.add(houseGroup);
  }

  let lastOwnedHash = '';

  return {
    group,
    colliders,
    propertyZones,
    update: (elapsed: number, ownedPropertyIds: string[]) => {
      const hash = ownedPropertyIds.join('|');
      const changed = hash !== lastOwnedHash;
      if (changed) lastOwnedHash = hash;

      for (let i = 0; i < markers.length; i++) {
        const m = markers[i];
        if (changed) {
          const isOwned = m.isStarter || ownedPropertyIds.includes(m.id);
          m.ringMat.color.setHex(isOwned ? 0x10b981 : 0xf59e0b);
          m.orbMat.color.setHex(isOwned ? 0x34d399 : 0xfbbf24);
          m.orbMat.emissive.setHex(isOwned ? 0x10b981 : 0xf59e0b);
          const nextTex = isOwned ? m.ownedTex : m.saleTex;
          if (m.signMat.map !== nextTex) {
            m.signMat.map = nextTex;
            m.signMat.emissiveMap = nextTex;
            m.signMat.needsUpdate = true;
          }
        }
        m.ringMesh.scale.setScalar(1 + Math.sin(elapsed * 3.0 + i) * 0.08);
        m.orbMesh.rotation.y = elapsed * 1.8 + i;
        m.orbMesh.position.y = m.baseY + Math.sin(elapsed * 2.4 + i) * 0.16;
      }
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
