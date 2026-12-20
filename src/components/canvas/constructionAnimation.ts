import * as THREE from "three";

export type ConstructionPhaseKey =
  | "foundation"
  | "structure"
  | "walls"
  | "roof"
  | "glazing"
  | "details";

export type EasingName = "easeOutCubic" | "easeOutQuart" | "easeInOutCubic" | "easeOutGentle";

export interface ConstructionPhaseConfig {
  id: number;
  key: ConstructionPhaseKey;
  label: string;
  /** Normalized start time (0..1 of totalDurationSec). */
  startFrac: number;
  /** Normalized end time (0..1 of totalDurationSec). */
  endFrac: number;
  /** Portion of phase window dedicated to bottom-to-top staggering (0..0.75). */
  staggerSpreadFrac: number;
  /** Vertical offset applied at local t = 0 before settling to 0. */
  riseOffsetY: number;
  /** Initial uniform/axis scale before easing to 1.0. */
  scaleFrom: number;
  easing: EasingName;
}

/**
 * Single centralized configuration for MAREN's staged architectural rebuild.
 * Adjust durations, overlaps, stagger spread, offsets, and interaction policy here.
 */
export const CONSTRUCTION_CONFIG = {
  /** Total rebuild duration in seconds (within 6-10s target window). */
  totalDurationSec: 8.2,
  /** Short fade-in used automatically when `prefers-reduced-motion: reduce` is enabled. */
  reducedMotionFadeSec: 0.45,
  /** Re-clicking the currently selected villa replays its construction rebuild from Phase 1. */
  replayOnSameVillaClick: true,
  /** Orbit & zoom remain unlocked during construction; dragging pauses subtle drift without fighting the user. */
  allowOrbitDuringConstruction: true,
  subtleCameraDrift: {
    enabled: true,
    yawAmplitudeRad: 0.055,
  },
  /** Ordered sequence of 6 realistic architectural phases with slight temporal overlap. */
  phases: {
    foundation: {
      id: 1,
      key: "foundation",
      label: "Foundation & Base Slab",
      startFrac: 0.0,
      endFrac: 0.22,
      staggerSpreadFrac: 0.44,
      riseOffsetY: -0.58,
      scaleFrom: 0.88,
      easing: "easeOutCubic",
    },
    structure: {
      id: 2,
      key: "structure",
      label: "Frame, Columns & Floors",
      startFrac: 0.14,
      endFrac: 0.44,
      staggerSpreadFrac: 0.56,
      riseOffsetY: -0.82,
      scaleFrom: 0.06,
      easing: "easeOutCubic",
    },
    walls: {
      id: 3,
      key: "walls",
      label: "Walls & Exterior Shell",
      startFrac: 0.34,
      endFrac: 0.64,
      staggerSpreadFrac: 0.58,
      riseOffsetY: -0.32,
      scaleFrom: 0.04,
      easing: "easeOutCubic",
    },
    roof: {
      id: 4,
      key: "roof",
      label: "Roof Canopy",
      startFrac: 0.56,
      endFrac: 0.78,
      staggerSpreadFrac: 0.48,
      riseOffsetY: 1.55,
      scaleFrom: 0.94,
      easing: "easeOutQuart",
    },
    glazing: {
      id: 5,
      key: "glazing",
      label: "Windows, Balconies & Rails",
      startFrac: 0.7,
      endFrac: 0.9,
      staggerSpreadFrac: 0.54,
      riseOffsetY: -0.26,
      scaleFrom: 0.78,
      easing: "easeInOutCubic",
    },
    details: {
      id: 6,
      key: "details",
      label: "Pool, Interiors, Lights & Flora",
      startFrac: 0.78,
      endFrac: 1.0,
      staggerSpreadFrac: 0.6,
      riseOffsetY: -0.28,
      scaleFrom: 0.18,
      easing: "easeOutGentle",
    },
  } satisfies Record<ConstructionPhaseKey, ConstructionPhaseConfig>,
} as const;

export const ORDERED_CONSTRUCTION_PHASES: ConstructionPhaseConfig[] = [
  CONSTRUCTION_CONFIG.phases.foundation,
  CONSTRUCTION_CONFIG.phases.structure,
  CONSTRUCTION_CONFIG.phases.walls,
  CONSTRUCTION_CONFIG.phases.roof,
  CONSTRUCTION_CONFIG.phases.glazing,
  CONSTRUCTION_CONFIG.phases.details,
];

