import * as THREE from 'three';

interface SharedSurfaceMaps {
  carbonFiber: THREE.CanvasTexture;
  walnutWood: THREE.CanvasTexture;
  brushedMetal: THREE.CanvasTexture;
  metalBump: THREE.CanvasTexture;
  stippledPolymer: THREE.CanvasTexture;
  leatherInterior: THREE.CanvasTexture;
  showroomMarble: THREE.CanvasTexture;
  parkingBay: THREE.CanvasTexture;
  brakeDisc: THREE.CanvasTexture;
  grassBlade: THREE.CanvasTexture;
  policeDoorDecal: THREE.CanvasTexture;
}

let cachedMaps: SharedSurfaceMaps | null = null;
let cachedRes = 0;
const faceTextureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function finalizeTex(c: HTMLCanvasElement, rx = 1, ry = 1, isColor = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates ultra-sharp procedural PBR textures up to 4K (4096×4096) for weapons, metals,
 * woods, car interiors, showrooms, and Goa Police vehicles.
 */
export function getSharedSurfaceMaps(target4K = true): SharedSurfaceMaps {
  const hiRes = target4K ? 4096 : 1024;
  if (cachedMaps && cachedRes >= hiRes) return cachedMaps;
  cachedRes = hiRes;
  const midRes = target4K ? 2048 : 512;
  const kHi = hiRes / 1024;

  // 1. 4K/2K Carbon Fiber Twill Weave
  const cfS = midRes;
  const kCf = cfS / 512;
  const [cfC, cfCtx] = createCanvas(cfS, cfS);
  cfCtx.fillStyle = '#14171d';
  cfCtx.fillRect(0, 0, cfS, cfS);
  const step = Math.round(16 * kCf);
  for (let y = 0; y < cfS; y += step) {
    for (let x = 0; x < cfS; x += step) {
      const diag = ((x + y) / step) % 2 === 0;
      cfCtx.fillStyle = diag ? '#262c37' : '#171b22';
      cfCtx.fillRect(x, y, Math.round(14 * kCf), Math.round(8 * kCf));
      cfCtx.fillStyle = diag ? '#1a1e26' : '#323a48';
      cfCtx.fillRect(x, y + Math.round(8 * kCf), Math.round(14 * kCf), Math.round(8 * kCf));
    }
  }
  const carbonFiber = finalizeTex(cfC, 4, 4);

  // 2. 4K Oiled Walnut Wood Grain (for Shotguns & Marksman Rifles)
  const [wdC, wdCtx] = createCanvas(hiRes, hiRes);
  wdCtx.fillStyle = '#5c341d';
  wdCtx.fillRect(0, 0, hiRes, hiRes);
  for (let y = 0; y < hiRes; y += Math.max(2, Math.round(3 * kHi))) {
    const wave = Math.sin(y * 0.04 / kHi) * 48 * kHi + Math.cos(y * 0.015 / kHi) * 28 * kHi;
    const tone = Math.floor(20 + Math.sin(y * 0.07 / kHi) * 16);
    wdCtx.fillStyle = `rgb(${84 + tone}, ${45 + Math.floor(tone * 0.55)}, ${23 + Math.floor(tone * 0.3)})`;
    wdCtx.fillRect(0, y, hiRes, Math.max(2, Math.round(3 * kHi)));
    wdCtx.fillStyle = 'rgba(28, 12, 5, 0.28)';
    wdCtx.fillRect((512 * kHi + wave) % hiRes, y, 140 * kHi, Math.max(2, Math.round(2 * kHi)));
  }
  const walnutWood = finalizeTex(wdC, 1, 1);

  // 3. 4K Brushed Gunmetal / Stainless Steel + Linear Bump Map
  const [bmC, bmCtx] = createCanvas(hiRes, hiRes);
  const [bmbC, bmbCtx] = createCanvas(midRes, midRes);
  bmCtx.fillStyle = '#a3aab5';
  bmCtx.fillRect(0, 0, hiRes, hiRes);
  bmbCtx.fillStyle = '#808080';
  bmbCtx.fillRect(0, 0, midRes, midRes);
  const bmStep = Math.max(2, Math.round(2 * kHi));
  for (let y = 0; y < hiRes; y += bmStep) {
    const v = 138 + Math.floor(Math.sin(y * 0.32 / kHi) * 18 + (Math.random() - 0.5) * 28);
    bmCtx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    bmCtx.fillRect(0, y, hiRes, bmStep);
  }
  for (let y = 0; y < midRes; y += 2) {
    const bv = 105 + Math.floor(Math.sin(y * 0.45) * 24 + (Math.random() - 0.5) * 32);
    bmbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bmbCtx.fillRect(0, y, midRes, 2);
  }
  const brushedMetal = finalizeTex(bmC, 2, 2);
  const metalBump = finalizeTex(bmbC, 3, 3, false);

  // 4. 4K/2K Stippled Tactical Polymer
  const spS = midRes;
  const kSp = spS / 512;
  const [spC, spCtx] = createCanvas(spS, spS);
  spCtx.fillStyle = '#20242b';
  spCtx.fillRect(0, 0, spS, spS);
  const spStep = Math.max(4, Math.round(8 * kSp));
  for (let y = 0; y < spS; y += spStep) {
    for (let x = 0; x < spS; x += spStep) {
      const v = 24 + ((x * 7 + y * 13) % 24);
      spCtx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
      spCtx.fillRect(x, y, spStep * 0.75, spStep * 0.75);
      spCtx.fillStyle = '#111317';
      spCtx.fillRect(x + spStep * 0.5, y + spStep * 0.5, spStep * 0.25, spStep * 0.25);
    }
  }
  const stippledPolymer = finalizeTex(spC, 4, 4);

  // 5. Stitched Automotive Leather Interior (2K)
  const ltS = midRes;
  const kLt = ltS / 1024;
  const [ltC, ltCtx] = createCanvas(ltS, ltS);
  ltCtx.fillStyle = '#242428';
  ltCtx.fillRect(0, 0, ltS, ltS);
  for (let i = 0; i < 16000; i++) {
    const v = 30 + (i % 16);
    ltCtx.fillStyle = `rgb(${v},${v},${v + 3})`;
    ltCtx.fillRect((i * 79) % ltS, (i * 137) % ltS, 4 * kLt, 4 * kLt);
  }
  ltCtx.strokeStyle = 'rgba(245, 158, 11, 0.42)';
  ltCtx.lineWidth = 6 * kLt;
  ltCtx.setLineDash([18 * kLt, 12 * kLt]);
  ltCtx.strokeRect(36 * kLt, 36 * kLt, ltS - 72 * kLt, ltS - 72 * kLt);
  const leatherInterior = finalizeTex(ltC, 2, 2);

  // 6. Luxury Showroom Polished Marble Tile (2K)
  const mbS = midRes;
  const kMb = mbS / 1024;
  const [mbC, mbCtx] = createCanvas(mbS, mbS);
  mbCtx.fillStyle = '#1b2029';
  mbCtx.fillRect(0, 0, mbS, mbS);
  mbCtx.strokeStyle = 'rgba(226, 232, 240, 0.16)';
  mbCtx.lineWidth = 6 * kMb;
  mbCtx.strokeRect(3 * kMb, 3 * kMb, 506 * kMb, 506 * kMb);
  mbCtx.strokeRect(515 * kMb, 3 * kMb, 506 * kMb, 506 * kMb);
  mbCtx.strokeRect(3 * kMb, 515 * kMb, 506 * kMb, 506 * kMb);
  mbCtx.strokeRect(515 * kMb, 515 * kMb, 506 * kMb, 506 * kMb);
  mbCtx.strokeStyle = 'rgba(250, 204, 21, 0.14)';
  mbCtx.lineWidth = 4 * kMb;
  mbCtx.beginPath();
  mbCtx.moveTo(0, 192 * kMb);
  mbCtx.bezierCurveTo(320 * kMb, 360 * kMb, 640 * kMb, 80 * kMb, mbS, 440 * kMb);
  mbCtx.stroke();
  const showroomMarble = finalizeTex(mbC, 6, 4);

  // 7. Luxury Parking Bay Asphalt Markings (512×1024)
  const [pkC, pkCtx] = createCanvas(512, 1024);
  pkCtx.fillStyle = '#242830';
  pkCtx.fillRect(0, 0, 512, 1024);
  pkCtx.strokeStyle = '#facc15';
  pkCtx.lineWidth = 18;
  pkCtx.strokeRect(16, 16, 480, 992);
  pkCtx.fillStyle = 'rgba(250, 204, 21, 0.24)';
  pkCtx.fillRect(80, 840, 352, 88);
  const parkingBay = finalizeTex(pkC, 1, 1);

  // 8. Perforated Steel Brake Rotor (1024)
  const [bdC, bdCtx] = createCanvas(1024, 1024);
  bdCtx.fillStyle = '#94a3b8';
  bdCtx.fillRect(0, 0, 1024, 1024);
  bdCtx.strokeStyle = '#475569';
  bdCtx.lineWidth = 28;
  bdCtx.beginPath();
  bdCtx.arc(512, 512, 416, 0, Math.PI * 2);
  bdCtx.stroke();
  bdCtx.fillStyle = '#1e293b';
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    bdCtx.beginPath();
    bdCtx.arc(512 + Math.cos(ang) * 304, 512 + Math.sin(ang) * 304, 22, 0, Math.PI * 2);
    bdCtx.fill();
  }
  const brakeDisc = finalizeTex(bdC, 1, 1);

  // 9. Tropical Hills Grass Clump Gradient Texture (512)
  const [grC, grCtx] = createCanvas(512, 512);
  const grad = grCtx.createLinearGradient(0, 512, 0, 0);
  grad.addColorStop(0, '#1e471c');
  grad.addColorStop(0.55, '#3b8232');
  grad.addColorStop(1, '#78b848');
  grCtx.fillStyle = grad;
  grCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512;
    grCtx.fillStyle = i % 2 === 0 ? 'rgba(180,235,95,0.22)' : 'rgba(18,48,16,0.25)';
    grCtx.fillRect(x, 0, 3, 512);
  }
  const grassBlade = finalizeTex(grC, 1, 1);

  // 10. Goa Police Patrol Door Decal (1024×512)
  const [polC, polCtx] = createCanvas(1024, 512);
  polCtx.fillStyle = '#f8fafc';
  polCtx.fillRect(0, 0, 1024, 512);
  polCtx.fillStyle = '#1e3a8a';
  polCtx.fillRect(0, 320, 1024, 192);
  polCtx.fillStyle = '#facc15';
  polCtx.fillRect(0, 290, 1024, 30);
  polCtx.fillStyle = '#dc2626';
  polCtx.fillRect(0, 260, 1024, 24);
  polCtx.fillStyle = '#0f172a';
  polCtx.font = 'bold 110px "Chakra Petch", sans-serif';
  polCtx.textAlign = 'center';
  polCtx.fillText('GOA POLICE', 512, 175);
  polCtx.fillStyle = '#f8fafc';
  polCtx.font = 'bold 62px "Chakra Petch", sans-serif';
  polCtx.fillText('112 EMERGENCY PATROL', 512, 435);
  const policeDoorDecal = finalizeTex(polC, 1, 1);

  cachedMaps = {
    carbonFiber,
    walnutWood,
    brushedMetal,
    metalBump,
    stippledPolymer,
    leatherInterior,
    showroomMarble,
    parkingBay,
    brakeDisc,
    grassBlade,
    policeDoorDecal,
  };
  return cachedMaps;
}

