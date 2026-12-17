import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { VehicleKind, WeaponId } from '../game/economyData';
import { VEHICLE_SPECS, createVehicleModel } from '../world/models';
import { createWeaponModel } from '../world/weaponModels';

interface StudioModelPreviewProps {
  mode: 'vehicle' | 'weapon';
  vehicleKind?: VehicleKind;
  vehicleColor?: string;
  weaponId?: WeaponId;
  openDoors?: boolean;
  heightClass?: string;
}

export const StudioModelPreview: React.FC<StudioModelPreviewProps> = ({
  mode,
  vehicleKind = 'aventador',
  vehicleColor,
  weaponId = 'viper_pistol',
  openDoors = false,
  heightClass = 'h-56',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const doorStateRef = useRef(openDoors);
  doorStateRef.current = openDoors;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth || 380;
    const h = container.clientHeight || 220;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.05, 50);

    // 3-point warm/cool studio rig
    const key = new THREE.DirectionalLight(0xfff4e0, 2.2);
    key.position.set(4, 6, 5);
    const hemi = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 0.9);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rim.position.set(-4, 3, -4);
    scene.add(key, hemi, rim);

    const pivot = new THREE.Group();
    scene.add(pivot);

    let vehicleRig: ReturnType<typeof createVehicleModel> | null = null;

    if (mode === 'vehicle') {
      vehicleRig = createVehicleModel(vehicleKind, vehicleColor);
      pivot.add(vehicleRig.root);
      const spec = VEHICLE_SPECS[vehicleKind];
      const dist = spec.kind === 'bus' ? 10.5 : spec.isTwoWheeler ? 3.2 : 5.4;
      camera.position.set(dist * 0.72, dist * 0.34, dist * 0.72);
      camera.lookAt(0, spec.isTwoWheeler ? 0.55 : 0.72, 0);
    } else {
      const wep = createWeaponModel(weaponId);
      // Center bounding box on pivot
      const box = new THREE.Box3().setFromObject(wep.root);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);
      wep.root.position.sub(center);
      pivot.add(wep.root);
      const maxDim = Math.max(size.x, size.y, size.z, 0.3);
      camera.position.set(maxDim * 1.35, maxDim * 0.42, maxDim * 0.9);
      camera.lookAt(0, 0, 0);
    }

    let frameId = 0;
    let disposed = false;
    let doorAmt = 0;
    let last = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      pivot.rotation.y += dt * 0.55;

      if (vehicleRig) {
        const target = doorStateRef.current ? 1 : 0;
        doorAmt = THREE.MathUtils.damp(doorAmt, target, 10, dt);
        if (vehicleRig.scissorDoors) {
          if (vehicleRig.leftDoorPivot) {
            vehicleRig.leftDoorPivot.rotation.set(-doorAmt * 1.02, doorAmt * 0.14, -doorAmt * 0.16);
          }
          if (vehicleRig.rightDoorPivot) {
            vehicleRig.rightDoorPivot.rotation.set(-doorAmt * 1.02, -doorAmt * 0.14, doorAmt * 0.16);
          }
        } else {
          if (vehicleRig.leftDoorPivot) vehicleRig.leftDoorPivot.rotation.y = doorAmt * 0.95;
          if (vehicleRig.rightDoorPivot) vehicleRig.rightDoorPivot.rotation.y = -doorAmt * 0.95;
        }
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode, vehicleKind, vehicleColor, weaponId]);

  return (
    <div
      ref={mountRef}
      className={`w-full overflow-hidden rounded-lg border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 ${heightClass}`}
    />
  );
};