function evaluateEasing(name: EasingName, t: number): number {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  switch (name) {
    case "easeOutQuart":
      return 1 - Math.pow(1 - x, 4);
    case "easeInOutCubic":
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case "easeOutGentle": {
      const c1 = 0.65;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
    case "easeOutCubic":
    default:
      return 1 - Math.pow(1 - x, 3);
  }
}

interface IslandBox {
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  sizeX: number;
  sizeY: number;
  sizeZ: number;
}

export interface ConstructiblePart {
  mesh: THREE.Mesh;
  nodeName: string;
  phase: ConstructionPhaseConfig;
  homePos: THREE.Vector3;
  startSec: number;
  endSec: number;
  isGlassOrWater: boolean;
  targetOpacity: number;
  isHorizontalDeck: boolean;
  isBotanical: boolean;
  fadeMat: THREE.Material | null;
}

export interface ConstructibleAssembly {
  group: THREE.Group;
  authoredMeshes: THREE.Mesh[];
  parts: ConstructiblePart[];
  disposableGeometries: THREE.BufferGeometry[];
  disposableMaterials: THREE.Material[];
  maxTimeApplied: number;
}

function classifyPartPhase(nodeName: string, b: IslandBox): ConstructionPhaseKey {
  if (nodeName === "SiteGround") return "foundation";
  if (nodeName === "LagoonPool") {
    return b.minY > 0.08 && b.sizeY < 0.08 ? "details" : "foundation";
  }
  if (nodeName === "BasaltTrim") {
    if (b.sizeY > 1.8 && Math.max(b.sizeX, b.sizeZ) < 0.75) return "structure";
    return b.maxY < 0.9 ? "foundation" : "details";
  }
  if (nodeName === "TravertineStairs") return "structure";
  if (nodeName === "Roof") return "roof";
  if (nodeName === "GlassWindows" || nodeName === "UpperWindow") return "glazing";
  if (nodeName === "UpperWindowFrame") return "glazing";
  if (nodeName === "StructuralFrames") {
    // Structural fascia/pergola posts settle cleanly with structural/glazing overlap
    if (b.sizeX > 3.2 || (b.sizeY > 2.75 && Math.max(b.sizeX, b.sizeZ) < 0.35)) {
      return "structure";
    }
    return "glazing";
  }
  if (nodeName === "ExteriorWalls") {
    if (b.maxY <= 0.45 && Math.max(b.sizeX, b.sizeZ) > 2.0) return "foundation";
    if (b.sizeY <= 0.6 && b.minY > 2.2) return "structure";
    if (b.sizeY > 2.4 && Math.max(b.sizeX, b.sizeZ) < 0.65) return "structure";
    return "walls";
  }
  if (nodeName === "InteriorRooms") {
    if (b.sizeY < 0.4 && Math.min(b.sizeX, b.sizeZ) > 1.8) return "structure";
    return "details";
  }
  if (nodeName === "TeakCladding") {
    if (b.minY > 3.0 && b.sizeY < 0.25 && b.sizeX > 2.0) return "glazing";
    if (b.sizeY > 1.2 || b.sizeX > 2.5) return "walls";
    return "details";
  }
  if (
    nodeName === "InteriorCabinetry" ||
    nodeName === "InteriorRugs" ||
    nodeName === "InteriorFurnishings" ||
    nodeName === "WarmEmissive" ||
    nodeName === "PalmTrunks" ||
    nodeName === "CoastalLandscape"
  ) {
    return "details";
  }

  // Fallback height heuristic if any unknown/custom mesh name appears
  if (b.minY < 0.45) return "foundation";
  if (b.minY > 5.6) return "roof";
  if (b.sizeY > 1.5) return "walls";
  return "details";
}

interface RawTriangleGroup {
  triIndices: number[];
  bounds: IslandBox;
}

/**
 * Splits a merged indexed BufferGeometry into spatially connected solid parts
 * (welding coincident face vertices within 4mm so hard-edged boxes remain intact)
 * and caps high-density organic foliage into clean clusters for steady 60fps.
 */
function extractSpatialIslands(
  geometry: THREE.BufferGeometry,
  maxClusters = 36,
): RawTriangleGroup[] {
  const posAttr = geometry.getAttribute("position");
  const idxAttr = geometry.getIndex();
  if (!posAttr || !idxAttr) return [];

  const vertCount = posAttr.count;
  const idxArray = idxAttr.array;
  const triCount = Math.floor(idxArray.length / 3);
  if (triCount === 0) return [];

  // 1. Disjoint-set across vertices
  const parent = new Int32Array(vertCount);
  for (let i = 0; i < vertCount; i++) parent[i] = i;

  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  // Union coincident spatial positions (~4mm bucket) so hard-edged box faces become 1 solid box
  const bucketFirstVert = new Map<string, number>();
  for (let v = 0; v < vertCount; v++) {
    const kx = Math.round(posAttr.getX(v) * 250);
    const ky = Math.round(posAttr.getY(v) * 250);
    const kz = Math.round(posAttr.getZ(v) * 250);
    const key = `${kx},${ky},${kz}`;
    const existing = bucketFirstVert.get(key);
    if (existing !== undefined) {
      union(existing, v);
    } else {
      bucketFirstVert.set(key, v);
    }
  }

  for (let t = 0; t < triCount; t++) {
    const a = idxArray[t * 3];
    const b = idxArray[t * 3 + 1];
    const c = idxArray[t * 3 + 2];
    union(a, b);
    union(b, c);
  }

  const rootToTris = new Map<number, number[]>();
  for (let t = 0; t < triCount; t++) {
    const r = find(idxArray[t * 3]);
    let list = rootToTris.get(r);
    if (!list) {
      list = [];
      rootToTris.set(r, list);
    }
    list.push(t);
  }

  const islands: RawTriangleGroup[] = [];
  for (const tris of rootToTris.values()) {
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;

    for (let i = 0; i < tris.length; i++) {
      const tri = tris[i];
      for (let k = 0; k < 3; k++) {
        const vi = idxArray[tri * 3 + k];
        const x = posAttr.getX(vi);
        const y = posAttr.getY(vi);
        const z = posAttr.getZ(vi);
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        if (z > maxZ) maxZ = z;
      }
    }

    islands.push({
      triIndices: tris,
      bounds: {
        minX,
        minY,
        minZ,
        maxX,
        maxY,
        maxZ,
        centerX: (minX + maxX) * 0.5,
        centerY: (minY + maxY) * 0.5,
        centerZ: (minZ + maxZ) * 0.5,
        sizeX: maxX - minX,
        sizeY: maxY - minY,
        sizeZ: maxZ - minZ,
      },
    });
  }

  // Sort spatially (bottom -> top, then West -> East / Front -> Back)
  islands.sort((a, b) => {
    const dy = a.bounds.minY - b.bounds.minY;
    if (Math.abs(dy) > 0.16) return dy;
    return a.bounds.centerX + a.bounds.centerZ * 0.5 - (b.bounds.centerX + b.bounds.centerZ * 0.5);
  });

  if (islands.length <= maxClusters) return islands;

  // Group dense micro-parts (leaves/louvers) into clean evenly distributed clusters
  const chunkSize = Math.ceil(islands.length / maxClusters);
  const clustered: RawTriangleGroup[] = [];
  for (let i = 0; i < islands.length; i += chunkSize) {
    const slice = islands.slice(i, i + chunkSize);
    const mergedTris: number[] = [];
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;

    for (const item of slice) {
      for (let t = 0; t < item.triIndices.length; t++) {
        mergedTris.push(item.triIndices[t]);
      }
      if (item.bounds.minX < minX) minX = item.bounds.minX;
      if (item.bounds.minY < minY) minY = item.bounds.minY;
      if (item.bounds.minZ < minZ) minZ = item.bounds.minZ;
      if (item.bounds.maxX > maxX) maxX = item.bounds.maxX;
      if (item.bounds.maxY > maxY) maxY = item.bounds.maxY;
      if (item.bounds.maxZ > maxZ) maxZ = item.bounds.maxZ;
    }

    clustered.push({
      triIndices: mergedTris,
      bounds: {
        minX,
        minY,
        minZ,
        maxX,
        maxY,
        maxZ,
        centerX: (minX + maxX) * 0.5,
        centerY: (minY + maxY) * 0.5,
        centerZ: (minZ + maxZ) * 0.5,
        sizeX: maxX - minX,
        sizeY: maxY - minY,
        sizeZ: maxZ - minZ,
      },
    });
  }
  return clustered;
}

function buildPivotSubGeometry(
  sourceGeo: THREE.BufferGeometry,
  triIndices: number[],
  pivotX: number,
  pivotY: number,
  pivotZ: number,
): THREE.BufferGeometry {
  const posAttr = sourceGeo.getAttribute("position");
  const normAttr = sourceGeo.getAttribute("normal");
  const uvAttr = sourceGeo.getAttribute("uv");
  const colAttr = sourceGeo.getAttribute("color");
  const idxAttr = sourceGeo.getIndex()!;

  const vertRemap = new Map<number, number>();
  const newIndices: number[] = [];
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];

  for (let i = 0; i < triIndices.length; i++) {
    const tri = triIndices[i];
    for (let k = 0; k < 3; k++) {
      const oldIdx = idxAttr.getX(tri * 3 + k);
      let nextIdx = vertRemap.get(oldIdx);
      if (nextIdx === undefined) {
        nextIdx = positions.length / 3;
        vertRemap.set(oldIdx, nextIdx);
        positions.push(
          posAttr.getX(oldIdx) - pivotX,
          posAttr.getY(oldIdx) - pivotY,
          posAttr.getZ(oldIdx) - pivotZ,
        );
        if (normAttr) {
          normals.push(normAttr.getX(oldIdx), normAttr.getY(oldIdx), normAttr.getZ(oldIdx));
        }
        if (uvAttr) {
          uvs.push(uvAttr.getX(oldIdx), uvAttr.getY(oldIdx));
        }
        if (colAttr) {
          colors.push(colAttr.getX(oldIdx), colAttr.getY(oldIdx), colAttr.getZ(oldIdx));
        }
      }
      newIndices.push(nextIdx);
    }
  }

  const subGeo = new THREE.BufferGeometry();
  subGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  if (normals.length > 0) subGeo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  if (uvs.length > 0) subGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  if (colors.length > 0) subGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  subGeo.setIndex(newIndices);
  subGeo.computeBoundingSphere();
  return subGeo;
}

