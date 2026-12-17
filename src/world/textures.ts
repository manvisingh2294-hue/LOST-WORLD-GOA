import * as THREE from 'three';

export interface GoaTextures {
  asphalt: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  streetAsphalt: THREE.CanvasTexture;
  runway: THREE.CanvasTexture;
  terrainDetail: THREE.CanvasTexture;
  terrainBump: THREE.CanvasTexture;
  terracottaRoof: THREE.CanvasTexture;
  portugueseFacade: THREE.CanvasTexture;
  apartmentFacade: THREE.CanvasTexture;
  containerMetal: THREE.CanvasTexture;
  bridgeConcrete: THREE.CanvasTexture;
  woodDeck: THREE.CanvasTexture;
  roadSigns: Map<string, THREE.CanvasTexture>;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates ultra-crisp 4K (4096×4096) procedural PBR textures on capable GPUs,
 * automatically scaling safely to hardware limits / software-WebGL limits when needed.
 */
export function createGoaTextures(renderer: THREE.WebGLRenderer, isLowPerf = false): GoaTextures {
  const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  const hwMax = renderer.capabilities.maxTextureSize || 4096;
  // 4K (4096) for hero world surfaces on GPU; graceful cap on software WebGL
  const hiRes = !isLowPerf && hwMax >= 4096 ? 4096 : Math.min(hwMax, 1024);
  const midRes = !isLowPerf && hwMax >= 2048 ? 2048 : Math.min(hwMax, 1024);

  const allTextures: THREE.CanvasTexture[] = [];

  // 1. 4K Highway Asphalt Texture (2-lane + aggregate stone + cracks + cat-eyes + NH-66 markings)
  const aspS = hiRes;
  const [aspCanvas, aspCtx] = makeCanvas(aspS, aspS);
  const [aspBumpCanvas, aspBumpCtx] = makeCanvas(midRes, midRes);

  const kA = aspS / 512;
  aspCtx.fillStyle = '#272b32';
  aspCtx.fillRect(0, 0, aspS, aspS);

  // Fine mineral aggregate (crisp 4K tarmac grain)
  const speckleCount = aspS >= 4096 ? 85000 : 14000;
  for (let i = 0; i < speckleCount; i++) {
    const x = Math.random() * aspS;
    const y = Math.random() * aspS;
    const v = 26 + Math.floor(Math.random() * 44);
    const sz = (1 + Math.random() * 1.8) * (kA * 0.42);
    aspCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    aspCtx.fillRect(x, y, sz, sz);
  }
  // Tire wear lanes
  aspCtx.fillStyle = 'rgba(12, 15, 20, 0.28)';
  for (const laneX of [105, 185, 280, 360]) {
    aspCtx.fillRect(laneX * kA, 0, 48 * kA, aspS);
  }
  // Subtle micro tar repair seams
  aspCtx.strokeStyle = 'rgba(10, 12, 16, 0.45)';
  aspCtx.lineWidth = Math.max(1.5, 0.7 * kA);
  for (let c = 0; c < 14; c++) {
    let cx = Math.random() * aspS;
    let cy = Math.random() * aspS;
    aspCtx.beginPath();
    aspCtx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += (Math.random() - 0.5) * 45 * kA;
      cy += (Math.random() - 0.5) * 55 * kA;
      aspCtx.lineTo(cx, cy);
    }
    aspCtx.stroke();
  }
  // Crisp white edge lines
  aspCtx.fillStyle = '#e2e8f0';
  aspCtx.fillRect(28 * kA, 0, 10 * kA, aspS);
  aspCtx.fillRect(474 * kA, 0, 10 * kA, aspS);
  // Center dashed amber highway divider + reflective cat-eyes
  for (let y = 16 * kA; y < aspS; y += 64 * kA) {
    aspCtx.fillStyle = '#facc15';
    aspCtx.fillRect(251 * kA, y, 10 * kA, 36 * kA);
    aspCtx.fillStyle = '#fef08a';
    aspCtx.fillRect(253 * kA, y + 48 * kA, 6 * kA, 6 * kA);
  }
  const asphalt = configureTexture(aspCanvas, maxAniso, 1, 1, true);
  allTextures.push(asphalt);

