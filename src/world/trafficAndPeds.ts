import * as THREE from 'three';
import { OwnedVehicleRecord } from '../game/economyData';
import { CITIES, ROADS, groundHeightAt } from './goaMapData';
import {
  HumanoidRig,
  VEHICLE_SPECS,
  VehicleKind,
  VehicleRig,
  animateHumanoid,
  createHumanoidCharacter,
  createVehicleModel,
} from './models';
import { validateAssetMaterialsAndTextures } from './surfaceMaterials';

export interface WorldVehicle {
  id: string;
  ownedUid?: string;
  kind: VehicleKind;
  color: string;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  steerAngle: number;
  leanAngle: number;
  doorsOpen: boolean;
  doorOpenAmount: number;
  isTraffic: boolean;
  isPlayerOccupied: boolean;
  roadIdx: number;
  pointIdx: number;
  t: number;
  dir: 1 | -1;
  cruiseSpeed: number;
}

export interface WorldPedestrian {
  rig: HumanoidRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  homeX: number;
  homeZ: number;
  targetX: number;
  targetZ: number;
  walkPhase: number;
  speed: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  fallProgress: number;
  respawnTimer: number;
  isFleeing: boolean;
  fleeTimer: number;
  cashReward: number;
}

export interface TrafficAndPedsManager {
  vehicles: WorldVehicle[];
  peds: WorldPedestrian[];
  spawnOrReplaceOwnedVehicle: (
    record: OwnedVehicleRecord,
    x: number,
    z: number,
    yaw: number
  ) => WorldVehicle;
  removeOwnedVehicle: (uid: string) => void;
  damagePedestrian: (ped: WorldPedestrian, dmg: number, impactYaw: number) => { killed: boolean; cashDrop: number };
  alertPedsNear: (x: number, z: number, radius: number) => void;
  update: (
    dt: number,
    playerPos: THREE.Vector3,
    isNight: boolean,
    activeVehicle: WorldVehicle | null
  ) => void;
  dispose: () => void;
}

const VEHICLE_COLORS = [
  '#b91c1c',
  '#0284c7',
  '#f8fafc',
  '#0f766e',
  '#d97706',
  '#334155',
  '#4f46e5',
  '#64748b',
  '#15803d',
];
const SHIRT_COLORS = ['#f97316', '#06b6d4', '#eab308', '#ec4899', '#10b981', '#f8fafc', '#8b5cf6'];
const PANTS_COLORS = ['#1e293b', '#334155', '#78350f', '#0f172a', '#475569'];

