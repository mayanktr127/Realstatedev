import fs from "node:fs";
import path from "node:path";
import { Document, NodeIO } from "@gltf-transform/core";
import { KHRDracoMeshCompression } from "@gltf-transform/extensions";
import { dedup, draco, prune } from "@gltf-transform/functions";
import draco3d from "draco3dgltf";

// ============================================================================
// CORE VECTOR & TRANSFORM UTILITIES
// ============================================================================

export function mergeGeometriesToRaw(parts) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  let vertexOffset = 0;

  for (const part of parts) {
    if (!part || !part.positions || part.positions.length === 0) continue;
    for (let i = 0; i < part.positions.length; i++) {
      positions.push(part.positions[i]);
      normals.push(part.normals[i]);
    }
    for (let i = 0; i < part.uvs.length; i++) {
      uvs.push(part.uvs[i]);
    }
    for (let i = 0; i < part.indices.length; i++) {
      indices.push(part.indices[i] + vertexOffset);
    }
    vertexOffset += part.positions.length / 3;
  }

  return { positions, normals, uvs, indices };
}

export function transformGeo(geo, tx = 0, ty = 0, tz = 0, rotX = 0, rotY = 0, rotZ = 0) {
  const cxR = Math.cos(rotX);
  const sxR = Math.sin(rotX);
  const cyR = Math.cos(rotY);
  const syR = Math.sin(rotY);
  const czR = Math.cos(rotZ);
  const szR = Math.sin(rotZ);

  const rotateVec = (x, y, z) => {
    const x0 = x * czR - y * szR;
    const y0 = x * szR + y * czR;
    const y1 = y0 * cxR - z * sxR;
    const z1 = y0 * sxR + z * cxR;
    const x2 = x0 * cyR + z1 * syR;
    const z2 = -x0 * syR + z1 * cyR;
    return [x2, y1, z2];
  };

  for (let i = 0; i < geo.positions.length; i += 3) {
    const [rx, ry, rz] = rotateVec(geo.positions[i], geo.positions[i + 1], geo.positions[i + 2]);
    geo.positions[i] = rx + tx;
    geo.positions[i + 1] = ry + ty;
    geo.positions[i + 2] = rz + tz;

    const [nx, ny, nz] = rotateVec(geo.normals[i], geo.normals[i + 1], geo.normals[i + 2]);
    const nLen = Math.hypot(nx, ny, nz) || 1;
    geo.normals[i] = nx / nLen;
    geo.normals[i + 1] = ny / nLen;
    geo.normals[i + 2] = nz / nLen;
  }

  return geo;
}

// ============================================================================
// HIGH-CRAFT GEOMETRIC PRIMITIVES
// ============================================================================

export function createSubdividedBox(
  cx,
  cy,
  cz,
  sx,
  sy,
  sz,
  segX = 1,
  segY = 1,
  segZ = 1,
) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;

  function addGridFace(originFn, normal, uLen, vLen, uSegs, vSegs) {
    const startVertex = positions.length / 3;
    for (let j = 0; j <= vSegs; j++) {
      const vFrac = j / vSegs;
      for (let i = 0; i <= uSegs; i++) {
        const uFrac = i / uSegs;
        const [x, y, z] = originFn(uFrac, vFrac);
        positions.push(x + cx, y + cy, z + cz);
        normals.push(normal[0], normal[1], normal[2]);
        uvs.push(uFrac * uLen * 0.25, vFrac * vLen * 0.25);
      }
    }
    const stride = uSegs + 1;
    for (let j = 0; j < vSegs; j++) {
      for (let i = 0; i < uSegs; i++) {
        const a = startVertex + j * stride + i;
        const b = a + 1;
        const c = a + stride + 1;
        const d = a + stride;
        indices.push(a, b, c, a, c, d);
      }
    }
  }

  addGridFace((u, v) => [-hx + u * sx, -hy + v * sy, hz], [0, 0, 1], sx, sy, segX, segY);
  addGridFace((u, v) => [hx - u * sx, -hy + v * sy, -hz], [0, 0, -1], sx, sy, segX, segY);
  addGridFace((u, v) => [hx, -hy + v * sy, hz - u * sz], [1, 0, 0], sz, sy, segZ, segY);
  addGridFace((u, v) => [-hx, -hy + v * sy, -hz + u * sz], [-1, 0, 0], sz, sy, segZ, segY);
  addGridFace((u, v) => [-hx + u * sx, hy, hz - v * sz], [0, 1, 0], sx, sz, segX, segZ);
  addGridFace((u, v) => [-hx + u * sx, -hy, -hz + v * sz], [0, -1, 0], sx, sz, segX, segZ);

  return { positions, normals, uvs, indices };
}

export function createAutoBox(cx, cy, cz, sx, sy, sz, step = 1.15) {
  const segX = sx > step ? Math.min(Math.ceil(sx / step), 14) : 1;
  const segY = sy > step ? Math.min(Math.ceil(sy / step), 10) : 1;
  const segZ = sz > step ? Math.min(Math.ceil(sz / step), 12) : 1;
  return createSubdividedBox(cx, cy, cz, sx, sy, sz, segX, segY, segZ);
}

function buildRoundedTicks(totalLen, radius, edgeSegs) {
  const ticks = [0];
  const frac = Math.min(radius / Math.max(totalLen, 1e-4), 0.45);
  for (let i = 1; i <= edgeSegs; i++) {
    ticks.push(frac * (i / edgeSegs));
  }
  if (frac < 0.44) {
    ticks.push(0.5);
  }
  for (let i = edgeSegs - 1; i >= 1; i--) {
    ticks.push(1 - frac * (i / edgeSegs));
  }
  ticks.push(1);
  return ticks;
}

/**
 * Watertight analytical SDF-projected rounded prism with continuous vertex normals
 * packed cleanly around the beveled edges for sculptural cushions, stone slabs & joinery.
 */
export function createSmoothRoundedBox(cx, cy, cz, sx, sy, sz, radius = 0.04, edgeSegs = 2) {
  const r = Math.max(0.004, Math.min(radius, sx * 0.44, sy * 0.44, sz * 0.44));
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const ix = Math.max(hx - r, 0);
  const iy = Math.max(hy - r, 0);
  const iz = Math.max(hz - r, 0);

  const tx = buildRoundedTicks(sx, r, edgeSegs);
  const ty = buildRoundedTicks(sy, r, edgeSegs);
  const tz = buildRoundedTicks(sz, r, edgeSegs);

  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  function pushRoundedPoint(x, y, z, u, v, uLen, vLen) {
    const qx = Math.max(-ix, Math.min(ix, x));
    const qy = Math.max(-iy, Math.min(iy, y));
    const qz = Math.max(-iz, Math.min(iz, z));
    let dx = x - qx;
    let dy = y - qy;
    let dz = z - qz;
    const len = Math.hypot(dx, dy, dz);
    if (len > 1e-6) {
      dx /= len;
      dy /= len;
      dz /= len;
    } else {
      dy = 1;
    }
    positions.push(cx + qx + dx * r, cy + qy + dy * r, cz + qz + dz * r);
    normals.push(dx, dy, dz);
    uvs.push(u * uLen * 0.25, v * vLen * 0.25);
  }

  function addParamFace(uTicks, vTicks, posFn, uLen, vLen) {
    const startVertex = positions.length / 3;
    const uCount = uTicks.length;
    const vCount = vTicks.length;
    for (let j = 0; j < vCount; j++) {
      const v = vTicks[j];
      for (let i = 0; i < uCount; i++) {
        const u = uTicks[i];
        const [x, y, z] = posFn(u, v);
        pushRoundedPoint(x, y, z, u, v, uLen, vLen);
      }
    }
    for (let j = 0; j < vCount - 1; j++) {
      for (let i = 0; i < uCount - 1; i++) {
        const a = startVertex + j * uCount + i;
        const b = a + 1;
        const c = a + uCount + 1;
        const d = a + uCount;
        indices.push(a, b, c, a, c, d);
      }
    }
  }

  addParamFace(tx, ty, (u, v) => [-hx + u * sx, -hy + v * sy, hz], sx, sy);
  addParamFace(tx, ty, (u, v) => [hx - u * sx, -hy + v * sy, -hz], sx, sy);
  addParamFace(tz, ty, (u, v) => [hx, -hy + v * sy, hz - u * sz], sz, sy);
  addParamFace(tz, ty, (u, v) => [-hx, -hy + v * sy, -hz + u * sz], sz, sy);
  addParamFace(tx, tz, (u, v) => [-hx + u * sx, hy, hz - v * sz], sx, sz);
  addParamFace(tx, tz, (u, v) => [-hx + u * sx, -hy, -hz + v * sz], sx, sz);

  return { positions, normals, uvs, indices };
}

export function createBeveledBox(cx, cy, cz, sx, sy, sz, bevel = 0.03) {
  return createSmoothRoundedBox(cx, cy, cz, sx, sy, sz, bevel, 2);
}

export function createAngledBox(cx, cy, cz, sx, sy, sz, rotX, rotY, rotZ = 0, radius = 0) {
  const base =
    radius > 0
      ? createSmoothRoundedBox(0, 0, 0, sx, sy, sz, radius, 2)
      : createSubdividedBox(0, 0, 0, sx, sy, sz, 2, 1, 2);
  return transformGeo(base, cx, cy, cz, rotX, rotY, rotZ);
}

