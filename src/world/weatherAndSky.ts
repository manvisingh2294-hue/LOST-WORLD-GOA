import * as THREE from 'three';

export type WeatherMode = 'clear' | 'sunset' | 'monsoon' | 'storm';

export interface WeatherAndSkyController {
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  update: (
    dt: number,
    timeOfDayHours: number,
    weather: WeatherMode,
    cameraPos: THREE.Vector3,
    nightMaterials: THREE.MeshStandardMaterial[],
    waterUniforms: { uTime: { value: number }; uSunDir: { value: THREE.Vector3 }; uStorm: { value: number } }
  ) => void;
  dispose: () => void;
}

const _skyCol = new THREE.Color();
const _fogCol = new THREE.Color();
const _sunCol = new THREE.Color();
const _daySky = new THREE.Color('#6ec6f5');
const _sunsetSky = new THREE.Color('#f97316');
const _nightSky = new THREE.Color('#091326');
const _monsoonSky = new THREE.Color('#5a6b7c');
const _stormSky = new THREE.Color('#2c3a4a');
const _hemiDaySky = new THREE.Color('#a5dcff');
const _hemiDayGround = new THREE.Color('#4d6b38');
const _hemiNightSky = new THREE.Color('#1e325c');
const _hemiNightGround = new THREE.Color('#0d1420');
const _sunNoon = new THREE.Color('#fff5e0');
const _sunGold = new THREE.Color('#ff8c42');
const _sunMoon = new THREE.Color('#7da4e0');