  // Asphalt Bump / Roughness Heightmap
  const kAB = midRes / 512;
  aspBumpCtx.fillStyle = '#808080';
  aspBumpCtx.fillRect(0, 0, midRes, midRes);
  for (let i = 0; i < (midRes >= 2048 ? 45000 : 8000); i++) {
    const v = 90 + Math.floor(Math.random() * 80);
    aspBumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    aspBumpCtx.fillRect(Math.random() * midRes, Math.random() * midRes, 2 * kAB, 2 * kAB);
  }
  const asphaltBump = configureTexture(aspBumpCanvas, maxAniso, 1, 1, false);
  allTextures.push(asphaltBump);

  // 2. High-Res City Street Asphalt (warmer dusty Goan stone aggregate)
  const stS = midRes;
  const kSt = stS / 256;
  const [stCanvas, stCtx] = makeCanvas(stS, stS);
  stCtx.fillStyle = '#33373f';
  stCtx.fillRect(0, 0, stS, stS);
  for (let i = 0; i < (stS >= 2048 ? 42000 : 7500); i++) {
    const v = 38 + Math.floor(Math.random() * 40);
    stCtx.fillStyle = `rgb(${v + 4},${v + 1},${v})`;
    stCtx.fillRect(Math.random() * stS, Math.random() * stS, 1.8 * kSt, 1.8 * kSt);
  }
  stCtx.fillStyle = 'rgba(241,245,249,0.78)';
  stCtx.fillRect(12 * kSt, 0, 6 * kSt, stS);
  stCtx.fillRect(238 * kSt, 0, 6 * kSt, stS);
  for (let y = 8 * kSt; y < stS; y += 48 * kSt) {
    stCtx.fillRect(125 * kSt, y, 6 * kSt, 24 * kSt);
  }
  const streetAsphalt = configureTexture(stCanvas, maxAniso, 1, 1, true);
  allTextures.push(streetAsphalt);

  // 3. 4K Airport Runway Texture
  const rwS = midRes;
  const kRw = rwS / 512;
  const [rwCanvas, rwCtx] = makeCanvas(rwS, rwS);
  rwCtx.fillStyle = '#20242b';
  rwCtx.fillRect(0, 0, rwS, rwS);
  for (let i = 0; i < (rwS >= 2048 ? 36000 : 7000); i++) {
    const v = 24 + Math.floor(Math.random() * 32);
    rwCtx.fillStyle = `rgb(${v},${v},${v + 3})`;
    rwCtx.fillRect(Math.random() * rwS, Math.random() * rwS, 1.8 * kRw, 1.8 * kRw);
  }
  // Rubber skid marks near touchdown
  rwCtx.fillStyle = 'rgba(10, 10, 12, 0.35)';
  rwCtx.fillRect(185 * kRw, 0, 26 * kRw, rwS);
  rwCtx.fillRect(300 * kRw, 0, 26 * kRw, rwS);
  rwCtx.fillStyle = '#f8fafc';
  rwCtx.fillRect(18 * kRw, 0, 12 * kRw, rwS);
  rwCtx.fillRect(482 * kRw, 0, 12 * kRw, rwS);
  for (let y = 20 * kRw; y < rwS; y += 96 * kRw) {
    rwCtx.fillRect(249 * kRw, y, 14 * kRw, 52 * kRw);
  }
  const runway = configureTexture(rwCanvas, maxAniso, 1, 12, true);
  allTextures.push(runway);

  // 4. 4K Terrain Ground & Micro-Detail Albedo + Bump Map
  const tdS = hiRes;
  const kTd = tdS / 512;
  const [tdCanvas, tdCtx] = makeCanvas(tdS, tdS);
  const [tdBumpCanvas, tdBumpCtx] = makeCanvas(midRes, midRes);
  tdCtx.fillStyle = '#e5e5e2';
  tdCtx.fillRect(0, 0, tdS, tdS);

