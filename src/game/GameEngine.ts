import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BuildingCollider,
  CITIES,
  CityId,
  LANDMARKS,
  WORLD_HALF_SIZE,
  getRegionAt,
  groundHeightAt,
  isWaterAt,
} from '../world/goaMapData';
import { createGoaTextures } from '../world/textures';
import { buildTerrainAndRoads } from '../world/terrain';
import { buildGoaCities } from '../world/cities';
import { buildGoaVegetation } from '../world/vegetation';
import { buildGoaShowrooms, ShowroomZone } from '../world/showrooms';
import { buildGoaProperties, PropertyZone } from '../world/properties';
import { createWeatherAndSky, WeatherMode } from '../world/weatherAndSky';
import {
  HumanoidRig,
  PoliceVehicleRig,
  VEHICLE_SPECS,
  animateHumanoid,
  createHumanoidCharacter,
  createPoliceCarModel,
  updateHumanoidAppearance,
} from '../world/models';
import { createWeaponModel } from '../world/weaponModels';
import { getSharedSurfaceMaps } from '../world/surfaceMaterials';
import { createTrafficAndPeds, WorldVehicle } from '../world/trafficAndPeds';
import {
  MissionDef,
  OwnedVehicleRecord,
  PLAYER_STARTER_HOUSE,
  WEAPON_CATALOG,
  WeaponId,
} from './economyData';

export interface ActiveMissionSnapshot {
  id: string;
  title: string;
  checkpointLabel: string;
  checkpointIndex: number;
  totalCheckpoints: number;
  timeLeftSec: number;
  distanceMeters: number;
}

export interface NearPropertySnapshot extends PropertyZone {
  isOwned: boolean;
}

export interface HudStateSnapshot {
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  cameraYaw: number;
  regionName: string;
  regionSubtitle: string;
  cityId: CityId | 'countryside' | 'ocean';
  speedKmh: number;
  inVehicle: boolean;
  vehicleLabel: string | null;
  nearbyVehicleLabel: string | null;
  doorsOpen: boolean;
  canOpenDoors: boolean;
  nearShowroom: ShowroomZone | null;
  nearProperty: NearPropertySnapshot | null;
  equippedWeapon: WeaponId | null;
  playerHp: number;
  wantedLevel: number;
  isWasted: boolean;
  activeMission: ActiveMissionSnapshot | null;
  discoveredLandmarks: string[];
  newlyDiscoveredLandmark: string | null;
  combatFeed: string | null;
  timeOfDay: number;
  weather: WeatherMode;
  fps: number;
}

export interface TouchInputState {
  moveX: number;
  moveY: number;
  sprint: boolean;
  jump: boolean;
  brake: boolean;
}

export interface EngineCallbacks {
  onHudUpdate: (snap: HudStateSnapshot) => void;
  onLandmarkBonus?: (landmarkId: string, landmarkName: string) => void;
  onMissionComplete?: (mission: MissionDef, timeBonusSec: number) => void;
  onMissionFail?: (mission: MissionDef, reason: string) => void;
  onOwnedVehicleMoved?: (uid: string, x: number, z: number, yaw: number) => void;
  onStreetCashEarned?: (amount: number, label: string) => void;
  onSaveGame?: (x: number, z: number, yaw: number, safehouseName: string) => void;
  onPlayerWasted?: () => void;
}

