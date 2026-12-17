import * as THREE from 'three';
import { VehicleKind } from '../game/economyData';
import { getCharacterFaceTexture, getSharedSurfaceMaps } from './surfaceMaterials';

export type { VehicleKind };

export interface VehicleSpec {
  kind: VehicleKind;
  label: string;
  maxSpeed: number; // m/s
  accel: number;
  turnRate: number;
  length: number;
  width: number;
  seatHeight: number;
  isTwoWheeler: boolean;
  hasOpeningDoors: boolean;
  scissorDoors?: boolean;
}

export const VEHICLE_SPECS: Record<VehicleKind, VehicleSpec> = {
  hatchback: {
    kind: 'hatchback',
    label: 'Goan Swift Hatch',
    maxSpeed: 41,
    accel: 19,
    turnRate: 2.7,
    length: 3.85,
    width: 1.76,
    seatHeight: 0.55,
    isTwoWheeler: false,
    hasOpeningDoors: true,
  },
  sedan: {
    kind: 'sedan',
    label: 'Goan City Sedan',
    maxSpeed: 45,
    accel: 20,
    turnRate: 2.5,
    length: 4.45,
    width: 1.82,
    seatHeight: 0.52,
    isTwoWheeler: false,
    hasOpeningDoors: true,
  },
  suv: {
    kind: 'suv',
    label: 'Goan Coastal 4x4',
    maxSpeed: 43,
    accel: 21,
    turnRate: 2.35,
    length: 4.35,
    width: 1.96,
    seatHeight: 0.74,
    isTwoWheeler: false,
    hasOpeningDoors: true,
  },
  taxi: {
    kind: 'taxi',
    label: 'Goa Tourist Taxi',
    maxSpeed: 42,
    accel: 19,
    turnRate: 2.5,
    length: 4.35,
    width: 1.82,
    seatHeight: 0.54,
    isTwoWheeler: false,
    hasOpeningDoors: true,
  },
  rickshaw: {
    kind: 'rickshaw',
    label: 'Auto-Rickshaw',
    maxSpeed: 26,
    accel: 15,
    turnRate: 3.2,
    length: 2.8,
    width: 1.45,
    seatHeight: 0.52,
    isTwoWheeler: false,
    hasOpeningDoors: false,
  },
  scooter: {
    kind: 'scooter',
    label: 'Rental Scooter',
    maxSpeed: 29,
    accel: 21,
    turnRate: 3.3,
    length: 1.95,
    width: 0.75,
    seatHeight: 0.65,
    isTwoWheeler: true,
    hasOpeningDoors: false,
  },
  motorcycle: {
    kind: 'motorcycle',
    label: 'Goan Cruiser 350',
    maxSpeed: 46,
    accel: 26,
    turnRate: 2.95,
    length: 2.2,
    width: 0.82,
    seatHeight: 0.68,
    isTwoWheeler: true,
    hasOpeningDoors: false,
  },
  bus: {
    kind: 'bus',
    label: 'Kadamba Express Bus',
    maxSpeed: 29,
    accel: 11,
    turnRate: 1.55,
    length: 9.2,
    width: 2.55,
    seatHeight: 1.15,
    isTwoWheeler: false,
    hasOpeningDoors: false,
  },
  bmw_m4: {
    kind: 'bmw_m4',
    label: 'BMW M4 Competition',
    maxSpeed: 71,
    accel: 34,
    turnRate: 2.85,
    length: 4.75,
    width: 1.92,
    seatHeight: 0.46,
    isTwoWheeler: false,
    hasOpeningDoors: true,
  },
  bmw_x5: {
    kind: 'bmw_x5',
    label: 'BMW X5 M Sport',
    maxSpeed: 62,
    accel: 29,
    turnRate: 2.45,
    length: 4.9,
    width: 2.04,
    seatHeight: 0.74,
    isTwoWheeler: false,
    hasOpeningDoors: true,
  },
  porsche_911: {
    kind: 'porsche_911',
    label: 'Porsche 911 Carrera',
    maxSpeed: 77,
    accel: 37,
    turnRate: 3.1,
    length: 4.52,
    width: 1.9,
    seatHeight: 0.43,
    isTwoWheeler: false,
    hasOpeningDoors: true,
  },
  g_wagon: {
    kind: 'g_wagon',
    label: 'Mercedes-Benz G-Wagon',
    maxSpeed: 60,
    accel: 28,
    turnRate: 2.3,
    length: 4.78,
    width: 2.02,
    seatHeight: 0.82,
    isTwoWheeler: false,
    hasOpeningDoors: true,
  },
  audi_r8: {
    kind: 'audi_r8',
    label: 'Audi R8 V10',
    maxSpeed: 82,
    accel: 39,
    turnRate: 3.05,
    length: 4.46,
    width: 1.96,
    seatHeight: 0.42,
    isTwoWheeler: false,
    hasOpeningDoors: true,
  },
  huracan: {
    kind: 'huracan',
    label: 'Lamborghini Huracan EVO',
    maxSpeed: 87,
    accel: 42,
    turnRate: 3.1,
    length: 4.52,
    width: 1.98,
    seatHeight: 0.39,
    isTwoWheeler: false,
    hasOpeningDoors: true,
  },
  aventador: {
    kind: 'aventador',
    label: 'Lamborghini Aventador SVJ',
    maxSpeed: 94,
    accel: 45,
    turnRate: 2.95,
    length: 4.82,
    width: 2.06,
    seatHeight: 0.38,
    isTwoWheeler: false,
    hasOpeningDoors: true,
    scissorDoors: true,
  },
};

export interface HumanoidRig {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
  rightHandMount: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  leftAnkle: THREE.Group;
  rightAnkle: THREE.Group;
  eyelids: THREE.Group;
  shirtMat: THREE.MeshStandardMaterial;
  pantsMat: THREE.MeshStandardMaterial;
  visorMesh: THREE.Group;
}

export interface VehicleRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Object3D[];
  frontSteerPivots: THREE.Object3D[];
  leftDoorPivot: THREE.Group | null;
  rightDoorPivot: THREE.Group | null;
  scissorDoors: boolean;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
}