  // Multi-scale organic soil, turf blades, moss, and laterite pebble grain
  const turfCount = tdS >= 4096 ? 120000 : 22000;
  for (let i = 0; i < turfCount; i++) {
    const x = Math.random() * tdS;
    const y = Math.random() * tdS;
    const shade = 185 + Math.floor(Math.random() * 68);
    const greenTint = Math.random() > 0.65 ? 8 : 0;
    tdCtx.fillStyle = `rgb(${shade - greenTint},${shade + greenTint},${shade - greenTint})`;
    tdCtx.fillRect(x, y, (1.5 + Math.random() * 3.0) * (kTd * 0.45), (1.5 + Math.random() * 3.0) * (kTd * 0.45));
  }
  // Subtle micro blade strokes baked into 4K terrain so close-up ground looks lush even between 3D grass tufts
  const bladeCount = tdS >= 4096 ? 26000 : 4000;
  tdCtx.lineWidth = Math.max(1, 0.55 * kTd);
  for (let i = 0; i < bladeCount; i++) {
    const x = Math.random() * tdS;
    const y = Math.random() * tdS;
    const v = 172 + Math.floor(Math.random() * 52);
    tdCtx.strokeStyle = `rgba(${v - 18}, ${v + 12}, ${v - 22}, 0.45)`;
    tdCtx.beginPath();
    tdCtx.moveTo(x, y);
    tdCtx.lineTo(x + (Math.random() - 0.5) * 4 * kTd, y - (3 + Math.random() * 5) * kTd);
    tdCtx.stroke();
  }
  const terrainDetail = configureTexture(tdCanvas, maxAniso, 110, 110, true);
  allTextures.push(terrainDetail);

  tdBumpCtx.fillStyle = '#808080';
  tdBumpCtx.fillRect(0, 0, midRes, midRes);
  const kTdB = midRes / 512;
  for (let i = 0; i < (midRes >= 2048 ? 50000 : 10000); i++) {
    const v = 90 + Math.floor(Math.random() * 84);
    tdBumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    tdBumpCtx.fillRect(Math.random() * midRes, Math.random() * midRes, 2.5 * kTdB, 2.5 * kTdB);
  }
  const terrainBump = configureTexture(tdBumpCanvas, maxAniso, 110, 110, false);
  allTextures.push(terrainBump);

  // 5. High-Res Mangalore Terracotta Roof Tiles
  const rfS = midRes;
  const kRf = rfS / 256;
  const [rfCanvas, rfCtx] = makeCanvas(rfS, rfS);
  rfCtx.fillStyle = '#a34028';
  rfCtx.fillRect(0, 0, rfS, rfS);
  for (let y = 0; y < rfS; y += 16 * kRf) {
    rfCtx.fillStyle = Math.round(y / (16 * kRf)) % 2 === 0 ? '#8c331e' : '#b84b30';
    rfCtx.fillRect(0, y, rfS, 12 * kRf);
    rfCtx.fillStyle = 'rgba(0,0,0,0.24)';
    rfCtx.fillRect(0, y + 12 * kRf, rfS, 4 * kRf);
    const offset = Math.round(y / (16 * kRf)) % 2 === 0 ? 0 : 12 * kRf;
    for (let x = offset; x < rfS; x += 24 * kRf) {
      rfCtx.fillStyle = 'rgba(0,0,0,0.2)';
      rfCtx.fillRect(x, y, 2.5 * kRf, 16 * kRf);
      rfCtx.fillStyle = 'rgba(255,215,180,0.08)';
      rfCtx.fillRect(x + 4 * kRf, y + 2 * kRf, 8 * kRf, 8 * kRf);
    }
  }
  const terracottaRoof = configureTexture(rfCanvas, maxAniso, 2, 2, true);
  allTextures.push(terracottaRoof);

