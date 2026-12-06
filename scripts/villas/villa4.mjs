import {
  buildPalmCluster,
  createAngledBox,
  createAutoBox,
  createBeveledBox,
  createCurvedCylinder,
  createSubdividedBox,
} from "./common.mjs";

/**
 * Villa IV — The Peninsula Cantilever Flagship
 * Monolithic 14.2m cantilevered oculus roof canopy, recessed 3.40m x 2.15m
 * bronze-louvered upper gallery aperture, pocketed panoramic terrace door,
 * under-lit cantilevered stair treads, and end-peninsula palm grove.
 */
export function buildVilla4Spec() {
  const occluders = [
    [-2.4, 3.25, -4.55, 8.2, 6.3, 0.42],
    [4.1, 3.25, -4.55, 4.4, 6.3, 0.42],
    [-6.35, 3.25, -1.0, 0.44, 6.3, 7.5],
    [6.15, 3.25, -0.9, 0.44, 6.3, 7.7],
    [-2.1, 3.35, -1.35, 8.1, 0.28, 6.1],
    [2.15, 3.25, -0.8, 0.34, 6.3, 3.6],
    [4.15, 2.95, 2.55, 4.3, 0.95, 0.4],
    [4.15, 5.98, 2.55, 4.3, 0.72, 0.4],
    [-3.6, 4.85, 2.15, 5.2, 2.8, 0.36],
    [0, 6.48, 1.95, 14.2, 0.34, 4.2],
    [0, 6.48, -3.5, 14.2, 0.34, 3.5],
    [-0.1, 0.18, -1.0, 12.1, 0.12, 6.7],
    [4.1, 3.35, -1.1, 3.8, 0.22, 6.6],
    [-4.1, 0.72, -1.6, 2.8, 0.94, 1.05],
    [-0.6, 0.56, -1.2, 3.2, 0.5, 1.0],
    [-2.8, 3.74, -0.8, 2.5, 0.45, 2.3],
  ];

  const warmLights = [
    [-0.7, 3.1, -0.7, 4.2, 0.22],
    [-3.4, 2.4, 0.55, 3.0, 0.2],
    [2.95, 2.1, -0.5, 3.2, 0.22],
    [-2.8, 4.5, -1.5, 3.4, 0.2],
    [-4.1, 1.6, -4.1, 2.6, 0.18],
  ];

  const { trunks, canopy } = buildPalmCluster(
    [
      { x: -7.6, z: 2.9, height: 4.85, tiltX: 0.9, tiltZ: 0.45 },
      { x: -8.3, z: 0.6, height: 3.75, tiltX: -0.65, tiltZ: 0.35 },
      { x: 7.55, z: 1.9, height: 5.2, tiltX: -0.85, tiltZ: 0.55 },
    ],
    [
      [-5.4, 0.32, -5.15],
      [5.1, 0.32, -5.15],
      [-6.1, 0.25, 2.8],
      [6.4, 0.25, 2.4],
    ],
  );

  const teakParts = [];
  for (let i = 0; i < 18; i++) {
    teakParts.push(createBeveledBox(-5.9 + i * 0.7, 0.14, 2.1, 0.65, 0.08, 1.38, 0.012));
  }
  for (let i = 0; i < 8; i++) {
    teakParts.push(createBeveledBox(4.42 + i * 0.34, 0.14, 3.9, 0.3, 0.08, 3.4, 0.01));
  }
  teakParts.push(createBeveledBox(-2.8, 3.38, 2.85, 5.6, 0.16, 1.65, 0.02));
  for (let i = 0; i < 9; i++) {
    teakParts.push(createAutoBox(-5.65 + i * 0.28, 3.3, -4.62, 0.09, 6.2, 0.14, 1.5));
  }
  for (let i = 0; i < 13; i++) {
    teakParts.push(createAutoBox(-5.8 + i * 0.96, 6.27, 2.1, 0.12, 0.08, 3.8, 1.5));
  }
  teakParts.push(createAutoBox(-4.2, 1.62, -4.16, 3.2, 2.85, 0.56, 1.0));
  teakParts.push(createBeveledBox(-0.6, 0.46, -4.12, 3.0, 0.44, 0.5, 0.02));
  for (const [cx, cz] of [
    [-4.35, 1.25],
    [-3.5, 1.25],
    [-2.65, 1.25],
    [-4.35, 0.05],
    [-3.5, 0.05],
    [-2.65, 0.05],
  ]) {
    teakParts.push(createBeveledBox(cx, 0.46, cz, 0.44, 0.06, 0.44, 0.015));
    const backDir = cz > 0.65 ? 0.19 : -0.19;
    teakParts.push(createBeveledBox(cx, 0.72, cz + backDir, 0.44, 0.46, 0.06, 0.015));
  }
  for (let i = 0; i < 14; i++) {
    teakParts.push(createAutoBox(-4.3 + i * 0.22, 4.7, -2.02, 0.08, 2.35, 0.07, 1.2));
  }

  const stairParts = [];
  for (let step = 0; step < 12; step++) {
    stairParts.push(
      createBeveledBox(2.95, 0.42 + step * 0.26, 1.1 - step * 0.34, 1.45, 0.12, 0.36, 0.018),
    );
  }

  const emissiveParts = [
    createAutoBox(-3.5, 2.42, 0.65, 1.75, 0.04, 0.06, 1.0),
    createAutoBox(-4.1, 1.56, -3.86, 2.9, 0.03, 0.04, 1.0),
    createCurvedCylinder(-4.25, 3.88, -1.55, 0.12, 0.09, 0.32, 0, 0, 2, 10),
    createCurvedCylinder(-1.35, 3.88, -1.55, 0.12, 0.09, 0.32, 0, 0, 2, 10),
  ];
  for (let step = 0; step < 12; step++) {
    emissiveParts.push(
      createAutoBox(2.95, 0.35 + step * 0.26, 1.1 - step * 0.34, 1.32, 0.02, 0.06, 1.0),
    );
  }

  return {
    sceneName: "Villa4PeninsulaFlagship",
    occluders,
    warmLights,
    nodes: [
      {
        name: "SiteGround",
        material: "ground",
        parts: [
          createAutoBox(0, -0.35, -1.2, 18.2, 0.7, 13.8, 1.6),
          createBeveledBox(0, 0.06, -0.6, 13.4, 0.12, 10.6, 0.03),
          createAutoBox(0, -0.25, 5.75, 18.4, 0.9, 0.4, 1.8),
          createBeveledBox(-3.2, 0.14, -6.2, 2.2, 0.08, 1.0, 0.02),
          createBeveledBox(-3.2, 0.14, -7.5, 2.2, 0.08, 1.0, 0.02),
        ],
      },
      {
        name: "LagoonPool",
        material: "water",
        aoOptions: { skipAO: true },
        parts: [
          createSubdividedBox(-0.8, 0.06, 4.15, 10.2, 0.1, 3.1, 16, 1, 8),
          createSubdividedBox(0, -0.44, 14.0, 128.0, 0.16, 100.0, 24, 1, 24),
        ],
      },
      {
        name: "DistantHeadland",
        material: "ground",
        aoOptions: { aoStrength: 0.2 },
        parts: [
          createBeveledBox(-24, -0.2, -26, 36, 0.9, 14, 0.12),
          createBeveledBox(26, -0.15, -30, 32, 1.15, 16, 0.15),
        ],
      },
      { name: "TeakCladding", material: "teak", parts: teakParts },
      {
        name: "ExteriorWalls",
        material: "limestone",
        parts: [
          createAutoBox(-2.4, 3.25, -4.55, 8.2, 6.3, 0.42, 0.9),
          createAutoBox(4.1, 3.25, -4.55, 4.4, 6.3, 0.42, 0.9),
          createAutoBox(-6.35, 3.25, -1.0, 0.44, 6.3, 7.5, 0.9),
          createAutoBox(6.15, 3.25, -0.9, 0.44, 6.3, 7.7, 0.9),
          createAutoBox(-2.1, 3.35, -1.35, 8.1, 0.28, 6.1, 1.0),
          createAutoBox(2.15, 3.25, -0.8, 0.34, 6.3, 3.6, 0.9),
          createAutoBox(4.15, 2.95, 2.55, 4.3, 0.95, 0.4, 0.9),
          createAutoBox(4.15, 5.98, 2.55, 4.3, 0.72, 0.4, 0.9),
          createAutoBox(-3.6, 4.85, 2.15, 5.2, 2.8, 0.36, 0.9),
          createBeveledBox(-0.8, 0.11, 5.75, 10.6, 0.22, 0.28, 0.025),
          createBeveledBox(-6.0, 0.11, 4.15, 0.3, 0.22, 3.4, 0.025),
          createBeveledBox(4.1, 0.04, 3.55, 0.85, 0.14, 1.4, 0.02),
        ],
      },
      {
        name: "StructuralFrames",
        material: "charcoal",
        parts: [
          createAutoBox(-5.8, 1.75, 2.48, 0.09, 3.2, 0.14, 1.5),
          createAutoBox(-3.1, 1.75, 2.48, 0.09, 3.2, 0.14, 1.5),
          createAutoBox(-0.52, 1.75, 2.48, 0.11, 3.2, 0.18, 1.5),
          createAutoBox(2.12, 1.75, 2.48, 0.11, 3.2, 0.18, 1.5),
          createAutoBox(5.85, 1.75, 2.48, 0.09, 3.2, 0.14, 1.5),
          createAutoBox(0.8, 0.16, 2.48, 2.6, 0.04, 0.18, 1.5),
          createAutoBox(0, 3.32, 2.48, 12.1, 0.14, 0.18, 2.0),
          createAutoBox(2.25, 2.35, -0.5, 0.04, 2.8, 0.04, 1.5),
          createAngledBox(2.25, 2.65, -0.8, 0.04, 0.04, 4.2, -0.56, 0),
          createAutoBox(-5.4, 3.85, 3.62, 0.06, 0.95, 0.06, 1.0),
          createAutoBox(-2.8, 3.85, 3.62, 0.06, 0.95, 0.06, 1.0),
          createAutoBox(-0.2, 3.85, 3.62, 0.06, 0.95, 0.06, 1.0),
          createAutoBox(-2.8, 4.32, 3.62, 5.4, 0.05, 0.06, 2.0),
          createAutoBox(2.22, 4.5, 2.86, 0.06, 2.25, 0.56, 1.5),
          createAutoBox(5.96, 4.5, 2.86, 0.06, 2.25, 0.56, 1.5),
          createAutoBox(-4.9, 0.42, -0.85, 0.36, 0.62, 0.36, 1.0),
          createAutoBox(-4.1, 0.42, -0.85, 0.36, 0.62, 0.36, 1.0),
          createAutoBox(-3.3, 0.42, -0.85, 0.36, 0.62, 0.36, 1.0),
        ],
      },
      {
        name: "GlassWindows",
        material: "glass",
        aoOptions: { skipAO: true },
        parts: [
          createSubdividedBox(-3.16, 1.75, 2.46, 5.25, 3.05, 0.05, 4, 2, 1),
          createSubdividedBox(-1.1, 1.75, 2.38, 1.2, 3.05, 0.04, 1, 2, 1),
          createSubdividedBox(3.98, 1.75, 2.46, 3.68, 3.05, 0.05, 3, 2, 1),
          createSubdividedBox(1.8, 1.75, -4.45, 2.1, 3.0, 0.05, 2, 2, 1),
          createSubdividedBox(-2.8, 3.85, 3.6, 5.4, 0.92, 0.04, 4, 1, 1),
          createSubdividedBox(-2.9, 4.65, 2.16, 4.4, 2.35, 0.05, 3, 2, 1),
        ],
      },
      {
        name: "UpperWindow",
        material: "glass",
        aoOptions: { skipAO: true },
        parts: [createSubdividedBox(4.1, 4.52, 2.54, 3.4, 2.15, 0.05, 2, 2, 1)],
      },
      {
        name: "UpperWindowFrame",
        material: "bronze",
        parts: [
          createBeveledBox(4.1, 5.61, 2.62, 3.56, 0.09, 0.34, 0.015),
          createBeveledBox(4.1, 3.43, 2.62, 3.56, 0.09, 0.38, 0.015),
          createAutoBox(2.37, 4.52, 2.6, 0.09, 2.22, 0.3, 1.2),
          createAutoBox(5.83, 4.52, 2.6, 0.09, 2.22, 0.3, 1.2),
          createAutoBox(4.1, 4.52, 2.58, 0.05, 2.12, 0.12, 1.2),
        ],
      },
      { name: "TravertineStairs", material: "travertine", parts: stairParts },
      {
        name: "InteriorRooms",
        material: "travertine",
        parts: [
          createAutoBox(-0.1, 0.18, -1.0, 12.1, 0.12, 6.7, 0.85),
          createBeveledBox(-4.1, 0.72, -1.65, 2.8, 0.94, 1.05, 0.03),
          createBeveledBox(-3.5, 0.74, 0.65, 2.2, 0.09, 1.0, 0.025),
          createBeveledBox(-4.15, 0.44, 0.65, 0.36, 0.56, 0.52, 0.02),
          createBeveledBox(-2.85, 0.44, 0.65, 0.36, 0.56, 0.52, 0.02),
          createBeveledBox(-0.45, 0.44, 0.35, 1.65, 0.09, 0.96, 0.025),
          createBeveledBox(-0.95, 0.32, 0.35, 0.38, 0.18, 0.45, 0.02),
          createBeveledBox(0.05, 0.32, 0.35, 0.38, 0.18, 0.45, 0.02),
          createAutoBox(4.1, 3.35, -1.1, 3.8, 0.22, 6.6, 0.9),
          createBeveledBox(-4.25, 3.68, -1.55, 0.52, 0.38, 0.46, 0.02),
          createBeveledBox(-1.35, 3.68, -1.55, 0.52, 0.38, 0.46, 0.02),
        ],
      },
      {
        name: "InteriorRugs",
        material: "rug",
        parts: [
          createBeveledBox(-0.6, 0.25, -0.15, 4.1, 0.03, 3.4, 0.01),
          createBeveledBox(-3.5, 0.25, 0.65, 3.1, 0.03, 2.3, 0.01),
          createBeveledBox(-2.8, 3.5, -0.5, 3.8, 0.03, 3.2, 0.01),
        ],
      },
      {
        name: "InteriorFurnishings",
        material: "upholstery",
        parts: [
          createBeveledBox(-0.45, 0.42, -1.35, 3.3, 0.24, 1.02, 0.03),
          createBeveledBox(-1.68, 0.42, -0.42, 0.95, 0.24, 1.7, 0.03),
          createBeveledBox(-1.65, 0.59, -1.3, 0.82, 0.14, 0.88, 0.04),
          createBeveledBox(-0.8, 0.59, -1.3, 0.82, 0.14, 0.88, 0.04),
          createBeveledBox(0.05, 0.59, -1.3, 0.82, 0.14, 0.88, 0.04),
          createBeveledBox(0.88, 0.59, -1.3, 0.78, 0.14, 0.88, 0.04),
          createBeveledBox(-0.45, 0.8, -1.74, 3.25, 0.4, 0.22, 0.04),
          createBeveledBox(1.3, 0.46, -0.1, 0.76, 0.26, 0.76, 0.04),
          createBeveledBox(1.48, 0.72, -0.1, 0.2, 0.38, 0.72, 0.04),
          createBeveledBox(-2.8, 3.68, -0.65, 2.3, 0.26, 2.25, 0.03),
          createBeveledBox(-2.8, 3.88, -0.55, 2.22, 0.2, 2.15, 0.04),
          createBeveledBox(-3.3, 4.05, -1.38, 0.82, 0.18, 0.46, 0.05),
          createBeveledBox(-2.3, 4.05, -1.38, 0.82, 0.18, 0.46, 0.05),
          createBeveledBox(-2.8, 3.74, 0.82, 1.65, 0.36, 0.46, 0.03),
          createBeveledBox(5.0, 0.32, 4.1, 0.78, 0.22, 1.95, 0.03),
          createAngledBox(5.0, 0.54, 4.82, 0.76, 0.14, 0.62, -0.45, 0),
          createBeveledBox(6.05, 0.32, 4.1, 0.78, 0.22, 1.95, 0.03),
          createAngledBox(6.05, 0.54, 4.82, 0.76, 0.14, 0.62, -0.45, 0),
        ],
      },
      { name: "WarmEmissive", material: "emissive", aoOptions: { skipAO: true }, parts: emissiveParts },
      {
        name: "Roof",
        material: "limestone",
        parts: [
          createAutoBox(0, 6.48, 1.95, 14.2, 0.34, 4.2, 1.2),
          createAutoBox(0, 6.48, -3.5, 14.2, 0.34, 3.5, 1.2),
          createAutoBox(-4.4, 6.48, -0.9, 5.4, 0.34, 1.85, 1.1),
          createAutoBox(4.4, 6.48, -0.9, 5.4, 0.34, 1.85, 1.1),
          createAutoBox(0, 6.67, 4.02, 14.26, 0.08, 0.08, 2.0),
          createAutoBox(0, 6.67, -5.22, 14.26, 0.08, 0.08, 2.0),
        ],
      },
      { name: "PalmTrunks", material: "teak", parts: trunks },
      { name: "CoastalLandscape", material: "foliage", parts: canopy },
    ],
  };
}

