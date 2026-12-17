import * as THREE from 'three';
import { WeaponId } from '../game/economyData';
import { getSharedSurfaceMaps, validateAssetMaterialsAndTextures } from './surfaceMaterials';

export interface WeaponRig {
  root: THREE.Group;
  muzzlePoint: THREE.Vector3;
}

function makeExtrudedGrip(pts: Array<[number, number]>, thickness: number, bevel = 0.005): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function createWeaponModel(id: WeaponId): WeaponRig {
  const root = new THREE.Group();
  const maps = getSharedSurfaceMaps();

  const gunmetalMat = new THREE.MeshStandardMaterial({
    map: maps.brushedMetal,
    bumpMap: maps.metalBump,
    bumpScale: 0.015,
    color: 0x94a3b8,
    roughness: 0.26,
    metalness: 0.92,
  });
  const bluedSteelMat = new THREE.MeshStandardMaterial({
    map: maps.brushedMetal,
    bumpMap: maps.metalBump,
    bumpScale: 0.014,
    color: 0x334155,
    roughness: 0.24,
    metalness: 0.9,
  });
  const polymerMat = new THREE.MeshStandardMaterial({
    map: maps.stippledPolymer,
    bumpMap: maps.metalBump,
    bumpScale: 0.008,
    color: 0x1f242c,
    roughness: 0.82,
    metalness: 0.06,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    map: maps.walnutWood,
    bumpMap: maps.metalBump,
    bumpScale: 0.005,
    roughness: 0.58,
    metalness: 0.04,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    map: maps.carbonFiber,
    bumpMap: maps.metalBump,
    bumpScale: 0.006,
    roughness: 0.34,
    metalness: 0.34,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.24,
    metalness: 0.92,
  });
  const safetyOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.36,
    metalness: 0.24,
  });
  const opticLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.5,
    roughness: 0.06,
    metalness: 0.15,
    clearcoat: 1.0,
  });

  const addPicatinnyRail = (length: number, y: number, zCenter: number, width = 0.022) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(width, 0.007, length), bluedSteelMat);
    base.position.set(0, y, zCenter);
    root.add(base);
    const teeth = Math.max(4, Math.floor(length / 0.018));
    for (let i = 0; i < teeth; i++) {
      const tz = zCenter - length * 0.45 + (i / Math.max(1, teeth - 1)) * length * 0.9;
      const lug = new THREE.Mesh(new THREE.BoxGeometry(width + 0.004, 0.005, 0.009), gunmetalMat);
      lug.position.set(0, y + 0.005, tz);
      root.add(lug);
    }
  };

  let muzzleZ = 0.25;
  let muzzleY = 0.07;

  if (id === 'viper_pistol') {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.038, 0.245), gunmetalMat);
    slide.position.set(0, 0.065, 0.06);
    // Machined slide serrations & ejection port
    for (let s = 0; s < 5; s++) {
      const ser = new THREE.Mesh(new THREE.BoxGeometry(0.039, 0.026, 0.005), bluedSteelMat);
      ser.position.set(0, 0.065, -0.042 + s * 0.011);
      root.add(ser);
    }
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.037, 0.014, 0.042), bluedSteelMat);
    port.position.set(0.002, 0.076, 0.068);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.026, 0.22), polymerMat);
    frame.position.set(0, 0.035, 0.055);
    const underRail = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.008, 0.07), bluedSteelMat);
    underRail.position.set(0, 0.021, 0.13);
    const grip = new THREE.Mesh(
      makeExtrudedGrip(
        [
          [-0.035, -0.09],
          [0.012, -0.09],
          [0.028, 0.03],
          [-0.022, 0.03],
        ],
        0.028,
        0.004
      ),
      polymerMat
    );
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.042, 12), bluedSteelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.066, 0.186);
    const sightR = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.009, 0.012), bluedSteelMat);
    sightR.position.set(0, 0.088, -0.045);
    const sightF = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.009, 0.01), brassMat);
    sightF.position.set(0, 0.088, 0.168);
    const triggerGuard = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.032, 0.05), polymerMat);
    triggerGuard.position.set(0, 0.012, 0.055);
    root.add(slide, port, frame, underRail, grip, barrel, sightR, sightF, triggerGuard);
    muzzleZ = 0.205;
    muzzleY = 0.066;
  } else if (id === 'flare_launcher') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.055, 0.18), safetyOrangeMat);
    body.position.set(0, 0.05, 0.04);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.2, 16), brassMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.072, 0.14);
    const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.02, 14), polymerMat);
    bore.rotation.x = Math.PI / 2;
    bore.position.set(0, 0.072, 0.235);
    const grip = new THREE.Mesh(
      makeExtrudedGrip(
        [
          [-0.03, -0.095],
          [0.015, -0.095],
          [0.028, 0.03],
          [-0.02, 0.03],
        ],
        0.032
      ),
      polymerMat
    );
    const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.024, 0.024), gunmetalMat);
    hammer.position.set(0, 0.082, -0.04);
    root.add(body, barrel, bore, grip, hammer);
    muzzleZ = 0.24;
    muzzleY = 0.072;
  } else if (id === 'coast_shotgun') {
    const stock = new THREE.Mesh(
      makeExtrudedGrip(
        [
          [-0.3, -0.075],
          [-0.04, -0.015],
          [-0.02, 0.055],
          [-0.3, 0.035],
        ],
        0.038,
        0.006
      ),
      walnutMat
    );
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.068, 0.22), bluedSteelMat);
    receiver.position.set(0, 0.055, 0.08);
    const eject = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.022, 0.065), gunmetalMat);
    eject.position.set(0.001, 0.062, 0.09);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.58, 14), bluedSteelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.076, 0.45);
    const heatShield = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.34, 12, 1, false, 0, Math.PI), gunmetalMat);
    heatShield.rotation.x = Math.PI / 2;
    heatShield.rotation.z = -Math.PI / 2;
    heatShield.position.set(0, 0.078, 0.36);
    const magTube = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.46, 12), gunmetalMat);
    magTube.rotation.x = Math.PI / 2;
    magTube.position.set(0, 0.044, 0.39);
    const pumpForend = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.19, 12), walnutMat);
    pumpForend.rotation.x = Math.PI / 2;
    pumpForend.position.set(0, 0.042, 0.34);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 8), brassMat);
    bead.position.set(0, 0.095, 0.72);
    root.add(stock, receiver, eject, barrel, heatShield, magTube, pumpForend, bead);
    muzzleZ = 0.74;
    muzzleY = 0.076;
  } else if (id === 'kestrel_smg') {
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.065, 0.34), polymerMat);
    upper.position.set(0, 0.06, 0.09);
    addPicatinnyRail(0.26, 0.094, 0.11);
    const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.054, 0.16), gunmetalMat);
    shroud.position.set(0, 0.062, 0.32);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 12), bluedSteelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.064, 0.43);
    const grip = new THREE.Mesh(
      makeExtrudedGrip(
        [
          [-0.03, -0.09],
          [0.01, -0.09],
          [0.025, 0.035],
          [-0.02, 0.035],
        ],
        0.03
      ),
      polymerMat
    );
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.17, 0.042), carbonMat);
    mag.position.set(0, -0.05, 0.14);
    mag.rotation.x = 0.18;
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.08, 0.2), polymerMat);
    stock.position.set(0, 0.045, -0.17);
    const redDotBody = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.034, 0.06), gunmetalMat);
    redDotBody.position.set(0, 0.116, 0.1);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12), opticLensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.118, 0.13);
    root.add(upper, shroud, barrel, grip, mag, stock, redDotBody, lens);
    muzzleZ = 0.49;
    muzzleY = 0.064;
  } else if (id === 'sahyadri_carbine') {
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.072, 0.26), bluedSteelMat);
    receiver.position.set(0, 0.055, 0.09);
    addPicatinnyRail(0.36, 0.094, 0.18);
    const handguard = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.3, 10), carbonMat);
    handguard.rotation.x = Math.PI / 2;
    handguard.position.set(0, 0.062, 0.35);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.28, 12), gunmetalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.064, 0.56);
    const stock = new THREE.Mesh(
      makeExtrudedGrip(
        [
          [-0.27, -0.05],
          [-0.03, 0.02],
          [-0.03, 0.065],
          [-0.27, 0.06],
        ],
        0.034
      ),
      polymerMat
    );
    const grip = new THREE.Mesh(
      makeExtrudedGrip(
        [
          [-0.03, -0.09],
          [0.01, -0.09],
          [0.022, 0.03],
          [-0.018, 0.03],
        ],
        0.028
      ),
      polymerMat
    );
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.16, 0.065), polymerMat);
    mag.position.set(0, -0.048, 0.15);
    mag.rotation.x = 0.14;
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.18, 14), bluedSteelMat);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.122, 0.1);
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.014, 10), brassMat);
    turret.position.set(0, 0.142, 0.1);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 12), opticLensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.122, 0.19);
    root.add(receiver, handguard, barrel, stock, grip, mag, scope, turret, lens);
    muzzleZ = 0.7;
    muzzleY = 0.064;
  } else {
    // mandovi_marksman
    const chassis = new THREE.Mesh(
      makeExtrudedGrip(
        [
          [-0.32, -0.06],
          [0.34, 0.01],
          [0.34, 0.065],
          [-0.32, 0.055],
        ],
        0.04,
        0.006
      ),
      walnutMat
    );
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.062, 0.25), bluedSteelMat);
    receiver.position.set(0, 0.068, 0.1);
    addPicatinnyRail(0.24, 0.102, 0.12);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.62, 16), gunmetalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.076, 0.52);
    const brake = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.026, 0.07), bluedSteelMat);
    brake.position.set(0, 0.076, 0.84);
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.26, 16), bluedSteelMat);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.132, 0.12);
    const turretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.016, 10), brassMat);
    turretTop.position.set(0, 0.156, 0.12);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 14), opticLensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.132, 0.25);
    for (const sx of [-0.045, 0.045]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.005, 0.16, 8), gunmetalMat);
      leg.position.set(sx, -0.04, 0.34);
      leg.rotation.z = sx > 0 ? 0.32 : -0.32;
      root.add(leg);
    }
    root.add(chassis, receiver, barrel, brake, scope, turretTop, lens);
    muzzleZ = 0.88;
    muzzleY = 0.076;
  }

  validateAssetMaterialsAndTextures(root);
  return {
    root,
    muzzlePoint: new THREE.Vector3(0, muzzleY, muzzleZ),
  };
}