let sharedContactShadowTex: THREE.CanvasTexture | null = null;
function getContactShadowTexture(): THREE.CanvasTexture {
  if (sharedContactShadowTex) return sharedContactShadowTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(0,0,0,0.65)');
  grad.addColorStop(0.65, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  sharedContactShadowTex = new THREE.CanvasTexture(c);
  return sharedContactShadowTex;
}

export function createHumanoidCharacter(
  shirtHex = '#0ea5e9',
  pantsHex = '#1e293b',
  skinHex = '#c6865c',
  withSunglasses = true,
  withStubble = true
): HumanoidRig {
  const root = new THREE.Group();

  const shadowMat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.68 });
  const faceMat = new THREE.MeshStandardMaterial({
    map: getCharacterFaceTexture(skinHex, withStubble, '#3a2414'),
    roughness: 0.62,
    metalness: 0.02,
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.76 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.84 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x09090b,
    roughness: 0.12,
    metalness: 0.65,
    transparent: true,
    opacity: 0.68,
    clearcoat: 1.0,
  });
  const goldFrameMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.9 });

  const hips = new THREE.Group();
  hips.position.y = 0.92;
  root.add(hips);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.17, 0.24), pantsMat);
  pelvis.castShadow = true;
  hips.add(pelvis);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.045, 0.255), soleMat);
  belt.position.y = 0.075;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.05, 0.03), goldFrameMat);
  buckle.position.set(0, 0.075, 0.128);
  hips.add(belt, buckle);

  const torso = new THREE.Group();
  torso.position.y = 0.09;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.52, 10), shirtMat);
  chest.scale.set(1.06, 1.0, 0.66);
  chest.position.y = 0.26;
  chest.castShadow = true;
  torso.add(chest);

  const shirtCollar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 6, 12), shirtMat);
  shirtCollar.rotation.x = Math.PI / 2;
  shirtCollar.position.y = 0.51;
  torso.add(shirtCollar);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.074, 0.11, 10), skinMat);
  neck.position.y = 0.55;
  torso.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.61;
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.132, 24, 20), faceMat);
  skull.scale.set(0.95, 1.09, 0.92);
  skull.rotation.y = -Math.PI / 2;
  skull.position.y = 0.125;
  skull.castShadow = true;
  head.add(skull);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), skinMat);
  jaw.scale.set(0.92, 0.72, 0.95);
  jaw.position.set(0, 0.068, 0.026);
  head.add(jaw);

  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.052, 0.032), skinMat);
  noseBridge.position.set(0, 0.122, 0.128);
  noseBridge.rotation.x = -0.22;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), skinMat);
  noseTip.position.set(0, 0.104, 0.138);
  head.add(noseBridge, noseTip);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), skinMat);
    ear.scale.set(0.48, 1.05, 0.72);
    ear.position.set(side * 0.124, 0.118, 0.0);
    head.add(ear);
  }

  const eyelids = new THREE.Group();
  for (const side of [-1, 1]) {
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.016, 0.015), skinMat);
    lid.position.set(side * 0.044, 0.138, 0.117);
    eyelids.add(lid);
  }
  eyelids.visible = false;
  head.add(eyelids);

  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.138, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCrown.scale.set(0.96, 1.04, 0.98);
  hairCrown.position.set(0, 0.145, -0.012);
  hairCrown.rotation.x = -0.24;
  const hairWave = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.048, 0.11), hairMat);
  hairWave.position.set(0.01, 0.232, 0.052);
  hairWave.rotation.set(0.18, 0.12, -0.1);
  head.add(hairCrown, hairWave);

  const visorMesh = new THREE.Group();
  visorMesh.visible = withSunglasses;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.008, 0.01), goldFrameMat);
  bridge.position.set(0, 0.142, 0.132);
  visorMesh.add(bridge);
  for (const side of [-1, 1]) {
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.038, 0.012), glassMat);
    lens.position.set(side * 0.045, 0.136, 0.13);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.006, 0.012), goldFrameMat);
    rim.position.set(side * 0.045, 0.155, 0.13);
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.11), goldFrameMat);
    temple.position.set(side * 0.088, 0.142, 0.075);
    visorMesh.add(lens, rim, temple);
  }
  head.add(visorMesh);

  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.255, 0.46, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.056, 0.16, 10), shirtMat);
    sleeve.position.y = -0.07;
    sleeve.castShadow = true;
    const upperSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.15, 10), skinMat);
    upperSkin.position.y = -0.21;
    upperSkin.castShadow = true;
    shoulder.add(sleeve, upperSkin);

    const elbow = new THREE.Group();
    elbow.position.y = -0.285;
    shoulder.add(elbow);

    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.25, 10), skinMat);
    fore.position.y = -0.125;
    fore.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), skinMat);
    hand.scale.set(0.85, 1.15, 0.72);
    hand.position.y = -0.265;
    elbow.add(fore, hand);

    torso.add(shoulder);
    return { shoulder, elbow };
  };

  const leftA = buildArm(-1);
  const rightA = buildArm(1);

  const rightHandMount = new THREE.Group();
  rightHandMount.position.set(0, -0.265, 0.065);
  rightA.elbow.add(rightHandMount);

  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.04, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.068, 0.44, 10), pantsMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.05, 0.4, 10), pantsMat);
    calf.position.y = -0.2;
    calf.castShadow = true;
    knee.add(calf);

    const ankle = new THREE.Group();
    ankle.position.y = -0.4;
    knee.add(ankle);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.22), shoeMat);
    shoe.position.set(0, -0.025, 0.042);
    shoe.castShadow = true;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.022, 0.23), soleMat);
    sole.position.set(0, -0.062, 0.042);
    ankle.add(shoe, sole);

    hips.add(hip);
    return { hip, knee, ankle };
  };

  const leftL = buildLeg(-1);
  const rightL = buildLeg(1);

  return {
    root,
    hips,
    torso,
    head,
    leftArm: leftA.shoulder,
    rightArm: rightA.shoulder,
    leftElbow: leftA.elbow,
    rightElbow: rightA.elbow,
    rightHandMount,
    leftLeg: leftL.hip,
    rightLeg: rightL.hip,
    leftKnee: leftL.knee,
    rightKnee: rightL.knee,
    leftAnkle: leftL.ankle,
    rightAnkle: rightL.ankle,
    eyelids,
    shirtMat,
    pantsMat,
    visorMesh,
  };
}

export function updateHumanoidAppearance(
  rig: HumanoidRig,
  shirtHex: string,
  pantsHex: string,
  hasSunglasses: boolean
) {
  rig.shirtMat.color.set(shirtHex);
  rig.pantsMat.color.set(pantsHex);
  rig.visorMesh.visible = hasSunglasses;
}