/**
 * Smooth lathed/revolved 3D profile around vertical Y axis.
 * profile: array of [radius, y] points ordered bottom -> top.
 */
export function createRevolvedMesh(profile, segments = 16, cx = 0, cy = 0, cz = 0) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const ringCount = profile.length;
  const profileNormals = [];
  for (let i = 0; i < ringCount; i++) {
    const prev = profile[Math.max(0, i - 1)];
    const next = profile[Math.min(ringCount - 1, i + 1)];
    const dr = next[0] - prev[0];
    const dy = next[1] - prev[1];
    // Outward 2D normal perpendicular to (dr, dy) -> (dy, -dr)
    const len = Math.hypot(dy, dr) || 1;
    profileNormals.push([dy / len, -dr / len]);
  }

  for (let rIdx = 0; rIdx < ringCount; rIdx++) {
    const [rad, y] = profile[rIdx];
    const [nr, ny] = profileNormals[rIdx];
    const vCoord = rIdx / Math.max(ringCount - 1, 1);

    for (let s = 0; s <= segments; s++) {
      const u = s / segments;
      const theta = u * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      positions.push(cx + cos * rad, cy + y, cz + sin * rad);
      if (rad < 1e-4) {
        const capY = rIdx === 0 ? -1 : 1;
        normals.push(0, capY, 0);
      } else {
        normals.push(cos * nr, ny, sin * nr);
      }
      uvs.push(u, vCoord);
    }
  }

  const stride = segments + 1;
  for (let rIdx = 0; rIdx < ringCount - 1; rIdx++) {
    for (let s = 0; s < segments; s++) {
      const a = rIdx * stride + s;
      const b = a + 1;
      const c = a + stride + 1;
      const d = a + stride;
      indices.push(a, b, c, a, c, d);
    }
  }

  return { positions, normals, uvs, indices };
}

/**
 * Sweeps a circular cross-section through 3D points with tapered radius.
 */
export function createSweptTube(points, rStart, rEnd, segments = 8) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const nPts = points.length;
  for (let i = 0; i < nPts; i++) {
    const t = i / Math.max(nPts - 1, 1);
    const p = points[i];
    const pPrev = points[Math.max(0, i - 1)];
    const pNext = points[Math.min(nPts - 1, i + 1)];
    let tx = pNext[0] - pPrev[0];
    let ty = pNext[1] - pPrev[1];
    let tz = pNext[2] - pPrev[2];
    const tLen = Math.hypot(tx, ty, tz) || 1;
    tx /= tLen;
    ty /= tLen;
    tz /= tLen;

    // Pick stable up vector
    const upX = Math.abs(ty) > 0.92 ? 1 : 0;
    const upY = Math.abs(ty) > 0.92 ? 0 : 1;
    const upZ = 0;

    // bx = cross(T, up)
    let bx = ty * upZ - tz * upY;
    let by = tz * upX - tx * upZ;
    let bz = tx * upY - ty * upX;
    const bLen = Math.hypot(bx, by, bz) || 1;
    bx /= bLen;
    by /= bLen;
    bz /= bLen;

    // nx = cross(B, T)
    const nx = by * tz - bz * ty;
    const ny = bz * tx - bx * tz;
    const nz = bx * ty - by * tx;

    const r = rStart + (rEnd - rStart) * t;
    for (let s = 0; s <= segments; s++) {
      const u = s / segments;
      const theta = u * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      const dirX = bx * cos + nx * sin;
      const dirY = by * cos + ny * sin;
      const dirZ = bz * cos + nz * sin;

      positions.push(p[0] + dirX * r, p[1] + dirY * r, p[2] + dirZ * r);
      normals.push(dirX, dirY, dirZ);
      uvs.push(u, t * 2);
    }
  }

  const stride = segments + 1;
  for (let i = 0; i < nPts - 1; i++) {
    for (let s = 0; s < segments; s++) {
      const a = i * stride + s;
      const b = a + 1;
      const c = a + stride + 1;
      const d = a + stride;
      indices.push(a, c, b, a, d, c);
    }
  }

  return { positions, normals, uvs, indices };
}

export function createCurvedCylinder(
  cx,
  cyBase,
  cz,
  rBottom,
  rTop,
  height,
  tiltX,
  tiltZ,
  rings = 10,
  segments = 12,
  barkRings = false,
) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  for (let ring = 0; ring <= rings; ring++) {
    const t = ring / rings;
    const ease = t * t;
    const ringX = cx + tiltX * ease;
    const ringY = cyBase + height * t;
    const ringZ = cz + tiltZ * ease;
    const baseFlare = t < 0.12 ? (1 - t / 0.12) * 0.045 : 0;
    const ringPulse = barkRings ? Math.sin(ring * Math.PI * 1.8) * 0.008 : 0;
    const r = rBottom + (rTop - rBottom) * t + baseFlare + ringPulse;

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const theta = u * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      positions.push(ringX + cos * r, ringY, ringZ + sin * r);
      normals.push(cos, 0.08, sin);
      uvs.push(u * 2, t * 5);
    }
  }

  const stride = segments + 1;
  for (let ring = 0; ring < rings; ring++) {
    for (let i = 0; i < segments; i++) {
      const a = ring * stride + i;
      const b = a + 1;
      const c = a + stride + 1;
      const d = a + stride;
      indices.push(a, c, b, a, d, c);
    }
  }

  return { positions, normals, uvs, indices };
}

/**
 * Generates an organic multifaceted coastal stone/lava boulder from displaced rings.
 */
export function createCoastalBoulder(cx, cy, cz, rx, ry, rz, seed = 1) {
  const pts = [];
  const rings = 5;
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    const angle = t * Math.PI;
    const w = Math.sin(angle) * (0.9 + 0.15 * Math.sin(seed * 3.1 + i * 2.2));
    const y = -Math.cos(angle) * ry * 0.55;
    pts.push([i === 0 || i === rings ? 0 : w * rx, y]);
  }
  const mesh = createRevolvedMesh(pts, 9, 0, 0, 0);
  // Subtle non-uniform organic flatten & asymmetry
  for (let i = 0; i < mesh.positions.length; i += 3) {
    const px = mesh.positions[i];
    const py = mesh.positions[i + 1];
    const pz = mesh.positions[i + 2];
    const n = 1 + 0.14 * Math.sin(px * 4.2 + seed) * Math.cos(pz * 3.9 - seed);
    mesh.positions[i] = cx + px * n;
    mesh.positions[i + 1] = cy + Math.max(py * (0.85 + 0.2 * Math.sin(seed)), -ry * 0.35);
    mesh.positions[i + 2] = cz + pz * (rz / Math.max(rx, 0.01)) * n;
  }
  return mesh;
}

// ============================================================================
// SCULPTED BOTANICALS (PALMS, FEATHERED FRONDS, AGAVE ROSETTES, PLANTERS)
// ============================================================================

function createSweptFrond(originX, originY, originZ, yaw, length, archHeight, droopDrop, leafletPairs = 11) {
  const spineSegs = 8;
  const spinePts = [];
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  const evalSpine = (u) => {
    const reach = u * length;
    const dy = Math.sin(u * Math.PI * 0.8) * archHeight - Math.pow(u, 2.05) * droopDrop;
    return [
      originX + sinY * reach,
      originY + dy,
      originZ + cosY * reach,
    ];
  };

  for (let i = 0; i <= spineSegs; i++) {
    spinePts.push(evalSpine(i / spineSegs));
  }

  const parts = [createSweptTube(spinePts, 0.034, 0.008, 6)];

  // Lush continuous 3-segment curved lanceolate leaflets along both sides of the spine
  for (let p = 1; p <= leafletPairs; p++) {
    const u = 0.1 + (p / (leafletPairs + 0.4)) * 0.86;
    const basePt = evalSpine(u);
    const leafLen = (0.44 + 0.62 * Math.sin(Math.pow(u, 0.82) * Math.PI)) * (length / 2.45);
    const leafW = 0.062 + 0.024 * Math.sin(u * Math.PI);

    for (const side of [-1, 1]) {
      const splayYaw = yaw + side * (1.06 - u * 0.38);
      const liftAngle = 0.24 - u * 0.28;
      const sx = Math.sin(splayYaw);
      const cz = Math.cos(splayYaw);
      const q1 = [
        basePt[0] + sx * leafLen * 0.34,
        basePt[1] + liftAngle * leafLen * 0.3,
        basePt[2] + cz * leafLen * 0.34,
      ];
      const q2 = [
        basePt[0] + sx * leafLen * 0.68,
        basePt[1] + liftAngle * leafLen * 0.12 - leafLen * 0.14,
        basePt[2] + cz * leafLen * 0.68,
      ];
      const tipPt = [
        basePt[0] + sx * leafLen,
        basePt[1] - leafLen * 0.38,
        basePt[2] + cz * leafLen,
      ];

      const pX = cz * leafW * 0.5;
      const pZ = -sx * leafW * 0.5;
      const pX2 = cz * leafW * 0.34;
      const pZ2 = -sx * leafW * 0.34;

      const positions = [
        // Top surface (6 verts)
        basePt[0], basePt[1], basePt[2],
        q1[0] - pX, q1[1], q1[2] - pZ,
        q1[0] + pX, q1[1] + 0.014, q1[2] + pZ,
        q2[0] - pX2, q2[1], q2[2] - pZ2,
        q2[0] + pX2, q2[1] + 0.01, q2[2] + pZ2,
        tipPt[0], tipPt[1], tipPt[2],
        // Underside (6 verts)
        basePt[0], basePt[1] - 0.008, basePt[2],
        q1[0] - pX, q1[1] - 0.008, q1[2] - pZ,
        q1[0] + pX, q1[1] + 0.006, q1[2] + pZ,
        q2[0] - pX2, q2[1] - 0.008, q2[2] - pZ2,
        q2[0] + pX2, q2[1] + 0.002, q2[2] + pZ2,
        tipPt[0], tipPt[1] - 0.008, tipPt[2],
      ];
      const normals = [
        0, 0.94, 0.34,
        0, 0.94, 0.34,
        0, 0.94, 0.34,
        0, 0.86, 0.5,
        0, 0.86, 0.5,
        0, 0.72, 0.68,
        0, -0.94, -0.34,
        0, -0.94, -0.34,
        0, -0.94, -0.34,
        0, -0.86, -0.5,
        0, -0.86, -0.5,
        0, -0.72, -0.68,
      ];
      const uvs = [
        0, 0, 0.35, 0, 0.35, 1, 0.7, 0.1, 0.7, 0.9, 1, 0.5,
        0, 0, 0.35, 0, 0.35, 1, 0.7, 0.1, 0.7, 0.9, 1, 0.5,
      ];
      const indices = [
        0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4,
        6, 8, 7, 7, 8, 9, 8, 10, 9, 9, 10, 11,
      ];
      parts.push({ positions, normals, uvs, indices });
    }
  }

  return mergeGeometriesToRaw(parts);
}