export function createWeatherAndSky(
  scene: THREE.Scene,
  isSoftwareGl: boolean
): WeatherAndSkyController {
  scene.background = new THREE.Color('#6ec6f5');
  scene.fog = new THREE.FogExp2('#88cbe8', 0.00048);

  const hemiLight = new THREE.HemisphereLight(0xa5dcff, 0x4d6b38, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5e0, 2.2);
  sunLight.position.set(120, 180, 80);
  sunLight.castShadow = !isSoftwareGl;
  sunLight.shadow.mapSize.width = isSoftwareGl ? 512 : 2048;
  sunLight.shadow.mapSize.height = isSoftwareGl ? 512 : 2048;
  const d = 110;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 420;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Subtle cool rim/fill light for depth
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
  rimLight.position.set(-100, 60, -120);
  scene.add(rimLight);

  // Sun sphere visual in sky
  const sunDiscGeo = new THREE.SphereGeometry(42, 16, 12);
  const sunDiscMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0, fog: false });
  const sunDisc = new THREE.Mesh(sunDiscGeo, sunDiscMat);
  scene.add(sunDisc);

  // Starfield dome for night sky
  const starCount = 450;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.45;
    const r = 2400;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 80;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe2e8f0,
    size: 8,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Monsoon 3D Rain Streaks (camera-centered volume)
  const rainCount = isSoftwareGl ? 700 : 1800;
  const rainPositions = new Float32Array(rainCount * 6);
  const rainOffsets = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainOffsets[i * 3] = (Math.random() - 0.5) * 90;
    rainOffsets[i * 3 + 1] = Math.random() * 48;
    rainOffsets[i * 3 + 2] = (Math.random() - 0.5) * 90;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0.45,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  rainLines.visible = false;
  scene.add(rainLines);

  let rainPhase = 0;
  let stormBlend = 0;

  return {
    sunLight,
    hemiLight,
    rimLight,
    update: (dt, timeHours, weather, cameraPos, nightMaterials, waterUniforms) => {
      // Sun angle: 6:00 sunrise (+X East), 12:00 zenith, 18:00 sunset (-X Arabian Sea)
      const dayAngle = ((timeHours - 6) / 24) * Math.PI * 2;
      const sunElevation = Math.sin(dayAngle);
      const sunHoriz = Math.cos(dayAngle);

      const dirX = sunHoriz;
      const dirY = sunElevation;
      const dirZ = 0.28;
      const len = Math.hypot(dirX, dirY, dirZ) || 1;
      const nx = dirX / len;
      const ny = dirY / len;
      const nz = dirZ / len;

      // Keep shadow frustum centered near camera!
      sunLight.target.position.set(cameraPos.x, 0, cameraPos.z);
      const lightElev = Math.max(0.18, Math.abs(ny));
      sunLight.position.set(
        cameraPos.x + (ny >= 0 ? nx : -nx) * 160,
        lightElev * 200,
        cameraPos.z + (ny >= 0 ? nz : -nz) * 160
      );

      sunDisc.position.set(cameraPos.x + nx * 2100, ny * 2100, cameraPos.z + nz * 2100);
      sunDisc.visible = ny > -0.06 && weather !== 'storm';

      // Sky & Light interpolation
      const daylight = THREE.MathUtils.clamp((ny + 0.08) / 0.35, 0, 1);
      const sunsetFactor = THREE.MathUtils.clamp(1 - Math.abs(ny - 0.08) / 0.25, 0, 1);

      const targetStorm = weather === 'storm' ? 1 : weather === 'monsoon' ? 0.65 : 0;
      stormBlend = THREE.MathUtils.damp(stormBlend, targetStorm, 2.5, dt);
      waterUniforms.uStorm.value = stormBlend;
      waterUniforms.uSunDir.value.set(nx, ny, nz);

      _skyCol.copy(_nightSky).lerp(_daySky, daylight).lerp(_sunsetSky, sunsetFactor * 0.68);
      if (stormBlend > 0.01) {
        const overcast = weather === 'storm' ? _stormSky : _monsoonSky;
        _skyCol.lerp(overcast, stormBlend * (0.65 + 0.25 * daylight));
      }

      if (scene.background instanceof THREE.Color) {
        scene.background.copy(_skyCol);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        _fogCol.copy(_skyCol);
        scene.fog.color.copy(_fogCol);
        scene.fog.density = THREE.MathUtils.lerp(0.00046, 0.00135, stormBlend);
      }

      _sunCol.copy(_sunMoon).lerp(_sunNoon, daylight).lerp(_sunGold, sunsetFactor * 0.75);
      sunLight.color.copy(_sunCol);
      sunLight.intensity = THREE.MathUtils.lerp(0.45, 2.25, daylight) * (1 - stormBlend * 0.52);

      hemiLight.color.copy(_hemiNightSky).lerp(_hemiDaySky, daylight);
      hemiLight.groundColor.copy(_hemiNightGround).lerp(_hemiDayGround, daylight);
      hemiLight.intensity = THREE.MathUtils.lerp(0.4, 0.9, daylight) * (1 - stormBlend * 0.25);
      rimLight.intensity = THREE.MathUtils.lerp(0.25, 0.48, daylight);

      // Stars & Night City Glow
      const nightGlow = THREE.MathUtils.clamp(1 - daylight * 1.4, 0, 1);
      starMat.opacity = nightGlow * (1 - stormBlend);
      stars.position.set(cameraPos.x, 0, cameraPos.z);

      for (let i = 0; i < nightMaterials.length; i++) {
        nightMaterials[i].emissiveIntensity = 0.12 + nightGlow * 1.35;
      }

      // Rain Particles
      const isRaining = weather === 'monsoon' || weather === 'storm';
      rainLines.visible = isRaining;
      if (isRaining) {
        const fallSpeed = weather === 'storm' ? 42 : 28;
        rainPhase = (rainPhase + dt * fallSpeed) % 48;
        const posAttr = rainGeo.attributes.position as THREE.BufferAttribute;
        const windTilt = weather === 'storm' ? 2.4 : 0.9;
        for (let i = 0; i < rainCount; i++) {
          const ox = rainOffsets[i * 3];
          const oy = ((rainOffsets[i * 3 + 1] - rainPhase + 48) % 48) - 4;
          const oz = rainOffsets[i * 3 + 2];
          const rx = cameraPos.x + ox;
          const ry = Math.max(0, cameraPos.y - 8) + oy;
          const rz = cameraPos.z + oz;
          posAttr.setXYZ(i * 2, rx, ry, rz);
          posAttr.setXYZ(i * 2 + 1, rx - windTilt * 0.25, ry - 1.5, rz - 0.15);
        }
        posAttr.needsUpdate = true;
      }
    },
    dispose: () => {
      sunDiscGeo.dispose();
      sunDiscMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      rainGeo.dispose();
      rainMat.dispose();
    },
  };
}