export function animateHumanoid(
  rig: HumanoidRig,
  mode: 'idle' | 'walk' | 'run' | 'jump' | 'ride' | 'aim' | 'swim',
  phase: number,
  dt = 0.016
) {
  const blinkMod = phase % 4.3;
  rig.eyelids.visible = blinkMod > 4.16;

  const dampRate = dt > 0 ? Math.min(1, dt * 15) : 1;
  const lerpRot = (obj: THREE.Object3D, rx: number, ry: number, rz: number) => {
    obj.rotation.x += (rx - obj.rotation.x) * dampRate;
    obj.rotation.y += (ry - obj.rotation.y) * dampRate;
    obj.rotation.z += (rz - obj.rotation.z) * dampRate;
  };

  if (mode === 'ride') {
    rig.hips.position.y += (0.72 - rig.hips.position.y) * dampRate;
    lerpRot(rig.hips, 0, 0, 0);
    lerpRot(rig.torso, 0.2, 0, 0);
    lerpRot(rig.head, -0.1, 0, 0);
    lerpRot(rig.leftLeg, -0.88, 0.14, 0);
    lerpRot(rig.rightLeg, -0.88, -0.14, 0);
    lerpRot(rig.leftKnee, 0.94, 0, 0);
    lerpRot(rig.rightKnee, 0.94, 0, 0);
    lerpRot(rig.leftAnkle, 0.12, 0, 0);
    lerpRot(rig.rightAnkle, 0.12, 0, 0);
    lerpRot(rig.leftArm, -0.68, 0, 0.12);
    lerpRot(rig.rightArm, -0.68, 0, -0.12);
    lerpRot(rig.leftElbow, -0.35, 0, 0);
    lerpRot(rig.rightElbow, -0.35, 0, 0);
    return;
  }

  if (mode === 'swim') {
    const s = Math.sin(phase * 1.3);
    const c = Math.cos(phase * 1.3);
    rig.hips.position.y += (0.65 - rig.hips.position.y) * dampRate;
    lerpRot(rig.hips, 0.55, 0, s * 0.12);
    lerpRot(rig.torso, 0.28, -s * 0.22, 0);
    lerpRot(rig.head, -0.58, 0, 0);
    lerpRot(rig.leftLeg, s * 0.45, 0, 0);
    lerpRot(rig.rightLeg, -s * 0.45, 0, 0);
    lerpRot(rig.leftKnee, 0.35, 0, 0);
    lerpRot(rig.rightKnee, 0.35, 0, 0);
    lerpRot(rig.leftArm, -1.6 + s * 1.2, 0, 0.35);
    lerpRot(rig.rightArm, -1.6 - c * 1.2, 0, -0.35);
    lerpRot(rig.leftElbow, -0.45, 0, 0);
    lerpRot(rig.rightElbow, -0.45, 0, 0);
    return;
  }

  if (mode === 'jump') {
    rig.hips.position.y += (0.96 - rig.hips.position.y) * dampRate;
    lerpRot(rig.hips, 0, 0, 0);
    lerpRot(rig.torso, 0.14, 0, 0);
    lerpRot(rig.head, -0.08, 0, 0);
    lerpRot(rig.leftLeg, -0.58, 0, 0);
    lerpRot(rig.rightLeg, 0.38, 0, 0);
    lerpRot(rig.leftKnee, 0.88, 0, 0);
    lerpRot(rig.rightKnee, 0.32, 0, 0);
    lerpRot(rig.leftAnkle, 0.25, 0, 0);
    lerpRot(rig.rightAnkle, -0.2, 0, 0);
    lerpRot(rig.leftArm, -0.95, 0, 0.32);
    lerpRot(rig.rightArm, -0.62, 0, -0.28);
    lerpRot(rig.leftElbow, -0.55, 0, 0);
    lerpRot(rig.rightElbow, -0.45, 0, 0);
    return;
  }

  if (mode === 'aim') {
    rig.hips.position.y += (0.91 - rig.hips.position.y) * dampRate;
    lerpRot(rig.hips, 0, -0.18, 0);
    lerpRot(rig.torso, 0.05, 0.28, 0);
    lerpRot(rig.head, 0, -0.12, 0);
    lerpRot(rig.leftLeg, -0.18, 0, 0.08);
    lerpRot(rig.rightLeg, 0.22, 0, -0.08);
    lerpRot(rig.leftKnee, 0.22, 0, 0);
    lerpRot(rig.rightKnee, 0.15, 0, 0);
    lerpRot(rig.leftArm, -0.92, 0.35, 0.15);
    lerpRot(rig.rightArm, -1.42, -0.08, -0.06);
    lerpRot(rig.leftElbow, -0.65, 0, 0);
    lerpRot(rig.rightElbow, -0.18, 0, 0);
    return;
  }

  if (mode === 'idle') {
    const breath = Math.sin(phase * 1.9) * 0.014;
    const look = Math.sin(phase * 0.65) * 0.14;
    const weightShift = Math.sin(phase * 0.85) * 0.025;
    rig.hips.position.y += (0.92 + breath - rig.hips.position.y) * dampRate;
    lerpRot(rig.hips, 0, 0, weightShift);
    lerpRot(rig.torso, Math.sin(phase * 1.9) * 0.018, -look * 0.25, -weightShift);
    lerpRot(rig.head, Math.sin(phase * 1.2) * 0.03, look, 0);
    lerpRot(rig.leftLeg, -0.03, 0, -weightShift * 0.5);
    lerpRot(rig.rightLeg, 0.03, 0, -weightShift * 0.5);
    lerpRot(rig.leftKnee, 0.04, 0, 0);
    lerpRot(rig.rightKnee, 0.04, 0, 0);
    lerpRot(rig.leftAnkle, 0, 0, 0);
    lerpRot(rig.rightAnkle, 0, 0, 0);
    lerpRot(rig.leftArm, 0.06, 0, 0.08);
    lerpRot(rig.rightArm, -0.04, 0, -0.08);
    lerpRot(rig.leftElbow, -0.22 - breath * 2, 0, 0);
    lerpRot(rig.rightElbow, -0.24 - breath * 2, 0, 0);
    return;
  }

  const isRun = mode === 'run';
  const amp = isRun ? 0.92 : 0.52;
  const lean = isRun ? 0.24 : 0.07;
  const s = Math.sin(phase);
  const c = Math.cos(phase);

  rig.hips.position.y += (0.905 + Math.abs(c) * (isRun ? 0.09 : 0.038) - rig.hips.position.y) * dampRate;
  lerpRot(rig.hips, 0, s * (isRun ? 0.14 : 0.075), c * (isRun ? 0.05 : 0.03));
  lerpRot(rig.torso, lean, -s * (isRun ? 0.16 : 0.08), -c * 0.03);
  lerpRot(rig.head, -lean * 0.55, s * 0.04, 0);

  lerpRot(rig.leftLeg, s * amp, 0, 0);
  lerpRot(rig.rightLeg, -s * amp, 0, 0);
  lerpRot(rig.leftKnee, Math.max(0.04, -c * amp * (isRun ? 1.15 : 0.92)), 0, 0);
  lerpRot(rig.rightKnee, Math.max(0.04, c * amp * (isRun ? 1.15 : 0.92)), 0, 0);
  lerpRot(rig.leftAnkle, -s * (isRun ? 0.35 : 0.22), 0, 0);
  lerpRot(rig.rightAnkle, s * (isRun ? 0.35 : 0.22), 0, 0);

  const armAmp = isRun ? 0.95 : 0.52;
  lerpRot(rig.leftArm, -s * armAmp, 0, isRun ? 0.16 : 0.08);
  lerpRot(rig.rightArm, s * armAmp, 0, isRun ? -0.16 : -0.08);

  const baseElbow = isRun ? -1.32 : -0.38;
  lerpRot(rig.leftElbow, baseElbow - Math.max(0, -s) * (isRun ? 0.32 : 0.28), 0, 0);
  lerpRot(rig.rightElbow, baseElbow - Math.max(0, s) * (isRun ? 0.32 : 0.28), 0, 0);
}