function createSculptedAgave(gx, gy, gz, scale = 1.0) {
  const parts = [];
  const tiers = [
    { blades: 7, radius: 0.42 * scale, pitch: 0.25, height: 0.36 * scale, offset: 0 },
    { blades: 6, radius: 0.32 * scale, pitch: 0.62, height: 0.46 * scale, offset: 0.52 },
    { blades: 5, radius: 0.18 * scale, pitch: 1.05, height: 0.52 * scale, offset: 0.24 },
  ];

  for (const tier of tiers) {
    for (let i = 0; i < tier.blades; i++) {
      const a = (i / tier.blades) * Math.PI * 2 + tier.offset;
      const sx = Math.sin(a);
      const cz = Math.cos(a);
      const px = cz;
      const pz = -sx;
      const wBase = 0.078 * scale;
      const wMid = 0.056 * scale;
      const reach = tier.radius * 1.25;
      const midH = tier.height * 0.56;
      const tipH = tier.height * (0.88 + tier.pitch * 0.14);

      const bX = gx + sx * 0.06 * scale;
      const bZ = gz + cz * 0.06 * scale;
      const mX = gx + sx * reach * 0.54;
      const mZ = gz + cz * reach * 0.54;
      const tX = gx + sx * reach;
      const tZ = gz + cz * reach;

      const positions = [
        bX - px * wBase, gy + 0.04, bZ - pz * wBase,
        bX + px * wBase, gy + 0.04, bZ + pz * wBase,
        mX - px * wMid, gy + midH, mZ - pz * wMid,
        mX + px * wMid, gy + midH, mZ + pz * wMid,
        tX, gy + tipH, tZ,
      ];
      const normals = [
        sx * 0.3, 0.9, cz * 0.3,
        sx * 0.3, 0.9, cz * 0.3,
        sx * 0.45, 0.84, cz * 0.45,
        sx * 0.45, 0.84, cz * 0.45,
        sx * 0.6, 0.72, cz * 0.6,
      ];
      const uvs = [0, 0, 1, 0, 0.15, 0.55, 0.85, 0.55, 0.5, 1];
      const indices = [
        0, 1, 2, 1, 3, 2,
        2, 3, 4,
        // underside for double-sided solidity
        0, 2, 1, 1, 2, 3, 2, 4, 3,
      ];
      parts.push({ positions, normals, uvs, indices });
    }
  }

  return mergeGeometriesToRaw(parts);
}

/**
 * High-craft coastal palm grove & succulent planter foliage builder.
 * Produces smooth ringed trunks, coconut clusters, feathered compound fronds,
 * sculpted agave rosettes, and volcanic planter rocks.
 */
export function buildPalmCluster(palmSpecs, agaveCenters) {
  const trunks = [];
  const canopy = [];
  const planterRocks = [];

  for (const palm of palmSpecs) {
    const rings = 14;
    trunks.push(
      createCurvedCylinder(
        palm.x,
        0,
        palm.z,
        palm.rBottom ?? 0.21,
        palm.rTop ?? 0.095,
        palm.height,
        palm.tiltX,
        palm.tiltZ,
        rings,
        12,
        true,
      ),
    );

    const tx = palm.x + palm.tiltX;
    const ty = palm.height;
    const tz = palm.z + palm.tiltZ;

    // Subtle green crownshaft & coconut cluster beneath frond head
    canopy.push(
      createRevolvedMesh(
        [
          [0.09, -0.32],
          [0.125, -0.1],
          [0.14, 0.08],
          [0.0, 0.16],
        ],
        10,
        tx,
        ty,
        tz,
      ),
    );
    for (let c = 0; c < 4; c++) {
      const ca = (c / 4) * Math.PI * 2 + palm.x;
      trunks.push(
        createRevolvedMesh(
          [
            [0.0, -0.09],
            [0.075, -0.04],
            [0.075, 0.04],
            [0.0, 0.09],
          ],
          8,
          tx + Math.sin(ca) * 0.14,
          ty - 0.14,
          tz + Math.cos(ca) * 0.14,
        ),
      );
    }

    // 16 compound arching feathered fronds in upper/mid/lower whorls
    const frondCount = 16;
    for (let k = 0; k < frondCount; k++) {
      const tier = k % 3;
      const yaw = (k / frondCount) * Math.PI * 2 + palm.height * 0.37 + tier * 0.14;
      const len = tier === 0 ? 1.8 : tier === 1 ? 2.42 : 2.68;
      const arch = tier === 0 ? 0.68 : tier === 1 ? 0.44 : 0.26;
      const droop = tier === 0 ? 0.48 : tier === 1 ? 0.94 : 1.38;
      canopy.push(createSweptFrond(tx, ty + 0.06, tz, yaw, len, arch, droop, tier === 0 ? 10 : 12));
    }

    // Grounded boulder ring around palm root collar
    planterRocks.push(
      createCoastalBoulder(palm.x + 0.32, 0.12, palm.z + 0.24, 0.28, 0.16, 0.22, palm.x),
      createCoastalBoulder(palm.x - 0.28, 0.1, palm.z + 0.3, 0.22, 0.14, 0.2, palm.z + 2),
    );
  }

  for (let i = 0; i < agaveCenters.length; i++) {
    const [gx, gy, gz] = agaveCenters[i];
    canopy.push(createSculptedAgave(gx, gy, gz, 0.95));
    planterRocks.push(
      createCoastalBoulder(gx + 0.36, gy + 0.08, gz - 0.22, 0.24, 0.14, 0.19, i + 1),
      createCoastalBoulder(gx - 0.3, gy + 0.07, gz + 0.28, 0.2, 0.12, 0.18, i + 4),
    );
  }

  return { trunks, canopy, planterRocks };
}

// ============================================================================
// ARCHITECTURAL FACADE, STAIR, RAILING & DECK ASSEMBLIES
// ============================================================================

/**
 * Generates an anodized bronze window bay with outer casing, slim mullions,
 * recessed sill drip edge, and clean clear glass panes.
 */
export function createWindowAssembly({
  cx,
  cy,
  cz,
  width,
  height,
  axis = "z",
  mullions = 2,
  includeGlass = true,
  frameDepth = 0.16,
  frameThick = 0.065,
}) {
  const frames = [];
  const glass = [];
  const halfW = width / 2;
  const halfH = height / 2;

  if (axis === "z") {
    // Top, Bottom, Left, Right perimeter jambs
    frames.push(
      createBeveledBox(cx, cy + halfH - frameThick / 2, cz, width, frameThick, frameDepth, 0.012),
      createBeveledBox(cx, cy - halfH + frameThick / 2, cz, width, frameThick, frameDepth, 0.012),
      createBeveledBox(cx - halfW + frameThick / 2, cy, cz, frameThick, height - frameThick * 2, frameDepth, 0.012),
      createBeveledBox(cx + halfW - frameThick / 2, cy, cz, frameThick, height - frameThick * 2, frameDepth, 0.012),
      // Exterior bronze sill drip lip
      createAutoBox(cx, cy - halfH - 0.015, cz + frameDepth * 0.35, width + 0.08, 0.025, frameDepth * 0.7, 1.0),
    );
    for (let i = 1; i <= mullions; i++) {
      const mx = cx - halfW + (i / (mullions + 1)) * width;
      frames.push(createBeveledBox(mx, cy, cz, 0.036, height - frameThick * 2, frameDepth * 0.72, 0.008));
    }
    if (includeGlass) {
      glass.push(createAutoBox(cx, cy, cz, width - frameThick * 1.6, height - frameThick * 1.6, 0.026, 1.6));
    }
  } else {
    frames.push(
      createBeveledBox(cx, cy + halfH - frameThick / 2, cz, frameDepth, frameThick, width, 0.012),
      createBeveledBox(cx, cy - halfH + frameThick / 2, cz, frameDepth, frameThick, width, 0.012),
      createBeveledBox(cx, cy, cz - halfW + frameThick / 2, frameDepth, height - frameThick * 2, frameThick, 0.012),
      createBeveledBox(cx, cy, cz + halfW - frameThick / 2, frameDepth, height - frameThick * 2, frameThick, 0.012),
    );
    for (let i = 1; i <= mullions; i++) {
      const mz = cz - halfW + (i / (mullions + 1)) * width;
      frames.push(createBeveledBox(cx, cy, mz, frameDepth * 0.72, height - frameThick * 2, 0.036, 0.008));
    }
    if (includeGlass) {
      glass.push(createAutoBox(cx, cy, cz, 0.026, height - frameThick * 1.6, width - frameThick * 1.6, 1.6));
    }
  }

  return { frames, glass };
}

