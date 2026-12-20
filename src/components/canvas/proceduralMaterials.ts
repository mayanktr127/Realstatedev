import * as THREE from "three";

/**
 * Generates tileable procedural bump, anisotropic brushed metal, feathered sunbeam,
 * and coastal water ripple textures on offscreen canvases with zero external fetches.
 */
export function createStoneBumpTexture(highRes = true): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = highRes ? 512 : 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#888888";
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const shade =
      128 +
      Math.sin((y / size) * Math.PI * 18) * 14 +
      Math.cos((y / size) * Math.PI * 46) * 7;
    ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
    ctx.fillRect(0, y, size, 2);
  }
  const pores = highRes ? 3800 : 1600;
  for (let i = 0; i < pores; i++) {
    const x = (i * 131) % size;
    const y = (i * 257) % size;
    const w = 1 + (i % 4);
    const v = i % 3 === 0 ? 102 : 162;
    ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.2)`;
    ctx.fillRect(x, y, w, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = highRes ? 8 : 2;
  tex.needsUpdate = true;
  return tex;
}

export function createTeakGrainTexture(highRes = true): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = highRes ? 512 : 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  const plankStep = Math.round(size / 8);
  for (let x = 0; x < size; x++) {
    const plankEdge = x % plankStep === 0 || x % plankStep === 1;
    const v = plankEdge
      ? 48
      : 126 +
        Math.sin((x / size) * Math.PI * 36) * 12 +
        Math.cos((x / size) * Math.PI * 94) * 6;
    ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
    ctx.fillRect(x, 0, 1, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = highRes ? 8 : 2;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a fine anisotropic brushed metal roughness map (0.20..0.55 range)
 * so blackened bronze window frames & mullions catch crisp grazing highlights.
 */
export function createBrushedMetalRoughnessTexture(
  highRes = true,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = highRes ? 512 : 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const streak =
      Math.sin((y / size) * Math.PI * 160) * 14 +
      Math.cos((y / size) * Math.PI * 410) * 8;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const micro = Math.sin((x / size) * Math.PI * 12 + y * 0.25) * 6;
      const val = Math.min(Math.max(Math.round(92 + streak + micro), 44), 165);
      img.data[idx] = val;
      img.data[idx + 1] = val;
      img.data[idx + 2] = val;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = highRes ? 8 : 2;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft feathered volumetric sun-shaft gradient texture for architectural
 * sunlight beams slicing past roof overhangs without hard geometric edges.
 */
export function createSunbeamAlphaTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const w = 128;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const gradY = ctx.createLinearGradient(0, 0, 0, h);
  gradY.addColorStop(0.0, "rgba(255, 212, 148, 0.0)");
  gradY.addColorStop(0.18, "rgba(255, 206, 138, 0.72)");
  gradY.addColorStop(0.55, "rgba(255, 192, 118, 0.42)");
  gradY.addColorStop(1.0, "rgba(255, 180, 96, 0.0)");
  ctx.fillStyle = gradY;
  ctx.fillRect(0, 0, w, h);

  // Soft horizontal feathering across beam width
  ctx.globalCompositeOperation = "destination-in";
  const gradX = ctx.createLinearGradient(0, 0, w, 0);
  gradX.addColorStop(0.0, "rgba(255,255,255,0)");
  gradX.addColorStop(0.32, "rgba(255,255,255,0.85)");
  gradX.addColorStop(0.5, "rgba(255,255,255,1)");
  gradX.addColorStop(0.68, "rgba(255,255,255,0.85)");
  gradX.addColorStop(1.0, "rgba(255,255,255,0)");
  ctx.fillStyle = gradX;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createWaterRippleTexture(highRes = true): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = highRes ? 512 : 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;
      // Layered organic wave interference matching coastal lagoon swell + fine breeze ripples
      const nx =
        Math.sin(u * Math.PI * 6 + Math.cos(v * Math.PI * 4) * 0.9) * 0.45 +
        Math.cos(u * Math.PI * 14 - v * Math.PI * 8) * 0.25 +
        Math.sin(u * Math.PI * 26 + v * Math.PI * 18) * 0.12;
      const ny =
        Math.cos(v * Math.PI * 8 + Math.sin(u * Math.PI * 6) * 0.85) * 0.45 +
        Math.sin(v * Math.PI * 16 + u * Math.PI * 10) * 0.25 +
        Math.cos(v * Math.PI * 28 - u * Math.PI * 16) * 0.12;

      img.data[idx] = Math.floor(Math.min(Math.max(nx * 0.5 + 0.5, 0), 1) * 255);
      img.data[idx + 1] = Math.floor(Math.min(Math.max(ny * 0.5 + 0.5, 0), 1) * 255);
      img.data[idx + 2] = 242;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = highRes ? 8 : 2;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a fine basketweave warp/weft bump texture for linen bouclé sofas,
 * wool area rugs, and tailored cotton drapery inside all villas.
 */
export function createLinenWeaveTexture(
  highRes = true,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = highRes ? 256 : 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const cellX = (x >> 1) & 1;
      const cellY = (y >> 1) & 1;
      const warp = Math.sin((x / size) * Math.PI * 64);
      const weft = Math.sin((y / size) * Math.PI * 64);
      const basket = (cellX ^ cellY) === 0 ? warp * 24 : weft * 24;
      const organic = Math.sin(x * 0.45 + y * 0.25) * 6;
      const v = Math.min(Math.max(Math.round(128 + basket + organic), 32), 232);
      img.data[idx] = v;
      img.data[idx + 1] = v;
      img.data[idx + 2] = v;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = highRes ? 8 : 2;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial luminous dust-mote sprite texture for sunlight interiors.
 */
export function createDustSpriteTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    0,
    size * 0.5,
    size * 0.5,
    size * 0.5,
  );
  grad.addColorStop(0.0, "rgba(255, 244, 214, 1.0)");
  grad.addColorStop(0.28, "rgba(255, 224, 168, 0.72)");
  grad.addColorStop(0.65, "rgba(224, 147, 56, 0.16)");
  grad.addColorStop(1.0, "rgba(224, 147, 56, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a 1:1 world-mapped (-10m..+10m in X & Z) archival vellum blueprint
 * plan sheet aligned with each MAREN villa geometry footprint.
 */
export function createArchitecturalPlanTexture(
  villaId: string,
  villaName: string,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // World-to-pixel helper spanning [-10.5m..+10.5m] centered on the pavilion site
  const w2p = (wx: number, wz: number): [number, number] => [
    ((wx + 10.5) / 21.0) * size,
    ((wz + 10.5) / 21.0) * size,
  ];
  const m2p = (meters: number) => (meters / 21.0) * size;

  // Warm archival cotton vellum ground
  ctx.fillStyle = "#EAE3D3";
  ctx.fillRect(0, 0, size, size);

  // Subtle architectural drafting paper grid (1m major, 0.5m minor)
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(38, 34, 29, 0.08)";
  for (let m = -10; m <= 10; m += 1) {
    const [gx] = w2p(m, 0);
    const [, gz] = w2p(0, m);
    ctx.beginPath();
    ctx.moveTo(gx, 28);
    ctx.lineTo(gx, size - 28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(28, gz);
    ctx.lineTo(size - 28, gz);
    ctx.stroke();
  }

  // Outer registration border & drafting ticks
  ctx.strokeStyle = "rgba(32, 28, 24, 0.48)";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, size - 56, size - 56);
  ctx.strokeStyle = "rgba(32, 28, 24, 0.18)";
  ctx.strokeRect(36, 36, size - 72, size - 72);

  const drawPlanRect = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    stroke = "#1E1B18",
    lineWidth = 3,
    fill?: string,
  ) => {
    const [x, z] = w2p(cx - w / 2, cz - d / 2);
    const pw = m2p(w);
    const pd = m2p(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(x, z, pw, pd);
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(x, z, pw, pd);
  };

  // Plinth outline & Infinity Lagoon Pool contour
  drawPlanRect(0, 0.8, 19.2, 15.2, "rgba(30,27,24,0.35)", 1.5);
  const isV2 = villaId.includes("2");
  const isV3 = villaId.includes("3");
  const isV4 = villaId.includes("4");

  drawPlanRect(
    isV2 ? -1.9 : isV4 ? -1.65 : 0,
    isV3 ? 5.45 : isV2 ? 4.55 : 4.95,
    isV2 ? 8.4 : isV4 ? 10.2 : 11.4,
    isV3 ? 4.6 : 3.9,
    "rgba(36, 98, 122, 0.72)",
    2.2,
    "rgba(36, 98, 122, 0.08)",
  );

  if (isV3) {
    // 5.5m lagoon pier & central loft
    drawPlanRect(0, 5.35, 3.2, 5.85, "#8C582B", 2.2, "rgba(182, 134, 84, 0.12)");
    drawPlanRect(0, -1.0, 12.2, 7.0, "#1E1B18", 3.5);
    drawPlanRect(-1.1, -2.55, 9.6, 3.8, "rgba(30,27,24,0.5)", 1.5);
  } else if (isV2) {
    // L-Wing cantilevered footprints
    drawPlanRect(-4.35, -2.3, 3.9, 4.4, "#1E1B18", 3.4);
    drawPlanRect(3.6, -2.3, 4.8, 4.4, "#1E1B18", 3.4);
    drawPlanRect(-1.1, -2.15, 2.8, 2.9, "#8C582B", 2.2, "rgba(182,134,84,0.08)");
    drawPlanRect(3.8, 1.85, 4.7, 5.2, "rgba(30,27,24,0.55)", 2, "rgba(30,27,24,0.04)");
  } else if (villaId.includes("1")) {
    // Twin symmetrical courtyard pavilions & water spine canal
    drawPlanRect(-4.3, -1.0, 5.1, 7.0, "#1E1B18", 3.4);
    drawPlanRect(4.3, -1.0, 5.1, 7.0, "#1E1B18", 3.4);
    drawPlanRect(0.0, -0.45, 3.15, 6.8, "rgba(36,98,122,0.7)", 2, "rgba(36,98,122,0.1)");
  } else {
    // Villa IV Peninsula Cantilever Flagship
    drawPlanRect(-0.1, -1.0, 12.1, 7.0, "#1E1B18", 3.6);
    drawPlanRect(2.15, -0.8, 0.36, 3.8, "#1E1B18", 3.0);
    drawPlanRect(5.35, 4.1, 3.2, 3.9, "#8C582B", 2.2, "rgba(182,134,84,0.1)");
  }

  // Drawn stair tread ticks & calligraphic section cut line
  const [sx0, sz0] = w2p(2.2, 1.0);
  ctx.strokeStyle = "rgba(30, 27, 24, 0.72)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 11; i++) {
    ctx.beginPath();
    ctx.moveTo(sx0, sz0 - i * m2p(0.32));
    ctx.lineTo(sx0 + m2p(1.45), sz0 - i * m2p(0.32));
    ctx.stroke();
  }

  // Axis section line across main living pavilion
  const [ax1, az1] = w2p(-9.6, -1.0);
  const [ax2, az2] = w2p(9.6, -1.0);
  ctx.save();
  ctx.setLineDash([12, 8]);
  ctx.strokeStyle = "rgba(186, 118, 42, 0.65)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(ax1, az1);
  ctx.lineTo(ax2, az2);
  ctx.stroke();
  ctx.restore();

  // Architectural drafting typography & titleblock (lower right)
  ctx.fillStyle = "rgba(30, 27, 24, 0.78)";
  ctx.font = "600 18px monospace";
  ctx.fillText(`MAREN COASTAL ARCHIVE · ${villaName.toUpperCase()}`, 56, size - 78);
  ctx.font = "400 13px monospace";
  ctx.fillStyle = "rgba(30, 27, 24, 0.56)";
  ctx.fillText(
    "SCALE 1:100 · GROUND PLINTH & STRUCTURAL AXIS · ELEV. +0.00M",
    56,
    size - 54,
  );

  // North arrow compass at lower right corner
  const nx = size - 88;
  const ny = size - 88;
  ctx.strokeStyle = "#1E1B18";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(nx, ny, 24, 0, Math.PI * 2);
  ctx.moveTo(nx, ny + 18);
  ctx.lineTo(nx, ny - 20);
  ctx.lineTo(nx - 6, ny - 8);
  ctx.moveTo(nx, ny - 20);
  ctx.lineTo(nx + 6, ny - 8);
  ctx.stroke();
  ctx.fillStyle = "#1E1B18";
  ctx.font = "600 11px monospace";
  ctx.fillText("N", nx - 4, ny - 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