// --- Sculpted ExtrudeGeometry Car Profiles & Detailed Interiors ---

function extrudeCarSilhouette(pts: Array<[number, number]>, width: number, bevel = 0.06): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    steps: 1,
  });
  // Extrude is along +Z in shape (X=longitudinal Z_car, Y=height, Z=width).
  // Rotate so shape X maps to car +Z (forward) and extrude depth centers on car X!
  geo.translate(0, 0, -(width - bevel * 2) * 0.5);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function buildInteriorCabin(
  bodyGroup: THREE.Group,
  seatY: number,
  cabinZ: number,
  cabinWidth: number,
  leatherMat: THREE.Material,
  dashMat: THREE.Material
) {
  // Two bucket seats
  for (const sx of [-cabinWidth * 0.25, cabinWidth * 0.25]) {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.44), leatherMat);
    cushion.position.set(sx, seatY, cabinZ - 0.12);
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.11), leatherMat);
    backrest.position.set(sx, seatY + 0.28, cabinZ - 0.34);
    backrest.rotation.x = -0.18;
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.08), leatherMat);
    headrest.position.set(sx, seatY + 0.59, cabinZ - 0.41);
    bodyGroup.add(cushion, backrest, headrest);
  }
  // Dashboard + Center console
  const dash = new THREE.Mesh(new THREE.BoxGeometry(cabinWidth * 0.86, 0.22, 0.34), dashMat);
  dash.position.set(0, seatY + 0.3, cabinZ + 0.42);
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.85), dashMat);
  consoleBox.position.set(0, seatY + 0.06, cabinZ + 0.05);
  // Steering wheel (right-hand drive for India!)
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 16), dashMat);
  wheel.position.set(-cabinWidth * 0.25, seatY + 0.38, cabinZ + 0.24);
  wheel.rotation.x = 0.35;
  bodyGroup.add(dash, consoleBox, wheel);
}

