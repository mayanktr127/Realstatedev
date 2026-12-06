import * as THREE from "three";

/**
 * Generates tileable procedural bump and water normal maps on offscreen
 * canvases so travertine, teak, and lagoon surfaces render rich micro-relief
 * with zero external image requests.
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
        Math.cos(u * Math.PI * 14 - v * Math.PI * 8) * 0.25;
      const ny =
        Math.cos(v * Math.PI * 8 + Math.sin(u * Math.PI * 6) * 0.85) * 0.45 +
        Math.sin(v * Math.PI * 16 + u * Math.PI * 10) * 0.25;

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
  tex.repeat.set(7, 7);
  tex.anisotropy = highRes ? 8 : 2;
  tex.needsUpdate = true;
  return tex;
}
