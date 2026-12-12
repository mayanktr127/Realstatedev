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