/**
 * Extracts individually pivoted phase-ordered construction parts from a loaded Villa scene
 * so the villa builds realistically from Foundation -> Structure -> Walls -> Roof -> Glazing -> Details,
 * while retaining the untouched authored meshes for pixel-exact handoff at completion.
 */
export function buildConstructibleAssembly(villaScene: THREE.Object3D): ConstructibleAssembly {
  const group = new THREE.Group();
  const authoredMeshes: THREE.Mesh[] = [];
  const parts: ConstructiblePart[] = [];
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];

  const partsByPhase: Record<ConstructionPhaseKey, Array<{
    part: Omit<ConstructiblePart, "startSec" | "endSec">;
    sortScore: number;
  }>> = {
    foundation: [],
    structure: [],
    walls: [],
    roof: [],
    glazing: [],
    details: [],
  };

  villaScene.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    if (obj.name === "DistantHeadland") return;
    authoredMeshes.push(obj);

    const maxClusters =
      obj.name === "CoastalLandscape" || obj.name === "InteriorCabinetry"
        ? 22
        : obj.name === "TeakCladding" || obj.name === "Roof"
          ? 18
          : 36;

    const islands = extractSpatialIslands(obj.geometry, maxClusters);
    const isGlassOrWater =
      obj.name === "GlassWindows" ||
      obj.name === "UpperWindow" ||
      obj.name === "LagoonPool";
    const isBotanical = obj.name === "PalmTrunks" || obj.name === "CoastalLandscape";

    for (const island of islands) {
      const phaseKey = classifyPartPhase(obj.name, island.bounds);
      const phase = CONSTRUCTION_CONFIG.phases[phaseKey];
      const pivotX = island.bounds.centerX;
      const pivotY = island.bounds.minY;
      const pivotZ = island.bounds.centerZ;

      const subGeo = buildPivotSubGeometry(
        obj.geometry,
        island.triIndices,
        pivotX,
        pivotY,
        pivotZ,
      );
      disposableGeometries.push(subGeo);

      // Glass/water fade smoothly in Phase 5/6; opaque solid parts reuse shared materials cleanly
      let meshMat = obj.material as THREE.Material;
      let fadeMat: THREE.Material | null = null;
      let targetOpacity = 1;
      if (isGlassOrWater && meshMat instanceof THREE.Material) {
        const clonedGlassMat = meshMat.clone();
        clonedGlassMat.transparent = true;
        targetOpacity = meshMat.opacity || 0.2;
        clonedGlassMat.opacity = 0;
        disposableMaterials.push(clonedGlassMat);
        meshMat = clonedGlassMat;
        fadeMat = clonedGlassMat;
      }

      const subMesh = new THREE.Mesh(subGeo, meshMat);
      subMesh.name = `${obj.name}_buildPart`;
      subMesh.castShadow = obj.castShadow;
      subMesh.receiveShadow = obj.receiveShadow;
      subMesh.position.set(pivotX, pivotY, pivotZ);
      subMesh.visible = false;
      group.add(subMesh);

      const isHorizontalDeck =
        island.bounds.sizeY < 0.55 &&
        Math.max(island.bounds.sizeX, island.bounds.sizeZ) > 1.4;

      const fineOrderBonus =
        obj.name === "LagoonPool"
          ? 0
          : obj.name === "InteriorRugs"
            ? 10
            : obj.name === "InteriorCabinetry"
              ? 20
              : obj.name === "InteriorFurnishings" || obj.name === "InteriorRooms"
                ? 30
                : obj.name === "WarmEmissive"
                  ? 42
                  : obj.name === "PalmTrunks"
                    ? 50
                    : 62;

      const sortScore =
        phaseKey === "details"
          ? fineOrderBonus + island.bounds.minY * 0.5 + (island.bounds.centerX + 12) * 0.05
          : island.bounds.minY * 3.0 + (island.bounds.centerX + island.bounds.centerZ * 0.35) * 0.15;

      partsByPhase[phaseKey].push({
        sortScore,
        part: {
          mesh: subMesh,
          nodeName: obj.name,
          phase,
          homePos: new THREE.Vector3(pivotX, pivotY, pivotZ),
          isGlassOrWater,
          targetOpacity,
          isHorizontalDeck,
          isBotanical,
          fadeMat,
        },
      });
    }
  });

  const totalSec = CONSTRUCTION_CONFIG.totalDurationSec;
  for (const phase of ORDERED_CONSTRUCTION_PHASES) {
    const bucket = partsByPhase[phase.key];
    bucket.sort((a, b) => a.sortScore - b.sortScore);
    const phaseStartSec = phase.startFrac * totalSec;
    const phaseEndSec = phase.endFrac * totalSec;
    const phaseSpan = phaseEndSec - phaseStartSec;
    const staggerBudget = phaseSpan * phase.staggerSpreadFrac;
    const partDuration = Math.max(phaseSpan - staggerBudget, 0.35);

    const count = bucket.length;
    for (let i = 0; i < count; i++) {
      const rank = count <= 1 ? 0 : i / (count - 1);
      const startSec = phaseStartSec + rank * staggerBudget;
      const endSec = Math.min(startSec + partDuration, phaseEndSec);
      parts.push({
        ...bucket[i].part,
        startSec,
        endSec,
      });
    }
  }

  return {
    group,
    authoredMeshes,
    parts,
    disposableGeometries,
    disposableMaterials,
    maxTimeApplied: -1,
  };
}

