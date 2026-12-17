import * as THREE from 'three';
import {
  TERRAIN_SIZE,
  WATER_LEVEL,
  ROADS,
  coastlineX,
  isWaterAt,
  rawTerrainHeightAt,
  getRoadProximity,
  RoadSegmentDef,
} from './goaMapData';
import { GoaTextures } from './textures';

export interface TerrainAndRoadsResult {
  group: THREE.Group;
  waterUniforms: { uTime: { value: number }; uSunDir: { value: THREE.Vector3 }; uStorm: { value: number } };
  dispose: () => void;
}

export function buildTerrainAndRoads(
  textures: GoaTextures,
  isSoftwareGl: boolean
): TerrainAndRoadsResult {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  // 1. Goa Continuous Terrain Mesh (5200m x 5200m, 240x240 grid -> ~21m cell)
  const segments = isSoftwareGl ? 180 : 240;
  const terrainGeo = new THREE.PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, segments, segments);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cSand = new THREE.Color('#e5c88c');
  const cWetSand = new THREE.Color('#b89a63');
  const cGrass = new THREE.Color('#3b6e34');
  const cLush = new THREE.Color('#275425');
  const cLaterite = new THREE.Color('#9c4a2d');
  const cRock = new THREE.Color('#5a544e');
  const cSeabed = new THREE.Color('#2b5856');
  const cRoadBed = new THREE.Color('#47433e');
  const tmpColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = rawTerrainHeightAt(x, z);
    pos.setY(i, y);

    const coast = coastlineX(z);
    const distCoast = x - coast;
    const water = isWaterAt(x, z);

    if (y < -0.4 || water.inWater) {
      const t = Math.min(1, Math.max(0, (y + 6) / 6));
      tmpColor.copy(cSeabed).lerp(cWetSand, t);
    } else if (distCoast < 58 && y < 3.4) {
      const t = Math.max(0, Math.min(1, (distCoast - 4) / 38));
      tmpColor.copy(cWetSand).lerp(cSand, t);
      if (distCoast > 36) {
        tmpColor.lerp(cGrass, (distCoast - 36) / 22);
      }
    } else if (y > 26) {
      const t = Math.min(1, (y - 26) / 35);
      tmpColor.copy(cLush).lerp(cRock, t * 0.65);
    } else {
      // Mix tropical Goan green grass with signature red laterite soil on slopes/elevated areas
      const latMix = Math.min(1, Math.max(0, (y - 5) / 18)) * 0.55;
      const patch = 0.5 + 0.5 * Math.sin(x * 0.012) * Math.cos(z * 0.012);
      tmpColor.copy(cGrass).lerp(cLush, patch * 0.65).lerp(cLaterite, latMix * (0.4 + 0.6 * patch));
    }

    // Darken terrain subtly beneath roads for clean roadside shoulder transition
    const prox = getRoadProximity(x, z);
    if (prox.segment && !prox.segment.isBridge && prox.dist < prox.segment.width * 1.1) {
      const blend = Math.max(0, 1 - prox.dist / (prox.segment.width * 1.1));
      tmpColor.lerp(cRoadBed, blend * 0.7);
    }

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: textures.terrainDetail,
    bumpMap: textures.terrainBump,
    bumpScale: 0.18,
    roughness: 0.9,
    metalness: 0.02,
  });

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);
  disposables.push(terrainGeo, terrainMat);

  // 2. Arabian Sea & Mandovi/Zuari Water Surface (extends to 12km horizon)
  const waterGeo = new THREE.PlaneGeometry(12000, 12000, 160, 160);
  waterGeo.rotateX(-Math.PI / 2);

  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.5, 0.7, 0.3).normalize() },
    uStorm: { value: 0 },
  };

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0c6978'),
    roughness: 0.16,
    metalness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.9,
  });

  waterMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = waterUniforms.uTime;
    shader.uniforms.uStorm = waterUniforms.uStorm;

    shader.vertexShader =
      `
      uniform float uTime;
      uniform float uStorm;
      varying vec3 vWorldPos;
      ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vec4 wp = modelMatrix * vec4(transformed, 1.0);
        float amp = mix(0.22, 0.65, uStorm);
        float wave1 = sin(wp.x * 0.045 + uTime * 1.4) * cos(wp.z * 0.038 + uTime * 1.1) * amp;
        float wave2 = sin(wp.x * 0.11 - uTime * 2.1 + wp.z * 0.08) * (amp * 0.4);
        transformed.y += wave1 + wave2;
        vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        `
      );

    shader.fragmentShader =
      `
      uniform float uTime;
      uniform float uStorm;
      varying vec3 vWorldPos;
      ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        float ripple = sin(vWorldPos.x * 0.18 + uTime * 2.2) * cos(vWorldPos.z * 0.16 - uTime * 1.7);
        vec3 shallowTint = vec3(0.08, 0.48, 0.52);
        vec3 deepTint = vec3(0.02, 0.18, 0.28);
        float coastApprox = clamp((vWorldPos.x + 1500.0) / 800.0, 0.0, 1.0);
        vec3 seaCol = mix(deepTint, shallowTint, coastApprox);
        seaCol += vec3(0.04, 0.08, 0.09) * max(0.0, ripple);
        seaCol = mix(seaCol, vec3(0.06, 0.16, 0.21), uStorm * 0.55);
        diffuseColor.rgb = seaCol;
        `
      );
  };

  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = WATER_LEVEL;
  waterMesh.receiveShadow = true;
  group.add(waterMesh);
  disposables.push(waterGeo, waterMat);

  // 3. Roads, Bridges, Flyovers & Stay Cables
  const highwayMat = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.06,
    roughness: 0.78,
    metalness: 0.06,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const streetMat = new THREE.MeshStandardMaterial({
    map: textures.streetAsphalt,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.05,
    roughness: 0.82,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.bridgeConcrete,
    color: 0xcbd5e1,
    roughness: 0.78,
    metalness: 0.08,
  });
  const pylonMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.55,
    metalness: 0.15,
  });
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.3,
    metalness: 0.8,
  });
  disposables.push(highwayMat, streetMat, concreteMat, pylonMat, cableMat);

  for (const road of ROADS) {
    const roadMesh = buildRoadRibbon(road, highwayMat, streetMat, concreteMat, pylonMat, cableMat, disposables);
    group.add(roadMesh);
  }

  return {
    group,
    waterUniforms,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

function buildRoadRibbon(
  road: RoadSegmentDef,
  highwayMat: THREE.Material,
  streetMat: THREE.Material,
  concreteMat: THREE.Material,
  pylonMat: THREE.Material,
  cableMat: THREE.Material,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const rGroup = new THREE.Group();
  const isBridge = road.type === 'bridge';
  const halfW = road.width * 0.5;

  // Subdivide road points smoothly every ~18m so it hugs terrain or arcs smoothly over bridges
  const samples: Array<{ x: number; y: number; z: number; tx: number; tz: number }> = [];
  for (let i = 0; i < road.points.length - 1; i++) {
    const a = road.points[i];
    const b = road.points[i + 1];
    const segLen = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.max(2, Math.ceil(segLen / 18));
    const tx = (b.x - a.x) / segLen;
    const tz = (b.z - a.z) / segLen;

    for (let s = 0; s < (i === road.points.length - 2 ? steps + 1 : steps); s++) {
      const t = s / steps;
      const x = a.x + (b.x - a.x) * t;
      const z = a.z + (b.z - a.z) * t;
      let y: number;
      if (isBridge) {
        const ya = a.bridgeY ?? 0;
        const yb = b.bridgeY ?? 0;
        y = 3.2 + ya + (yb - ya) * t + 0.14;
      } else {
        y = rawTerrainHeightAt(x, z) + 0.18;
      }
      samples.push({ x, y, z, tx, tz });
    }
  }

  if (samples.length < 2) return rGroup;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let accumDist = 0;

  for (let i = 0; i < samples.length; i++) {
    const cur = samples[i];
    if (i > 0) {
      accumDist += Math.hypot(cur.x - samples[i - 1].x, cur.z - samples[i - 1].z);
    }
    // Average tangent with next sample for smooth corners
    let tx = cur.tx;
    let tz = cur.tz;
    if (i > 0 && i < samples.length - 1) {
      tx = (samples[i - 1].tx + cur.tx) * 0.5;
      tz = (samples[i - 1].tz + cur.tz) * 0.5;
      const len = Math.hypot(tx, tz) || 1;
      tx /= len;
      tz /= len;
    }
    const nx = -tz;
    const nz = tx;

    positions.push(cur.x - nx * halfW, cur.y, cur.z - nz * halfW);
    positions.push(cur.x + nx * halfW, cur.y, cur.z + nz * halfW);
    normals.push(0, 1, 0, 0, 1, 0);
    const vCoord = accumDist / 16;
    uvs.push(0, vCoord, 1, vCoord);

    if (i < samples.length - 1) {
      const base = i * 2;
      indices.push(base, base + 2, base + 1);
      indices.push(base + 1, base + 2, base + 3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = road.type === 'street' ? streetMat : highwayMat;
  const ribbonMesh = new THREE.Mesh(geo, mat);
  ribbonMesh.receiveShadow = true;
  rGroup.add(ribbonMesh);
  disposables.push(geo);

  // If bridge: add concrete underside deck, safety barriers, river piers, and cable-stayed pylons!
  if (isBridge) {
    const deckGroup = buildBridgeStructure(samples, halfW, concreteMat, pylonMat, cableMat, road.id, disposables);
    rGroup.add(deckGroup);
  }

  return rGroup;
}

function buildBridgeStructure(
  samples: Array<{ x: number; y: number; z: number; tx: number; tz: number }>,
  halfW: number,
  concreteMat: THREE.Material,
  pylonMat: THREE.Material,
  cableMat: THREE.Material,
  roadId: string,
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const bGroup = new THREE.Group();
  const isCableStayed = roadId === 'atal_setu_bridge' || roadId === 'zuari_bridge';

  // Concrete deck segments + barriers
  const segGeo = new THREE.BoxGeometry(halfW * 2 + 1.6, 1.4, 19);
  const barrierGeo = new THREE.BoxGeometry(0.55, 1.1, 19);
  const pierGeo = new THREE.CylinderGeometry(1.6, 2.0, 28, 10);
  disposables.push(segGeo, barrierGeo, pierGeo);

  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i];
    const b = samples[i + 1];
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const mz = (a.z + b.z) * 0.5;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const yaw = Math.atan2(dx, dz);
    const pitch = -Math.atan2(dy, Math.hypot(dx, dz));

    const deck = new THREE.Mesh(segGeo, concreteMat);
    deck.position.set(mx, my - 0.8, mz);
    deck.rotation.set(pitch, yaw, 0, 'YXZ');
    deck.castShadow = true;
    deck.receiveShadow = true;
    bGroup.add(deck);

    // Side guardrails
    const nx = -a.tz;
    const nz = a.tx;
    for (const side of [-1, 1]) {
      const bar = new THREE.Mesh(barrierGeo, concreteMat);
      bar.position.set(mx + nx * (halfW + 0.35) * side, my + 0.45, mz + nz * (halfW + 0.35) * side);
      bar.rotation.set(pitch, yaw, 0, 'YXZ');
      bGroup.add(bar);
    }

    // River piers every 3 segments
    if (i % 3 === 1 && my > 4.5) {
      for (const side of [-0.6, 0.6]) {
        const pier = new THREE.Mesh(pierGeo, concreteMat);
        pier.position.set(mx + nx * halfW * side, my - 15, mz + nz * halfW * side);
        bGroup.add(pier);
      }
    }
  }

  // Iconic twin cable-stayed pylons & stay cables for Atal Setu & Zuari Bridges
  if (isCableStayed && samples.length > 10) {
    const pylonIndices = [Math.floor(samples.length * 0.36), Math.floor(samples.length * 0.64)];
    const legGeo = new THREE.BoxGeometry(2.2, 54, 2.6);
    const crossGeo = new THREE.BoxGeometry(halfW * 2 + 4, 2.6, 2.8);
    const cableGeo = new THREE.CylinderGeometry(0.1, 0.1, 1, 5);
    disposables.push(legGeo, crossGeo, cableGeo);

    for (const idx of pylonIndices) {
      const s = samples[idx];
      const nx = -s.tz;
      const nz = s.tx;
      const yaw = Math.atan2(s.tx, s.tz);

      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(legGeo, pylonMat);
        leg.position.set(s.x + nx * (halfW + 1.4) * side, s.y + 18, s.z + nz * (halfW + 1.4) * side);
        leg.rotation.y = yaw;
        leg.castShadow = true;
        bGroup.add(leg);
      }

      const cross1 = new THREE.Mesh(crossGeo, pylonMat);
      cross1.position.set(s.x, s.y + 38, s.z);
      cross1.rotation.y = yaw;
      bGroup.add(cross1);

      const cross2 = new THREE.Mesh(crossGeo, pylonMat);
      cross2.position.set(s.x, s.y + 22, s.z);
      cross2.rotation.y = yaw;
      bGroup.add(cross2);

      // Stay cables anchoring to deck
      const topY = s.y + 42;
      for (const offset of [-5, -3, -2, 2, 3, 5]) {
        const targetIdx = Math.max(0, Math.min(samples.length - 1, idx + offset));
        const ts = samples[targetIdx];
        for (const side of [-1, 1]) {
          const start = new THREE.Vector3(s.x + nx * (halfW + 1.2) * side, topY, s.z + nz * (halfW + 1.2) * side);
          const end = new THREE.Vector3(ts.x + nx * halfW * side, ts.y + 0.6, ts.z + nz * halfW * side);
          const len = start.distanceTo(end);
          const cable = new THREE.Mesh(cableGeo, cableMat);
          cable.position.copy(start).lerp(end, 0.5);
          cable.scale.set(1, len, 1);
          cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
          bGroup.add(cable);
        }
      }
    }
  }

  return bGroup;
}