export function createVehicleModel(kind: VehicleKind, customColor?: string): VehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const spec = VEHICLE_SPECS[kind];
  const maps = getSharedSurfaceMaps();
  const wheels: THREE.Object3D[] = [];
  const frontSteerPivots: THREE.Object3D[] = [];
  let leftDoorPivot: THREE.Group | null = null;
  let rightDoorPivot: THREE.Group | null = null;

  const shadowMat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(spec.width * 1.4, spec.length * 1.18), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.035;
  root.add(shadow);

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.86 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.18, metalness: 0.92 });
  const discMat = new THREE.MeshStandardMaterial({ map: maps.brakeDisc, roughness: 0.35, metalness: 0.85 });
  const caliperMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.4 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.56,
    clearcoat: 1.0,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.15, metalness: 0.94 });
  const carbonMat = new THREE.MeshStandardMaterial({ map: maps.carbonFiber, roughness: 0.32, metalness: 0.35 });
  const leatherMat = new THREE.MeshStandardMaterial({ map: maps.leatherInterior, roughness: 0.68, metalness: 0.05 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72, metalness: 0.12 });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.35,
    roughness: 0.15,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 0.4,
    roughness: 0.25,
  });

  const makeAlloyWheel = (radius: number, width: number, x: number, z: number, isFront: boolean, sporty = false) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, radius, z);
    const wheel = new THREE.Group();

    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 20), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.64, radius * 0.64, width + 0.02, 16), rimMat);
    rim.rotation.z = Math.PI / 2;

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.48, radius * 0.48, width + 0.03, 14), discMat);
    disc.rotation.z = Math.PI / 2;

    wheel.add(tire, rim, disc);

    // 5-spoke star pattern for realistic wheel read
    const spokeCount = sporty ? 5 : 4;
    for (let s = 0; s < spokeCount; s++) {
      const ang = (s / spokeCount) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.04, radius * 1.18, radius * 0.12),
        sporty ? trimMat : rimMat
      );
      spoke.rotation.x = ang;
      wheel.add(spoke);
    }

    if (sporty) {
      const cal = new THREE.Mesh(new THREE.BoxGeometry(width + 0.03, radius * 0.34, radius * 0.22), caliperMat);
      cal.position.set(x > 0 ? 0.02 : -0.02, radius * 0.28, -radius * 0.28);
      pivot.add(cal);
    }

    pivot.add(wheel);
    root.add(pivot);
    wheels.push(wheel);
    if (isFront) frontSteerPivots.push(pivot);
  };

  const addArticulatedDoors = (
    paintMat: THREE.Material,
    doorLen: number,
    doorH: number,
    doorY: number,
    hingeZ: number,
    xPos: number,
    scissor = false
  ) => {
    const buildDoor = (side: -1 | 1) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * xPos, doorY, hingeZ);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, doorH, doorLen), paintMat);
      panel.position.set(0, 0, -doorLen * 0.5);
      panel.castShadow = true;
      const windowPane = new THREE.Mesh(new THREE.BoxGeometry(0.05, doorH * 0.62, doorLen * 0.82), glassMat);
      windowPane.position.set(0, doorH * 0.72, -doorLen * 0.48);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.14), scissor ? carbonMat : paintMat);
      mirror.position.set(side * 0.11, doorH * 0.48, -0.14);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.18), chromeMat);
      handle.position.set(side * 0.05, doorH * 0.15, -doorLen * 0.78);
      pivot.add(panel, windowPane, mirror, handle);
      bodyGroup.add(pivot);
      return pivot;
    };
    leftDoorPivot = buildDoor(1);
    rightDoorPivot = buildDoor(-1);
  };

  const carPaint = (hex: string) =>
    new THREE.MeshPhysicalMaterial({
      color: hex,
      roughness: 0.18,
      metalness: 0.65,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

  // =========================================================================
  // LUXURY SUPERCAR & PERFORMANCE COUPE / SUV MODELS (7 ICONIC MODELS)
  // =========================================================================
  if (kind === 'huracan' || kind === 'aventador' || kind === 'audi_r8') {
    const isAventador = kind === 'aventador';
    const isR8 = kind === 'audi_r8';
    const defaultHex = isAventador ? '#eab308' : isR8 ? '#e2e8f0' : '#f97316';
    const paint = carPaint(customColor ?? defaultHex);

    // Sculpted wedge supercar silhouette via ExtrudeGeometry
    const profile: Array<[number, number]> = isAventador
      ? [
          [-2.36, 0.24],
          [2.38, 0.22],
          [2.4, 0.44],
          [1.65, 0.68],
          [0.65, 0.86],
          [-0.25, 1.12],
          [-1.35, 1.06],
          [-2.28, 0.82],
        ]
      : isR8
        ? [
            [-2.2, 0.24],
            [2.22, 0.23],
            [2.22, 0.52],
            [1.4, 0.76],
            [0.52, 1.18],
            [-0.65, 1.2],
            [-1.7, 0.96],
            [-2.18, 0.78],
          ]
        : [
            [-2.24, 0.23],
            [2.24, 0.22],
            [2.26, 0.45],
            [1.52, 0.72],
            [0.55, 1.14],
            [-0.62, 1.14],
            [-1.65, 0.9],
            [-2.22, 0.76],
          ];

    const bodyGeo = extrudeCarSilhouette(profile, spec.width - 0.14, 0.08);
    const body = new THREE.Mesh(bodyGeo, paint);
    body.castShadow = true;
    bodyGroup.add(body);

    // Cabin glass canopy + interior
    const glassGeo = extrudeCarSilhouette(
      [
        [-1.15, 0.78],
        [0.85, 0.76],
        [0.42, 1.14],
        [-0.58, 1.15],
      ],
      spec.width - 0.46,
      0.03
    );
    const canopy = new THREE.Mesh(glassGeo, glassMat);
    bodyGroup.add(canopy);
    buildInteriorCabin(bodyGroup, 0.44, 0.12, spec.width - 0.48, leatherMat, trimMat);

    // Front carbon splitter & rear diffuser
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(spec.width - 0.04, 0.08, 0.42), carbonMat);
    splitter.position.set(0, 0.22, spec.length * 0.46);
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(spec.width - 0.1, 0.22, 0.34), carbonMat);
    diffuser.position.set(0, 0.32, -spec.length * 0.46);
    bodyGroup.add(splitter, diffuser);

    // Rear engine louvers & active aero wing
    const engineDeck = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 0.96), carbonMat);
    engineDeck.position.set(0, 0.95, -1.35);
    bodyGroup.add(engineDeck);

    if (isAventador || !isR8) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(spec.width - 0.16, 0.06, 0.32), carbonMat);
      wing.position.set(0, isAventador ? 1.14 : 1.04, -spec.length * 0.45);
      for (const sx of [-0.52, 0.52]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.22), carbonMat);
        strut.position.set(sx, isAventador ? 1.0 : 0.92, -spec.length * 0.44);
        bodyGroup.add(strut);
      }
      bodyGroup.add(wing);
    }

    // R8 signature vertical carbon sideblades
    if (isR8) {
      for (const sx of [-1, 1]) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.56), carbonMat);
        blade.position.set(sx * (spec.width * 0.48), 0.72, -0.78);
        bodyGroup.add(blade);
      }
    }

    // Aggressive LED Headlights & Taillights + Quad/Center Exhausts
    for (const sx of [-0.66, 0.66]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.16), headlightMat);
      hl.position.set(sx, 0.54, spec.length * 0.44);
      hl.rotation.y = sx > 0 ? -0.25 : 0.25;
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.1), taillightMat);
      tl.position.set(sx, 0.68, -spec.length * 0.48);
      const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.2, 10), chromeMat);
      ex.rotation.x = Math.PI / 2;
      ex.position.set(sx * 0.45, 0.36, -spec.length * 0.49);
      bodyGroup.add(hl, tl, ex);
    }

    addArticulatedDoors(paint, 1.15, 0.44, 0.58, 0.65, spec.width * 0.47, isAventador);
    const wb = spec.length * 0.31;
    makeAlloyWheel(0.36, 0.26, -spec.width * 0.46, wb, true, true);
    makeAlloyWheel(0.36, 0.26, spec.width * 0.46, wb, true, true);
    makeAlloyWheel(0.38, 0.3, -spec.width * 0.47, -wb, false, true);
    makeAlloyWheel(0.38, 0.3, spec.width * 0.47, -wb, false, true);
  } else if (kind === 'bmw_m4' || kind === 'porsche_911') {
    const is911 = kind === 'porsche_911';
    const paint = carPaint(customColor ?? (is911 ? '#dc2626' : '#0284c7'));

    const profile: Array<[number, number]> = is911
      ? [
          [-2.18, 0.24],
          [2.18, 0.24],
          [2.2, 0.5],
          [1.42, 0.78],
          [0.48, 1.24],
          [-0.45, 1.25],
          [-1.72, 0.88],
          [-2.16, 0.72],
        ]
      : [
          [-2.32, 0.25],
          [2.32, 0.25],
          [2.34, 0.62],
          [1.3, 0.86],
          [0.48, 1.32],
          [-0.65, 1.32],
          [-1.75, 0.94],
          [-2.3, 0.84],
        ];

    const body = new THREE.Mesh(extrudeCarSilhouette(profile, spec.width - 0.1, 0.08), paint);
    body.castShadow = true;
    bodyGroup.add(body);

    // Carbon roof panel + tinted windows
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 1.1), carbonMat);
    roof.position.set(0, is911 ? 1.26 : 1.33, -0.08);
    const glass = new THREE.Mesh(
      extrudeCarSilhouette(
        [
          [-1.25, 0.84],
          [0.85, 0.84],
          [0.42, is911 ? 1.23 : 1.3],
          [-0.58, is911 ? 1.23 : 1.3],
        ],
        spec.width - 0.38,
        0.03
      ),
      glassMat
    );
    bodyGroup.add(roof, glass);
    buildInteriorCabin(bodyGroup, 0.48, 0.05, spec.width - 0.4, leatherMat, trimMat);

    if (is911) {
      // Iconic round Porsche headlights + rear light bar
      for (const sx of [-0.62, 0.62]) {
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 14), headlightMat);
        hl.rotation.x = Math.PI * 0.42;
        hl.position.set(sx, 0.64, 1.98);
        bodyGroup.add(hl);
      }
      const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.07, 0.1), taillightMat);
      lightBar.position.set(0, 0.78, -2.18);
      const ducktail = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.07, 0.24), paint);
      ducktail.position.set(0, 0.92, -1.98);
      ducktail.rotation.x = 0.22;
      bodyGroup.add(lightBar, ducktail);
    } else {
      // BMW M4 Twin Kidney Grille + Quad M Exhausts
      for (const sx of [-0.22, 0.22]) {
        const kidney = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.1), trimMat);
        kidney.position.set(sx, 0.56, 2.32);
        bodyGroup.add(kidney);
      }
      for (const sx of [-0.68, 0.68]) {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.12), headlightMat);
        hl.position.set(sx, 0.68, 2.28);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.1), taillightMat);
        tl.position.set(sx, 0.84, -2.32);
        bodyGroup.add(hl, tl);
      }
    }

    for (const sx of [-0.56, -0.42, 0.42, 0.56]) {
      const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10), chromeMat);
      ex.rotation.x = Math.PI / 2;
      ex.position.set(sx, 0.32, -spec.length * 0.49);
      bodyGroup.add(ex);
    }

    addArticulatedDoors(paint, 1.15, 0.5, 0.62, 0.58, spec.width * 0.47, false);
    const wb = spec.length * 0.31;
    makeAlloyWheel(0.36, 0.24, -spec.width * 0.46, wb, true, true);
    makeAlloyWheel(0.36, 0.24, spec.width * 0.46, wb, true, true);
    makeAlloyWheel(0.37, 0.26, -spec.width * 0.46, -wb, false, true);
    makeAlloyWheel(0.37, 0.26, spec.width * 0.46, -wb, false, true);
  } else if (kind === 'bmw_x5' || kind === 'g_wagon') {
    const isG = kind === 'g_wagon';
    const paint = carPaint(customColor ?? (isG ? '#111827' : '#1e293b'));

    const profile: Array<[number, number]> = isG
      ? [
          [-2.32, 0.36],
          [2.32, 0.36],
          [2.34, 1.12],
          [1.22, 1.18],
          [0.92, 1.92],
          [-2.18, 1.92],
          [-2.32, 1.12],
        ]
      : [
          [-2.38, 0.34],
          [2.38, 0.34],
          [2.4, 0.92],
          [1.36, 1.06],
          [0.64, 1.72],
          [-1.78, 1.72],
          [-2.35, 1.1],
        ];

    const body = new THREE.Mesh(extrudeCarSilhouette(profile, spec.width - 0.1, 0.08), paint);
    body.castShadow = true;
    bodyGroup.add(body);

    // Cabin windows
    const winGeo = extrudeCarSilhouette(
      isG
        ? [
            [-2.05, 1.18],
            [1.08, 1.18],
            [0.86, 1.84],
            [-2.05, 1.84],
          ]
        : [
            [-1.95, 1.1],
            [1.18, 1.08],
            [0.58, 1.64],
            [-1.68, 1.64],
          ],
      spec.width - 0.28,
      0.02
    );
    bodyGroup.add(new THREE.Mesh(winGeo, glassMat));
    buildInteriorCabin(bodyGroup, 0.78, 0.1, spec.width - 0.42, leatherMat, trimMat);

    // Grille, Headlights, Bumpers
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.14), isG ? trimMat : chromeMat);
    grille.position.set(0, 0.88, spec.length * 0.49);
    bodyGroup.add(grille);

    if (isG) {
      // G-Wagon signature flared fenders, round headlights, hood blinkers, spare wheel & side exhausts
      for (const sx of [-0.74, 0.74]) {
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 14), headlightMat);
        hl.rotation.x = Math.PI / 2;
        hl.position.set(sx, 0.88, 2.34);
        const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.18), headlightMat);
        blinker.position.set(sx * 1.04, 1.19, 2.02);
        const sidePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.9, 10), chromeMat);
        sidePipe.rotation.x = Math.PI / 2;
        sidePipe.position.set(sx * 1.32, 0.36, -0.4);
        bodyGroup.add(hl, blinker, sidePipe);
      }
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 16), paint);
      spare.rotation.x = Math.PI / 2;
      spare.position.set(0, 1.08, -2.42);
      bodyGroup.add(spare);
    } else {
      for (const sx of [-0.74, 0.74]) {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.12), headlightMat);
        hl.position.set(sx, 0.92, 2.38);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.1), taillightMat);
        tl.position.set(sx, 1.06, -2.38);
        bodyGroup.add(hl, tl);
      }
    }

    addArticulatedDoors(paint, 1.12, 0.72, 0.84, 0.56, spec.width * 0.48, false);
    const wb = spec.length * 0.32;
    makeAlloyWheel(0.44, 0.28, -spec.width * 0.46, wb, true, true);
    makeAlloyWheel(0.44, 0.28, spec.width * 0.46, wb, true, true);
    makeAlloyWheel(0.44, 0.28, -spec.width * 0.46, -wb, false, true);
    makeAlloyWheel(0.44, 0.28, spec.width * 0.46, -wb, false, true);
  } else if (kind === 'hatchback' || kind === 'sedan' || kind === 'taxi' || kind === 'suv') {
    const isTaxi = kind === 'taxi';
    const isHatch = kind === 'hatchback';
    const isSuv = kind === 'suv';
    const baseHex = isTaxi ? '#18181b' : customColor ?? (isSuv ? '#b91c1c' : isHatch ? '#ef4444' : '#cbd5e1');
    const paint = carPaint(baseHex);

    const profile: Array<[number, number]> = isHatch
      ? [
          [-1.88, 0.26],
          [1.88, 0.26],
          [1.9, 0.68],
          [1.12, 0.88],
          [0.45, 1.44],
          [-1.12, 1.44],
          [-1.78, 0.96],
        ]
      : isSuv
        ? [
            [-2.12, 0.36],
            [2.12, 0.36],
            [2.14, 0.98],
            [1.15, 1.06],
            [0.68, 1.72],
            [-1.75, 1.72],
            [-2.08, 1.04],
          ]
        : [
            [-2.18, 0.26],
            [2.18, 0.26],
            [2.2, 0.68],
            [1.22, 0.86],
            [0.48, 1.38],
            [-0.78, 1.38],
            [-1.58, 0.96],
            [-2.16, 0.84],
          ];

    const body = new THREE.Mesh(extrudeCarSilhouette(profile, spec.width - 0.1, 0.07), paint);
    body.castShadow = true;
    bodyGroup.add(body);

    const winGeo = extrudeCarSilhouette(
      isSuv
        ? [
            [-1.68, 1.08],
            [0.95, 1.08],
            [0.6, 1.64],
            [-1.6, 1.64],
          ]
        : [
            [-1.42, 0.9],
            [1.02, 0.9],
            [0.42, 1.34],
            [-0.78, 1.34],
          ],
      spec.width - 0.28,
      0.02
    );
    bodyGroup.add(new THREE.Mesh(winGeo, glassMat));
    buildInteriorCabin(bodyGroup, isSuv ? 0.72 : 0.48, 0.05, spec.width - 0.38, leatherMat, trimMat);

    // Goa Tourist Taxi yellow roof & sign
    if (isTaxi) {
      const yellowMat = carPaint('#facc15');
      const yellowTop = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 1.55), yellowMat);
      yellowTop.position.set(0, 1.4, -0.15);
      const taxiSign = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.24), headlightMat);
      taxiSign.position.set(0, 1.56, 0.12);
      bodyGroup.add(yellowTop, taxiSign);
    }

    if (isSuv) {
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), tireMat);
      spare.rotation.x = Math.PI / 2;
      spare.position.set(0, 0.98, -2.18);
      bodyGroup.add(spare);
    }

    // Bumpers, grille & lights
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.26, 0.12), trimMat);
    grille.position.set(0, isSuv ? 0.76 : 0.56, spec.length * 0.49);
    bodyGroup.add(grille);

    for (const sx of [-0.62, 0.62]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.1), headlightMat);
      hl.position.set(sx, isSuv ? 0.82 : 0.6, spec.length * 0.48);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.1), taillightMat);
      tl.position.set(sx, isSuv ? 0.84 : 0.66, -spec.length * 0.48);
      bodyGroup.add(hl, tl);
    }

    addArticulatedDoors(paint, 1.0, isSuv ? 0.62 : 0.48, isSuv ? 0.78 : 0.6, 0.52, spec.width * 0.47, false);
    const wb = spec.length * 0.31;
    const wr = isSuv ? 0.4 : 0.34;
    makeAlloyWheel(wr, 0.24, -spec.width * 0.46, wb, true, false);
    makeAlloyWheel(wr, 0.24, spec.width * 0.46, wb, true, false);
    makeAlloyWheel(wr, 0.24, -spec.width * 0.46, -wb, false, false);
    makeAlloyWheel(wr, 0.24, spec.width * 0.46, -wb, false, false);
  } else if (kind === 'rickshaw') {
    const blackMat = carPaint('#18181b');
    const yellowMat = carPaint('#facc15');
    const canvasMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.48, 2.4), blackMat);
    base.position.set(0, 0.48, -0.1);
    base.castShadow = true;
    const cowl = new THREE.Mesh(
      extrudeCarSilhouette(
        [
          [0.55, 0.45],
          [1.32, 0.45],
          [1.22, 1.05],
          [0.72, 1.25],
        ],
        1.05,
        0.05
      ),
      yellowMat
    );
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 2.2), canvasMat);
    roof.position.set(0, 1.72, -0.18);
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.9, 0.55), yellowMat);
    rearWall.position.set(0, 1.18, -1.0);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.48, 0.08), glassMat);
    glass.position.set(0, 1.4, 0.9);
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10), headlightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(0, 0.76, 1.28);

    bodyGroup.add(base, cowl, roof, rearWall, glass, hl);
    makeAlloyWheel(0.24, 0.16, 0, 1.02, true);
    makeAlloyWheel(0.24, 0.16, -0.68, -0.92, false);
    makeAlloyWheel(0.24, 0.16, 0.68, -0.92, false);
  } else if (kind === 'scooter') {
    const paint = carPaint(customColor ?? '#f8fafc');
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x3f2718, roughness: 0.8 });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 1.1), paint);
    deck.position.set(0, 0.32, 0);
    const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.45, 0.92), paint);
    rearBody.position.set(0, 0.55, -0.35);
    rearBody.castShadow = true;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.75), seatMat);
    seat.position.set(0, 0.82, -0.25);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.32), paint);
    apron.position.set(0, 0.66, 0.52);
    apron.rotation.x = -0.22;
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), chromeMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 1.08, 0.48);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.12), headlightMat);
    hl.position.set(0, 1.05, 0.62);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.08), taillightMat);
    tl.position.set(0, 0.65, -0.82);

    bodyGroup.add(deck, rearBody, seat, apron, handlebar, hl, tl);
    makeAlloyWheel(0.24, 0.13, 0, 0.68, true);
    makeAlloyWheel(0.24, 0.13, 0, -0.64, false);
  } else if (kind === 'motorcycle') {
    const paint = carPaint(customColor ?? '#1e293b');
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.75 });

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 1.3), chromeMat);
    frame.position.set(0, 0.55, 0);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.62), paint);
    tank.position.set(0, 0.88, 0.22);
    tank.castShadow = true;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.68), seatMat);
    seat.position.set(0, 0.78, -0.35);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.15, 8), chromeMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0.22, 0.36, -0.32);
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 8), chromeMat);
    fork.rotation.x = -0.32;
    fork.position.set(0, 0.76, 0.68);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 8), chromeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.12, 0.52);
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12), headlightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(0, 0.96, 0.76);

    bodyGroup.add(frame, tank, seat, exhaust, fork, bar, hl);
    makeAlloyWheel(0.33, 0.14, 0, 0.82, true, true);
    makeAlloyWheel(0.33, 0.15, 0, -0.78, false, true);
  } else {
    // Kadamba Goa Express Bus
    const bodyMat = carPaint(customColor ?? '#0284c7');
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });

    const hull = new THREE.Mesh(
      extrudeCarSilhouette(
        [
          [-4.5, 0.54],
          [4.45, 0.54],
          [4.55, 1.4],
          [4.35, 2.9],
          [-4.45, 2.9],
        ],
        2.44,
        0.06
      ),
      bodyMat
    );
    hull.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 8.7), whiteMat);
    roof.position.set(0, 2.98, 0);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.32, 8.92), stripeMat);
    stripe.position.set(0, 1.18, 0);
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.05, 0.12), glassMat);
    frontGlass.position.set(0, 2.1, 4.46);
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.9, 7.6), glassMat);
    sideGlass.position.set(0, 2.15, -0.2);

    for (const sx of [-0.9, 0.9]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 0.1), headlightMat);
      hl.position.set(sx, 0.85, 4.52);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.1), taillightMat);
      tl.position.set(sx, 0.88, -4.52);
      bodyGroup.add(hl, tl);
    }

    bodyGroup.add(hull, roof, stripe, frontGlass, sideGlass);
    makeAlloyWheel(0.52, 0.34, -1.16, 2.85, true);
    makeAlloyWheel(0.52, 0.34, 1.16, 2.85, true);
    makeAlloyWheel(0.52, 0.34, -1.16, -2.75, false);
    makeAlloyWheel(0.52, 0.34, 1.16, -2.75, false);
  }

  return {
    root,
    bodyGroup,
    wheels,
    frontSteerPivots,
    leftDoorPivot,
    rightDoorPivot,
    scissorDoors: !!spec.scissorDoors,
    headlightMat,
    taillightMat,
  };
}