/**
 * Frameless clear laminated glass balustrade with brushed-bronze base spigots
 * and sleek slim bronze top handrail.
 */
export function createGlassBalustrade(x1, z1, x2, z2, yBase, height = 1.02) {
  const frames = [];
  const glass = [];
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.1) return { frames, glass };

  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const yaw = Math.atan2(dx, dz);

  // Main glass panel
  glass.push(createAngledBox(cx, yBase + height * 0.5, cz, 0.024, height - 0.04, len, 0, yaw));
  // Slim bronze cap rail
  frames.push(createAngledBox(cx, yBase + height, cz, 0.046, 0.028, len + 0.04, 0, yaw, 0, 0.006));

  // Brushed-bronze mounting spigots + end vertical posts
  const spigotCount = Math.max(2, Math.round(len / 1.35) + 1);
  for (let i = 0; i < spigotCount; i++) {
    const t = spigotCount === 1 ? 0.5 : i / (spigotCount - 1);
    const sx = x1 + dx * t;
    const sz = z1 + dz * t;
    const isEnd = i === 0 || i === spigotCount - 1;
    if (isEnd) {
      frames.push(createAngledBox(sx, yBase + height * 0.5, sz, 0.048, height, 0.048, 0, yaw, 0, 0.008));
    } else {
      frames.push(createAngledBox(sx, yBase + 0.08, sz, 0.056, 0.16, 0.045, 0, yaw, 0, 0.006));
    }
  }

  return { frames, glass };
}

/**
 * Poolside minimalist bronze handrail descending beside recessed steps.
 */
export function createPoolStepHandrail(x, yDeck, zStart, zEnd) {
  const pts = [
    [x, yDeck - 0.25, zStart],
    [x, yDeck + 0.78, zStart],
    [x, yDeck + 0.78, zEnd],
    [x, yDeck - 0.45, zEnd],
  ];
  return [createSweptTube(pts, 0.022, 0.022, 8)];
}

/**
 * Fluted timber louvers or under-soffit architectural rafters.
 */
export function createTimberRafters({ cx, cy, cz, span, count, axis = "x", w = 0.075, h = 0.16, length = 3.2 }) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const frac = count === 1 ? 0 : i / (count - 1) - 0.5;
    if (axis === "x") {
      parts.push(createBeveledBox(cx + frac * span, cy, cz, w, h, length, 0.01));
    } else {
      parts.push(createBeveledBox(cx, cy, cz + frac * span, length, h, w, 0.01));
    }
  }
  return parts;
}

/**
 * Segmented architectural travertine terrace apron around a pool basin,
 * adding subtle chamfered stone paver reveals & dark basalt infinity weir lip.
 */
export function createInfinityPoolEnsemble({
  plinthX = 0,
  plinthZ = 4.6,
  plinthW = 18.8,
  plinthD = 12.8,
  poolX = -0.35,
  poolZ = 4.9,
  poolW = 10.6,
  poolD = 4.1,
  waterY = 0.11,
}) {
  const siteParts = [];
  const waterParts = [];
  const basaltParts = [];
  const stairParts = [];
  const frameParts = [];
  const emissiveParts = [];

  // Stepped floating coastal seawall plinth with recessed dark basalt apron meeting surrounding ocean
  siteParts.push(
    createSmoothRoundedBox(plinthX, -0.05, plinthZ, plinthW, 0.36, plinthD, 0.03, 2),
    createSmoothRoundedBox(plinthX, -0.32, plinthZ, plinthW + 1.1, 0.24, plinthD + 1.1, 0.03, 1),
  );
  basaltParts.push(
    createAutoBox(plinthX, -0.22, plinthZ, plinthW - 0.3, 0.14, plinthD - 0.3, 2.0),
    createAutoBox(plinthX, -0.45, plinthZ, plinthW + 1.35, 0.16, plinthD + 1.35, 2.0),
  );

  // Large-format chamfered travertine terrace coping strips framing the pool
  const poolMinX = poolX - poolW / 2;
  const poolMaxX = poolX + poolW / 2;
  const poolMinZ = poolZ - poolD / 2;
  const poolMaxZ = poolZ + poolD / 2;

  // Pool basin recessed interior trough & infinity weir lip
  basaltParts.push(
    // Dark infinity weir coping edge facing lagoon (+Z) and sides
    createBeveledBox(poolX, waterY + 0.035, poolMaxZ + 0.09, poolW + 0.32, 0.09, 0.18, 0.012),
    createBeveledBox(poolMinX - 0.09, waterY + 0.035, poolZ, 0.18, 0.09, poolD + 0.18, 0.012),
    createBeveledBox(poolMaxX + 0.09, waterY + 0.035, poolZ, 0.18, 0.09, poolD + 0.18, 0.012),
    // Trough underwater perimeter floor
    createAutoBox(poolX, -0.14, poolZ, poolW, 0.08, poolD, 2.0),
  );

  // Subtle submerged stone steps at one end of the pool + underwater glow strips
  for (let s = 0; s < 3; s++) {
    stairParts.push(
      createSmoothRoundedBox(
        poolMinX + 0.45 + s * 0.38,
        waterY - 0.04 - s * 0.09,
        poolMinZ + 0.72,
        0.4,
        0.08,
        1.15,
        0.015,
        1,
      ),
    );
  }
  emissiveParts.push(
    createAutoBox(poolX - 2.6, waterY - 0.07, poolMinZ + 0.05, 0.28, 0.05, 0.04, 0.3),
    createAutoBox(poolX + 0.0, waterY - 0.07, poolMinZ + 0.05, 0.28, 0.05, 0.04, 0.3),
    createAutoBox(poolX + 2.6, waterY - 0.07, poolMinZ + 0.05, 0.28, 0.05, 0.04, 0.3),
  );
  frameParts.push(...createPoolStepHandrail(poolMinX + 0.2, 0.22, poolMinZ + 0.02, poolMinZ + 1.05));

  // Water surface
  waterParts.push(createAutoBox(poolX, waterY, poolZ, poolW - 0.04, 0.05, poolD - 0.04, 1.2));

  // Scored travertine pavers flanking the pool deck
  for (let i = -3; i <= 3; i++) {
    siteParts.push(
      createSmoothRoundedBox(poolX + i * 1.48, 0.145, poolMinZ - 0.65, 1.42, 0.04, 1.05, 0.012, 1),
    );
  }

  return { siteParts, waterParts, basaltParts, stairParts, frameParts, emissiveParts };
}

// ============================================================================
// LUXURY INTERIOR FURNITURE & MILLWORK ASSEMBLIES
// ============================================================================

/**
 * Modular linen boucle sofa with blackened-bronze plinth, individual seat cushions,
 * tailored rounded backrest, padded armrests, and soft angled scatter pillows.
 */
export function createSofaAssembly({ cx, cy = 0.22, cz, length = 3.1, depth = 0.98, facingAngle = 0, seats = 3 }) {
  const frames = [];
  const upholstery = [];

  // Recessed bronze shadow base + main deck
  frames.push(createSmoothRoundedBox(0, 0.06, 0, length - 0.14, 0.12, depth - 0.14, 0.015, 1));
  upholstery.push(createSmoothRoundedBox(0, 0.16, 0, length, 0.1, depth, 0.03, 2));

  // Individual plush seat cushions with slight tailored seam separation
  const armW = 0.2;
  const innerL = length - armW * 2;
  const seatW = innerL / seats - 0.025;
  for (let i = 0; i < seats; i++) {
    const sx = -innerL / 2 + (i + 0.5) * (innerL / seats);
    upholstery.push(createSmoothRoundedBox(sx, 0.29, 0.05, seatW, 0.17, depth - 0.22, 0.055, 2));
    // Backrest cushion per seat bay
    upholstery.push(
      createAngledBox(sx, 0.53, -depth / 2 + 0.24, seatW - 0.02, 0.36, 0.22, -0.16, 0, 0, 0.055),
    );
  }

  // Tailored outer back frame & wide sculpted armrests
  upholstery.push(
    createSmoothRoundedBox(0, 0.44, -depth / 2 + 0.1, length, 0.5, 0.2, 0.045, 2),
    createSmoothRoundedBox(-length / 2 + armW / 2, 0.41, 0, armW, 0.44, depth, 0.045, 2),
    createSmoothRoundedBox(length / 2 - armW / 2, 0.41, 0, armW, 0.44, depth, 0.045, 2),
  );

  // Soft corner scatter pillows
  upholstery.push(
    createAngledBox(-innerL / 2 + 0.16, 0.49, -depth / 2 + 0.34, 0.34, 0.3, 0.12, -0.28, 0.42, 0.08, 0.045),
    createAngledBox(innerL / 2 - 0.16, 0.49, -depth / 2 + 0.34, 0.34, 0.3, 0.12, -0.28, -0.42, -0.08, 0.045),
  );

  const fMerged = mergeGeometriesToRaw(frames);
  const uMerged = mergeGeometriesToRaw(upholstery);
  return {
    frames: [transformGeo(fMerged, cx, cy, cz, 0, facingAngle, 0)],
    upholstery: [transformGeo(uMerged, cx, cy, cz, 0, facingAngle, 0)],
  };
}