export class GoaGameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;

  private clock = new THREE.Clock();
  private textures: ReturnType<typeof createGoaTextures>;
  private terrainSys: ReturnType<typeof buildTerrainAndRoads>;
  private citiesSys: ReturnType<typeof buildGoaCities>;
  private showroomsSys: ReturnType<typeof buildGoaShowrooms>;
  private propertiesSys: ReturnType<typeof buildGoaProperties>;
  private vegSys: ReturnType<typeof buildGoaVegetation>;
  private weatherSys: ReturnType<typeof createWeatherAndSky>;
  private trafficSys: ReturnType<typeof createTrafficAndPeds>;

  private colliders: BuildingCollider[] = [];
  private playerRig = createHumanoidCharacter('#0ea5e9', '#1e293b', '#c6865c', true, true);
  private playerPos = new THREE.Vector3(-440, 3.2, 162);
  private playerVel = new THREE.Vector3();
  private playerYaw = Math.PI;
  private playerOnGround = true;
  private walkPhase = 0;

  private activeVehicle: WorldVehicle | null = null;
  private nearbyVehicle: WorldVehicle | null = null;
  private nearShowroom: ShowroomZone | null = null;
  private ownedPropertyIds: string[] = [];
  private nearProperty: NearPropertySnapshot | null = null;

  // Combat, Weapons, Wanted Level & Police AI
  private equippedWeaponId: WeaponId | null = null;
  private equippedWeaponObj: THREE.Group | null = null;
  private aimTimer = 0;
  private lastFireMs = 0;
  private flareLight: THREE.PointLight;
  private flarePulseMesh: THREE.Mesh;
  private flarePulseLife = 0;

  private playerHp = 100;
  private isWasted = false;
  private combatCooldownTimer = 0;
  private wantedLevel = 0;
  private crimePoints = 0;
  private wantedEscapeTimer = 0;
  private combatFeed: string | null = null;
  private combatFeedTimer = 0;

  private tracers: Array<{
    mesh: THREE.Mesh;
    vel: THREE.Vector3;
    life: number;
  }> = [];

  private policeCars: Array<{
    rig: PoliceVehicleRig;
    x: number;
    y: number;
    z: number;
    yaw: number;
    speed: number;
    deployed: boolean;
  }> = [];

  private policeOfficers: Array<{
    rig: HumanoidRig;
    x: number;
    y: number;
    z: number;
    yaw: number;
    hp: number;
    walkPhase: number;
    fireCooldown: number;
  }> = [];

  // Third-person GTA camera rig
  private camYaw = 0.35;
  private camPitch = 0.28;
  private camDist = 7.2;
  private camCurrentPos = new THREE.Vector3(-440, 8, 170);
  private camTargetPos = new THREE.Vector3(-440, 4, 162);
  private isDraggingCam = false;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private pointerDownBtn = -1;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Controls & State
  private keys: Record<string, boolean> = {};
  public touchInput: TouchInputState = { moveX: 0, moveY: 0, sprint: false, jump: false, brake: false };
  private isPlaying = false;
  private timeOfDay = 15.6;
  private autoCycleTime = true;
  private weather: WeatherMode = 'clear';
  private discoveredLandmarks = new Set<string>();
  private newlyDiscoveredLandmark: string | null = null;
  private newlyDiscoveredTimer = 0;
  private gpsWaypoint: { x: number; z: number; label: string } | null = null;
  private gpsBeacon: THREE.Group;

  // Active Mission State
  private activeMission: MissionDef | null = null;
  private missionCheckpointIdx = 0;
  private missionTimeLeft = 0;
  private missionBeacon: THREE.Group;

  // Ambient Web Audio
  private audioEnabled = false;
  private audioCtx: AudioContext | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;

  private callbacks: EngineCallbacks;
  private hudTimer = 0;
  private fpsFrames = 0;
  private fpsAccum = 0;
  private currentFps = 60;

  private _v1 = new THREE.Vector3();
  private _v2 = new THREE.Vector3();

  constructor(
    container: HTMLElement,
    callbacks: EngineCallbacks,
    lowQualityOverride = false
  ) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const isLowPerf = this.isSoftwareGl || lowQualityOverride;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      62,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.35,
      2600
    );

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Build World Layers with 4K adaptive textures & wind-animated hills grass
    this.textures = createGoaTextures(this.renderer, isLowPerf);
    getSharedSurfaceMaps(!isLowPerf);
    this.terrainSys = buildTerrainAndRoads(this.textures, isLowPerf);
    this.scene.add(this.terrainSys.group);

    this.citiesSys = buildGoaCities(this.textures);
    this.scene.add(this.citiesSys.group);

    this.showroomsSys = buildGoaShowrooms();
    this.scene.add(this.showroomsSys.group);

    this.propertiesSys = buildGoaProperties(this.textures);
    this.scene.add(this.propertiesSys.group);

    this.colliders = [
      ...this.citiesSys.colliders,
      ...this.showroomsSys.colliders,
      ...this.propertiesSys.colliders,
    ];

    this.vegSys = buildGoaVegetation(this.colliders, isLowPerf);
    this.scene.add(this.vegSys.group);

    this.weatherSys = createWeatherAndSky(this.scene, this.isSoftwareGl);
    this.trafficSys = createTrafficAndPeds(this.scene, isLowPerf);

    // Add Player Rig
    this.playerPos.y = groundHeightAt(this.playerPos.x, this.playerPos.z, true);
    this.playerRig.root.position.copy(this.playerPos);
    this.scene.add(this.playerRig.root);

    // Arcade Signal Flash Light & Pulse Orb (non-graphic weapon preview)
    this.flareLight = new THREE.PointLight(0xfbbf24, 0, 18);
    this.scene.add(this.flareLight);
    this.flarePulseMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 })
    );
    this.flarePulseMesh.visible = false;
    this.scene.add(this.flarePulseMesh);

    // GPS Waypoint Pillar Beacon
    this.gpsBeacon = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 140, 12, 1, true), beamMat);
    beam.position.y = 70;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.6, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.4;
    this.gpsBeacon.add(beam, ring);
    this.gpsBeacon.visible = false;
    this.scene.add(this.gpsBeacon);

    // Mission Checkpoint Beacon (Emerald Cyan)
    this.missionBeacon = new THREE.Group();
    const mBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(3.5, 4.5, 160, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    mBeam.position.y = 80;
    const mRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.8, 28),
      new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide })
    );
    mRing.rotation.x = -Math.PI / 2;
    mRing.position.y = 0.5;
    this.missionBeacon.add(mBeam, mRing);
    this.missionBeacon.visible = false;
    this.scene.add(this.missionBeacon);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.emitHud();
    this.startLoop();
  }

  public setPlaying(playing: boolean) {
    this.isPlaying = playing;
    if (playing) {
      this.camDist = this.activeVehicle ? 10.5 : 6.4;
    }
  }

  public setTimeOfDay(hours: number) {
    this.timeOfDay = ((hours % 24) + 24) % 24;
  }

  public setAutoCycleTime(auto: boolean) {
    this.autoCycleTime = auto;
  }

  public setWeather(w: WeatherMode) {
    this.weather = w;
  }

  public setDiscoveredLandmarks(ids: string[]) {
    ids.forEach((id) => this.discoveredLandmarks.add(id));
  }

  public setOwnedProperties(ids: string[]) {
    this.ownedPropertyIds = [...ids];
  }

  public saveAtSafehouse(): { ok: boolean; safehouseName: string } {
    if (!this.nearProperty || !this.nearProperty.isOwned) {
      return { ok: false, safehouseName: '' };
    }
    this.playerHp = 100;
    this.isWasted = false;
    this.wantedLevel = 0;
    this.crimePoints = 0;
    this.wantedEscapeTimer = 0;
    this.clearPoliceForces();
    this.setCombatFeed(`Game Saved at ${this.nearProperty.name} · Wanted Cleared & HP 100%`);
    this.callbacks.onSaveGame?.(
      this.playerPos.x,
      this.playerPos.z,
      this.playerYaw,
      this.nearProperty.name
    );
    this.emitHud();
    return { ok: true, safehouseName: this.nearProperty.name };
  }

  public respawnAfterWasted() {
    this.clearPoliceForces();
    this.playerHp = 100;
    this.isWasted = false;
    this.wantedLevel = 0;
    this.crimePoints = 0;
    this.wantedEscapeTimer = 0;
    this.playerRig.root.rotation.set(0, PLAYER_STARTER_HOUSE.yaw, 0);
    this.teleportTo(PLAYER_STARTER_HOUSE.x, PLAYER_STARTER_HOUSE.z, PLAYER_STARTER_HOUSE.yaw);
    this.setCombatFeed('Discharged from Goa Clinic · Respawned at Home');
    this.emitHud();
  }

  public applyAppearance(shirtHex: string, pantsHex: string, hasSunglasses: boolean) {
    updateHumanoidAppearance(this.playerRig, shirtHex, pantsHex, hasSunglasses);
  }

  public equipWeapon(weaponId: WeaponId | null) {
    if (this.equippedWeaponObj) {
      this.playerRig.rightHandMount.remove(this.equippedWeaponObj);
      this.equippedWeaponObj = null;
    }
    this.equippedWeaponId = weaponId;
    if (weaponId) {
      const rig = createWeaponModel(weaponId);
      rig.root.rotation.set(Math.PI * 0.48, 0, 0);
      this.playerRig.rightHandMount.add(rig.root);
      this.equippedWeaponObj = rig.root;
    }
  }

  public triggerArcadePulse() {
    this.fireEquippedWeapon();
  }

  private setCombatFeed(msg: string) {
    this.combatFeed = msg;
    this.combatFeedTimer = 3.2;
  }

  private addCrimeHeat(amount: number) {
    this.crimePoints = Math.min(12, this.crimePoints + amount);
    this.wantedEscapeTimer = 18;
    const prevWanted = this.wantedLevel;
    if (this.crimePoints >= 10) this.wantedLevel = 5;
    else if (this.crimePoints >= 7) this.wantedLevel = 4;
    else if (this.crimePoints >= 4.5) this.wantedLevel = 3;
    else if (this.crimePoints >= 2.2) this.wantedLevel = 2;
    else if (this.crimePoints >= 0.9) this.wantedLevel = 1;
    if (this.wantedLevel > prevWanted) {
      this.setCombatFeed(`WANTED LEVEL ${this.wantedLevel} STAR${this.wantedLevel > 1 ? 'S' : ''} · GOA POLICE DISPATCHED`);
    }
  }

  private clearPoliceForces() {
    for (const pc of this.policeCars) {
      this.scene.remove(pc.rig.root);
    }
    this.policeCars = [];
    for (const po of this.policeOfficers) {
      this.scene.remove(po.rig.root);
    }
    this.policeOfficers = [];
  }

  private spawnTracerBeam(
    ox: number,
    oy: number,
    oz: number,
    dx: number,
    dy: number,
    dz: number,
    colorHex: number,
    speed = 135,
    life = 0.55
  ) {
    const geo = new THREE.CylinderGeometry(0.032, 0.032, 1.5, 6);
    geo.rotateX(Math.PI * 0.5);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(ox, oy, oz);
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    mesh.lookAt(ox + dir.x * 10, oy + dir.y * 10, oz + dir.z * 10);
    this.scene.add(mesh);
    this.tracers.push({
      mesh,
      vel: dir.multiplyScalar(speed),
      life,
    });
  }

  private playGunshotSound(isShotgun: boolean) {
    if (!this.audioEnabled || !this.audioCtx) return;
    try {
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const dur = isShotgun ? 0.22 : 0.12;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        const env = Math.pow(1 - i / bufSize, isShotgun ? 1.8 : 2.6);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isShotgun ? 1100 : 1900, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(isShotgun ? 0.26 : 0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } catch {
      // Ignore audio errors gracefully
    }
  }

  public fireEquippedWeapon() {
    if (!this.isPlaying || this.isWasted || !this.equippedWeaponId || this.activeVehicle) return;
    const weapon = WEAPON_CATALOG.find((w) => w.id === this.equippedWeaponId);
    if (!weapon) return;

    const nowMs = performance.now();
    if (nowMs - this.lastFireMs < weapon.fireCooldownMs) return;
    this.lastFireMs = nowMs;

    // Snap character aim toward camera forward direction so shots match player view
    this.playerYaw = Math.atan2(-Math.sin(this.camYaw), -Math.cos(this.camYaw));
    this.playerRig.root.rotation.set(0, this.playerYaw, 0);
    this.aimTimer = 0.65;

    const fwdX = Math.sin(this.playerYaw);
    const fwdZ = Math.cos(this.playerYaw);
    const muzzleX = this.playerPos.x + fwdX * 1.15;
    const muzzleY = this.playerPos.y + 1.42;
    const muzzleZ = this.playerPos.z + fwdZ * 1.15;

    this.flareLight.position.set(muzzleX, muzzleY, muzzleZ);
    this.flareLight.intensity = 7.5;
    this.flarePulseMesh.position.set(muzzleX, muzzleY, muzzleZ);
    this.flarePulseMesh.visible = true;
    this.flarePulseLife = 0.16;

    this.playGunshotSound(weapon.id === 'coast_shotgun' || weapon.id === 'flare_launcher');
    this.trafficSys.alertPedsNear(this.playerPos.x, this.playerPos.z, 40);

    const range = weapon.rangeMeters;
    const pellets = weapon.pellets;
    const tracerColor = weapon.id === 'flare_launcher' ? 0xf97316 : 0xfef08a;

    for (let p = 0; p < pellets; p++) {
      const spread = pellets > 1 ? 0.085 : 0.012;
      const yawJitter = (Math.random() - 0.5) * spread;
      const pitchJitter = (Math.random() - 0.5) * spread * 0.5 - 0.015;
      const dx = Math.sin(this.playerYaw + yawJitter);
      const dy = pitchJitter;
      const dz = Math.cos(this.playerYaw + yawJitter);

      this.spawnTracerBeam(muzzleX, muzzleY, muzzleZ, dx, dy, dz, tracerColor, 145, 0.45);

      // Ray-segment check against living NPCs and Police Officers
      let bestDist = range;
      let hitPedIdx = -1;
      let hitPoliceIdx = -1;

      for (let i = 0; i < this.trafficSys.peds.length; i++) {
        const ped = this.trafficSys.peds[i];
        if (!ped.alive) continue;
        const toX = ped.x - muzzleX;
        const toZ = ped.z - muzzleZ;
        const proj = toX * dx + toZ * dz;
        if (proj < 0.2 || proj > bestDist) continue;
        const perpSq = (toX - dx * proj) ** 2 + (toZ - dz * proj) ** 2;
        if (perpSq < 0.72 * 0.72) {
          const hitY = muzzleY + dy * proj;
          if (hitY >= ped.y - 0.2 && hitY <= ped.y + 1.95) {
            bestDist = proj;
            hitPedIdx = i;
            hitPoliceIdx = -1;
          }
        }
      }

      for (let i = 0; i < this.policeOfficers.length; i++) {
        const po = this.policeOfficers[i];
        const toX = po.x - muzzleX;
        const toZ = po.z - muzzleZ;
        const proj = toX * dx + toZ * dz;
        if (proj < 0.2 || proj > bestDist) continue;
        const perpSq = (toX - dx * proj) ** 2 + (toZ - dz * proj) ** 2;
        if (perpSq < 0.78 * 0.78) {
          const hitY = muzzleY + dy * proj;
          if (hitY >= po.y - 0.2 && hitY <= po.y + 1.95) {
            bestDist = proj;
            hitPoliceIdx = i;
            hitPedIdx = -1;
          }
        }
      }

      if (hitPedIdx >= 0) {
        const ped = this.trafficSys.peds[hitPedIdx];
        const res = this.trafficSys.damagePedestrian(ped, weapon.damage, this.playerYaw);
        if (res.killed) {
          this.callbacks.onStreetCashEarned?.(res.cashDrop, 'Street Pickup');
          this.setCombatFeed(`NPC Eliminated · +$${res.cashDrop} Cash`);
          this.addCrimeHeat(1.0);
        }
      } else if (hitPoliceIdx >= 0) {
        const po = this.policeOfficers[hitPoliceIdx];
        po.hp -= weapon.damage;
        if (po.hp <= 0) {
          this.scene.remove(po.rig.root);
          this.policeOfficers.splice(hitPoliceIdx, 1);
          this.callbacks.onStreetCashEarned?.(500, 'Police Takedown Bonus');
          this.setCombatFeed('Police Officer Down · +$500 Cash');
          this.addCrimeHeat(1.25);
        }
      }
    }
  }

  public spawnGarageVehicle(record: OwnedVehicleRecord, nearPlayer = true, autoEnter = false): WorldVehicle {
    let sx = record.parkedX ?? this.playerPos.x;
    let sz = record.parkedZ ?? this.playerPos.z;
    let syaw = record.parkedYaw ?? this.playerYaw;

    if (nearPlayer) {
      if (this.activeVehicle) this.exitVehicle();
      const angle = this.playerYaw;
      sx = this.playerPos.x + Math.sin(angle) * 5.2 + Math.cos(angle) * 1.8;
      sz = this.playerPos.z + Math.cos(angle) * 5.2 - Math.sin(angle) * 1.8;
      syaw = angle;
    }

    const v = this.trafficSys.spawnOrReplaceOwnedVehicle(record, sx, sz, syaw);
    if (autoEnter) {
      this.enterVehicle(v);
    }
    return v;
  }

  public toggleDoors() {
    const target = this.activeVehicle ?? this.nearbyVehicle;
    if (!target) return;
    if (!VEHICLE_SPECS[target.kind].hasOpeningDoors) return;
    target.doorsOpen = !target.doorsOpen;
    this.emitHud();
  }

  public startMission(mission: MissionDef) {
    this.activeMission = mission;
    this.missionCheckpointIdx = 0;
    this.missionTimeLeft = mission.timeLimitSec;
    const cp = mission.checkpoints[0];
    if (cp) {
      const y = groundHeightAt(cp.x, cp.z, true);
      this.missionBeacon.position.set(cp.x, y, cp.z);
      this.missionBeacon.visible = true;
    }
    this.emitHud();
  }

  public abortMission() {
    this.activeMission = null;
    this.missionBeacon.visible = false;
    this.emitHud();
  }

  public setGpsWaypoint(wp: { x: number; z: number; label: string } | null) {
    this.gpsWaypoint = wp;
    if (wp) {
      const y = groundHeightAt(wp.x, wp.z, true);
      this.gpsBeacon.position.set(wp.x, y, wp.z);
      this.gpsBeacon.visible = true;
    } else {
      this.gpsBeacon.visible = false;
    }
  }

  public teleportTo(x: number, z: number, yaw = 0) {
    if (this.activeVehicle) this.exitVehicle();
    const y = groundHeightAt(x, z, true);
    this.playerPos.set(x, y, z);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = yaw;
    this.camYaw = yaw;
    this.camCurrentPos.set(x - Math.sin(yaw) * 8, y + 4.5, z - Math.cos(yaw) * 8);
    this.emitHud();
  }

  public teleportToCity(cityId: CityId) {
    const city = CITIES.find((c) => c.id === cityId);
    if (!city) return;
    this.teleportTo(city.spawnPoint.x, city.spawnPoint.z, city.spawnPoint.yaw);
  }

  public toggleVehicle() {
    if (this.activeVehicle) {
      this.exitVehicle();
    } else if (this.nearbyVehicle) {
      this.enterVehicle(this.nearbyVehicle);
    }
  }

  private enterVehicle(v: WorldVehicle) {
    this.activeVehicle = v;
    v.isTraffic = false;
    v.isPlayerOccupied = true;
    const spec = VEHICLE_SPECS[v.kind];
    if (spec.hasOpeningDoors) {
      v.doorsOpen = false;
      v.doorOpenAmount = 0.85; // Smoothly closes behind player upon entry
    }
    if (spec.isTwoWheeler) {
      this.playerRig.root.visible = true;
      animateHumanoid(this.playerRig, 'ride', 0, 1);
    } else {
      this.playerRig.root.visible = false;
    }
    this.camDist = spec.kind === 'bus' ? 14.5 : spec.isTwoWheeler ? 6.5 : 9.2;
  }

  private exitVehicle() {
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    v.isPlayerOccupied = false;
    const spec = VEHICLE_SPECS[v.kind];
    if (spec.hasOpeningDoors) {
      v.doorOpenAmount = 0.85;
      v.doorsOpen = false;
    }
    if (v.ownedUid) {
      this.callbacks.onOwnedVehicleMoved?.(v.ownedUid, v.x, v.z, v.yaw);
    }
    const sideOffset = spec.width * 0.65 + 0.9;
    const ex = v.x + Math.cos(v.yaw) * sideOffset;
    const ez = v.z - Math.sin(v.yaw) * sideOffset;
    const ey = groundHeightAt(ex, ez, true);
    this.playerPos.set(ex, ey, ez);
    this.playerVel.set(0, 0, 0);
    this.playerRig.root.visible = true;
    this.playerRig.root.rotation.set(0, v.yaw, 0);
    this.activeVehicle = null;
    this.camDist = 6.4;
  }

  public toggleAudio(): boolean {
    this.audioEnabled = !this.audioEnabled;
    if (this.audioEnabled && !this.audioCtx) {
      try {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.audioCtx = new AudioCtor();
        this.engineOsc = this.audioCtx.createOscillator();
        this.engineOsc.type = 'sawtooth';
        this.engineOsc.frequency.value = 55;
        const filter = this.audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 210;
        this.engineGain = this.audioCtx.createGain();
        this.engineGain.gain.value = 0;
        this.engineOsc.connect(filter);
        filter.connect(this.engineGain);
        this.engineGain.connect(this.audioCtx.destination);
        this.engineOsc.start();
      } catch {
        this.audioEnabled = false;
      }
    } else if (this.audioCtx) {
      if (this.audioEnabled && this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      if (!this.audioEnabled && this.engineGain) {
        this.engineGain.gain.value = 0;
      }
    }
    return this.audioEnabled;
  }

  private bindEvents() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('wheel', this.handleWheel, { passive: true });
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
    dom.addEventListener('webglcontextlost', (e) => e.preventDefault());
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
    if (!this.isPlaying || this.isWasted) return;
    if (e.code === 'KeyF' || e.code === 'KeyE') {
      this.toggleVehicle();
    } else if (e.code === 'KeyQ') {
      this.fireEquippedWeapon();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (e.button === 2 && this.isPlaying && !this.isWasted && this.equippedWeaponId && !this.activeVehicle) {
      this.fireEquippedWeapon();
    }
    this.isDraggingCam = true;
    this.pointerDownX = e.clientX;
    this.pointerDownY = e.clientY;
    this.pointerDownBtn = e.button;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.isDraggingCam) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.camYaw -= dx * 0.0055;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0045, -0.05, 1.15);
  };

  private handlePointerUp = (e: PointerEvent) => {
    const moved = Math.hypot(e.clientX - this.pointerDownX, e.clientY - this.pointerDownY);
    if (
      this.isDraggingCam &&
      this.pointerDownBtn === 0 &&
      moved < 6 &&
      this.isPlaying &&
      !this.isWasted &&
      this.equippedWeaponId &&
      !this.activeVehicle
    ) {
      this.fireEquippedWeapon();
    }
    this.isDraggingCam = false;
    this.pointerDownBtn = -1;
  };

  private handleWheel = (e: WheelEvent) => {
    const minD = this.activeVehicle ? 4.2 : 2.2; // Allow close camera zoom to inspect character's face!
    const maxD = this.activeVehicle ? 20 : 13;
    this.camDist = THREE.MathUtils.clamp(this.camDist + e.deltaY * 0.006, minD, maxD);
  };

  private handleResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const rawDt = this.clock.getDelta();
      const dt = Math.min(rawDt, 0.05);

      this.update(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    this.frameId = requestAnimationFrame(tick);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private update(dt: number) {
    const elapsed = this.clock.elapsedTime;
    this.terrainSys.waterUniforms.uTime.value = elapsed;
    this.vegSys.update(elapsed);
    this.showroomsSys.update(elapsed);
    this.propertiesSys.update(elapsed, this.ownedPropertyIds);

    this.fpsFrames++;
    this.fpsAccum += Math.max(0.001, dt);
    if (this.fpsAccum >= 0.5) {
      this.currentFps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsFrames = 0;
      this.fpsAccum = 0;
    }

    if (this.autoCycleTime && this.isPlaying) {
      this.timeOfDay = (this.timeOfDay + dt * 0.045) % 24;
    }

    if (this.newlyDiscoveredTimer > 0) {
      this.newlyDiscoveredTimer -= dt;
      if (this.newlyDiscoveredTimer <= 0) {
        this.newlyDiscoveredLandmark = null;
      }
    }

    if (this.combatFeedTimer > 0) {
      this.combatFeedTimer -= dt;
      if (this.combatFeedTimer <= 0) {
        this.combatFeed = null;
      }
    }

    if (this.aimTimer > 0) this.aimTimer = Math.max(0, this.aimTimer - dt);
    if (this.flarePulseLife > 0) {
      this.flarePulseLife -= dt;
      this.flareLight.intensity = Math.max(0, (this.flarePulseLife / 0.16) * 7.5);
      if (this.flarePulseLife <= 0) {
        this.flarePulseMesh.visible = false;
      }
    }

    // Update flying bullet tracers
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const tr = this.tracers[i];
      tr.life -= dt;
      tr.mesh.position.addScaledVector(tr.vel, dt);
      if (tr.life <= 0) {
        this.scene.remove(tr.mesh);
        tr.mesh.geometry.dispose();
        (tr.mesh.material as THREE.Material).dispose();
        this.tracers.splice(i, 1);
      }
    }

    if (!this.isPlaying) {
      const orbitAng = elapsed * 0.14;
      this.camera.position.set(
        -350 + Math.cos(orbitAng) * 185,
        54 + Math.sin(elapsed * 0.3) * 8,
        40 + Math.sin(orbitAng) * 185
      );
      this.camera.lookAt(-420, 10, 90);
      this.weatherSys.update(
        dt,
        this.timeOfDay,
        this.weather,
        this.camera.position,
        this.citiesSys.nightEmissiveMaterials,
        this.terrainSys.waterUniforms
      );
      return;
    }

    if (!this.isWasted) {
      let inX =
        (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
        (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0);
      let inY =
        (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
        (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
      if (Math.abs(this.touchInput.moveX) > 0.05) inX = this.touchInput.moveX;
      if (Math.abs(this.touchInput.moveY) > 0.05) inY = this.touchInput.moveY;

      if (this.activeVehicle) {
        this.updateDriving(dt, inX, inY);
      } else {
        this.updateOnFoot(dt, inX, inY);
      }
    }

    let closest: WorldVehicle | null = null;
    let closestDist = 4.6;
    if (!this.activeVehicle && !this.isWasted) {
      for (let i = 0; i < this.trafficSys.vehicles.length; i++) {
        const v = this.trafficSys.vehicles[i];
        const d = Math.hypot(v.x - this.playerPos.x, v.z - this.playerPos.z);
        const reach = v.kind === 'bus' ? 6.2 : 4.2;
        if (d < reach && d < closestDist) {
          closestDist = d;
          closest = v;
        }
      }
    }
    this.nearbyVehicle = closest;

    // Check nearby Showroom zone
    this.nearShowroom = null;
    for (const sr of this.showroomsSys.showroomZones) {
      if (Math.hypot(this.playerPos.x - sr.x, this.playerPos.z - sr.z) <= sr.radius) {
        this.nearShowroom = sr;
        break;
      }
    }

    // Check nearby Property / Safehouse Save Beacon
    this.nearProperty = null;
    for (const pz of this.propertiesSys.propertyZones) {
      if (Math.hypot(this.playerPos.x - pz.x, this.playerPos.z - pz.z) <= pz.radius) {
        this.nearProperty = {
          ...pz,
          isOwned: pz.isStarterHome || this.ownedPropertyIds.includes(pz.id),
        };
        break;
      }
    }

    // Passive slight HP recovery out of combat
    if (!this.isWasted) {
      if (this.combatCooldownTimer > 0) {
        this.combatCooldownTimer -= dt;
      } else if (this.playerHp < 55) {
        this.playerHp = Math.min(55, this.playerHp + dt * 3.5);
      }
    }

    this.updatePoliceAndWanted(dt, elapsed);

    const isNight = this.timeOfDay < 6.2 || this.timeOfDay > 18.4;
    this.trafficSys.update(dt, this.playerPos, isNight, this.activeVehicle);

    this.updateCamera(dt);

    this.weatherSys.update(
      dt,
      this.timeOfDay,
      this.weather,
      this.camera.position,
      this.citiesSys.nightEmissiveMaterials,
      this.terrainSys.waterUniforms
    );

    // Check Landmark Discovery & $10,000 bonus callback
    for (let i = 0; i < LANDMARKS.length; i++) {
      const lm = LANDMARKS[i];
      if (!this.discoveredLandmarks.has(lm.id)) {
        if (Math.hypot(this.playerPos.x - lm.x, this.playerPos.z - lm.z) < lm.radius) {
          this.discoveredLandmarks.add(lm.id);
          this.newlyDiscoveredLandmark = lm.name;
          this.newlyDiscoveredTimer = 4.2;
          this.callbacks.onLandmarkBonus?.(lm.id, lm.name);
        }
      }
    }

    // Active Mission Loop
    if (this.activeMission) {
      this.missionBeacon.rotation.y += dt * 1.8;
      this.missionTimeLeft -= dt;
      const cp = this.activeMission.checkpoints[this.missionCheckpointIdx];
      if (cp) {
        const dist = Math.hypot(this.playerPos.x - cp.x, this.playerPos.z - cp.z);
        if (dist < 22) {
          this.missionCheckpointIdx++;
          if (this.missionCheckpointIdx >= this.activeMission.checkpoints.length) {
            const finished = this.activeMission;
            const bonusSec = Math.max(0, Math.round(this.missionTimeLeft));
            this.activeMission = null;
            this.missionBeacon.visible = false;
            this.callbacks.onMissionComplete?.(finished, bonusSec);
          } else {
            const nextCp = this.activeMission.checkpoints[this.missionCheckpointIdx];
            const y = groundHeightAt(nextCp.x, nextCp.z, true);
            this.missionBeacon.position.set(nextCp.x, y, nextCp.z);
          }
        }
      }
      if (this.activeMission && this.missionTimeLeft <= 0) {
        const failed = this.activeMission;
        this.activeMission = null;
        this.missionBeacon.visible = false;
        this.callbacks.onMissionFail?.(failed, 'Time expired');
      }
    }

    if (this.gpsWaypoint) {
      this.gpsBeacon.rotation.y += dt * 1.4;
      if (Math.hypot(this.playerPos.x - this.gpsWaypoint.x, this.playerPos.z - this.gpsWaypoint.z) < 28) {
        this.setGpsWaypoint(null);
      }
    }

    if (this.audioEnabled && this.engineGain && this.engineOsc && this.audioCtx) {
      if (this.activeVehicle) {
        const spdRatio = Math.abs(this.activeVehicle.speed) / VEHICLE_SPECS[this.activeVehicle.kind].maxSpeed;
        this.engineOsc.frequency.setTargetAtTime(48 + spdRatio * 95, this.audioCtx.currentTime, 0.08);
        this.engineGain.gain.setTargetAtTime(0.035 + spdRatio * 0.045, this.audioCtx.currentTime, 0.08);
      } else {
        this.engineGain.gain.setTargetAtTime(0, this.audioCtx.currentTime, 0.1);
      }
    }

    this.hudTimer += dt;
    if (this.hudTimer >= 0.066) {
      this.hudTimer = 0;
      this.emitHud();
    }
  }

  private updateOnFoot(dt: number, inX: number, inY: number) {
    const sprint = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.touchInput.sprint);
    const jump = !!(this.keys['Space'] || this.touchInput.jump);

    const water = isWaterAt(this.playerPos.x, this.playerPos.z);
    const inShallowWater = water.inWater && this.playerPos.y < 0.25;
    const baseSpeed = sprint ? 11.4 : 5.9;
    const moveSpeed = inShallowWater ? baseSpeed * 0.54 : baseSpeed;

    const mag = Math.min(1, Math.hypot(inX, inY));
    if (mag > 0.06) {
      const camForwardX = -Math.sin(this.camYaw);
      const camForwardZ = -Math.cos(this.camYaw);
      const camRightX = Math.cos(this.camYaw);
      const camRightZ = -Math.sin(this.camYaw);

      const moveDirX = camForwardX * inY + camRightX * inX;
      const moveDirZ = camForwardZ * inY + camRightZ * inX;
      const dirLen = Math.hypot(moveDirX, moveDirZ) || 1;
      const nx = moveDirX / dirLen;
      const nz = moveDirZ / dirLen;

      this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, nx * moveSpeed * mag, 12, dt);
      this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, nz * moveSpeed * mag, 12, dt);

      const targetYaw = Math.atan2(nx, nz);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * Math.min(1, dt * 12);
    } else {
      this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, 0, 14, dt);
      this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, 0, 14, dt);
    }

    if (jump && this.playerOnGround) {
      this.playerVel.y = 7.4;
      this.playerOnGround = false;
    }

    this.playerVel.y -= 19.6 * dt;

    const nextX = THREE.MathUtils.clamp(this.playerPos.x + this.playerVel.x * dt, -WORLD_HALF_SIZE, WORLD_HALF_SIZE);
    const nextZ = THREE.MathUtils.clamp(this.playerPos.z + this.playerVel.z * dt, -WORLD_HALF_SIZE, WORLD_HALF_SIZE);

    const resolved = this.resolveBuildingCollisions(nextX, nextZ, this.playerPos.y, 0.55);
    const nextWater = isWaterAt(resolved.x, resolved.z);
    if (nextWater.type === 'sea' && nextWater.depth > 1.4) {
      this.playerPos.z = resolved.z;
    } else {
      this.playerPos.x = resolved.x;
      this.playerPos.z = resolved.z;
    }

    this.playerPos.y += this.playerVel.y * dt;
    const floorY = Math.max(-0.9, groundHeightAt(this.playerPos.x, this.playerPos.z, true));
    if (this.playerPos.y <= floorY) {
      this.playerPos.y = floorY;
      this.playerVel.y = 0;
      this.playerOnGround = true;
    } else {
      this.playerOnGround = false;
    }

    const horizSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    if (this.aimTimer > 0) {
      animateHumanoid(this.playerRig, 'aim', this.walkPhase, dt);
    } else if (!this.playerOnGround) {
      animateHumanoid(this.playerRig, 'jump', this.walkPhase, dt);
    } else if (inShallowWater && this.playerPos.y < -0.15 && horizSpeed > 0.4) {
      this.walkPhase += dt * horizSpeed * 2.2;
      animateHumanoid(this.playerRig, 'swim', this.walkPhase, dt);
    } else if (horizSpeed > 0.6) {
      const isRun = horizSpeed > 7.5;
      this.walkPhase += dt * horizSpeed * (isRun ? 1.55 : 2.1);
      animateHumanoid(this.playerRig, isRun ? 'run' : 'walk', this.walkPhase, dt);
    } else {
      this.walkPhase += dt;
      animateHumanoid(this.playerRig, 'idle', this.walkPhase, dt);
    }

    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.set(0, this.playerYaw, 0);
  }

  private updateDriving(dt: number, inX: number, inY: number) {
    const v = this.activeVehicle!;
    const spec = VEHICLE_SPECS[v.kind];
    const handbrake = !!(this.keys['Space'] || this.touchInput.brake);

    if (handbrake) {
      v.speed = THREE.MathUtils.damp(v.speed, 0, 5.5, dt);
    } else if (Math.abs(inY) > 0.05) {
      const targetAccel = inY > 0 ? spec.accel * inY : spec.accel * 0.72 * inY;
      v.speed += targetAccel * dt;
      v.speed = THREE.MathUtils.clamp(v.speed, -spec.maxSpeed * 0.42, spec.maxSpeed);
    } else {
      v.speed = THREE.MathUtils.damp(v.speed, 0, 1.4, dt);
    }

    const steerTarget = -inX * 0.45;
    v.steerAngle = THREE.MathUtils.damp(v.steerAngle, steerTarget, 10, dt);
    if (Math.abs(v.speed) > 0.4) {
      const speedFactor = THREE.MathUtils.clamp(Math.abs(v.speed) / 9, 0.25, 1.0);
      const dirSign = v.speed >= 0 ? 1 : -1;
      v.yaw += -inX * spec.turnRate * speedFactor * dirSign * dt;
    }

    if (spec.isTwoWheeler) {
      const leanTarget = inX * Math.min(0.42, (Math.abs(v.speed) / spec.maxSpeed) * 0.48);
      v.leanAngle = THREE.MathUtils.damp(v.leanAngle, leanTarget, 8, dt);
    } else {
      v.leanAngle = THREE.MathUtils.damp(v.leanAngle, -inX * Math.min(0.06, Math.abs(v.speed) * 0.002), 8, dt);
    }

    const fwdX = Math.sin(v.yaw);
    const fwdZ = Math.cos(v.yaw);
    const nextX = THREE.MathUtils.clamp(v.x + fwdX * v.speed * dt, -WORLD_HALF_SIZE, WORLD_HALF_SIZE);
    const nextZ = THREE.MathUtils.clamp(v.z + fwdZ * v.speed * dt, -WORLD_HALF_SIZE, WORLD_HALF_SIZE);

    const water = isWaterAt(nextX, nextZ);
    const nextH = groundHeightAt(nextX, nextZ, true);
    if (water.inWater && nextH < 0.2) {
      v.speed *= -0.25;
    } else {
      const resolved = this.resolveBuildingCollisions(nextX, nextZ, v.y, spec.width * 0.55);
      if (Math.hypot(resolved.x - nextX, resolved.z - nextZ) > 0.02) {
        v.speed *= 0.45;
      }
      v.x = resolved.x;
      v.z = resolved.z;
    }

    v.y = groundHeightAt(v.x, v.z, true);
    const aheadY = groundHeightAt(v.x + fwdX * 2.2, v.z + fwdZ * 2.2, true);
    const pitch = -Math.atan2(aheadY - v.y, 2.2);

    v.rig.root.position.set(v.x, v.y, v.z);
    v.rig.root.rotation.set(0, v.yaw, 0);
    v.rig.bodyGroup.rotation.set(THREE.MathUtils.clamp(pitch, -0.35, 0.35), 0, v.leanAngle);

    const wheelSpin = (v.speed * dt) / 0.35;
    for (let i = 0; i < v.rig.wheels.length; i++) {
      v.rig.wheels[i].rotation.x += wheelSpin;
    }
    for (let i = 0; i < v.rig.frontSteerPivots.length; i++) {
      v.rig.frontSteerPivots[i].rotation.y = v.steerAngle;
    }

    this.playerPos.set(v.x, v.y, v.z);
    this.playerYaw = v.yaw;
    if (spec.isTwoWheeler) {
      this.playerRig.root.position.set(v.x, v.y + 0.14, v.z);
      this.playerRig.root.rotation.set(0, v.yaw, v.leanAngle);
    }

    if (!this.isDraggingCam && Math.abs(v.speed) > 2.5) {
      const desiredYaw = v.yaw + Math.PI;
      let diff = desiredYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * Math.min(1, dt * 2.6);
    }

    // High-speed vehicle ramming against NPCs & Police Officers
    if (Math.abs(v.speed) > 7.5) {
      const hitRadius = spec.width * 0.6 + 0.55;
      const rSq = hitRadius * hitRadius;
      for (let i = 0; i < this.trafficSys.peds.length; i++) {
        const ped = this.trafficSys.peds[i];
        if (!ped.alive) continue;
        const dSq = (ped.x - v.x) ** 2 + (ped.z - v.z) ** 2;
        if (dSq < rSq) {
          const res = this.trafficSys.damagePedestrian(ped, 100, v.yaw);
          if (res.killed) {
            this.callbacks.onStreetCashEarned?.(res.cashDrop, 'Street Pickup');
            this.setCombatFeed(`NPC Hit · +$${res.cashDrop} Cash`);
            this.addCrimeHeat(1.0);
          }
        }
      }
      for (let i = this.policeOfficers.length - 1; i >= 0; i--) {
        const po = this.policeOfficers[i];
        const dSq = (po.x - v.x) ** 2 + (po.z - v.z) ** 2;
        if (dSq < rSq) {
          this.scene.remove(po.rig.root);
          this.policeOfficers.splice(i, 1);
          this.callbacks.onStreetCashEarned?.(500, 'Police Takedown Bonus');
          this.setCombatFeed('Police Officer Down · +$500 Cash');
          this.addCrimeHeat(1.2);
        }
      }
    }
  }

  private updatePoliceAndWanted(dt: number, elapsed: number) {
    if (this.wantedLevel <= 0 || this.isWasted) return;

    const targetCars = Math.min(4, Math.ceil(this.wantedLevel * 0.85));
    const maxOfficers = Math.min(8, this.wantedLevel * 2);

    // Spawn Goa Police Interceptor SUVs around player perimeter
    while (this.policeCars.length < targetCars) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 58 + Math.random() * 28;
      const sx = THREE.MathUtils.clamp(this.playerPos.x + Math.cos(ang) * dist, -WORLD_HALF_SIZE + 30, WORLD_HALF_SIZE - 30);
      const sz = THREE.MathUtils.clamp(this.playerPos.z + Math.sin(ang) * dist, -WORLD_HALF_SIZE + 30, WORLD_HALF_SIZE - 30);
      if (isWaterAt(sx, sz).inWater) break;
      const rig = createPoliceCarModel();
      const sy = groundHeightAt(sx, sz, true);
      const yaw = Math.atan2(this.playerPos.x - sx, this.playerPos.z - sz);
      rig.root.position.set(sx, sy, sz);
      rig.root.rotation.y = yaw;
      this.scene.add(rig.root);
      this.policeCars.push({ rig, x: sx, y: sy, z: sz, yaw, speed: 12, deployed: false });
      break; // Spawn max 1 per tick
    }

    const flashPhase = Math.floor(elapsed * 7) % 2 === 0;
    let closestPoliceDist = 9999;

    for (let i = 0; i < this.policeCars.length; i++) {
      const pc = this.policeCars[i];
      pc.rig.redLightMat.emissiveIntensity = flashPhase ? 2.8 : 0.25;
      pc.rig.blueLightMat.emissiveIntensity = flashPhase ? 0.25 : 2.8;

      const dx = this.playerPos.x - pc.x;
      const dz = this.playerPos.z - pc.z;
      const dist = Math.hypot(dx, dz);
      closestPoliceDist = Math.min(closestPoliceDist, dist);

      // Respawn far-away stuck patrol cars closer if player fled across Goa
      if (dist > 220) {
        const ang = Math.random() * Math.PI * 2;
        const nx = this.playerPos.x + Math.cos(ang) * 75;
        const nz = this.playerPos.z + Math.sin(ang) * 75;
        if (!isWaterAt(nx, nz).inWater) {
          pc.x = nx;
          pc.z = nz;
          pc.y = groundHeightAt(nx, nz, true);
          pc.deployed = false;
        }
      }

      const desiredYaw = Math.atan2(dx, dz);
      let diff = desiredYaw - pc.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      pc.yaw += diff * Math.min(1, dt * 3.2);

      const desiredSpeed = dist > 20 ? Math.min(28, 17 + this.wantedLevel * 2.2) : 0;
      pc.speed = THREE.MathUtils.damp(pc.speed, desiredSpeed, 3.6, dt);

      if (pc.speed > 0.2) {
        const nx = pc.x + Math.sin(pc.yaw) * pc.speed * dt;
        const nz = pc.z + Math.cos(pc.yaw) * pc.speed * dt;
        if (!isWaterAt(nx, nz).inWater) {
          const res = this.resolveBuildingCollisions(nx, nz, pc.y, 1.35);
          pc.x = res.x;
          pc.z = res.z;
        } else {
          pc.yaw += Math.PI * 0.45;
        }
        pc.y = groundHeightAt(pc.x, pc.z, true);
        const wRot = (pc.speed * dt) / 0.4;
        for (let w = 0; w < pc.rig.wheels.length; w++) pc.rig.wheels[w].rotation.x += wRot;
      }

      pc.rig.root.position.set(pc.x, pc.y, pc.z);
      pc.rig.root.rotation.set(0, pc.yaw, 0);

      // Deploy 2 Armed Goa Police Officers when patrol car closes in
      if (!pc.deployed && dist < 34 && this.policeOfficers.length < maxOfficers) {
        pc.deployed = true;
        for (const side of [-1, 1]) {
          if (this.policeOfficers.length >= maxOfficers) break;
          const ox = pc.x + Math.cos(pc.yaw) * side * 2.1;
          const oz = pc.z - Math.sin(pc.yaw) * side * 2.1;
          const oy = groundHeightAt(ox, oz, false);
          const rig = createHumanoidCharacter('#1e3a8a', '#0f172a', '#b97b52', false, true);
          const pistol = createWeaponModel('viper_pistol');
          pistol.root.rotation.set(Math.PI * 0.48, 0, 0);
          rig.rightHandMount.add(pistol.root);
          rig.root.position.set(ox, oy, oz);
          this.scene.add(rig.root);
          this.policeOfficers.push({
            rig,
            x: ox,
            y: oy,
            z: oz,
            yaw: desiredYaw,
            hp: 75 + this.wantedLevel * 10,
            walkPhase: 0,
            fireCooldown: 0.9 + Math.random() * 0.8,
          });
        }
      }
    }

    // Update Armed Goa Police Officers
    for (let i = 0; i < this.policeOfficers.length; i++) {
      const po = this.policeOfficers[i];
      const dx = this.playerPos.x - po.x;
      const dz = this.playerPos.z - po.z;
      const dist = Math.hypot(dx, dz);
      closestPoliceDist = Math.min(closestPoliceDist, dist);

      po.yaw = Math.atan2(dx, dz);

      if (dist > 16) {
        const chaseSpd = 6.8;
        const nx = po.x + (dx / (dist || 1)) * chaseSpd * dt;
        const nz = po.z + (dz / (dist || 1)) * chaseSpd * dt;
        const res = this.resolveBuildingCollisions(nx, nz, po.y, 0.55);
        po.x = res.x;
        po.z = res.z;
        po.y = groundHeightAt(po.x, po.z, false);
        po.walkPhase += dt * chaseSpd * 1.5;
        animateHumanoid(po.rig, 'run', po.walkPhase, dt);
      } else {
        animateHumanoid(po.rig, 'aim', po.walkPhase, dt);
      }

      po.rig.root.position.set(po.x, po.y, po.z);
      po.rig.root.rotation.set(0, po.yaw, 0);

      // Police gunfire toward player
      po.fireCooldown -= dt;
      if (dist < 42 && po.fireCooldown <= 0) {
        po.fireCooldown = Math.max(0.75, 1.65 - this.wantedLevel * 0.14);
        const dirLen = dist || 1;
        const sx = dx / dirLen;
        const sz = dz / dirLen;
        const sy = (this.playerPos.y + 1.1 - (po.y + 1.38)) / dirLen;
        this.spawnTracerBeam(po.x + sx * 0.9, po.y + 1.38, po.z + sz * 0.9, sx, sy, sz, 0xf87171, 110, 0.4);

        const hitChance = this.activeVehicle ? 0.32 : 0.62;
        if (Math.random() < hitChance) {
          const dmg = 6 + this.wantedLevel * 1.4;
          this.playerHp = Math.max(0, this.playerHp - dmg);
          this.combatCooldownTimer = 6.5;
          if (this.playerHp <= 0 && !this.isWasted) {
            this.isWasted = true;
            if (this.activeVehicle) this.exitVehicle();
            this.playerRig.root.rotation.set(-Math.PI * 0.48, this.playerYaw, 0);
            this.setCombatFeed('WASTED · Treated at Goa Medical Clinic');
            this.callbacks.onPlayerWasted?.();
          }
        }
      }
    }

    // Decay Wanted Level if player successfully evades police sight/range
    if (closestPoliceDist > 110) {
      this.wantedEscapeTimer -= dt;
      if (this.wantedEscapeTimer <= 0) {
        this.wantedLevel = Math.max(0, this.wantedLevel - 1);
        this.crimePoints = this.wantedLevel * 1.8;
        this.wantedEscapeTimer = 14;
        if (this.wantedLevel === 0) {
          this.clearPoliceForces();
          this.setCombatFeed('Wanted Level Cleared · Escaped Goa Police');
        }
      }
    } else {
      this.wantedEscapeTimer = 16;
    }
  }

  private resolveBuildingCollisions(x: number, z: number, y: number, radius: number): { x: number; z: number } {
    let rx = x;
    let rz = z;
    for (let i = 0; i < this.colliders.length; i++) {
      const c = this.colliders[i];
      if (y > c.maxY) continue;
      const closestX = THREE.MathUtils.clamp(rx, c.minX, c.maxX);
      const closestZ = THREE.MathUtils.clamp(rz, c.minZ, c.maxZ);
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        const d = Math.sqrt(dSq);
        if (d > 1e-4) {
          const push = radius - d;
          rx += (dx / d) * push;
          rz += (dz / d) * push;
        } else {
          rx += radius;
        }
      }
    }
    return { x: rx, z: rz };
  }

  private updateCamera(dt: number) {
    const focusY = this.activeVehicle
      ? this.activeVehicle.y + (this.activeVehicle.kind === 'bus' ? 2.4 : 1.35)
      : this.playerPos.y + 1.48;

    this._v1.set(this.playerPos.x, focusY, this.playerPos.z);
    this.camTargetPos.lerp(this._v1, 1 - Math.exp(-14 * dt));

    const horizDist = this.camDist * Math.cos(this.camPitch);
    const vertDist = this.camDist * Math.sin(this.camPitch);

    const desiredX = this.camTargetPos.x + Math.sin(this.camYaw) * horizDist;
    const desiredZ = this.camTargetPos.z + Math.cos(this.camYaw) * horizDist;
    let desiredY = this.camTargetPos.y + vertDist;

    const camGround = Math.max(0.6, groundHeightAt(desiredX, desiredZ, false) + 1.1);
    if (desiredY < camGround) desiredY = camGround;

    this._v2.set(desiredX, desiredY, desiredZ);
    this.camCurrentPos.lerp(this._v2, 1 - Math.exp(-12 * dt));

    const spd = this.activeVehicle ? Math.abs(this.activeVehicle.speed) : 0;
    const targetFov = 62 + Math.min(12, spd * 0.24);
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camTargetPos);
  }

  private emitHud() {
    const region = getRegionAt(this.playerPos.x, this.playerPos.z);
    const speedKmh = this.activeVehicle
      ? Math.round(Math.abs(this.activeVehicle.speed) * 3.6)
      : Math.round(Math.hypot(this.playerVel.x, this.playerVel.z) * 3.6);

    const doorVehicle = this.activeVehicle ?? this.nearbyVehicle;
    const canOpenDoors = !!doorVehicle && VEHICLE_SPECS[doorVehicle.kind].hasOpeningDoors;
    const doorsOpen = !!doorVehicle && doorVehicle.doorsOpen;

    let missionSnap: ActiveMissionSnapshot | null = null;
    if (this.activeMission) {
      const cp = this.activeMission.checkpoints[this.missionCheckpointIdx];
      missionSnap = {
        id: this.activeMission.id,
        title: this.activeMission.title,
        checkpointLabel: cp?.label ?? 'Finish',
        checkpointIndex: this.missionCheckpointIdx,
        totalCheckpoints: this.activeMission.checkpoints.length,
        timeLeftSec: Math.max(0, Math.ceil(this.missionTimeLeft)),
        distanceMeters: cp ? Math.round(Math.hypot(this.playerPos.x - cp.x, this.playerPos.z - cp.z)) : 0,
      };
    }

    this.callbacks.onHudUpdate({
      playerX: this.playerPos.x,
      playerY: this.playerPos.y,
      playerZ: this.playerPos.z,
      playerYaw: this.activeVehicle ? this.activeVehicle.yaw : this.playerYaw,
      cameraYaw: this.camYaw,
      regionName: region.name,
      regionSubtitle: region.subtitle,
      cityId: region.cityId,
      speedKmh,
      inVehicle: !!this.activeVehicle,
      vehicleLabel: this.activeVehicle ? VEHICLE_SPECS[this.activeVehicle.kind].label : null,
      nearbyVehicleLabel: this.nearbyVehicle ? VEHICLE_SPECS[this.nearbyVehicle.kind].label : null,
      doorsOpen,
      canOpenDoors,
      nearShowroom: this.nearShowroom,
      nearProperty: this.nearProperty,
      equippedWeapon: this.equippedWeaponId,
      playerHp: Math.round(this.playerHp),
      wantedLevel: this.wantedLevel,
      isWasted: this.isWasted,
      activeMission: missionSnap,
      discoveredLandmarks: Array.from(this.discoveredLandmarks),
      newlyDiscoveredLandmark: this.newlyDiscoveredLandmark,
      combatFeed: this.combatFeed,
      timeOfDay: this.timeOfDay,
      weather: this.weather,
      fps: this.currentFps,
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);

    if (this.audioCtx) {
      void this.audioCtx.close();
    }

    this.clearPoliceForces();
    for (const tr of this.tracers) {
      this.scene.remove(tr.mesh);
      tr.mesh.geometry.dispose();
      (tr.mesh.material as THREE.Material).dispose();
    }
    this.tracers = [];

    this.trafficSys.dispose();
    this.weatherSys.dispose();
    this.vegSys.dispose();
    this.propertiesSys.dispose();
    this.showroomsSys.dispose();
    this.citiesSys.dispose();
    this.terrainSys.dispose();
    this.textures.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