export function createTrafficAndPeds(
  scene: THREE.Scene,
  isLowQuality: boolean
): TrafficAndPedsManager {
  const vehicles: WorldVehicle[] = [];
  const peds: WorldPedestrian[] = [];

  // 1. Spawn Parked Drivable Vehicles across all 5 Cities, Beaches & Airport
  const parkedSpawns: Array<{ kind: VehicleKind; x: number; z: number; yaw: number }> = [
    // Panjim
    { kind: 'scooter', x: -454, z: 120, yaw: 0.4 },
    { kind: 'taxi', x: -435, z: 118, yaw: Math.PI * 0.5 },
    { kind: 'hatchback', x: -420, z: 145, yaw: -0.3 },
    { kind: 'sedan', x: -482, z: 168, yaw: Math.PI * 0.5 },
    { kind: 'suv', x: -468, z: 148, yaw: -0.2 },
    { kind: 'motorcycle', x: -315, z: 195, yaw: 1.2 },
    { kind: 'bus', x: -555, z: 105, yaw: Math.PI * 0.5 },
    { kind: 'rickshaw', x: -490, z: 215, yaw: 0.1 },

    // Calangute & Baga
    { kind: 'scooter', x: -1150, z: -1335, yaw: 0.2 },
    { kind: 'hatchback', x: -1115, z: -1310, yaw: 0.9 },
    { kind: 'suv', x: -1132, z: -1320, yaw: -1.4 },
    { kind: 'motorcycle', x: -1200, z: -1572, yaw: 0.5 },
    { kind: 'taxi', x: -1165, z: -1355, yaw: Math.PI },
    { kind: 'rickshaw', x: -1180, z: -1155, yaw: 0.8 },

    // Mapusa
    { kind: 'scooter', x: 372, z: -1392, yaw: 0.7 },
    { kind: 'hatchback', x: 355, z: -1372, yaw: 0.0 },
    { kind: 'rickshaw', x: 392, z: -1395, yaw: -0.4 },
    { kind: 'bus', x: 215, z: -1392, yaw: Math.PI * 0.5 },
    { kind: 'sedan', x: 455, z: -1275, yaw: 1.5 },

    // Vasco da Gama & Airport
    { kind: 'suv', x: -990, z: 1190, yaw: -0.5 },
    { kind: 'sedan', x: -1028, z: 1205, yaw: 0.3 },
    { kind: 'taxi', x: -445, z: 1322, yaw: Math.PI * 0.5 },
    { kind: 'scooter', x: -1012, z: 1170, yaw: 1.1 },
    { kind: 'motorcycle', x: -1210, z: 1135, yaw: 0.2 },
    { kind: 'bus', x: -855, z: 1208, yaw: Math.PI * 0.5 },

    // Margao
    { kind: 'taxi', x: 855, z: 1235, yaw: 0.0 },
    { kind: 'hatchback', x: 836, z: 1245, yaw: 1.2 },
    { kind: 'sedan', x: 890, z: 1225, yaw: -0.8 },
    { kind: 'rickshaw', x: 1015, z: 1265, yaw: -1.5 },
    { kind: 'scooter', x: 872, z: 1215, yaw: 0.9 },
    { kind: 'suv', x: 705, z: 1112, yaw: 1.57 },
    { kind: 'bus', x: 852, z: 1385, yaw: 0 },
  ];

  parkedSpawns.forEach((sp, idx) => {
    const color = VEHICLE_COLORS[idx % VEHICLE_COLORS.length];
    const rig = createVehicleModel(sp.kind, color);
    validateAssetMaterialsAndTextures(rig.root);
    const y = groundHeightAt(sp.x, sp.z, true);
    rig.root.position.set(sp.x, y, sp.z);
    rig.root.rotation.y = sp.yaw;
    scene.add(rig.root);

    vehicles.push({
      id: `parked_${idx}`,
      kind: sp.kind,
      color,
      rig,
      x: sp.x,
      y,
      z: sp.z,
      yaw: sp.yaw,
      speed: 0,
      steerAngle: 0,
      leanAngle: 0,
      doorsOpen: false,
      doorOpenAmount: 0,
      isTraffic: false,
      isPlayerOccupied: false,
      roadIdx: 0,
      pointIdx: 0,
      t: 0,
      dir: 1,
      cruiseSpeed: 0,
    });
  });

  // 2. Spawn Active Indian Left-Hand-Drive AI Traffic along Goa Highways & Cities
  const trafficKinds: VehicleKind[] = [
    'hatchback',
    'sedan',
    'taxi',
    'scooter',
    'rickshaw',
    'suv',
    'motorcycle',
    'bus',
  ];
  const trafficCount = isLowQuality ? 28 : 48;

  for (let i = 0; i < trafficCount; i++) {
    const roadIdx = i % Math.min(ROADS.length, 14);
    const road = ROADS[roadIdx];
    const pointIdx = Math.floor(Math.random() * Math.max(1, road.points.length - 1));
    const t = Math.random();
    const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const kind = trafficKinds[i % trafficKinds.length];
    const color = VEHICLE_COLORS[(i * 3) % VEHICLE_COLORS.length];
    const rig = createVehicleModel(kind, color);

    const p0 = road.points[pointIdx];
    const p1 = road.points[Math.min(road.points.length - 1, pointIdx + 1)];
    const x = p0.x + (p1.x - p0.x) * t;
    const z = p0.z + (p1.z - p0.z) * t;
    const y = groundHeightAt(x, z, true);
    const yaw = Math.atan2((p1.x - p0.x) * dir, (p1.z - p0.z) * dir);

    rig.root.position.set(x, y, z);
    rig.root.rotation.y = yaw;
    scene.add(rig.root);

    vehicles.push({
      id: `traffic_${i}`,
      kind,
      color,
      rig,
      x,
      y,
      z,
      yaw,
      speed: 11 + (i % 5) * 2.2,
      steerAngle: 0,
      leanAngle: 0,
      doorsOpen: false,
      doorOpenAmount: 0,
      isTraffic: true,
      isPlayerOccupied: false,
      roadIdx,
      pointIdx,
      t,
      dir,
      cruiseSpeed: (road.type === 'highway' || road.type === 'bridge' ? 16.5 : 10.5) + (i % 4) * 1.8,
    });
  }

  // 3. Spawn Ambient Pedestrians across all 5 Cities with detailed faces
  const pedsPerCity = isLowQuality ? 6 : 11;
  const skinTones = ['#c6865c', '#a96e47', '#d8a27c'];
  CITIES.forEach((city, cIdx) => {
    for (let p = 0; p < pedsPerCity; p++) {
      const ang = (p / pedsPerCity) * Math.PI * 2 + cIdx;
      const dist = 28 + Math.random() * 145;
      const hx = city.center.x + Math.cos(ang) * dist;
      const hz = city.center.z + Math.sin(ang) * dist;
      const rig = createHumanoidCharacter(
        SHIRT_COLORS[(p + cIdx) % SHIRT_COLORS.length],
        PANTS_COLORS[(p + cIdx * 2) % PANTS_COLORS.length],
        skinTones[(p + cIdx) % skinTones.length],
        p % 4 === 0,
        p % 2 === 0
      );
      const hy = groundHeightAt(hx, hz, false);
      rig.root.position.set(hx, hy, hz);
      scene.add(rig.root);

      peds.push({
        rig,
        x: hx,
        y: hy,
        z: hz,
        yaw: Math.random() * Math.PI * 2,
        homeX: city.center.x,
        homeZ: city.center.z,
        targetX: hx + (Math.random() - 0.5) * 45,
        targetZ: hz + (Math.random() - 0.5) * 45,
        walkPhase: Math.random() * Math.PI * 2,
        speed: 1.45 + Math.random() * 0.55,
        hp: 60,
        maxHp: 60,
        alive: true,
        fallProgress: 0,
        respawnTimer: 0,
        isFleeing: false,
        fleeTimer: 0,
        cashReward: 150 + ((p * 95 + cIdx * 70) % 450),
      });
    }
  });

  const removeOwnedVehicle = (uid: string) => {
    const idx = vehicles.findIndex((v) => v.ownedUid === uid);
    if (idx >= 0) {
      scene.remove(vehicles[idx].rig.root);
      vehicles.splice(idx, 1);
    }
  };

  const spawnOrReplaceOwnedVehicle = (
    record: OwnedVehicleRecord,
    x: number,
    z: number,
    yaw: number
  ): WorldVehicle => {
    removeOwnedVehicle(record.uid);
    const rig = createVehicleModel(record.kind, record.color);
    validateAssetMaterialsAndTextures(rig.root);
    const y = groundHeightAt(x, z, true);
    rig.root.position.set(x, y, z);
    rig.root.rotation.y = yaw;
    scene.add(rig.root);

    const wv: WorldVehicle = {
      id: `owned_${record.uid}`,
      ownedUid: record.uid,
      kind: record.kind,
      color: record.color,
      rig,
      x,
      y,
      z,
      yaw,
      speed: 0,
      steerAngle: 0,
      leanAngle: 0,
      doorsOpen: false,
      doorOpenAmount: 0,
      isTraffic: false,
      isPlayerOccupied: false,
      roadIdx: 0,
      pointIdx: 0,
      t: 0,
      dir: 1,
      cruiseSpeed: 0,
    };
    vehicles.push(wv);
    return wv;
  };

  const animateDoors = (v: WorldVehicle, dt: number) => {
    if (!v.rig.leftDoorPivot && !v.rig.rightDoorPivot) return;
    const target = v.doorsOpen ? 1 : 0;
    v.doorOpenAmount = THREE.MathUtils.damp(v.doorOpenAmount, target, 10, dt);
    const a = v.doorOpenAmount;
    if (v.rig.scissorDoors) {
      // Lamborghini Aventador upward butterfly/scissor doors!
      if (v.rig.leftDoorPivot) {
        v.rig.leftDoorPivot.rotation.set(-a * 1.05, a * 0.16, -a * 0.18);
      }
      if (v.rig.rightDoorPivot) {
        v.rig.rightDoorPivot.rotation.set(-a * 1.05, -a * 0.16, a * 0.18);
      }
    } else {
      if (v.rig.leftDoorPivot) {
        v.rig.leftDoorPivot.rotation.y = a * 1.02;
      }
      if (v.rig.rightDoorPivot) {
        v.rig.rightDoorPivot.rotation.y = -a * 1.02;
      }
    }
  };

  const damagePedestrian = (
    ped: WorldPedestrian,
    dmg: number,
    impactYaw: number
  ): { killed: boolean; cashDrop: number } => {
    if (!ped.alive) return { killed: false, cashDrop: 0 };
    ped.hp -= dmg;
    ped.isFleeing = true;
    ped.fleeTimer = 8;
    ped.yaw = impactYaw;
    if (ped.hp <= 0) {
      ped.hp = 0;
      ped.alive = false;
      ped.fallProgress = 0.01;
      ped.respawnTimer = 18;
      return { killed: true, cashDrop: ped.cashReward };
    }
    return { killed: false, cashDrop: 0 };
  };

  const alertPedsNear = (x: number, z: number, radius: number) => {
    const rSq = radius * radius;
    for (let i = 0; i < peds.length; i++) {
      const p = peds[i];
      if (!p.alive) continue;
      const dx = p.x - x;
      const dz = p.z - z;
      const dSq = dx * dx + dz * dz;
      if (dSq < rSq) {
        p.isFleeing = true;
        p.fleeTimer = 7.5;
        const len = Math.sqrt(dSq) || 1;
        p.targetX = p.x + (dx / len) * 55;
        p.targetZ = p.z + (dz / len) * 55;
      }
    }
  };

  return {
    vehicles,
    peds,
    spawnOrReplaceOwnedVehicle,
    removeOwnedVehicle,
    damagePedestrian,
    alertPedsNear,
    update: (dt, playerPos, isNight, activeVehicle) => {
      const maxVisibleDistSq = 540 * 540;

      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        animateDoors(v, dt);

        if (v === activeVehicle) {
          v.rig.root.visible = true;
          v.rig.headlightMat.emissiveIntensity = isNight ? 1.85 : 0.25;
          continue;
        }

        const dxP = v.x - playerPos.x;
        const dzP = v.z - playerPos.z;
        const distSq = dxP * dxP + dzP * dzP;

        v.rig.root.visible = distSq < maxVisibleDistSq;
        if (v.rig.root.visible) {
          v.rig.headlightMat.emissiveIntensity = isNight ? 1.5 : 0.2;
        }

        if (!v.isTraffic) continue;

        const road = ROADS[v.roadIdx];
        const pts = road.points;
        const p0 = pts[v.pointIdx];
        const p1 = pts[v.pointIdx + 1];
        const segLen = Math.max(1, Math.hypot(p1.x - p0.x, p1.z - p0.z));

        let targetSpeed = v.cruiseSpeed;
        if (distSq < 18 * 18) {
          const toPlayerX = playerPos.x - v.x;
          const toPlayerZ = playerPos.z - v.z;
          const forwardDot = Math.sin(v.yaw) * toPlayerX + Math.cos(v.yaw) * toPlayerZ;
          if (forwardDot > 0 && forwardDot < 12) {
            targetSpeed = 0;
          }
        }

        v.speed = THREE.MathUtils.damp(v.speed, targetSpeed, 4.0, dt);
        const stepT = (v.speed * dt) / segLen;
        v.t += stepT * v.dir;

        if (v.t >= 1) {
          if (v.pointIdx < pts.length - 2) {
            v.pointIdx++;
            v.t -= 1;
          } else {
            v.dir = -1;
            v.t = 0.99;
          }
        } else if (v.t <= 0) {
          if (v.pointIdx > 0) {
            v.pointIdx--;
            v.t += 1;
          } else {
            v.dir = 1;
            v.t = 0.01;
          }
        }

        const cur0 = pts[v.pointIdx];
        const cur1 = pts[v.pointIdx + 1];
        const segDx = cur1.x - cur0.x;
        const segDz = cur1.z - cur0.z;
        const len = Math.hypot(segDx, segDz) || 1;
        const tx = (segDx / len) * v.dir;
        const tz = (segDz / len) * v.dir;
        const laneOffset = Math.min(3.5, road.width * 0.24);
        const leftX = tz * laneOffset;
        const leftZ = -tx * laneOffset;

        v.x = cur0.x + segDx * v.t + leftX;
        v.z = cur0.z + segDz * v.t + leftZ;
        v.yaw = Math.atan2(tx, tz);
        v.y = groundHeightAt(v.x, v.z, true);

        if (v.rig.root.visible) {
          v.rig.root.position.set(v.x, v.y, v.z);
          v.rig.root.rotation.set(0, v.yaw, 0);
          const wheelRot = (v.speed * dt) / 0.35;
          for (let w = 0; w < v.rig.wheels.length; w++) {
            v.rig.wheels[w].rotation.x += wheelRot;
          }
          const aheadY = groundHeightAt(v.x + tx * 2.5, v.z + tz * 2.5, true);
          const pitch = -Math.atan2(aheadY - v.y, 2.5);
          v.rig.bodyGroup.rotation.x = THREE.MathUtils.clamp(pitch, -0.25, 0.25);
        }
      }

      const pedVisibleSq = 280 * 280;
      for (let i = 0; i < peds.length; i++) {
        const p = peds[i];

        if (!p.alive) {
          p.respawnTimer -= dt;
          if (p.fallProgress < 1) {
            p.fallProgress = Math.min(1, p.fallProgress + dt * 4.5);
            p.rig.root.rotation.set(-p.fallProgress * Math.PI * 0.48, p.yaw, 0);
            p.rig.root.position.set(p.x, p.y + 0.14 * p.fallProgress, p.z);
          }
          if (p.respawnTimer <= 0) {
            // Respawn pedestrian across their home district
            const ang = Math.random() * Math.PI * 2;
            const r = 45 + Math.random() * 110;
            p.x = p.homeX + Math.cos(ang) * r;
            p.z = p.homeZ + Math.sin(ang) * r;
            p.y = groundHeightAt(p.x, p.z, false);
            p.hp = p.maxHp;
            p.alive = true;
            p.fallProgress = 0;
            p.isFleeing = false;
            p.fleeTimer = 0;
            p.rig.root.rotation.set(0, p.yaw, 0);
            p.rig.root.position.set(p.x, p.y, p.z);
          }
          const dxD = p.x - playerPos.x;
          const dzD = p.z - playerPos.z;
          p.rig.root.visible = p.respawnTimer > 4 && dxD * dxD + dzD * dzD < pedVisibleSq;
          continue;
        }

        const dxP = p.x - playerPos.x;
        const dzP = p.z - playerPos.z;
        const dSq = dxP * dxP + dzP * dzP;
        p.rig.root.visible = dSq < pedVisibleSq;
        if (!p.rig.root.visible) continue;

        if (p.isFleeing) {
          p.fleeTimer -= dt;
          if (p.fleeTimer <= 0) p.isFleeing = false;
        }
        const curSpeed = p.isFleeing ? p.speed * 2.6 : p.speed;

        const tx = p.targetX - p.x;
        const tz = p.targetZ - p.z;
        const dist = Math.hypot(tx, tz);
        if (dist < 2.0) {
          const ang = Math.random() * Math.PI * 2;
          const r = 20 + Math.random() * 90;
          p.targetX = p.homeX + Math.cos(ang) * r;
          p.targetZ = p.homeZ + Math.sin(ang) * r;
        } else {
          const vx = (tx / dist) * curSpeed;
          const vz = (tz / dist) * curSpeed;
          p.x += vx * dt;
          p.z += vz * dt;
          p.yaw = Math.atan2(vx, vz);
        }

        p.y = groundHeightAt(p.x, p.z, false);
        p.walkPhase += dt * curSpeed * (p.isFleeing ? 3.0 : 4.5);
        p.rig.root.position.set(p.x, p.y, p.z);
        p.rig.root.rotation.set(0, p.yaw, 0);
        animateHumanoid(p.rig, p.isFleeing ? 'run' : 'walk', p.walkPhase, dt);
      }
    },
    dispose: () => {
      vehicles.forEach((v) => scene.remove(v.rig.root));
      peds.forEach((p) => scene.remove(p.rig.root));
    },
  };
}