/**
 * Architectural sling lounge chair (solid oiled-teak frame + plush boucle cushions).
 */
export function createLoungeChair({ cx, cy = 0.22, cz, rotY = 0 }) {
  const wood = [];
  const upholstery = [];

  // Teak frame legs & side rails
  for (const sx of [-0.36, 0.36]) {
    wood.push(
      createSmoothRoundedBox(sx, 0.22, 0.34, 0.055, 0.44, 0.055, 0.015, 1),
      createSmoothRoundedBox(sx, 0.22, -0.34, 0.055, 0.44, 0.055, 0.015, 1),
      createSmoothRoundedBox(sx, 0.44, 0, 0.06, 0.05, 0.78, 0.015, 1),
    );
  }
  wood.push(createSmoothRoundedBox(0, 0.22, 0, 0.72, 0.05, 0.68, 0.012, 1));

  // Plush rounded seat & pitched backrest
  upholstery.push(
    createSmoothRoundedBox(0, 0.32, 0.03, 0.68, 0.15, 0.66, 0.05, 2),
    createAngledBox(0, 0.56, -0.24, 0.66, 0.42, 0.17, -0.22, 0, 0, 0.05),
  );

  return {
    wood: [transformGeo(mergeGeometriesToRaw(wood), cx, cy, cz, 0, rotY, 0)],
    upholstery: [transformGeo(mergeGeometriesToRaw(upholstery), cx, cy, cz, 0, rotY, 0)],
  };
}

/**
 * Poolside teak & cream boucle sun daybed lounger with hinged backrest & head bolster.
 */
export function createDaybedLounger({ cx, cy = 0.18, cz, rotY = 0 }) {
  const wood = [];
  const upholstery = [];

  // Teak base rail & recessed legs
  wood.push(
    createSmoothRoundedBox(0, 0.16, 0, 0.84, 0.07, 1.98, 0.02, 1),
    createSmoothRoundedBox(-0.34, 0.06, -0.78, 0.06, 0.12, 0.06, 0.01, 1),
    createSmoothRoundedBox(0.34, 0.06, -0.78, 0.06, 0.12, 0.06, 0.01, 1),
    createSmoothRoundedBox(-0.34, 0.06, 0.78, 0.06, 0.12, 0.06, 0.01, 1),
    createSmoothRoundedBox(0.34, 0.06, 0.78, 0.06, 0.12, 0.06, 0.01, 1),
  );

  // Mattress deck + angled upper headrest + bolster roll
  upholstery.push(
    createSmoothRoundedBox(0, 0.25, -0.22, 0.78, 0.13, 1.38, 0.045, 2),
    createAngledBox(0, 0.4, 0.68, 0.76, 0.13, 0.6, -0.45, 0, 0, 0.045),
    transformGeo(
      createCurvedCylinder(0, 0.56, 0.78, 0.075, 0.075, 0.54, 0, 0, 2, 10),
      0,
      0,
      0,
      0,
      0,
      Math.PI / 2,
    ),
  );
  // Adjust bolster cleanly above backrest
  upholstery[upholstery.length - 1] = transformGeo(
    createCurvedCylinder(0, -0.27, 0, 0.075, 0.075, 0.54, 0, 0, 2, 10),
    0,
    0.55,
    0.72,
    0,
    0,
    Math.PI / 2,
  );

  return {
    wood: [transformGeo(mergeGeometriesToRaw(wood), cx, cy, cz, 0, rotY, 0)],
    upholstery: [transformGeo(mergeGeometriesToRaw(upholstery), cx, cy, cz, 0, rotY, 0)],
  };
}

/**
 * Carved monolithic travertine coffee table on twin drum pedestals with ceramic vessel.
 */
export function createCoffeeTable({ cx, cy = 0.22, cz, w = 1.65, d = 0.92, h = 0.36 }) {
  const stone = [
    createSmoothRoundedBox(cx, cy + h - 0.05, cz, w, 0.1, d, 0.035, 2),
    createRevolvedMesh(
      [
        [w * 0.18, 0],
        [w * 0.17, h - 0.08],
        [w * 0.14, h - 0.06],
      ],
      14,
      cx - w * 0.24,
      cy,
      cz,
    ),
    createRevolvedMesh(
      [
        [w * 0.18, 0],
        [w * 0.17, h - 0.08],
        [w * 0.14, h - 0.06],
      ],
      14,
      cx + w * 0.24,
      cy,
      cz,
    ),
  ];

  // Sculptural ceramic vessel, slim bronze tray & stacked hardcover art books on tabletop
  const decorStone = [
    createRevolvedMesh(
      [
        [0.06, 0],
        [0.125, 0.09],
        [0.11, 0.19],
        [0.055, 0.24],
        [0.07, 0.27],
        [0.045, 0.27],
        [0.04, 0.21],
      ],
      14,
      cx + 0.2,
      cy + h,
      cz + 0.06,
    ),
    // Small ceramic cup/vessel beside tray
    createRevolvedMesh(
      [
        [0.04, 0],
        [0.065, 0.05],
        [0.055, 0.09],
        [0.0, 0.09],
      ],
      10,
      cx - 0.14,
      cy + h + 0.02,
      cz + 0.04,
    ),
  ];
  const frames = [
    createSmoothRoundedBox(cx - 0.2, cy + h + 0.012, cz - 0.04, 0.38, 0.022, 0.28, 0.008, 1),
    // Staggered coffee-table architectural monograph books
    createAngledBox(cx + 0.02, cy + h + 0.018, cz - 0.14, 0.28, 0.032, 0.22, 0, 0.14, 0, 0.006),
    createAngledBox(cx + 0.03, cy + h + 0.046, cz - 0.13, 0.24, 0.026, 0.19, 0, -0.08, 0, 0.005),
  ];

  return { stone: [...stone, ...decorStone], frames };
}

/**
 * Full 6-to-8 seat travertine banquet dining table, curved architectural chairs,
 * ceramic centerpiece, and overhead suspended linear bronze/alabaster luminaire.
 */
export function createDiningEnsemble({ cx, cy = 0.22, cz, length = 2.6, width = 1.05, seatsPerSide = 3, axis = "z", ceilingY = 3.22 }) {
  const stone = [];
  const wood = [];
  const upholstery = [];
  const frames = [];
  const emissive = [];

  const tableH = 0.76;
  const isZ = axis === "z";
  const topW = isZ ? width : length;
  const topD = isZ ? length : width;

  // Monolithic chamfered travertine top & twin fluted drum pedestals
  stone.push(createSmoothRoundedBox(cx, cy + tableH - 0.045, cz, topW, 0.09, topD, 0.032, 2));
  const pedOffset = length * 0.27;
  for (const s of [-1, 1]) {
    const px = isZ ? cx : cx + s * pedOffset;
    const pz = isZ ? cz + s * pedOffset : cz;
    stone.push(
      createRevolvedMesh(
        [
          [0.24, 0],
          [0.22, 0.06],
          [0.17, 0.36],
          [0.2, tableH - 0.08],
          [0.0, tableH - 0.06],
        ],
        14,
        px,
        cy,
        pz,
      ),
    );
  }

  // Sculpted table centerpiece bowl
  stone.push(
    createRevolvedMesh(
      [
        [0.07, 0],
        [0.17, 0.06],
        [0.19, 0.12],
        [0.16, 0.12],
        [0.06, 0.04],
      ],
      14,
      cx,
      cy + tableH,
      cz,
    ),
  );

  // Curved timber & boucle chairs tucked cleanly around perimeter
  function addChair(chX, chZ, rotY) {
    const cWood = [
      createSmoothRoundedBox(-0.2, 0.22, 0.2, 0.038, 0.44, 0.038, 0.01, 1),
      createSmoothRoundedBox(0.2, 0.22, 0.2, 0.038, 0.44, 0.038, 0.01, 1),
      createSmoothRoundedBox(-0.2, 0.4, -0.2, 0.038, 0.78, 0.038, 0.01, 1),
      createSmoothRoundedBox(0.2, 0.4, -0.2, 0.038, 0.78, 0.038, 0.01, 1),
      createSmoothRoundedBox(0, 0.76, -0.21, 0.46, 0.09, 0.06, 0.02, 1),
    ];
    const cUph = [createSmoothRoundedBox(0, 0.46, 0, 0.44, 0.06, 0.44, 0.025, 2)];
    wood.push(transformGeo(mergeGeometriesToRaw(cWood), chX, cy, chZ, 0, rotY, 0));
    upholstery.push(transformGeo(mergeGeometriesToRaw(cUph), chX, cy, chZ, 0, rotY, 0));
  }

  for (let i = 0; i < seatsPerSide; i++) {
    const span = length * 0.68;
    const offset = seatsPerSide === 1 ? 0 : (i / (seatsPerSide - 1) - 0.5) * span;
    if (isZ) {
      addChair(cx - width * 0.5 - 0.24, cz + offset, Math.PI / 2);
      addChair(cx + width * 0.5 + 0.24, cz + offset, -Math.PI / 2);
    } else {
      addChair(cx + offset, cz - width * 0.5 - 0.24, 0);
      addChair(cx + offset, cz + width * 0.5 + 0.24, Math.PI);
    }
  }
  // Head & foot chairs
  if (isZ) {
    addChair(cx, cz - length * 0.5 - 0.26, 0);
    addChair(cx, cz + length * 0.5 + 0.26, Math.PI);
  } else {
    addChair(cx - length * 0.5 - 0.26, cz, Math.PI / 2);
    addChair(cx + length * 0.5 + 0.26, cz, -Math.PI / 2);
  }

  // Suspended linear bronze & alabaster glowing pendant luminaire above table
  const pendY = Math.min(cy + 2.28, ceilingY - 0.55);
  const rodH = Math.max(0.25, ceilingY - pendY);
  const lampSpan = length * 0.62;
  frames.push(
    createSmoothRoundedBox(cx, pendY, cz, isZ ? 0.07 : lampSpan, 0.055, isZ ? lampSpan : 0.07, 0.015, 1),
    createCurvedCylinder(
      isZ ? cx : cx - lampSpan * 0.32,
      pendY,
      isZ ? cz - lampSpan * 0.32 : cz,
      0.012,
      0.012,
      rodH,
      0,
      0,
      2,
      6,
    ),
    createCurvedCylinder(
      isZ ? cx : cx + lampSpan * 0.32,
      pendY,
      isZ ? cz + lampSpan * 0.32 : cz,
      0.012,
      0.012,
      rodH,
      0,
      0,
      2,
      6,
    ),
  );
  // Alabaster glowing globes / diffuser underside
  for (let g = -1; g <= 1; g++) {
    const gx = isZ ? cx : cx + g * lampSpan * 0.34;
    const gz = isZ ? cz + g * lampSpan * 0.34 : cz;
    emissive.push(
      createRevolvedMesh(
        [
          [0.0, -0.09],
          [0.085, -0.05],
          [0.09, 0.02],
          [0.04, 0.08],
          [0.0, 0.09],
        ],
        10,
        gx,
        pendY - 0.07,
        gz,
      ),
    );
  }

  return { stone, wood, upholstery, frames, emissive };
}

