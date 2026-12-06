import {
  buildPalmCluster,
  createAngledBox,
  createAutoBox,
  createBeveledBox,
  createCurvedCylinder,
  createSubdividedBox,
} from "./common.mjs";

/**
 * Villa II — The Cantilevered L-Wing Sanctuary
 * L-shaped layout wrapping a sheltered plunge pool pergola, upper projecting wing
 * on pilotis with vertical cedar brise-soleil screens, sunken conversation pit,
 * indoor-outdoor peninsula dining bar, and switchback L-turn staircase.
 */
export function buildVilla2Spec() {
  const occluders = [
    [-0.2, 3.2, -4.6, 12.6, 6.2, 0.42], // Long rear wall
    [-6.4, 3.2, -2.2, 0.44, 6.2, 5.1], // West flank wall
    [6.1, 3.2, -0.2, 0.44, 6.2, 9.2], // Long East wing flank
    [3.8, 3.35, 1.8, 4.6, 0.28, 5.2], // Projecting cantilever floor
    [-2.4, 3.35, -2.3, 7.8, 0.28, 4.4], // Main wing upper floor
    [1.6, 3.25, -2.3, 0.38, 6.2, 3.8], // Feature chimney core around stair
    [-0.2, 6.48, -2.3, 13.6, 0.34, 5.6], // Rear roof
    [3.8, 6.48, 1.9, 5.2, 0.34, 5.6], // Projecting East wing roof
  ];

  const warmLights = [
    [-1.4, 2.8, -1.8, 4.2, 0.22], // Sunken living conversation pit
    [-4.3, 2.4, -1.6, 3.4, 0.2], // West peninsula dining
    [3.8, 4.7, 2.1, 3.6, 0.22], // Cantilevered bedroom suite
    [2.9, 2.5, -2.6, 3.2, 0.22], // L-turn switchback stair core
  ];

  const { trunks, canopy } = buildPalmCluster(
    [
      { x: -7.8, z: 3.2, height: 4.8, tiltX: 0.75, tiltZ: 0.3 },
      { x: 7.7, z: 4.9, height: 5.2, tiltX: -0.6, tiltZ: 0.4 },
      { x: -7.4, z: -3.2, height: 4.2, tiltX: -0.35, tiltZ: -0.3 },
    ],
    [
      [-6.5, 0.28, 0.9],
      [-6.5, 0.28, 2.4],
      [6.5, 0.28, -4.6],
      [-5.2, 0.28, -5.2],
    ],
  );

  // Teak deck L-terrace, pergola canopy rafters, and upper cedar brise-soleil screens
  const teakParts = [];
  for (let i = 0; i < 12; i++) {
    teakParts.push(createBeveledBox(-5.8 + i * 0.62, 0.14, 0.9, 0.56, 0.08, 1.85, 0.012));
  }
  // Pool pergola louver ribs shading outdoor SW deck (-4.2, Y = 3.2, Z = 2.0)
  for (let i = 0; i < 8; i++) {
    teakParts.push(createAutoBox(-5.8 + i * 0.48, 3.28, 2.05, 0.1, 0.14, 2.8, 1.5));
  }
  // Vertical cedar brise-soleil privacy fins along cantilevered upper East suite (X = 1.6..5.9, Z = +4.45)
  for (let i = 0; i < 14; i++) {
    teakParts.push(createAutoBox(1.75 + i * 0.32, 4.85, 4.46, 0.06, 2.75, 0.22, 1.2));
  }
  // Kitchen cabinetry bar + bedroom slatted headboard inside projecting suite
  teakParts.push(createAutoBox(-4.6, 1.55, -4.15, 3.1, 2.75, 0.56, 1.0));
  for (let i = 0; i < 12; i++) {
    teakParts.push(createAutoBox(5.76, 4.65, 0.6 + i * 0.24, 0.07, 2.2, 0.08, 1.2));
  }
  // Dining chairs around L-wing peninsula table (-4.1, Z = -1.1)
  for (const [cx, cz, dir] of [
    [-4.8, -0.5, 1],
    [-4.0, -0.5, 1],
    [-3.2, -0.5, 1],
    [-4.8, -1.7, -1],
    [-4.0, -1.7, -1],
    [-3.2, -1.7, -1],
  ]) {
    teakParts.push(createBeveledBox(cx, 0.46, cz, 0.42, 0.06, 0.42, 0.015));
    teakParts.push(createBeveledBox(cx, 0.72, cz + dir * 0.19, 0.42, 0.45, 0.06, 0.015));
  }

  // L-turn switchback stair around chimney core (lower run -> landing -> upper turn)
  const stairParts = [];
  for (let s = 0; s < 6; s++) {
    stairParts.push(
      createBeveledBox(2.35 + s * 0.34, 0.42 + s * 0.26, -3.55, 0.34, 0.11, 1.25, 0.015),
    );
  }
  // Mid corner landing
  stairParts.push(createBeveledBox(4.85, 1.85, -3.1, 1.35, 0.14, 1.45, 0.02));
  for (let s = 0; s < 6; s++) {
    stairParts.push(
      createBeveledBox(4.85, 2.1 + s * 0.25, -2.1 + s * 0.34, 1.25, 0.11, 0.34, 0.015),
    );
  }

  const emissiveParts = [
    createAutoBox(-4.6, 1.52, -3.86, 2.8, 0.03, 0.04, 1.0), // Kitchen cove
    createAutoBox(-4.0, 2.38, -1.1, 1.85, 0.04, 0.06, 1.0), // Dining bar pendant
    createCurvedCylinder(5.45, 3.88, 0.9, 0.12, 0.09, 0.32, 0, 0, 2, 10),
    createCurvedCylinder(5.45, 3.88, 3.1, 0.12, 0.09, 0.32, 0, 0, 2, 10),
  ];
  for (let s = 0; s < 6; s++) {
    emissiveParts.push(createAutoBox(2.35 + s * 0.34, 0.35 + s * 0.26, -3.55, 0.06, 0.02, 1.15, 1.0));
  }

  return {
    sceneName: "Villa2LWingSanctuary",
    occluders,
    warmLights,
    nodes: [
      {
        name: "SiteGround",
        material: "ground",
        parts: [
          createAutoBox(0, -0.35, -0.8, 18.8, 0.7, 14.4, 1.8),
          createBeveledBox(-0.1, 0.06, -0.6, 13.4, 0.12, 11.2, 0.03),
          createAutoBox(0, -0.25, 6.0, 19.0, 0.9, 0.38, 1.8),
        ],
      },
      {
        name: "LagoonPool",
        material: "water",
        aoOptions: { skipAO: true },
        parts: [
          // Sheltered L-shaped plunge pool under pergola + along cantilevered East wing
          createSubdividedBox(-2.2, 0.06, 3.75, 7.6, 0.1, 3.2, 14, 1, 8),
          createSubdividedBox(0.3, 0.06, 1.35, 2.4, 0.1, 2.2, 8, 1, 6),
          createSubdividedBox(0, -0.44, 14.5, 128, 0.16, 100, 24, 1, 24),
        ],
      },
      {
        name: "DistantHeadland",
        material: "ground",
        aoOptions: { aoStrength: 0.2 },
        parts: [
          createBeveledBox(-25, -0.2, -26, 34, 0.9, 14, 0.12),
          createBeveledBox(26, -0.15, -30, 32, 1.1, 16, 0.15),
        ],
      },
      { name: "TeakCladding", material: "teak", parts: teakParts },
      {
        name: "ExteriorWalls",
        material: "limestone",
        parts: [
          createAutoBox(-0.2, 3.25, -4.6, 12.6, 6.3, 0.42, 0.9), // Rear spine
          createAutoBox(-6.4, 3.25, -2.2, 0.44, 6.3, 5.1, 0.9), // West wall
          createAutoBox(6.1, 3.25, -0.2, 0.44, 6.3, 9.2, 0.9), // Long East flank
          // Stair feature core pier
          createAutoBox(1.5, 3.25, -2.3, 0.44, 6.3, 3.6, 0.9),
          // Upper L-wing floor slabs
          createAutoBox(-2.4, 3.35, -2.3, 7.8, 0.28, 4.4, 1.0),
          createAutoBox(3.8, 3.35, 1.75, 4.6, 0.28, 5.4, 1.0),
          // Projecting cantilever facade side spandrel & soffit frame
          createAutoBox(3.8, 2.95, 4.35, 4.6, 0.72, 0.36, 0.9),
          createAutoBox(3.8, 6.02, 4.35, 4.6, 0.65, 0.36, 0.9),
          // Pool coping border
          createBeveledBox(-2.2, 0.11, 5.48, 8.0, 0.22, 0.28, 0.025),
        ],
      },
      {
        name: "StructuralFrames",
        material: "charcoal",
        parts: [
          // Slim pilotis supporting projecting East suite over pool edge!
          createCurvedCylinder(1.7, 0.1, 4.2, 0.11, 0.11, 3.2, 0, 0, 2, 10),
          createCurvedCylinder(5.85, 0.1, 4.2, 0.11, 0.11, 3.2, 0, 0, 2, 10),
          // Ground transom & mullions (wide open pocket doorway X = -1.6..+1.0 at Z = -0.15!)
          createAutoBox(-5.8, 1.75, -0.15, 0.09, 3.2, 0.14, 1.5),
          createAutoBox(-1.6, 1.75, -0.15, 0.1, 3.2, 0.16, 1.5), // Doorway left
          createAutoBox(1.0, 1.75, -0.15, 0.1, 3.2, 0.16, 1.5), // Doorway right
          createAutoBox(-0.2, 3.32, -0.15, 12.2, 0.14, 0.18, 2.0),
          // Pergola support posts on SW corner
          createAutoBox(-6.05, 1.75, 3.4, 0.09, 3.15, 0.09, 1.5),
          createAutoBox(-2.25, 1.75, 3.4, 0.09, 3.15, 0.09, 1.5),
          createAutoBox(-4.15, 3.32, 3.4, 4.0, 0.1, 0.12, 1.5),
        ],
      },
      {
        name: "GlassWindows",
        material: "glass",
        aoOptions: { skipAO: true },
        parts: [
          // West bay dining glazing (doorway clear between X = -1.6 and +1.0!)
          createSubdividedBox(-3.9, 1.75, -0.16, 4.5, 3.05, 0.05, 3, 2, 1),
          // Cantilevered upper bedroom side west glazing overlooking plunge pool
          createSubdividedBox(1.55, 4.75, 1.9, 0.05, 2.65, 4.6, 1, 2, 3),
        ],
      },
      {
        name: "UpperWindow",
        material: "glass",
        aoOptions: { skipAO: true },
        parts: [createSubdividedBox(3.8, 4.75, 4.35, 4.2, 2.35, 0.05, 2, 2, 1)],
      },
      {
        name: "UpperWindowFrame",
        material: "bronze",
        parts: [
          createBeveledBox(3.8, 5.95, 4.38, 4.35, 0.09, 0.34, 0.015),
          createBeveledBox(3.8, 3.55, 4.38, 4.35, 0.09, 0.36, 0.015),
          createAutoBox(1.65, 4.75, 4.38, 0.09, 2.45, 0.3, 1.2),
          createAutoBox(5.95, 4.75, 4.38, 0.09, 2.45, 0.3, 1.2),
        ],
      },
      { name: "TravertineStairs", material: "travertine", parts: stairParts },
      {
        name: "InteriorRooms",
        material: "travertine",
        parts: [
          // Ground stepped slab + sunken living pit floor (X = -2.2..+1.1, Z = -3.8..-0.6 at Y = 0.08!)
          createAutoBox(-4.2, 0.18, -2.3, 4.2, 0.12, 4.4, 0.85),
          createAutoBox(3.8, 0.18, -2.3, 4.6, 0.12, 4.4, 0.85),
          createAutoBox(-0.4, 0.04, -2.2, 3.6, 0.08, 4.2, 0.85), // Sunken conversation pit!
          // Living low hearth table inside sunken pit
          createBeveledBox(-0.6, 0.32, -2.0, 1.45, 0.24, 1.05, 0.025),
          // Peninsula stone kitchen counter & dining table
          createBeveledBox(-4.0, 0.74, -1.1, 2.45, 0.1, 1.0, 0.025),
          createBeveledBox(-4.6, 0.68, -2.85, 2.5, 0.86, 0.96, 0.03),
          // Projecting bedroom suite nightstands
          createBeveledBox(5.2, 3.68, 0.9, 0.48, 0.38, 0.52, 0.02),
          createBeveledBox(5.2, 3.68, 3.1, 0.48, 0.38, 0.52, 0.02),
        ],
      },
      {
        name: "InteriorRugs",
        material: "rug",
        parts: [
          createBeveledBox(-0.6, 0.1, -2.1, 3.2, 0.03, 3.4, 0.01),
          createBeveledBox(3.9, 3.5, 2.0, 3.4, 0.03, 3.4, 0.01),
        ],
      },
      {
        name: "InteriorFurnishings",
        material: "upholstery",
        parts: [
          // U-shaped wraparound conversation pit sofa around sunken hearth
          createBeveledBox(-0.6, 0.34, -3.35, 3.0, 0.36, 0.86, 0.04),
          createBeveledBox(-1.95, 0.34, -2.05, 0.86, 0.36, 2.8, 0.04),
          createBeveledBox(0.75, 0.34, -2.05, 0.86, 0.36, 2.8, 0.04),
          // Projecting upper suite platform bed facing sunset brise-soleil screen
          createBeveledBox(4.3, 3.68, 2.0, 2.3, 0.26, 2.2, 0.03),
          createBeveledBox(4.2, 3.88, 2.0, 2.15, 0.18, 2.05, 0.04),
          createBeveledBox(5.05, 4.05, 1.5, 0.46, 0.18, 0.82, 0.05),
          createBeveledBox(5.05, 4.05, 2.5, 0.46, 0.18, 0.82, 0.05),
          // Pool deck lounge cushions under pergola
          createBeveledBox(-4.6, 0.32, 1.15, 0.8, 0.22, 1.9, 0.03),
          createBeveledBox(-3.55, 0.32, 1.15, 0.8, 0.22, 1.9, 0.03),
        ],
      },
      { name: "WarmEmissive", material: "emissive", aoOptions: { skipAO: true }, parts: emissiveParts },
      {
        name: "Roof",
        material: "limestone",
        parts: [
          // L-shaped asymmetric dual cantilever roof slab
          createAutoBox(-0.2, 6.48, -2.3, 13.8, 0.34, 5.8, 1.2),
          createAutoBox(3.8, 6.48, 2.1, 5.4, 0.34, 5.4, 1.2),
          createAutoBox(3.8, 6.67, 4.78, 5.46, 0.08, 0.08, 2.0),
        ],
      },
      { name: "PalmTrunks", material: "teak", parts: trunks },
      { name: "CoastalLandscape", material: "foliage", parts: canopy },
    ],
  };
}