/**
 * Sets assembly visibility immediately before first frame so the finished model never flashes.
 */
export function setConstructionUnbuiltInitialState(assembly: ConstructibleAssembly) {
  for (let i = 0; i < assembly.authoredMeshes.length; i++) {
    assembly.authoredMeshes[i].visible = false;
  }
  assembly.group.visible = true;
  for (let i = 0; i < assembly.parts.length; i++) {
    assembly.parts[i].mesh.visible = false;
  }
  assembly.maxTimeApplied = -1;
}

/**
 * Updates construction parts cleanly in-place (zero allocations) and returns active 1-6 phase ID
 * plus normalized overall completion fraction 0..1.
 */
export function updateConstructibleAssembly(
  assembly: ConstructibleAssembly,
  elapsedSec: number,
  reducedMotion: boolean,
): { complete: boolean; activePhaseId: number; progress: number } {
  const duration = reducedMotion
    ? CONSTRUCTION_CONFIG.reducedMotionFadeSec
    : CONSTRUCTION_CONFIG.totalDurationSec;
  const clamped = THREE.MathUtils.clamp(elapsedSec, 0, duration);
  const overallProgress = duration > 0 ? clamped / duration : 1;

  if (clamped >= duration) {
    assembly.group.visible = false;
    for (let i = 0; i < assembly.authoredMeshes.length; i++) {
      assembly.authoredMeshes[i].visible = true;
    }
    return { complete: true, activePhaseId: 6, progress: 1 };
  }

  if (reducedMotion) {
    // Gentle instant visibility without staggered spatial shifts
    assembly.group.visible = true;
    for (let i = 0; i < assembly.authoredMeshes.length; i++) {
      assembly.authoredMeshes[i].visible = false;
    }
    const e = evaluateEasing("easeOutCubic", overallProgress);
    for (let i = 0; i < assembly.parts.length; i++) {
      const part = assembly.parts[i];
      part.mesh.visible = true;
      part.mesh.position.copy(part.homePos);
      part.mesh.rotation.set(0, 0, 0);
      part.mesh.scale.set(1, e, 1);
      if (part.fadeMat) {
        part.fadeMat.opacity = part.targetOpacity * e;
      }
    }
    return { complete: false, activePhaseId: 1, progress: overallProgress };
  }

  assembly.group.visible = true;
  for (let i = 0; i < assembly.authoredMeshes.length; i++) {
    assembly.authoredMeshes[i].visible = false;
  }

  let activePhaseId = 1;
  for (let p = 0; p < ORDERED_CONSTRUCTION_PHASES.length; p++) {
    const phase = ORDERED_CONSTRUCTION_PHASES[p];
    if (overallProgress >= phase.startFrac) {
      activePhaseId = phase.id;
    }
  }

  for (let i = 0; i < assembly.parts.length; i++) {
    const part = assembly.parts[i];
    if (clamped < part.startSec) {
      part.mesh.visible = false;
      continue;
    }

    part.mesh.visible = true;
    const raw =
      part.endSec > part.startSec
        ? THREE.MathUtils.clamp((clamped - part.startSec) / (part.endSec - part.startSec), 0, 1)
        : 1;
    const e = evaluateEasing(part.phase.easing, raw);

    part.mesh.position.set(
      part.homePos.x,
      part.homePos.y + THREE.MathUtils.lerp(part.phase.riseOffsetY, 0, e),
      part.homePos.z,
    );

    if (part.isBotanical) {
      const s = THREE.MathUtils.lerp(part.phase.scaleFrom, 1, e);
      part.mesh.scale.set(s, s, s);
      part.mesh.rotation.set(0, 0, 0);
    } else if (part.phase.key === "roof") {
      const sXZ = THREE.MathUtils.lerp(part.phase.scaleFrom, 1, e);
      part.mesh.scale.set(sXZ, 1, sXZ);
      part.mesh.rotation.set(THREE.MathUtils.lerp(-0.045, 0, e), 0, 0);
    } else if (part.isHorizontalDeck) {
      const sXZ = THREE.MathUtils.lerp(0.86, 1, e);
      part.mesh.scale.set(sXZ, THREE.MathUtils.lerp(0.35, 1, e), sXZ);
      part.mesh.rotation.set(0, 0, 0);
    } else {
      const sY = THREE.MathUtils.lerp(part.phase.scaleFrom, 1, e);
      part.mesh.scale.set(1, sY, 1);
      part.mesh.rotation.set(0, 0, 0);
    }

    if (part.fadeMat) {
      part.fadeMat.opacity = part.targetOpacity * e;
    }
  }

  return { complete: false, activePhaseId, progress: overallProgress };
}

export function disposeConstructibleAssembly(assembly: ConstructibleAssembly | null) {
  if (!assembly) return;
  assembly.group.clear();
  for (let i = 0; i < assembly.disposableGeometries.length; i++) {
    assembly.disposableGeometries[i].dispose();
  }
  for (let i = 0; i < assembly.disposableMaterials.length; i++) {
    assembly.disposableMaterials[i].dispose();
  }
}