/**
 * Mitered monolithic travertine waterfall kitchen island, fluted vertical teak tall joinery,
 * minimalist gooseneck bronze faucet, and sculptural counter barstools.
 */
export function createKitchenEnsemble({
  islandX,
  islandY = 0.22,
  islandZ,
  islandW = 2.65,
  islandD = 0.98,
  wallX,
  wallZ,
  wallW = 3.2,
  wallH = 2.95,
  stoolSideZ = 0.72,
  stoolCount = 3,
}) {
  const stone = [];
  const wood = [];
  const upholstery = [];
  const frames = [];

  // Mitered waterfall stone island with recessed charcoal toe-kick
  frames.push(createAutoBox(islandX, islandY + 0.05, islandZ, islandW - 0.16, 0.1, islandD - 0.14, 1.0));
  stone.push(
    createSmoothRoundedBox(islandX, islandY + 0.5, islandZ, islandW, 0.8, islandD, 0.025, 2),
    // Subtle dark countertop shadow edge & undermount sink detail via bronze faucet
  );
  // Gooseneck curved bronze kitchen mixer tap
  frames.push(
    createSweptTube(
      [
        [islandX + 0.35, islandY + 0.9, islandZ - 0.15],
        [islandX + 0.35, islandY + 1.18, islandZ - 0.15],
        [islandX + 0.35, islandY + 1.24, islandZ - 0.06],
        [islandX + 0.35, islandY + 1.15, islandZ + 0.02],
      ],
      0.014,
      0.012,
      6,
    ),
  );

  // Sculptural barstools along island apron
  for (let i = 0; i < stoolCount; i++) {
    const sx = islandX + (i / Math.max(stoolCount - 1, 1) - 0.5) * (islandW * 0.65);
    const sz = islandZ + stoolSideZ;
    frames.push(
      createRevolvedMesh(
        [
          [0.19, 0],
          [0.19, 0.025],
          [0.032, 0.05],
          [0.028, 0.62],
        ],
        12,
        sx,
        islandY,
        sz,
      ),
    );
    upholstery.push(createSmoothRoundedBox(sx, islandY + 0.66, sz, 0.38, 0.09, 0.36, 0.035, 2));
  }

  // Tall fluted vertical teak pantry cabinetry backwall
  if (wallX !== undefined && wallZ !== undefined) {
    wood.push(createSmoothRoundedBox(wallX, islandY + wallH * 0.5, wallZ, wallW, wallH, 0.44, 0.02, 1));
    const slatCount = Math.floor(wallW / 0.18);
    for (let s = 0; s < slatCount; s++) {
      const fx = wallX - wallW * 0.46 + (s / Math.max(slatCount - 1, 1)) * (wallW * 0.92);
      wood.push(createAutoBox(fx, islandY + wallH * 0.5, wallZ + 0.24, 0.05, wallH - 0.1, 0.04, 1.5));
    }
  }

  return { stone, wood, upholstery, frames };
}

/**
 * Primary suite canopy platform bed with floating teak plinth, recessed under-bed glow,
 * slatted timber feature headboard, plush rounded duvet & angled pillows,
 * stone nightstands, and glowing warm bedside lamps.
 */
export function createBedEnsemble({ cx, cy = 3.45, cz, rotY = 0 }) {
  const wood = [];
  const upholstery = [];
  const stone = [];
  const emissive = [];

  // Floating teak bed plinth + recessed warm under-bed LED strip
  wood.push(createSmoothRoundedBox(0, 0.18, 0.05, 2.38, 0.22, 2.36, 0.025, 1));
  emissive.push(createAutoBox(0, 0.05, 0.05, 2.1, 0.03, 2.08, 1.0));

  // Slatted feature headboard panel
  wood.push(createSmoothRoundedBox(0, 0.72, -1.08, 3.35, 1.4, 0.14, 0.02, 1));
  for (let s = -10; s <= 10; s++) {
    wood.push(createAutoBox(s * 0.155, 0.72, -0.99, 0.055, 1.32, 0.04, 1.0));
  }

  // Plush rounded duvet mattress, folded linen throw at foot, twin angled pillows
  upholstery.push(
    createSmoothRoundedBox(0, 0.39, 0.04, 2.15, 0.24, 2.14, 0.07, 2),
    createSmoothRoundedBox(0, 0.44, 0.58, 2.22, 0.2, 0.72, 0.055, 2),
    createAngledBox(-0.52, 0.59, -0.7, 0.82, 0.18, 0.44, 0.34, 0, 0, 0.055),
    createAngledBox(0.52, 0.59, -0.7, 0.82, 0.18, 0.44, 0.34, 0, 0, 0.055),
  );

  // Twin fluted travertine nightstands & warm ceramic table lamps
  for (const side of [-1.42, 1.42]) {
    stone.push(
      createRevolvedMesh(
        [
          [0.24, 0],
          [0.23, 0.44],
          [0.26, 0.46],
          [0.0, 0.47],
        ],
        14,
        side,
        0,
        -0.76,
      ),
    );
    emissive.push(
      createRevolvedMesh(
        [
          [0.06, 0.48],
          [0.09, 0.58],
          [0.14, 0.62],
          [0.12, 0.79],
          [0.0, 0.8],
        ],
        12,
        side,
        0,
        -0.76,
      ),
    );
  }

  return {
    wood: [transformGeo(mergeGeometriesToRaw(wood), cx, cy, cz, 0, rotY, 0)],
    upholstery: [transformGeo(mergeGeometriesToRaw(upholstery), cx, cy, cz, 0, rotY, 0)],
    stone: [transformGeo(mergeGeometriesToRaw(stone), cx, cy, cz, 0, rotY, 0)],
    emissive: [transformGeo(mergeGeometriesToRaw(emissive), cx, cy, cz, 0, rotY, 0)],
  };
}

/**
 * Low honed travertine hearth plinth with darkened steel fire trough and warm glowing ember strip.
 */
export function createHearthAssembly({ cx, cy = 0.22, cz, w = 2.4, d = 0.75, axis = "z" }) {
  const isZ = axis === "z";
  const bw = isZ ? w : d;
  const bd = isZ ? d : w;
  return {
    stone: [createSmoothRoundedBox(cx, cy + 0.14, cz, bw, 0.28, bd, 0.025, 2)],
    charcoal: [createAutoBox(cx, cy + 0.29, cz, isZ ? w * 0.58 : 0.24, 0.04, isZ ? 0.24 : w * 0.58, 0.8)],
    emissive: [createAutoBox(cx, cy + 0.315, cz, isZ ? w * 0.48 : 0.1, 0.035, isZ ? 0.1 : w * 0.48, 0.5)],
  };
}

export function createWovenRug(cx, cy, cz, w, d) {
  return createSmoothRoundedBox(cx, cy, cz, w, 0.03, d, 0.012, 1);
}

/**
 * Framed architectural gallery artwork with bronze surround & warm top picture light.
 */