/**
 * Generates a detailed procedural Human Character Face Texture (2048×1024 UV equirectangular wrap)
 * mapped cleanly onto the sculpted head sphere (+Z forward = center U = 0.5).
 */
export function getCharacterFaceTexture(
  skinHex: string,
  withStubble = true,
  eyeColor = '#3f2818'
): THREE.CanvasTexture {
  const key = `${skinHex}_${withStubble ? 's' : 'n'}_${eyeColor}`;
  const existing = faceTextureCache.get(key);
  if (existing) return existing;

  const W = 2048;
  const H = 1024;
  const [c, ctx] = createCanvas(W, H);

  // Base skin fill with subtle warmth shading
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, W, H);

  // SphereGeometry default UV puts seam at -X/+X depending on phiStart; if we rotate head mesh Math.PI/2 or map front at U=0.5:
  // In Three.js SphereGeometry: phi=0 is -X, phi=PI/2 is +Z (front!), phi=PI is +X, phi=3PI/2 is -Z.
  //Wait: Three.js SphereGeometry u = phi / (2*PI). So phi=PI/2 (+Z front) is u = 0.25!
  // Let's verify: x = -r*cos(phi)*sin(theta), z = r*sin(phi)*sin(theta).
  // At phi = PI/2 (u=0.25): x=0, z=+r (FRONT)!
  // Let's put the face center at U = 0.25 OR rotate skull Y by -Math.PI/2 so U = 0.5 is front!
  // Rotating skull.rotation.y = -Math.PI / 2 makes U = 0.5 point straight to +Z (front), which is super clean!
  const cx = W * 0.5;
  const cy = H * 0.52;

  // Forehead & Cheek natural skin tone shading
  const cheekGradL = ctx.createRadialGradient(cx - 125, cy + 35, 10, cx - 125, cy + 35, 95);
  cheekGradL.addColorStop(0, 'rgba(215, 105, 85, 0.24)');
  cheekGradL.addColorStop(1, 'rgba(215, 105, 85, 0)');
  ctx.fillStyle = cheekGradL;
  ctx.fillRect(cx - 230, cy - 60, 210, 200);

  const cheekGradR = ctx.createRadialGradient(cx + 125, cy + 35, 10, cx + 125, cy + 35, 95);
  cheekGradR.addColorStop(0, 'rgba(215, 105, 85, 0.24)');
  cheekGradR.addColorStop(1, 'rgba(215, 105, 85, 0)');
  ctx.fillStyle = cheekGradR;
  ctx.fillRect(cx + 20, cy - 60, 210, 200);

  // Fine skin pores & natural tonal variation
  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(60,30,15,0.05)';
    ctx.fillRect(Math.random() * W, Math.random() * H, 3, 3);
  }

  // Subtle jaw / beard stubble for protagonist character
  if (withStubble) {
    const beardGrad = ctx.createRadialGradient(cx, cy + 165, 25, cx, cy + 140, 220);
    beardGrad.addColorStop(0, 'rgba(26, 20, 18, 0.34)');
    beardGrad.addColorStop(0.7, 'rgba(26, 20, 18, 0.16)');
    beardGrad.addColorStop(1, 'rgba(26, 20, 18, 0)');
    ctx.fillStyle = beardGrad;
    ctx.fillRect(cx - 240, cy + 40, 480, 280);

    for (let i = 0; i < 2400; i++) {
      const bx = cx + (Math.random() - 0.5) * 320;
      const by = cy + 85 + Math.random() * 145;
      if (Math.hypot((bx - cx) * 0.85, by - (cy + 145)) < 140) {
        ctx.fillStyle = 'rgba(20, 16, 14, 0.38)';
        ctx.fillRect(bx, by, 2, 3);
      }
    }
  }

  // Eyebrows (expressive arched)
  ctx.strokeStyle = '#1c1512';
  ctx.lineCap = 'round';
  ctx.lineWidth = 14;
  for (const side of [-1, 1]) {
    const ex = cx + side * 86;
    const ey = cy - 72;
    ctx.beginPath();
    ctx.moveTo(ex - side * 46, ey + 6);
    ctx.quadraticCurveTo(ex, ey - 14, ex + side * 48, ey + 10);
    ctx.stroke();
  }

  // Eyes (high-resolution sclera, shaded upper lid, iris, pupil, specular catchlight)
  for (const side of [-1, 1]) {
    const ex = cx + side * 84;
    const ey = cy - 26;

    // Eye socket shadow
    const sock = ctx.createRadialGradient(ex, ey, 8, ex, ey, 58);
    sock.addColorStop(0, 'rgba(65, 32, 18, 0.28)');
    sock.addColorStop(1, 'rgba(65, 32, 18, 0)');
    ctx.fillStyle = sock;
    ctx.fillRect(ex - 65, ey - 55, 130, 110);

    // Sclera almond
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ex - 40, ey);
    ctx.quadraticCurveTo(ex, ey - 28, ex + 40, ey);
    ctx.quadraticCurveTo(ex, ey + 24, ex - 40, ey);
    ctx.closePath();
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.clip();

    // Iris
    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(ex, ey, 17, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Catchlight glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 5, ey - 5, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Upper lash line
    ctx.strokeStyle = '#181311';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ex - 42, ey + 1);
    ctx.quadraticCurveTo(ex, ey - 29, ex + 42, ey + 1);
    ctx.stroke();
  }

  // Nose bridge shading & nostrils
  ctx.fillStyle = 'rgba(70, 35, 18, 0.16)';
  ctx.fillRect(cx - 12, cy - 22, 24, 68);
  ctx.fillStyle = 'rgba(55, 25, 12, 0.42)';
  ctx.beginPath();
  ctx.arc(cx - 18, cy + 44, 6, 0, Math.PI * 2);
  ctx.arc(cx + 18, cy + 44, 6, 0, Math.PI * 2);
  ctx.fill();

  // Natural Lips & Mouth expression
  ctx.fillStyle = '#9c564a';
  ctx.beginPath();
  ctx.moveTo(cx - 48, cy + 96);
  ctx.quadraticCurveTo(cx - 18, cy + 84, cx, cy + 90);
  ctx.quadraticCurveTo(cx + 18, cy + 84, cx + 48, cy + 96);
  ctx.quadraticCurveTo(cx, cy + 120, cx - 48, cy + 96);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(55, 22, 18, 0.65)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx - 50, cy + 96);
  ctx.quadraticCurveTo(cx, cy + 102, cx + 50, cy + 96);
  ctx.stroke();

  const tex = finalizeTex(c, 1, 1, true);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  faceTextureCache.set(key, tex);
  return tex;
}

export interface AssetValidationReport {
  valid: boolean;
  meshCount: number;
  issues: string[];
}

export function validateAssetMaterialsAndTextures(root: THREE.Object3D): AssetValidationReport {
  const issues: string[] = [];
  let meshCount = 0;

  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      meshCount++;
      if (!mesh.geometry || !mesh.geometry.attributes?.position || mesh.geometry.attributes.position.count === 0) {
        issues.push(`Mesh "${mesh.name || 'unnamed'}" has empty geometry`);
      }
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (mats.length === 0 || mats.some((m) => !m)) {
        issues.push(`Mesh "${mesh.name || 'unnamed'}" has missing material`);
      }
      for (const m of mats) {
        if (!m) continue;
        const std = m as THREE.MeshStandardMaterial;
        if (std.map && !std.map.image) {
          issues.push(`Mesh "${mesh.name || 'unnamed'}" has unloaded texture map`);
        }
      }
    }
  });

  return {
    valid: meshCount > 0 && issues.length === 0,
    meshCount,
    issues,
  };
}
