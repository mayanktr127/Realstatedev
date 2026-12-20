import {
  buildPalmCluster,
  createAutoBox,
  createBedEnsemble,
  createCantileverStairRun,
  createCoastalHeadlands,
  createCoffeeTable,
  createDaybedLounger,
  createDiningEnsemble,
  createGlassBalustrade,
  createHearthAssembly,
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
  ];

  const warmLights = [
    [0.0, 3.3, -0.5, 4.6, 0.22],
    [-3.4, 2.5, -0.9, 3.8, 0.22],
    [2.95, 2.5, -0.6, 3.4, 0.2],
    [-2.8, 4.6, -0.8, 3.8, 0.22],
  ];

  const { trunks, canopy, planterRocks } = buildPalmCluster(
    [
      { x: -9.0, z: 3.1, height: 5.7, tiltX: 0.65, tiltZ: 0.48 },
      { x: -9.1, z: -1.1, height: 6.3, tiltX: 0.48, tiltZ: -0.35 },
      { x: 9.3, z: 1.5, height: 5.5, tiltX: -0.58, tiltZ: 0.32 },
      { x: 9.4, z: -2.1, height: 6.1, tiltX: -0.45, tiltZ: -0.38 },
      { x: -8.8, z: 6.2, height: 4.9, tiltX: 0.45, tiltZ: 0.5 },
    ],
    [
      [-7.0, 0.14, 4.6],
      [6.9, 0.14, 4.4],
      [-7.1, 0.14, 1.1],
      [6.8, 0.14, 0.9],
    ],
  );

  // Flagship infinity lap pool + chamfered travertine pavers
  const poolKit = createInfinityPoolEnsemble({
    plinthX: 0,
    plinthZ: 2.8,
    plinthW: 19.4,
    plinthD: 15.8,
    poolX: -1.65,
    poolZ: 4.95,
    poolW: 10.2,
    poolD: 3.9,
    waterY: 0.11,
  });

  // Double-Height Living Pavilion (camera [0.95, 1.78, 1.65] -> [-1.0, 1.0, -0.95])
  const livingSofa = createSofaAssembly({
    cx: -0.6,
    cy: 0.22,
    cz: -1.95,
    length: 3.35,
    depth: 0.98,
    facingAngle: 0,
    seats: 3,
  });
  const livingCoffee = createCoffeeTable({ cx: -0.6, cy: 0.22, cz: -0.78, w: 1.55, d: 0.88, h: 0.36 });
  const livingChair = createLoungeChair({ cx: 1.32, cy: 0.22, cz: -0.95, rotY: -Math.PI * 0.65 });
  const livingHearth = createHearthAssembly({ cx: -0.6, cy: 0.22, cz: -4.15, w: 2.75, d: 0.68, axis: "z" });

  // Gallery Dining & Monolithic Kitchen (camera [-1.05, 1.82, 1.45] -> [-3.75, 1.08, -0.85])
  const kitchen = createKitchenEnsemble({
    islandX: -4.1,
    islandY: 0.22,
    islandZ: -2.45,
    islandW: 2.75,
    islandD: 1.02,
    wallX: -4.1,
    wallZ: -4.22,
    wallW: 3.35,
    wallH: 2.98,
    stoolSideZ: 0.76,
    stoolCount: 3,
  });
  const dining = createDiningEnsemble({
    cx: -3.9,
    cy: 0.22,
    cz: -0.45,
    length: 2.55,
    width: 1.02,
    seatsPerSide: 3,
    axis: "z",
    ceilingY: 3.22,
  });

  // West Lagoon Primary Suite (camera [-0.35, 4.72, 1.3] -> [-3.05, 4.0, -0.75])
  const bedSuite = createBedEnsemble({
    cx: -2.85,
    cy: 3.49,
    cz: -0.85,
    rotY: 0,
  });

  // Poolside sun loungers on East teak deck
  const lounger1 = createDaybedLounger({ cx: 5.0, cy: 0.18, cz: 4.1, rotY: 0 });
  const lounger2 = createDaybedLounger({ cx: 6.05, cy: 0.18, cz: 4.1, rotY: 0 });

  // Curated gallery micro-props: artwork, floor lanterns, shelving, indoor greenery & upper terrace vines
  const livingArt = createFramedArtwork({ cx: 1.95, cy: 1.9, cz: -0.8, w: 1.55, h: 1.85, rotY: -Math.PI / 2 });
  const suiteArt = createFramedArtwork({ cx: -2.85, cy: 4.8, cz: -4.31, w: 2.0, h: 1.45, rotY: 0 });
  const livingBookshelf = createBookshelfConsole({ cx: -2.8, cy: 0.24, cz: -4.15, w: 2.1, d: 0.4, h: 0.78, rotY: 0 });
  const livingLantern = createFloorLantern({ cx: -2.55, cy: 0.24, cz: -1.95, h: 0.86, w: 0.3 });
  const suiteLantern = createFloorLantern({ cx: -5.45, cy: 3.49, cz: -1.65, h: 0.74, w: 0.28 });
  const diningPlanter = createIndoorPlanter({ cx: -5.75, cy: 0.24, cz: 1.05, scale: 1.02 });
  const westBalconyVines = createTrailingBalconyVines({ cx: -4.1, cy: 3.48, cz: 3.22, span: 2.6, axis: "x", count: 4 });
  const eastBalconyVines = createTrailingBalconyVines({ cx: 4.3, cy: 3.48, cz: 3.48, span: 2.6, axis: "x", count: 4 });

  // Cantilevered Under-Lit Roman Travertine Staircase ([2.95, 2.25, -0.5]) anchored into spine pier x=2.15
  const stairs = createCantileverStairRun({
    x: 2.98,
    yStart: 0.44,
    zStart: 1.15,
    dx: 0,
    dz: -0.32,
    count: 12,
    rise: 0.27,
    treadW: 1.45,
    treadD: 0.34,
    treadThick: 0.085,
  });

  // Upper Gallery Bronze Aperture (UpperWindow at [4.1, 4.55, 2.75], 3.40 m x 2.15 m, Sill +3.43 m)
  const upperApertureWin = createWindowAssembly({
    cx: 4.1,
    cy: 4.55,
    cz: 2.65,
    width: 3.4,
    height: 2.15,
    axis: "z",
    mullions: 2,
  });
  const westUpperWin = createWindowAssembly({
    cx: -3.2,
    cy: 4.72,
    cz: 2.15,
    width: 4.9,
    height: 2.55,
    axis: "z",
    mullions: 2,
  });
  // Pocketed Ground Doorway Panels (center x = -1.2..2.0 stays 100% OPEN so Living/Entry slides straight inside!)
  const pocketLeftSlider = createWindowAssembly({
    cx: -3.9,
    cy: 1.72,
    cz: 2.45,
    width: 4.2,
    height: 2.95,
    axis: "z",
    mullions: 2,
  });
  const eastGroundGlass = createWindowAssembly({
    cx: 4.15,
    cy: 1.72,
    cz: 2.55,
    width: 3.5,
    height: 2.95,
    axis: "z",
    mullions: 1,
  });

  const upperWestBalconyRail = createGlassBalustrade(-5.95, 3.25, 0.8, 3.25, 3.49, 1.0);
  const upperEastBalconyRail = createGlassBalustrade(2.2, 3.55, 5.95, 3.55, 3.49, 1.0);
  const stairGuardRail = createGlassBalustrade(3.72, 1.1, 3.72, -2.4, 3.49, 0.96);

  return {
    sceneName: "MarenVilla4",
    occluders,
    warmLights,
    nodes: [
      {
        name: "SiteGround",
        material: "ground",
        parts: [
          ...poolKit.siteParts,
          createSmoothRoundedBox(0, -0.06, -3.1, 19.4, 0.34, 8.2, 0.02, 1),
        ],
      },
      {
        name: "BasaltTrim",
        material: "charcoal",
        parts: [
          ...poolKit.basaltParts,
          ...livingHearth.charcoal,
          ...planterRocks,
          createSmoothRoundedBox(-6.9, 0.22, 2.8, 1.4, 0.14, 5.4, 0.02, 1),
          createSmoothRoundedBox(6.8, 0.22, 2.8, 1.4, 0.14, 5.4, 0.02, 1),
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
          createAutoBox(-2.4, 3.25, -4.55, 8.2, 6.3, 0.44, 1.0),
          createAutoBox(4.1, 3.25, -4.55, 4.4, 6.3, 0.44, 1.0),
          createAutoBox(-6.35, 3.25, -1.0, 0.44, 6.3, 7.5, 1.0),
          createAutoBox(6.15, 3.25, -0.9, 0.44, 6.3, 7.7, 1.0),
          // Double-height sculptural spine pier anchoring cantilevered treads
          createAutoBox(2.15, 3.25, -0.8, 0.36, 6.3, 3.8, 1.0),
          // Aperture cheek piers & recessed spandrels around Upper Gallery Window
          createAutoBox(2.25, 4.65, 2.6, 0.34, 2.9, 0.48, 1.0),
          createAutoBox(5.95, 4.65, 2.6, 0.34, 2.9, 0.48, 1.0),
          createAutoBox(4.15, 3.28, 2.6, 4.2, 0.44, 0.48, 1.0),
          createAutoBox(4.15, 5.95, 2.6, 4.2, 0.65, 0.48, 1.0),
          // Upper mezzanine floor spandrel
          createSmoothRoundedBox(-2.1, 3.35, -1.35, 8.1, 0.28, 6.1, 0.02, 1),
          createSmoothRoundedBox(4.1, 3.35, -1.1, 3.9, 0.28, 6.6, 0.02, 1),
          createSmoothRoundedBox(-0.1, 0.14, -1.0, 12.1, 0.2, 7.0, 0.02, 1),
        ],
      },
      {
        name: "TeakCladding",
        material: "teak",
        parts: [
          // Ventilated East waterfront teak boardwalk terrace & cantilevered upper decks
          createSmoothRoundedBox(5.35, 0.2, 4.1, 3.2, 0.09, 3.9, 0.02, 2),
          createSmoothRoundedBox(-2.55, 3.43, 2.8, 6.8, 0.1, 1.05, 0.02, 1),
          createSmoothRoundedBox(4.1, 3.43, 3.1, 3.9, 0.1, 1.05, 0.02, 1),
          // Vertical timber architectural louver accents along East wing flank
          ...createTimberRafters({ cx: 5.98, cy: 1.75, cz: -1.8, span: 2.8, count: 10, axis: "z", w: 0.06, h: 2.95, length: 0.18 }),
          ...lounger1.wood,
          ...lounger2.wood,
        ],
      },
      {
        name: "InteriorCabinetry",
        material: "teak",
        parts: [
          // Tall double-height fluted teak spine feature wall
          ...createTimberRafters({ cx: -0.6, cy: 3.1, cz: -4.28, span: 4.8, count: 18, axis: "x", w: 0.06, h: 5.4, length: 0.12 }),
          ...kitchen.wood,
          ...dining.wood,
          ...livingChair.wood,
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
          createAutoBox(-2.1, 3.45, -1.35, 7.8, 0.1, 5.8, 1.0),
          createAutoBox(4.1, 3.45, -1.1, 3.6, 0.1, 6.3, 1.0),
          ...livingCoffee.stone,
          ...livingHearth.stone,
          ...kitchen.stone,
          ...dining.stone,
          ...bedSuite.stone,
          ...livingArt.stone,
          ...suiteArt.stone,
          ...livingBookshelf.stone,
          ...diningPlanter.stone,
          ...westBalconyVines.stone,
          ...eastBalconyVines.stone,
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
          createWovenRug(-0.6, 0.245, -1.35, 3.9, 3.4),
          createWovenRug(-3.9, 0.245, -0.45, 2.8, 3.1),
          createWovenRug(-2.85, 3.505, -0.85, 3.6, 3.4),
        ],
      },
      {
        name: "InteriorFurnishings",
        material: "upholstery",
        parts: [
          ...livingSofa.upholstery,
          ...livingChair.upholstery,
          ...kitchen.upholstery,
          ...dining.upholstery,
          ...bedSuite.upholstery,
          ...lounger1.upholstery,
          ...lounger2.upholstery,
          ...livingBookshelf.upholstery,
        ],
      },
      {
        name: "UpperWindowFrame",
        material: "bronze",
        parts: [
          ...upperApertureWin.frames,
          //Signature sun-louvre bronze cheeks flanking Upper Gallery Window edges without blocking central pane
          ...createTimberRafters({ cx: 2.65, cy: 4.55, cz: 2.84, span: 0.36, count: 3, axis: "x", w: 0.032, h: 2.15, length: 0.18 }),
          ...createTimberRafters({ cx: 5.55, cy: 4.55, cz: 2.84, span: 0.36, count: 3, axis: "x", w: 0.032, h: 2.15, length: 0.18 }),
        ],
      },
      {
        name: "UpperWindow",
        material: "glass",
        parts: [...upperApertureWin.glass],
      },
      {
        name: "StructuralFrames",
        material: "bronze",
        parts: [
          ...westUpperWin.frames,
          ...pocketLeftSlider.frames,
          ...eastGroundGlass.frames,
          ...upperWestBalconyRail.frames,
          ...upperEastBalconyRail.frames,
          ...stairGuardRail.frames,
          ...poolKit.frameParts,
          ...livingSofa.frames,
          ...livingCoffee.frames,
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
          ...westUpperWin.glass,
          ...pocketLeftSlider.glass,
          ...eastGroundGlass.glass,
          ...upperWestBalconyRail.glass,
          ...upperEastBalconyRail.glass,
          ...stairGuardRail.glass,
        ],
      },
      {
        name: "WarmEmissive",
        material: "emissive",
        aoOptions: { skipAO: true },
        parts: [
          ...stairs.emissive,
          ...livingHearth.emissive,
          ...dining.emissive,
          ...bedSuite.emissive,
          ...poolKit.emissiveParts,
          ...livingArt.emissive,
          ...suiteArt.emissive,
          ...livingLantern.emissive,
          ...suiteLantern.emissive,
          // Upper oculus rim indirect LED & living pavilion soffit wash
          createAutoBox(0.0, 6.32, -0.15, 3.2, 0.03, 0.06, 0.8),
          createAutoBox(0.0, 6.32, -1.75, 3.2, 0.03, 0.06, 0.8),
        ],
      },
      {
        name: "Roof",
        material: "limestone",
        parts: [
          // 14.20 m cantilevered roof enclosing the open oculus skylight slot over stair & double-height spine
          createAutoBox(0, 6.48, 1.95, 14.2, 0.34, 4.2, 1.2),
          createAutoBox(0, 6.48, -3.5, 14.2, 0.34, 3.5, 1.2),
          createAutoBox(-4.4, 6.48, -0.9, 5.4, 0.34, 1.85, 1.1),
          createAutoBox(4.4, 6.48, -0.9, 5.4, 0.34, 1.85, 1.1),
          // Cohesive overhanging soffit beams that lift cleanly with the Roof on cutaway
          ...createTimberRafters({ cx: -0.1, cy: 6.24, cz: 2.95, span: 12.0, count: 18, axis: "x", w: 0.07, h: 0.14, length: 2.1 }),
          createAutoBox(0, 6.67, 4.02, 14.26, 0.08, 0.08, 2.0),
          createAutoBox(0, 6.67, -5.22, 14.26, 0.08, 0.08, 2.0),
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
          ...westBalconyVines.foliage,
          ...eastBalconyVines.foliage,
        ],
      },
    ],
  };
}
