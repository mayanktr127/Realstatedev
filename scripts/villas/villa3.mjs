import {
  buildPalmCluster,
  createAngledBox,
  createAutoBox,
  createBedEnsemble,
  createCantileverStairRun,
  createCoastalHeadlands,
  createCoffeeTable,
  createCurvedCylinder,
  createDaybedLounger,
  createDiningEnsemble,
  createGlassBalustrade,
  createInfinityPoolEnsemble,
  createKitchenEnsemble,
  createLoungeChair,
  createSmoothRoundedBox,
  createSofaAssembly,
  createTimberRafters,
  createWindowAssembly,
  createWovenRug,
  createBookshelfConsole,
  createFloorLantern,
  createFramedArtwork,
  createIndoorPlanter,
  createTrailingBalconyVines,
} from "./common.mjs";

/**
 * Villa III — The Vaulted Pier & Mezzanine Villa
 * Signature upward-tilted mono-pitch cantilevered roof soaring toward the lagoon,
 * 5.5m projecting oiled teak water pier jetty with sunken pier daybed deck,
 * overhanging mezzanine library/study bridge inside the double-height living loft,
 * and open-riser blackened steel & stone floating stair.
 */
export function buildVilla3Spec() {
  const occluders = [
    [0.0, 3.3, -4.6, 12.6, 5.8, 0.42],
    [-6.25, 3.4, -0.9, 0.44, 6.2, 7.6],
    [6.25, 3.4, -0.9, 0.44, 6.2, 7.6],
    [-1.2, 3.45, -2.55, 9.6, 0.28, 3.8],
    [0.0, 6.55, -0.5, 14.0, 0.34, 9.4],
  ];

  const warmLights = [
    [-0.4, 3.2, 0.4, 4.5, 0.22],
    [-4.1, 2.5, -0.4, 3.6, 0.2],
    [4.1, 2.2, -1.6, 3.2, 0.2],
    [-2.5, 4.7, -2.5, 3.8, 0.22],
  ];

  const { trunks, canopy, planterRocks } = buildPalmCluster(
    [
      { x: -9.0, z: 2.8, height: 5.4, tiltX: 0.65, tiltZ: 0.45 },
      { x: -9.1, z: -1.6, height: 6.1, tiltX: 0.48, tiltZ: -0.35 },
      { x: 9.2, z: 1.9, height: 5.7, tiltX: -0.6, tiltZ: 0.35 },
      { x: 9.2, z: -2.1, height: 5.9, tiltX: -0.42, tiltZ: -0.35 },
      { x: -8.9, z: 6.0, height: 4.8, tiltX: 0.4, tiltZ: 0.52 },
    ],
    [
      [-6.8, 0.14, 4.3],
      [6.8, 0.14, 4.3],
      [-6.8, 0.14, 0.8],
      [6.8, 0.14, 0.8],
    ],
  );

  // Extended lagoon apron flanking the central 5.5 m wooden pier jetty
  const poolKit = createInfinityPoolEnsemble({
    plinthX: 0,
    plinthZ: 2.9,
    plinthW: 18.8,
    plinthD: 15.6,
    poolX: 0,
    poolZ: 5.45,
    poolW: 11.4,
    poolD: 4.6,
    waterY: 0.11,
  });

  // Double-height Vaulted Living Lounge beneath mezzanine study bridge
  const mainSofa = createSofaAssembly({
    cx: -0.3,
    cy: 0.22,
    cz: -1.65,
    length: 3.3,
    depth: 0.98,
    facingAngle: 0,
    seats: 3,
  });
  const coffee = createCoffeeTable({ cx: -0.3, cy: 0.22, cz: -0.45, w: 1.55, d: 0.88, h: 0.36 });
  const loungeChair = createLoungeChair({ cx: 1.85, cy: 0.22, cz: -0.75, rotY: -Math.PI * 0.65 });

  // Colonnade Long-Table Dining & Monolith Kitchen (camera [-1.25, 1.85, 1.5] -> [-3.9, 1.1, -1.0])
  const kitchen = createKitchenEnsemble({
    islandX: -3.9,
    islandY: 0.22,
    islandZ: -2.4,
    islandW: 2.6,
    islandD: 0.95,
    wallX: -3.9,
    wallZ: -4.25,
    wallW: 3.2,
    wallH: 3.1,
    stoolSideZ: 0.72,
    stoolCount: 3,
  });
  const dining = createDiningEnsemble({
    cx: -3.85,
    cy: 0.22,
    cz: -0.65,
    length: 2.45,
    width: 1.0,
    seatsPerSide: 3,
    axis: "z",
    ceilingY: 3.45,
  });

  // Mezzanine Loft Suite ([ -1.1, 4.65, -1.25 ] -> [ -3.7, 3.95, -2.95 ])
  const bedSuite = createBedEnsemble({
    cx: -3.65,
    cy: 3.58,
    cz: -2.95,
    rotY: 0,
  });

  // Pier Twin Daybed Loungers reaching straight out into lagoon ([0, 0.4, 6.2])
  const pierLoungerL = createDaybedLounger({ cx: -0.82, cy: 0.24, cz: 6.45, rotY: 0 });
  const pierLoungerR = createDaybedLounger({ cx: 0.82, cy: 0.24, cz: 6.45, rotY: 0 });

  // Curated gallery micro-props: artwork, floor lanterns, shelving, indoor greenery & mezzanine vines
  const livingArt = createFramedArtwork({ cx: -0.3, cy: 1.95, cz: -4.35, w: 2.4, h: 1.65, rotY: 0 });
  const suiteArt = createFramedArtwork({ cx: -3.65, cy: 4.85, cz: -4.35, w: 1.9, h: 1.4, rotY: 0 });
  const livingBookshelf = createBookshelfConsole({ cx: 1.95, cy: 0.24, cz: -4.15, w: 2.0, d: 0.4, h: 0.78, rotY: 0 });
  const livingLantern = createFloorLantern({ cx: -2.25, cy: 0.24, cz: -1.8, h: 0.84, w: 0.3 });
  const suiteLantern = createFloorLantern({ cx: -5.4, cy: 3.58, cz: -3.6, h: 0.72, w: 0.26 });
  const diningPlanter = createIndoorPlanter({ cx: -5.65, cy: 0.24, cz: 0.95, scale: 1.0 });
  const mezzVines = createTrailingBalconyVines({ cx: -3.5, cy: 3.6, cz: -0.7, span: 2.8, axis: "x", count: 4 });

  // Open-Riser Blackened Steel & Oiled Teak Floating Stair ([4.3, 2.2, -1.1])
  const stairs = createCantileverStairRun({
    x: 4.3,
    yStart: 0.42,
    zStart: 0.75,
    dx: 0,
    dz: -0.34,
    count: 12,
    rise: 0.28,
    treadW: 1.38,
    treadD: 0.34,
    treadThick: 0.065,
    stringerX: 4.3,
  });

  // Monumental Mezzanine Clerestory & Flanking Colonade Windows (central portal x=-1.1..1.2 OPEN for entry!)
  const mezzanineClerestory = createWindowAssembly({
    cx: 0.05,
    cy: 4.85,
    cz: 2.42,
    width: 2.55,
    height: 2.45,
    axis: "z",
    mullions: 1,
  });
  const leftFacadeGlass = createWindowAssembly({
    cx: -3.75,
    cy: 3.1,
    cz: 2.42,
    width: 4.3,
    height: 5.5,
    axis: "z",
    mullions: 2,
  });
  const rightFacadeGlass = createWindowAssembly({
    cx: 3.85,
    cy: 3.1,
    cz: 2.42,
    width: 4.3,
    height: 5.5,
    axis: "z",
    mullions: 2,
  });

  const mezzRail = createGlassBalustrade(-5.6, -0.68, 3.55, -0.68, 3.58, 1.0);
  const pierTipRail = createGlassBalustrade(-1.55, 8.2, 1.55, 8.2, 0.24, 0.92);

  return {
    sceneName: "MarenVilla3",
    occluders,
    warmLights,
    nodes: [
      {
        name: "SiteGround",
        material: "ground",
        parts: [
          ...poolKit.siteParts,
          createSmoothRoundedBox(0, -0.06, -3.1, 18.8, 0.34, 8.2, 0.02, 1),
        ],
      },
      {
        name: "BasaltTrim",
        material: "charcoal",
        parts: [
          ...poolKit.basaltParts,
          ...planterRocks,
          // Pier underwater support pilings
          createCurvedCylinder(-1.3, -0.5, 4.8, 0.13, 0.13, 0.72, 0, 0, 2, 10),
          createCurvedCylinder(1.3, -0.5, 4.8, 0.13, 0.13, 0.72, 0, 0, 2, 10),
          createCurvedCylinder(-1.3, -0.5, 7.9, 0.13, 0.13, 0.72, 0, 0, 2, 10),
          createCurvedCylinder(1.3, -0.5, 7.9, 0.13, 0.13, 0.72, 0, 0, 2, 10),
        ],
      },
      {
        name: "LagoonPool",
        material: "water",
        aoOptions: { aoStrength: 0.22 },
        parts: [...poolKit.waterParts],
      },
      {
        name: "DistantHeadland",
        material: "ground",
        aoOptions: { skipAO: true },
        parts: createCoastalHeadlands(),
      },
      {
        name: "ExteriorWalls",
        material: "limestone",
        parts: [
          createAutoBox(0.0, 3.25, -4.6, 12.7, 5.8, 0.44, 1.0),
          createAutoBox(-6.25, 3.4, -0.9, 0.44, 6.2, 7.6, 1.0),
          createAutoBox(6.25, 3.4, -0.9, 0.44, 6.2, 7.6, 1.0),
          // Mezzanine bridge slab & spandrel
          createSmoothRoundedBox(-1.1, 3.46, -2.55, 9.6, 0.28, 3.8, 0.025, 1),
          createAutoBox(0.0, 3.48, 2.42, 2.65, 0.34, 0.34, 1.0),
          createSmoothRoundedBox(0.0, 0.14, -1.0, 12.1, 0.2, 7.0, 0.02, 1),
        ],
      },
      {
        name: "TeakCladding",
        material: "teak",
        parts: [
          // Signature 5.5 m Projecting Marine Teak Pier Jetty over Lagoon
          createSmoothRoundedBox(0.0, 0.2, 5.35, 3.2, 0.11, 5.85, 0.02, 2),
          // Pier board plank joints visual rhythm along sides
          ...createTimberRafters({ cx: 0.0, cy: 0.265, cz: 5.35, span: 5.6, count: 16, axis: "z", w: 0.04, h: 0.02, length: 3.16 }),
          ...pierLoungerL.wood,
          ...pierLoungerR.wood,
        ],
      },
      {
        name: "InteriorCabinetry",
        material: "teak",
        parts: [
          // Tall double-height acoustic wall louvers along East stair flank & mezzanine library desk
          ...createTimberRafters({ cx: 5.82, cy: 3.1, cz: -1.4, span: 4.8, count: 16, axis: "z", w: 0.06, h: 5.2, length: 0.16 }),
          createSmoothRoundedBox(1.85, 4.35, -2.25, 1.9, 0.08, 0.78, 0.02, 1),
          ...kitchen.wood,
          ...dining.wood,
          ...loungeChair.wood,
          ...bedSuite.wood,
          ...livingBookshelf.wood,
          ...livingLantern.wood,
          ...suiteLantern.wood,
          ...diningPlanter.wood,
        ],
      },
      {
        name: "InteriorRooms",
        material: "travertine",
        parts: [
          createAutoBox(-1.1, 3.55, -2.55, 9.4, 0.1, 3.6, 1.0),
          ...coffee.stone,
          ...kitchen.stone,
          ...dining.stone,
          ...bedSuite.stone,
          ...livingArt.stone,
          ...suiteArt.stone,
          ...livingBookshelf.stone,
          ...diningPlanter.stone,
          ...mezzVines.stone,
        ],
      },
      {
        name: "TravertineStairs",
        material: "travertine",
        parts: [...stairs.treads, ...poolKit.stairParts],
      },
      {
        name: "InteriorRugs",
        material: "rug",
        parts: [
          createWovenRug(-0.2, 0.245, -0.95, 4.0, 3.3),
          createWovenRug(-3.65, 3.605, -2.95, 3.4, 3.1),
        ],
      },
      {
        name: "InteriorFurnishings",
        material: "upholstery",
        parts: [
          ...mainSofa.upholstery,
          ...loungeChair.upholstery,
          ...kitchen.upholstery,
          ...dining.upholstery,
          ...bedSuite.upholstery,
          ...pierLoungerL.upholstery,
          ...pierLoungerR.upholstery,
          ...livingBookshelf.upholstery,
        ],
      },
      {
        name: "UpperWindowFrame",
        material: "bronze",
        parts: [...mezzanineClerestory.frames],
      },
      {
        name: "UpperWindow",
        material: "glass",
        parts: [...mezzanineClerestory.glass],
      },
      {
        name: "StructuralFrames",
        material: "bronze",
        parts: [
          ...leftFacadeGlass.frames,
          ...rightFacadeGlass.frames,
          ...mezzRail.frames,
          ...pierTipRail.frames,
          ...stairs.frames,
          ...poolKit.frameParts,
          ...mainSofa.frames,
          ...coffee.frames,
          ...kitchen.frames,
          ...dining.frames,
          ...livingArt.frames,
          ...suiteArt.frames,
        ],
      },
      {
        name: "GlassWindows",
        material: "glass",
        parts: [
          ...leftFacadeGlass.glass,
          ...rightFacadeGlass.glass,
          ...mezzRail.glass,
          ...pierTipRail.glass,
        ],
      },
      {
        name: "WarmEmissive",
        material: "emissive",
        aoOptions: { skipAO: true },
        parts: [
          ...stairs.emissive,
          ...dining.emissive,
          ...bedSuite.emissive,
          ...poolKit.emissiveParts,
          ...livingArt.emissive,
          ...suiteArt.emissive,
          ...livingLantern.emissive,
          ...suiteLantern.emissive,
          createAutoBox(-1.1, 3.38, -0.75, 8.8, 0.03, 0.06, 0.8),
        ],
      },
      {
        name: "Roof",
        material: "limestone",
        parts: [
          createAngledBox(0, 6.45, -0.5, 14.2, 0.32, 9.6, -0.16, 0),
          createAngledBox(0, 6.62, -0.5, 14.28, 0.08, 9.66, -0.16, 0),
          createAngledBox(-4.2, 6.26, -0.5, 0.14, 0.16, 9.2, -0.16, 0),
          createAngledBox(0, 6.26, -0.5, 0.14, 0.16, 9.2, -0.16, 0),
          createAngledBox(4.2, 6.26, -0.5, 0.14, 0.16, 9.2, -0.16, 0),
        ],
      },
      { name: "PalmTrunks", material: "teak", parts: trunks },
      {
        name: "CoastalLandscape",
        material: "foliage",
        aoOptions: { aoStrength: 0.3 },
        parts: [
          ...canopy,
          ...diningPlanter.foliage,
          ...mezzVines.foliage,
        ],
      },
    ],
  };
}
