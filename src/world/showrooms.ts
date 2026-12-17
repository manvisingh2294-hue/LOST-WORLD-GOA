import * as THREE from 'three';
import { BuildingCollider, CityId, groundHeightAt } from './goaMapData';
import { VehicleKind, createVehicleModel } from './models';
import { getSharedSurfaceMaps, validateAssetMaterialsAndTextures } from './surfaceMaterials';

export interface ShowroomZone {
  id: string;
  name: string;
  cityId: CityId;
  x: number;
  z: number;
  radius: number;
}

export interface ShowroomsBuildResult {
  group: THREE.Group;
  colliders: BuildingCollider[];
  showroomZones: ShowroomZone[];
  update: (elapsed: number) => void;
  dispose: () => void;
}

interface DisplayCarSlot {
  kind: VehicleKind;
  color: string;
  dx: number;
  dz: number;
  yaw: number;
  turntable?: boolean;
}

function makeSignTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 1004, 236);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 58px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 512, 118);
  ctx.fillStyle = accent;
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 512, 184);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildGoaShowrooms(): ShowroomsBuildResult {
  const group = new THREE.Group();
  const colliders: BuildingCollider[] = [];
  const showroomZones: ShowroomZone[] = [];
  const disposables: Array<{ dispose: () => void }> = [];
  const turntables: THREE.Group[] = [];
  const beacons: THREE.Mesh[] = [];

  const maps = getSharedSurfaceMaps();

  const marbleMat = new THREE.MeshStandardMaterial({
    map: maps.showroomMarble,
    roughness: 0.22,
    metalness: 0.12,
  });
  const bayMat = new THREE.MeshStandardMaterial({
    map: maps.parkingBay,
    roughness: 0.72,
    metalness: 0.04,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.3,
    metalness: 0.85,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.32,
    clearcoat: 1.0,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.6,
  });
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
  });

  disposables.push(marbleMat, bayMat, steelMat, glassMat, goldMat, beaconMat);

  const showrooms: Array<{
    id: string;
    name: string;
    subtitle: string;
    cityId: CityId;
    x: number;
    z: number;
    rotY: number;
    accent: string;
    displayCars: DisplayCarSlot[];
  }> = [
    {
      id: 'showroom_panjim',
      name: 'MANDOVI PRESTIGE MOTORS',
      subtitle: 'PANJIM EXOTIC DEALERSHIP & LUXURY PARKING',
      cityId: 'panjim',
      x: -515,
      z: 105,
      rotY: 0,
      accent: '#f59e0b',
      displayCars: [
        { kind: 'bmw_m4', color: '#0284c7', dx: -6.2, dz: 0, yaw: 0.35, turntable: true },
        { kind: 'porsche_911', color: '#dc2626', dx: 0, dz: 0, yaw: 0.15, turntable: true },
        { kind: 'g_wagon', color: '#111827', dx: 6.2, dz: 0, yaw: -0.3, turntable: true },
        // Exterior luxury parking bay cars
        { kind: 'bmw_x5', color: '#1e293b', dx: -5.5, dz: 10.5, yaw: 0 },
        { kind: 'audi_r8', color: '#e2e8f0', dx: 5.5, dz: 10.5, yaw: 0 },
      ],
    },
    {
      id: 'showroom_calangute',
      name: 'CALANGUTE EXOTIC COLLECTION',
      subtitle: 'SUPERCAR GALLERY · BAGA BEACHFRONT PLAZA',
      cityId: 'calangute',
      x: -1080,
      z: -1385,
      rotY: Math.PI * 0.5,
      accent: '#06b6d4',
      displayCars: [
        { kind: 'huracan', color: '#f97316', dx: -6.2, dz: 0, yaw: 0.3, turntable: true },
        { kind: 'aventador', color: '#eab308', dx: 0, dz: 0, yaw: 0.0, turntable: true },
        { kind: 'audi_r8', color: '#e2e8f0', dx: 6.2, dz: 0, yaw: -0.3, turntable: true },
        { kind: 'bmw_x5', color: '#f8fafc', dx: -5.5, dz: 10.5, yaw: 0 },
        { kind: 'porsche_911', color: '#06b6d4', dx: 5.5, dz: 10.5, yaw: 0 },
      ],
    },
    {
      id: 'showroom_margao',
      name: 'MARGAO GRAND AUTO PLAZA',
      subtitle: 'SOUTH GOA LUXURY GARAGE & SHOWROOM',
      cityId: 'margao',
      x: 790,
      z: 1165,
      rotY: 0,
      accent: '#ec4899',
      displayCars: [
        { kind: 'aventador', color: '#dc2626', dx: -6.2, dz: 0, yaw: 0.3, turntable: true },
        { kind: 'g_wagon', color: '#065f46', dx: 0, dz: 0, yaw: -0.2, turntable: true },
        { kind: 'bmw_m4', color: '#0f766e', dx: 6.2, dz: 0, yaw: -0.35, turntable: true },
        { kind: 'huracan', color: '#65a30d', dx: -5.5, dz: 10.5, yaw: 0 },
      ],
    },
  ];

  for (const sr of showrooms) {
    const gy = groundHeightAt(sr.x, sr.z, true);
    const srGroup = new THREE.Group();
    srGroup.position.set(sr.x, gy, sr.z);
    srGroup.rotation.y = sr.rotY;

    // 1. Marble Showroom Plinth (22m x 12m)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(22, 0.35, 12), marbleMat);
    plinth.position.set(0, 0.17, 0);
    plinth.receiveShadow = true;
    srGroup.add(plinth);

    // 2. Architectural Canopy Roof + Steel Pillars + Back Glass Curtain Wall
    const roof = new THREE.Mesh(new THREE.BoxGeometry(23, 0.5, 13), steelMat);
    roof.position.set(0, 5.4, 0);
    roof.castShadow = true;
    srGroup.add(roof);

    const trimBand = new THREE.Mesh(new THREE.BoxGeometry(23.2, 0.18, 13.2), goldMat);
    trimBand.position.set(0, 5.15, 0);
    srGroup.add(trimBand);

    for (const px of [-10.5, 10.5]) {
      for (const pz of [-5.5, 5.5]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), steelMat);
        col.position.set(px, 2.75, pz);
        col.castShadow = true;
        srGroup.add(col);
      }
    }

    const backGlass = new THREE.Mesh(new THREE.BoxGeometry(20.6, 4.6, 0.16), glassMat);
    backGlass.position.set(0, 2.65, -5.5);
    srGroup.add(backGlass);

    // Fascia Illuminated Dealership Signboard
    const signTex = makeSignTexture(sr.name, sr.subtitle, sr.accent);
    disposables.push(signTex);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    disposables.push(signMat);
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 0.25), signMat);
    signBoard.position.set(0, 6.75, 5.8);
    srGroup.add(signBoard);

    // 3. Exterior Luxury Parking Bays (4 marked bays)
    for (let b = -1.5; b <= 1.5; b += 1) {
      const bay = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 6.4), bayMat);
      bay.rotation.x = -Math.PI / 2;
      bay.position.set(b * 4.5, 0.06, 10.5);
      bay.receiveShadow = true;
      srGroup.add(bay);
    }

    // 4. Display Luxury Vehicles (validated before adding)
    for (const slot of sr.displayCars) {
      const carRig = createVehicleModel(slot.kind, slot.color);
      validateAssetMaterialsAndTextures(carRig.root);
      // Open Aventador scissor doors slightly on display turntable for iconic silhouette!
      if (carRig.scissorDoors) {
        if (carRig.leftDoorPivot) carRig.leftDoorPivot.rotation.set(-0.78, 0.12, -0.14);
        if (carRig.rightDoorPivot) carRig.rightDoorPivot.rotation.set(-0.78, -0.12, 0.14);
      }

      if (slot.turntable) {
        const turnGrp = new THREE.Group();
        turnGrp.position.set(slot.dx, 0.35, slot.dz);
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.9, 0.14, 24), steelMat);
        pad.position.y = 0.07;
        const padRing = new THREE.Mesh(new THREE.TorusGeometry(2.78, 0.045, 6, 32), goldMat);
        padRing.rotation.x = Math.PI / 2;
        padRing.position.y = 0.14;
        carRig.root.position.y = 0.14;
        carRig.root.rotation.y = slot.yaw;
        turnGrp.add(pad, padRing, carRig.root);
        srGroup.add(turnGrp);
        turntables.push(turnGrp);
      } else {
        carRig.root.position.set(slot.dx, 0.06, slot.dz);
        carRig.root.rotation.y = slot.yaw;
        srGroup.add(carRig.root);
      }
    }

    // 5. Glowing Golden Dealership Interaction Ring out front
    const markerRing = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.05, 28), beaconMat);
    markerRing.rotation.x = -Math.PI / 2;
    markerRing.position.set(0, 0.15, 16.2);
    srGroup.add(markerRing);
    beacons.push(markerRing);

    // Back-wall collider so player walks cleanly around plinth pillars
    const cosR = Math.abs(Math.cos(sr.rotY));
    const sinR = Math.abs(Math.sin(sr.rotY));
    const halfX = 11 * cosR + 6 * sinR;
    const halfZ = 6 * cosR + 11 * sinR;
    colliders.push({
      minX: sr.x - halfX * 0.25,
      maxX: sr.x + halfX * 0.25,
      minZ: sr.z - halfZ * 0.25,
      maxZ: sr.z + halfZ * 0.25,
      maxY: gy + 5.8,
    });

    showroomZones.push({
      id: sr.id,
      name: sr.name,
      cityId: sr.cityId,
      x: sr.x,
      z: sr.z,
      radius: 23,
    });

    group.add(srGroup);
  }

  return {
    group,
    colliders,
    showroomZones,
    update: (elapsed: number) => {
      for (let i = 0; i < turntables.length; i++) {
        turntables[i].rotation.y = elapsed * 0.28 + i * 0.9;
      }
      for (let i = 0; i < beacons.length; i++) {
        const s = 1 + Math.sin(elapsed * 2.8 + i) * 0.1;
        beacons[i].scale.setScalar(s);
      }
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