export interface PoliceVehicleRig extends VehicleRig {
  redLightMat: THREE.MeshStandardMaterial;
  blueLightMat: THREE.MeshStandardMaterial;
}

/**
 * Sculpted Goa Police 112 Emergency Interceptor SUV with push bumper,
 * textured patrol livery doors, interior cabin, and flashing red/blue lightbar.
 */
export function createPoliceCarModel(): PoliceVehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const maps = getSharedSurfaceMaps();
  const wheels: THREE.Object3D[] = [];
  const frontSteerPivots: THREE.Object3D[] = [];

  const shadowMat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.4), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.035;
  root.add(shadow);

  const whitePaint = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 1.0,
  });
  const navyPaint = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a8a,
    roughness: 0.24,
    metalness: 0.55,
    clearcoat: 0.9,
  });
  const doorLiveryMat = new THREE.MeshStandardMaterial({
    map: maps.policeDoorDecal,
    roughness: 0.35,
    metalness: 0.2,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72, metalness: 0.12 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.86 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.86 });
  const leatherMat = new THREE.MeshStandardMaterial({ map: maps.leatherInterior, roughness: 0.7 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.58,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.6,
    roughness: 0.15,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });
  const redLightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });
  const blueLightMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x2563eb,
    emissiveIntensity: 0.4,
    roughness: 0.15,
  });

  // Sculpted Police Interceptor SUV body
  const hullGeo = extrudeCarSilhouette(
    [
      [-2.28, 0.34],
      [2.28, 0.34],
      [2.28, 0.96],
      [1.35, 1.12],
      [0.82, 1.68],
      [-1.78, 1.68],
      [-2.26, 1.12],
    ],
    1.88,
    0.07
  );
  const hull = new THREE.Mesh(hullGeo, whitePaint);
  hull.castShadow = true;
  bodyGroup.add(hull);

  // Navy Police Hood & Rear Quarter Cladding
  const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 1.05), navyPaint);
  hoodStripe.position.set(0, 1.04, 1.65);
  const lowerTrim = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.36, 4.46), navyPaint);
  lowerTrim.position.set(0, 0.52, 0);
  bodyGroup.add(hoodStripe, lowerTrim);

  // Police Livery Door Panels
  for (const sx of [-0.96, 0.96]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.58, 1.85), doorLiveryMat);
    panel.position.set(sx, 0.78, 0.05);
    bodyGroup.add(panel);
  }

  // Windshield & Side Windows
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.56, 0.08), glassMat);
  frontGlass.position.set(0, 1.38, 1.06);
  frontGlass.rotation.x = 0.55;
  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.44, 2.35), glassMat);
  sideGlass.position.set(0, 1.4, -0.42);
  bodyGroup.add(frontGlass, sideGlass);

  buildInteriorCabin(bodyGroup, 0.66, 0.2, 1.5, leatherMat, trimMat);

  // Front Steel Push Bumper
  const pushBar = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.36, 0.22), trimMat);
  pushBar.position.set(0, 0.54, 2.36);
  bodyGroup.add(pushBar);

  // Roof Flashing Red/Blue Lightbar
  const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.09, 0.28), trimMat);
  barBase.position.set(0, 1.72, -0.15);
  const redPod = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.24), redLightMat);
  redPod.position.set(-0.32, 1.78, -0.15);
  const bluePod = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.24), blueLightMat);
  bluePod.position.set(0.32, 1.78, -0.15);
  bodyGroup.add(barBase, redPod, bluePod);

  // Headlights & Taillights
  for (const sx of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.1), headlightMat);
    hl.position.set(sx, 0.84, 2.26);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.1), taillightMat);
    tl.position.set(sx, 0.88, -2.26);
    bodyGroup.add(hl, tl);
  }

  // Heavy-duty Interceptor Wheels
  const makeWheel = (x: number, z: number, isFront: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.4, z);
    const wGroup = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.26, 18), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.28, 12), rimMat);
    rim.rotation.z = Math.PI / 2;
    wGroup.add(tire, rim);
    pivot.add(wGroup);
    root.add(pivot);
    wheels.push(wGroup);
    if (isFront) frontSteerPivots.push(pivot);
  };
  makeWheel(-0.92, 1.44, true);
  makeWheel(0.92, 1.44, true);
  makeWheel(-0.92, -1.42, false);
  makeWheel(0.92, -1.42, false);

  return {
    root,
    bodyGroup,
    wheels,
    frontSteerPivots,
    leftDoorPivot: null,
    rightDoorPivot: null,
    scissorDoors: false,
    headlightMat,
    taillightMat,
    redLightMat,
    blueLightMat,
  };
}