export function createFramedArtwork({ cx, cy, cz, w = 1.35, h = 1.75, rotY = 0 }) {
  const frames = [
    createSmoothRoundedBox(0, h / 2, 0, w, 0.05, 0.06, 0.01, 1),
    createSmoothRoundedBox(0, -h / 2, 0, w, 0.05, 0.06, 0.01, 1),
    createSmoothRoundedBox(-w / 2, 0, 0, 0.05, h, 0.06, 0.01, 1),
    createSmoothRoundedBox(w / 2, 0, 0, 0.05, h, 0.06, 0.01, 1),
    // Slim top gallery light arm
    createSmoothRoundedBox(0, h / 2 + 0.08, 0.08, w * 0.45, 0.024, 0.14, 0.006, 1),
  ];
  const canvas = [createAutoBox(0, 0, -0.012, w - 0.09, h - 0.09, 0.018, 1.0)];
  const emissive = [createAutoBox(0, h / 2 + 0.065, 0.13, w * 0.36, 0.016, 0.024, 0.5)];
  return {
    frames: [transformGeo(mergeGeometriesToRaw(frames), cx, cy, cz, 0, rotY, 0)],
    stone: [transformGeo(mergeGeometriesToRaw(canvas), cx, cy, cz, 0, rotY, 0)],
    emissive: [transformGeo(mergeGeometriesToRaw(emissive), cx, cy, cz, 0, rotY, 0)],
  };
}

/**
 * Coastal slatted timber & glowing alabaster floor lantern.
 */
export function createFloorLantern({ cx, cy = 0.22, cz, h = 0.72, w = 0.28 }) {
  const wood = [
    createSmoothRoundedBox(cx, cy + 0.025, cz, w, 0.05, w, 0.01, 1),
    createSmoothRoundedBox(cx, cy + h - 0.025, cz, w, 0.05, w, 0.01, 1),
  ];
  for (const dx of [-w * 0.44, w * 0.44]) {
    for (const dz of [-w * 0.44, w * 0.44]) {
      wood.push(createAutoBox(cx + dx, cy + h * 0.5, cz + dz, 0.028, h, 0.028, 0.5));
    }
  }
  const emissive = [
    createSmoothRoundedBox(cx, cy + h * 0.5, cz, w * 0.68, h * 0.78, w * 0.68, 0.03, 1),
  ];
  return { wood, emissive };
}

/**
 * Sculpted ceramic floor planter with branching indoor Monstera/Ficus botanical stems & curved leaves.
 */
export function createIndoorPlanter({ cx, cy = 0.22, cz, scale = 1.0 }) {
  const stone = [
    createRevolvedMesh(
      [
        [0.14 * scale, 0],
        [0.24 * scale, 0.24 * scale],
        [0.21 * scale, 0.42 * scale],
        [0.17 * scale, 0.43 * scale],
        [0.0, 0.39 * scale],
      ],
      14,
      cx,
      cy,
      cz,
    ),
  ];
  const stems = [];
  const leaves = [];
  const leafCount = 9;
  for (let i = 0; i < leafCount; i++) {
    const yaw = (i / leafCount) * Math.PI * 2 + scale * 1.1;
    const h = (0.68 + (i % 3) * 0.24) * scale;
    const spread = (0.32 + (i % 2) * 0.14) * scale;
    const sx = Math.sin(yaw);
    const czDir = Math.cos(yaw);
    const tipX = cx + sx * spread;
    const tipY = cy + h;
    const tipZ = cz + czDir * spread;
    stems.push(
      createSweptTube(
        [
          [cx, cy + 0.36 * scale, cz],
          [cx + sx * spread * 0.4, cy + h * 0.65, cz + czDir * spread * 0.4],
          [tipX, tipY, tipZ],
        ],
        0.015 * scale,
        0.008 * scale,
        5,
      ),
    );
    leaves.push(
      createAngledBox(
        tipX + sx * 0.08 * scale,
        tipY + 0.02 * scale,
        tipZ + czDir * 0.08 * scale,
        0.22 * scale,
        0.016 * scale,
        0.3 * scale,
        0.35 + (i % 3) * 0.12,
        yaw,
        0,
        0.06 * scale,
      ),
    );
  }
  return { stone, wood: stems, foliage: leaves };
}

/**
 * Cascading mezzanine/balcony trailing potted foliage softens architectural parapet edges.
 */
export function createTrailingBalconyVines({ cx, cy = 3.5, cz, span = 2.6, axis = "x", count = 5 }) {
  const stone = [];
  const foliage = [];
  for (let i = 0; i < count; i++) {
    const offset = count === 1 ? 0 : (i / (count - 1) - 0.5) * span;
    const px = axis === "x" ? cx + offset : cx;
    const pz = axis === "z" ? cz + offset : cz;
    stone.push(
      createRevolvedMesh(
        [
          [0.09, 0],
          [0.14, 0.18],
          [0.12, 0.2],
          [0.0, 0.18],
        ],
        10,
        px,
        cy,
        pz,
      ),
    );
    for (let k = 0; k < 6; k++) {
      const drop = 0.14 + k * 0.12;
      const sway = Math.sin(k * 1.7 + i) * 0.07;
      foliage.push(
        createAngledBox(
          px + (axis === "x" ? sway : 0.06),
          cy + 0.13 - drop,
          pz + (axis === "x" ? 0.09 : sway),
          0.075,
          0.012,
          0.11,
          0.85,
          k * 0.9,
          0,
          0.005,
        ),
      );
      if (k % 2 === 1) {
        foliage.push(
          createAngledBox(
            px + (axis === "x" ? -sway * 0.8 : 0.08),
            cy + 0.1 - drop,
            pz + (axis === "x" ? 0.12 : -sway * 0.8),
            0.065,
            0.01,
            0.095,
            0.65,
            -k * 0.7,
            0.18,
            0.004,
          ),
        );
      }
    }
  }
  return { stone, foliage };
}

/**
 * Low architectural oak/teak library credenza console with stacked hardcover books & vessel.
 */
export function createBookshelfConsole({ cx, cy = 0.22, cz, w = 2.2, d = 0.42, h = 0.78, rotY = 0 }) {
  const wood = [
    createSmoothRoundedBox(0, h / 2, 0, w, 0.045, d, 0.01, 1),
    createSmoothRoundedBox(0, h - 0.025, 0, w, 0.045, d, 0.01, 1),
    createSmoothRoundedBox(0, 0.09, 0, w - 0.08, 0.045, d - 0.06, 0.01, 1),
  ];
  for (const sx of [-w * 0.46, 0, w * 0.46]) {
    wood.push(createSmoothRoundedBox(sx, h * 0.5, 0, 0.045, h - 0.08, d - 0.04, 0.01, 1));
  }
  // Stacked hardcover books along shelf top & middle compartment
  const upholstery = [];
  for (let b = 0; b < 6; b++) {
    upholstery.push(
      createSmoothRoundedBox(-w * 0.34 + b * 0.046, h + 0.11, 0, 0.036, 0.22 + (b % 2) * 0.03, 0.18, 0.006, 1),
    );
  }
  const stone = [
    createRevolvedMesh(
      [
        [0.05, 0],
        [0.11, 0.1],
        [0.09, 0.22],
        [0.04, 0.26],
        [0.0, 0.24],
      ],
      12,
      w * 0.28,
      h,
      0,
    ),
  ];
  return {
    wood: [transformGeo(mergeGeometriesToRaw(wood), cx, cy, cz, 0, rotY, 0)],
    upholstery: [transformGeo(mergeGeometriesToRaw(upholstery), cx, cy, cz, 0, rotY, 0)],
    stone: [transformGeo(mergeGeometriesToRaw(stone), cx, cy, cz, 0, rotY, 0)],
  };
}

/**
 * Cantilevered or open-riser sculptural stair treads with chamfered noses,
 * under-tread recessed warm LED glow coves, and clean balustrade.
 */
export function createCantileverStairRun({
  x,
  yStart,
  zStart,
  dx = 0,
  dz = -0.32,
  count = 12,
  rise = 0.27,
  treadW = 1.42,
  treadD = 0.34,
  treadThick = 0.075,
  stringerX = null,
}) {
  const treads = [];
  const emissive = [];
  const frames = [];

  for (let i = 0; i < count; i++) {
    const tx = x + i * dx;
    const ty = yStart + i * rise;
    const tz = zStart + i * dz;
    treads.push(createSmoothRoundedBox(tx, ty, tz, treadW, treadThick, treadD, 0.015, 1));
    emissive.push(createAutoBox(tx, ty - treadThick * 0.5 - 0.008, tz + 0.02, treadW * 0.76, 0.018, 0.035, 0.6));
  }

  // Optional diagonal blackened-bronze/steel spine stringer underneath open risers
  if (stringerX !== null) {
    const x0 = x + (stringerX - x);
    const z0 = zStart;
    const y0 = yStart - 0.1;
    const x1 = x0 + (count - 1) * dx;
    const z1 = zStart + (count - 1) * dz;
    const y1 = y0 + (count - 1) * rise;
    frames.push(
      createSweptTube(
        [
          [x0, y0, z0],
          [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5],
          [x1, y1, z1],
        ],
        0.075,
        0.075,
        6,
      ),
    );
  }

  return { treads, emissive, frames };
}

/**
 * Sculpted coastal bay headlands & rocky islets enclosing the distant lagoon horizon.
 */