  // 6. 4K/2K Portuguese Heritage Facade Texture (stucco plaster + louvered shutters + wrought-iron balconies)
  const pfS = hiRes >= 4096 ? 2048 : midRes;
  const kPf = pfS / 256;
  const [pfCanvas, pfCtx] = makeCanvas(pfS, pfS);
  pfCtx.fillStyle = '#f2efe9';
  pfCtx.fillRect(0, 0, pfS, pfS);
  for (let i = 0; i < (pfS >= 2048 ? 22000 : 4000); i++) {
    const v = 222 + Math.floor(Math.random() * 30);
    pfCtx.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
    pfCtx.fillRect(Math.random() * pfS, Math.random() * pfS, 2.5 * kPf, 2.5 * kPf);
  }
  // Whitewashed pilasters & moldings
  pfCtx.fillStyle = '#ffffff';
  pfCtx.fillRect(0, 0, 12 * kPf, pfS);
  pfCtx.fillRect(244 * kPf, 0, 12 * kPf, pfS);
  pfCtx.fillRect(0, 118 * kPf, pfS, 12 * kPf);
  pfCtx.fillRect(0, 0, pfS, 10 * kPf);

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const wx = (38 + col * 110) * kPf;
      const wy = (24 + row * 124) * kPf;
      pfCtx.fillStyle = '#ffffff';
      pfCtx.fillRect(wx - 4 * kPf, wy - 4 * kPf, 78 * kPf, 86 * kPf);
      pfCtx.fillStyle = '#1e293b';
      pfCtx.fillRect(wx + 14 * kPf, wy + 6 * kPf, 42 * kPf, 68 * kPf);
      // Louvered wooden shutters with horizontal slats
      pfCtx.fillStyle = '#2d5c4c';
      pfCtx.fillRect(wx, wy + 4 * kPf, 13 * kPf, 72 * kPf);
      pfCtx.fillRect(wx + 57 * kPf, wy + 4 * kPf, 13 * kPf, 72 * kPf);
      pfCtx.fillStyle = 'rgba(0,0,0,0.28)';
      for (let sy = 8; sy < 68; sy += 5) {
        pfCtx.fillRect(wx + 1 * kPf, wy + sy * kPf, 11 * kPf, 1.5 * kPf);
        pfCtx.fillRect(wx + 58 * kPf, wy + sy * kPf, 11 * kPf, 1.5 * kPf);
      }
      pfCtx.fillStyle = '#cbd5e1';
      pfCtx.fillRect(wx + 34 * kPf, wy + 6 * kPf, 2 * kPf, 68 * kPf);
      pfCtx.fillRect(wx + 14 * kPf, wy + 38 * kPf, 42 * kPf, 2 * kPf);
    }
  }
  const portugueseFacade = configureTexture(pfCanvas, maxAniso, 1, 1, true);
  allTextures.push(portugueseFacade);

  // 7. High-Res Modern Goan Apartment Facade
  const apS = midRes;
  const kAp = apS / 256;
  const [apCanvas, apCtx] = makeCanvas(apS, apS);
  apCtx.fillStyle = '#edeae4';
  apCtx.fillRect(0, 0, apS, apS);
  for (let row = 0; row < 4; row++) {
    const y = (8 + row * 62) * kAp;
    apCtx.fillStyle = '#d6d3cd';
    apCtx.fillRect(0, y + 48 * kAp, apS, 6 * kAp);
    for (let col = 0; col < 3; col++) {
      const x = (18 + col * 80) * kAp;
      apCtx.fillStyle = '#1e293b';
      apCtx.fillRect(x, y + 6 * kAp, 56 * kAp, 36 * kAp);
      apCtx.fillStyle = '#64748b';
      apCtx.fillRect(x + 27 * kAp, y + 6 * kAp, 2 * kAp, 36 * kAp);
      apCtx.fillStyle = '#475569';
      apCtx.fillRect(x - 4 * kAp, y + 32 * kAp, 64 * kAp, 14 * kAp);
    }
  }
  const apartmentFacade = configureTexture(apCanvas, maxAniso, 1, 2, true);
  allTextures.push(apartmentFacade);

  // 8. Shipping Container Corrugated Texture
  const ctS = Math.min(1024, midRes);
  const kCt = ctS / 256;
  const [ctCanvas, ctCtx] = makeCanvas(ctS, ctS / 2);
  ctCtx.fillStyle = '#e5e7eb';
  ctCtx.fillRect(0, 0, ctS, ctS / 2);
  for (let x = 0; x < ctS; x += 12 * kCt) {
    ctCtx.fillStyle = 'rgba(0,0,0,0.2)';
    ctCtx.fillRect(x, 0, 4 * kCt, ctS / 2);
    ctCtx.fillStyle = 'rgba(255,255,255,0.18)';
    ctCtx.fillRect(x + 4 * kCt, 0, 3 * kCt, ctS / 2);
  }
  const containerMetal = configureTexture(ctCanvas, maxAniso, 2, 1, true);
  allTextures.push(containerMetal);

  // 9. Bridge Concrete Deck
  const bcS = Math.min(1024, midRes);
  const kBc = bcS / 256;
  const [bcCanvas, bcCtx] = makeCanvas(bcS, bcS);
  bcCtx.fillStyle = '#94a3b8';
  bcCtx.fillRect(0, 0, bcS, bcS);
  for (let i = 0; i < 6500; i++) {
    const v = 122 + Math.floor(Math.random() * 44);
    bcCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    bcCtx.fillRect(Math.random() * bcS, Math.random() * bcS, 2 * kBc, 2 * kBc);
  }
  const bridgeConcrete = configureTexture(bcCanvas, maxAniso, 2, 2, true);
  allTextures.push(bridgeConcrete);

  // 10. Wood Deck (Beach Shacks & Boats)
  const wdS = Math.min(1024, midRes);
  const kWd = wdS / 256;
  const [wdCanvas, wdCtx] = makeCanvas(wdS, wdS);
  wdCtx.fillStyle = '#8b5e3c';
  wdCtx.fillRect(0, 0, wdS, wdS);
  for (let y = 0; y < wdS; y += 24 * kWd) {
    wdCtx.fillStyle = Math.round(y / (24 * kWd)) % 2 === 0 ? '#7a5032' : '#966643';
    wdCtx.fillRect(0, y, wdS, 22 * kWd);
    wdCtx.fillStyle = '#472c18';
    wdCtx.fillRect(0, y + 22 * kWd, wdS, 2 * kWd);
  }
  const woodDeck = configureTexture(wdCanvas, maxAniso, 1, 1, true);
  allTextures.push(woodDeck);

  // 11. Indian NH-66 Green Highway Signboards (Crisp High-DPI)
  const roadSigns = new Map<string, THREE.CanvasTexture>();
  const signConfigs: Array<{ id: string; lines: string[] }> = [
    { id: 'panjim_north', lines: ['PANJIM  3 km', 'MAPUSA 12 km', 'CALANGUTE 14 km'] },
    { id: 'margao_south', lines: ['MARGAO  10 km', 'VASCO PORT 14 km', 'DABOLIM AIRPORT'] },
    { id: 'calangute_west', lines: ['CALANGUTE  4 km', 'BAGA BEACH  5 km', 'FORT AGUADA'] },
    { id: 'vasco_port', lines: ['MORMUGAO PORT', 'VASCO DA GAMA', 'DABOLIM AIRPORT 5 km'] },
    { id: 'mapusa_hub', lines: ['MAPUSA MARKET', 'NH-66 PANAJI', 'CALANGUTE BEACH'] },
  ];

  for (const cfg of signConfigs) {
    const [sCanvas, sCtx] = makeCanvas(1024, 512);
    sCtx.fillStyle = '#065f46';
    sCtx.fillRect(0, 0, 1024, 512);
    sCtx.strokeStyle = '#ffffff';
    sCtx.lineWidth = 20;
    sCtx.strokeRect(24, 24, 976, 464);
    sCtx.fillStyle = '#ffffff';
    sCtx.font = 'bold 68px "Plus Jakarta Sans", sans-serif';
    cfg.lines.forEach((line, idx) => {
      sCtx.fillText(line, 72, 148 + idx * 128);
    });
    sCtx.fillStyle = '#facc15';
    sCtx.fillRect(776, 56, 184, 84);
    sCtx.fillStyle = '#0f172a';
    sCtx.font = 'bold 44px "JetBrains Mono", monospace';
    sCtx.fillText('NH 66', 800, 112);
    const tex = configureTexture(sCanvas, maxAniso, 1, 1, true);
    roadSigns.set(cfg.id, tex);
    allTextures.push(tex);
  }

  return {
    asphalt,
    asphaltBump,
    streetAsphalt,
    runway,
    terrainDetail,
    terrainBump,
    terracottaRoof,
    portugueseFacade,
    apartmentFacade,
    containerMetal,
    bridgeConcrete,
    woodDeck,
    roadSigns,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
    },
  };
}
