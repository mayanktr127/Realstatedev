import fs from "node:fs";
import path from "node:path";
import { Document, NodeIO } from "@gltf-transform/core";
import { KHRDracoMeshCompression } from "@gltf-transform/extensions";
import { dedup, draco, prune } from "@gltf-transform/functions";
import draco3d from "draco3dgltf";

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

export function mergeGeometriesToRaw(parts) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  let vertexOffset = 0;

  for (const part of parts) {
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

export function createBeveledBox(cx, cy, cz, sx, sy, sz, bevel = 0.03) {
  const b = Math.min(bevel, sx * 0.12, sy * 0.25, sz * 0.12);
  return mergeGeometriesToRaw([
    createSubdividedBox(cx, cy - b * 0.5, cz, sx, sy - b, sz, 2, 1, 2),
    createSubdividedBox(cx, cy + sy / 2 - b * 0.5, cz, sx - b * 2, b, sz - b * 2, 2, 1, 2),
  ]);
}

export function createAngledBox(cx, cy, cz, sx, sy, sz, rotX, rotY, rotZ = 0) {
  const base = createSubdividedBox(0, 0, 0, sx, sy, sz, 2, 1, 2);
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

  for (let i = 0; i < base.positions.length; i += 3) {
    const [rx, ry, rz] = rotateVec(base.positions[i], base.positions[i + 1], base.positions[i + 2]);
    base.positions[i] = rx + cx;
    base.positions[i + 1] = ry + cy;
    base.positions[i + 2] = rz + cz;

    const [nx, ny, nz] = rotateVec(base.normals[i], base.normals[i + 1], base.normals[i + 2]);
    base.normals[i] = nx;
    base.normals[i + 1] = ny;
    base.normals[i + 2] = nz;
  }

  return base;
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
  rings = 5,
  segments = 12,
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
    const r = rBottom + (rTop - rBottom) * t;

    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const theta = u * Math.PI * 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      positions.push(ringX + cos * r, ringY, ringZ + sin * r);
      normals.push(cos, 0.08, sin);
      uvs.push(u * 2, t * 4);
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
 * Shared sculptural palm grove + perimeter agave foliage builder.
 */
export function buildPalmCluster(palmSpecs, agaveCenters) {
  const trunks = [];
  const canopy = [];

  for (const palm of palmSpecs) {
    trunks.push(
      createCurvedCylinder(
        palm.x,
        0,
        palm.z,
        palm.rBottom ?? 0.21,
        palm.rTop ?? 0.1,
        palm.height,
        palm.tiltX,
        palm.tiltZ,
        5,
        12,
      ),
    );
    const tx = palm.x + palm.tiltX;
    const ty = palm.height;
    const tz = palm.z + palm.tiltZ;
    const frondCount = 10;
    for (let k = 0; k < frondCount; k++) {
      const a = (k / frondCount) * Math.PI * 2 + ty * 0.25;
      canopy.push(
        createAngledBox(tx + Math.sin(a) * 0.65, ty + 0.05, tz + Math.cos(a) * 0.65, 0.32, 0.03, 1.25, 0.18 + (k % 2) * 0.08, a),
        createAngledBox(tx + Math.sin(a) * 1.6, ty - 0.36, tz + Math.cos(a) * 1.6, 0.22, 0.025, 1.05, 0.55 + (k % 2) * 0.14, a),
      );
    }
  }

  for (const [gx, gy, gz] of agaveCenters) {
    for (let b = 0; b < 6; b++) {
      const a = (b / 6) * Math.PI * 2;
      canopy.push(
        createAngledBox(gx + Math.sin(a) * 0.22, gy + 0.12, gz + Math.cos(a) * 0.22, 0.16, 0.04, 0.55, 0.62, a),
      );
    }
  }

  return { trunks, canopy };
}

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
    const aoFactor = Math.max(1 - totalOcc * strength, 0.44);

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
    limestone: doc.createMaterial("LimestonePlaster").setBaseColorFactor([0.93, 0.9, 0.85, 1]).setRoughnessFactor(0.84).setMetallicFactor(0.02),
    travertine: doc.createMaterial("HonedTravertine").setBaseColorFactor([0.87, 0.82, 0.74, 1]).setRoughnessFactor(0.66).setMetallicFactor(0.03),
    teak: doc.createMaterial("OiledTeak").setBaseColorFactor([0.52, 0.34, 0.21, 1]).setRoughnessFactor(0.56).setMetallicFactor(0.04),
    charcoal: doc.createMaterial("ArchitecturalCharcoal").setBaseColorFactor([0.11, 0.12, 0.13, 1]).setRoughnessFactor(0.38).setMetallicFactor(0.7),
    bronze: doc.createMaterial("BrushedBronze").setBaseColorFactor([0.48, 0.35, 0.22, 1]).setRoughnessFactor(0.3).setMetallicFactor(0.86),
    glass: doc.createMaterial("LowEGlass").setBaseColorFactor([0.8, 0.9, 0.94, 0.28]).setRoughnessFactor(0.05).setMetallicFactor(0.14).setAlphaMode("BLEND"),
    water: doc.createMaterial("LagoonWater").setBaseColorFactor([0.14, 0.32, 0.4, 0.86]).setRoughnessFactor(0.08).setMetallicFactor(0.22).setAlphaMode("BLEND"),
    ground: doc.createMaterial("CoastalPlinth").setBaseColorFactor([0.84, 0.8, 0.73, 1]).setRoughnessFactor(0.9).setMetallicFactor(0.0),
    foliage: doc.createMaterial("CoastalPalm").setBaseColorFactor([0.24, 0.35, 0.21, 1]).setRoughnessFactor(0.74).setMetallicFactor(0.0),
    upholstery: doc.createMaterial("LinenInterior").setBaseColorFactor([0.92, 0.89, 0.84, 1]).setRoughnessFactor(0.88).setMetallicFactor(0.0),
    rug: doc.createMaterial("WovenBoucleRug").setBaseColorFactor([0.78, 0.74, 0.67, 1]).setRoughnessFactor(0.96).setMetallicFactor(0.0),
    emissive: doc.createMaterial("WarmArchitecturalLED").setBaseColorFactor([1.0, 0.9, 0.74, 1]).setEmissiveFactor([1.0, 0.76, 0.45]).setRoughnessFactor(0.35).setMetallicFactor(0.0),
  };

  for (const nodeSpec of spec.nodes) {
    if (!nodeSpec.parts || nodeSpec.parts.length === 0) continue;
    const raw = mergeGeometriesToRaw(nodeSpec.parts);
    const geo = bakeVertexAO(raw, spec.occluders, spec.warmLights, nodeSpec.aoOptions);

    const prim = doc
      .createPrimitive()
      .setAttribute("POSITION", doc.createAccessor(`${nodeSpec.name}_pos`).setType("VEC3").setArray(geo.positions).setBuffer(buffer))
      .setAttribute("NORMAL", doc.createAccessor(`${nodeSpec.name}_norm`).setType("VEC3").setArray(geo.normals).setBuffer(buffer))
      .setAttribute("TEXCOORD_0", doc.createAccessor(`${nodeSpec.name}_uv`).setType("VEC2").setArray(geo.uvs).setBuffer(buffer))
      .setAttribute("COLOR_0", doc.createAccessor(`${nodeSpec.name}_col`).setType("VEC3").setArray(geo.colors).setBuffer(buffer))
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