export function createCoastalHeadlands() {
  return [
    createCoastalBoulder(-36, -0.25, -44, 16.0, 3.2, 8.5, 1.3),
    createCoastalBoulder(38, -0.25, -48, 18.0, 3.6, 9.0, 2.7),
    createCoastalBoulder(-28, -0.35, 32, 9.0, 1.8, 6.2, 4.1),
    createCoastalBoulder(34, -0.35, 28, 8.5, 1.5, 5.5, 5.4),
  ];
}

// ============================================================================
// VERTEX AMBIENT OCCLUSION BAKER & DRACO GLB EXPORTER
// ============================================================================

function bakeVertexAO(rawGeo, occluderBoxes, lightPoints, options = {}) {
  const count = rawGeo.positions.length / 3;
  const colors = new Float32Array(count * 3);
  const strength = options.aoStrength ?? 0.56;
  const skipAO = Boolean(options.skipAO);

  for (let idx = 0; idx < count; idx++) {
    const px = rawGeo.positions[idx * 3];
    const py = rawGeo.positions[idx * 3 + 1];
    const pz = rawGeo.positions[idx * 3 + 2];
    const nx = rawGeo.normals[idx * 3];
    const ny = rawGeo.normals[idx * 3 + 1];
    const nz = rawGeo.normals[idx * 3 + 2];

    if (skipAO) {
      colors[idx * 3] = 1;
      colors[idx * 3 + 1] = 1;
      colors[idx * 3 + 2] = 1;
      continue;
    }

    const sx = px + nx * 0.14;
    const sy = py + ny * 0.14;
    const sz = pz + nz * 0.14;
    let occlusion = 0;

    for (let b = 0; b < occluderBoxes.length; b++) {
      const [bx, by, bz, bsx, bsy, bsz] = occluderBoxes[b];
      const dx = Math.max(Math.abs(sx - bx) - bsx * 0.5, 0);
      const dy = Math.max(Math.abs(sy - by) - bsy * 0.5, 0);
      const dz = Math.max(Math.abs(sz - bz) - bsz * 0.5, 0);
      const distSq = dx * dx + dy * dy + dz * dz;
      if (distSq > 3.24) continue;

      const dist = Math.sqrt(distSq);
      const dirX = bx - px;
      const dirY = by - py;
      const dirZ = bz - pz;
      const len = Math.sqrt(dirX * dirX + dirY * dirY + dirZ * dirZ) || 1;
      const facing = (dirX * nx + dirY * ny + dirZ * nz) / len;
      if (facing > -0.15) {
        const proximity = 1 - dist / 1.8;
        occlusion += proximity * proximity * (0.28 + Math.max(facing, 0) * 0.44);
      }
    }

    const soffitShade = ny < -0.5 ? 0.16 : 0;
    const insideDepth = pz < 2.4 && pz > -4.8 && px > -6.4 && px < 6.4 && py < 6.4 ? 0.08 : 0;
    const totalOcc = Math.min(occlusion * 0.55 + soffitShade + insideDepth, 0.85);
    const aoFactor = Math.max(1 - totalOcc * strength, 0.46);

    let warmBoost = 0;
    for (let l = 0; l < lightPoints.length; l++) {
      const [lx, ly, lz, radius, power] = lightPoints[l];
      const dx = lx - px;
      const dy = ly - py;
      const dz = lz - pz;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < radius) {
        const falloff = 1 - d / radius;
        warmBoost += falloff * falloff * power;
      }
    }
    warmBoost = Math.min(warmBoost, 0.24);
    const skyUp = ny > 0.5 && py > 2.8 ? 0.04 : 0;

    colors[idx * 3] = Math.min(aoFactor + warmBoost * 0.85 + skyUp * 0.4, 1);
    colors[idx * 3 + 1] = Math.min(aoFactor + warmBoost * 0.56 + skyUp * 0.7, 1);
    colors[idx * 3 + 2] = Math.min(aoFactor + warmBoost * 0.22 + skyUp * 1.0, 1);
  }

  return {
    positions: new Float32Array(rawGeo.positions),
    normals: new Float32Array(rawGeo.normals),
    uvs: new Float32Array(rawGeo.uvs),
    colors,
    indices: new Uint32Array(rawGeo.indices),
  };
}

export async function exportVillaGlb(outPath, spec) {
  const doc = new Document();
  doc.createExtension(KHRDracoMeshCompression).setRequired(true);
  const buffer = doc.createBuffer("VillaBuffer");
  const scene = doc.createScene(spec.sceneName);

  const materials = {
    limestone: doc
      .createMaterial("LimestonePlaster")
      .setBaseColorFactor([0.93, 0.9, 0.85, 1])
      .setRoughnessFactor(0.84)
      .setMetallicFactor(0.02),
    travertine: doc
      .createMaterial("HonedTravertine")
      .setBaseColorFactor([0.87, 0.82, 0.74, 1])
      .setRoughnessFactor(0.66)
      .setMetallicFactor(0.03),
    teak: doc
      .createMaterial("OiledTeak")
      .setBaseColorFactor([0.52, 0.34, 0.21, 1])
      .setRoughnessFactor(0.56)
      .setMetallicFactor(0.04),
    charcoal: doc
      .createMaterial("ArchitecturalCharcoal")
      .setBaseColorFactor([0.11, 0.12, 0.13, 1])
      .setRoughnessFactor(0.42)
      .setMetallicFactor(0.55),
    bronze: doc
      .createMaterial("BrushedBronze")
      .setBaseColorFactor([0.48, 0.35, 0.22, 1])
      .setRoughnessFactor(0.3)
      .setMetallicFactor(0.86),
    glass: doc
      .createMaterial("LowEGlass")
      .setBaseColorFactor([0.8, 0.9, 0.94, 0.28])
      .setRoughnessFactor(0.05)
      .setMetallicFactor(0.14)
      .setAlphaMode("BLEND"),
    water: doc
      .createMaterial("LagoonWater")
      .setBaseColorFactor([0.14, 0.32, 0.4, 0.86])
      .setRoughnessFactor(0.08)
      .setMetallicFactor(0.22)
      .setAlphaMode("BLEND"),
    ground: doc
      .createMaterial("CoastalPlinth")
      .setBaseColorFactor([0.84, 0.8, 0.73, 1])
      .setRoughnessFactor(0.9)
      .setMetallicFactor(0.0),
    foliage: doc
      .createMaterial("CoastalPalm")
      .setBaseColorFactor([0.24, 0.35, 0.21, 1])
      .setRoughnessFactor(0.72)
      .setMetallicFactor(0.0),
    upholstery: doc
      .createMaterial("LinenInterior")
      .setBaseColorFactor([0.92, 0.89, 0.84, 1])
      .setRoughnessFactor(0.88)
      .setMetallicFactor(0.0),
    rug: doc
      .createMaterial("WovenBoucleRug")
      .setBaseColorFactor([0.78, 0.74, 0.67, 1])
      .setRoughnessFactor(0.96)
      .setMetallicFactor(0.0),
    emissive: doc
      .createMaterial("WarmArchitecturalLED")
      .setBaseColorFactor([1.0, 0.9, 0.74, 1])
      .setEmissiveFactor([1.0, 0.76, 0.45])
      .setRoughnessFactor(0.35)
      .setMetallicFactor(0.0),
  };

  for (const nodeSpec of spec.nodes) {
    if (!nodeSpec.parts || nodeSpec.parts.length === 0) continue;
    const raw = mergeGeometriesToRaw(nodeSpec.parts);
    if (raw.positions.length === 0) continue;
    const geo = bakeVertexAO(raw, spec.occluders, spec.warmLights, nodeSpec.aoOptions);

    const prim = doc
      .createPrimitive()
      .setAttribute(
        "POSITION",
        doc.createAccessor(`${nodeSpec.name}_pos`).setType("VEC3").setArray(geo.positions).setBuffer(buffer),
      )
      .setAttribute(
        "NORMAL",
        doc.createAccessor(`${nodeSpec.name}_norm`).setType("VEC3").setArray(geo.normals).setBuffer(buffer),
      )
      .setAttribute(
        "TEXCOORD_0",
        doc.createAccessor(`${nodeSpec.name}_uv`).setType("VEC2").setArray(geo.uvs).setBuffer(buffer),
      )
      .setAttribute(
        "COLOR_0",
        doc.createAccessor(`${nodeSpec.name}_col`).setType("VEC3").setArray(geo.colors).setBuffer(buffer),
      )
      .setIndices(doc.createAccessor(`${nodeSpec.name}_idx`).setType("SCALAR").setArray(geo.indices).setBuffer(buffer))
      .setMaterial(materials[nodeSpec.material]);

    const mesh = doc.createMesh(nodeSpec.name).addPrimitive(prim);
    scene.addChild(doc.createNode(nodeSpec.name).setMesh(mesh));
  }

  await doc.transform(dedup(), prune());
  await doc.transform(
    draco({
      quantizePosition: 14,
      quantizeNormal: 10,
      quantizeTexcoord: 12,
      quantizeColor: 8,
    }),
  );

  const io = new NodeIO()
    .registerExtensions([KHRDracoMeshCompression])
    .registerDependencies({
      "draco3d.decoder": await draco3d.createDecoderModule(),
      "draco3d.encoder": await draco3d.createEncoderModule(),
    });

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const glbBytes = await io.writeBinary(doc);
  fs.writeFileSync(outPath, glbBytes);
  return glbBytes.byteLength;
}
