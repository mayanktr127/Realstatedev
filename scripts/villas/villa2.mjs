import {
  buildPalmCluster,
  createAutoBox,
  createBedEnsemble,
  createCantileverStairRun,
  createCoastalHeadlands,
  createCoffeeTable,
  createCurvedCylinder,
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
 * Villa II — The Cantilevered L-Wing Sanctuary
 * L-shaped layout wrapping a sheltered plunge pool pergola, upper projecting wing
 * on pilotis with vertical cedar brise-soleil screens, sunken conversation pit,
 * indoor-outdoor peninsula dining bar, and switchback L-turn staircase.
 */
export function buildVilla2Spec() {
  const occluders = [
    [-0.2, 3.2, -4.6, 12.6, 6.2, 0.42],
    [-6.4, 3.2, -2.2, 0.44, 6.2, 5.1],
    [6.1, 3.2, -0.2, 0.44, 6.2, 9.2],
    [3.8, 3.35, 1.8, 4.6, 0.28, 5.2],
    [-2.4, 3.35, -2.3, 7.8, 0.28, 4.4],
    [1.6, 3.25, -2.3, 0.38, 6.2, 3.8],
    [-0.2, 6.48, -2.3, 13.6, 0.34, 5.6],
    [3.8, 6.48, 1.9, 5.2, 0.34, 5.6],
  ];

  const warmLights = [
    [-1.4, 2.8, -1.8, 4.2, 0.22],
    [-4.3, 2.4, -1.6, 3.4, 0.2],
    [3.8, 4.7, 2.1, 3.6, 0.22],
    [2.9, 2.5, -2.6, 3.2, 0.22],
  ];

  const { trunks, canopy, planterRocks } = buildPalmCluster(
    [
      { x: -9.0, z: 2.2, height: 5.5, tiltX: 0.7, tiltZ: 0.5 },
      { x: -9.1, z: -2.0, height: 6.0, tiltX: 0.48, tiltZ: -0.35 },
      { x: 9.4, z: 1.8, height: 5.8, tiltX: -0.6, tiltZ: 0.35 },
      { x: 9.0, z: -2.7, height: 5.3, tiltX: -0.45, tiltZ: -0.35 },
      { x: -8.6, z: 6.0, height: 4.7, tiltX: 0.42, tiltZ: 0.55 },
    ],
    [
      [-7.1, 0.14, 4.1],
      [7.0, 0.14, 4.5],
      [-7.0, 0.14, -0.5],
      [6.9, 0.14, 0.9],
    ],
  );

  // Two-sided L-shaped infinity plunge pool wrapped beneath the cantilevered wing
  const poolKit = createInfinityPoolEnsemble({
    plinthX: -0.1,
    plinthZ: 2.5,
    plinthW: 19.2,
    plinthD: 15.2,
    poolX: -1.9,
    poolZ: 4.55,
    poolW: 8.4,
    poolD: 3.9,
    waterY: 0.11,
  });

  // Ground Sunken Conversation Pit (-0.24 m floor around x=-1.1, z=-2.2)
  const pitFloorY = -0.02;
  const pitSofaBack = createSofaAssembly({
    cx: -1.1,
    cy: pitFloorY,
    cz: -3.25,
    length: 2.8,
    depth: 0.92,
    facingAngle: 0,
    seats: 3,
  });
  const pitSofaWest = createSofaAssembly({
    cx: -2.15,
    cy: pitFloorY,
    cz: -2.1,
    length: 2.1,
    depth: 0.88,
    facingAngle: Math.PI / 2,
    seats: 2,
  });
  const pitCoffee = createCoffeeTable({ cx: -1.05, cy: pitFloorY, cz: -2.15, w: 1.35, d: 0.85, h: 0.34 });
  const pitHearth = createHearthAssembly({ cx: 0.45, cy: pitFloorY, cz: -2.15, w: 1.5, d: 0.58, axis: "x" });
  const pitChair = createLoungeChair({ cx: 0.3, cy: pitFloorY, cz: -1.05, rotY: -Math.PI * 0.78 });

  // West Peninsula Dining & Kitchen (camera [-1.45, 1.78, -0.75] -> [-4.25, 1.1, -1.85])
  const kitchen = createKitchenEnsemble({
    islandX: -4.2,
    islandY: 0.22,
    islandZ: -1.45,
    islandW: 2.55,
    islandD: 0.96,
    wallX: -4.2,
    wallZ: -4.22,
    wallW: 3.1,
    wallH: 2.95,
    stoolSideZ: 0.74,
    stoolCount: 3,
  });
  const dining = createDiningEnsemble({
    cx: -4.25,
    cy: 0.22,
    cz: -2.8,
    length: 2.35,
    width: 0.96,
    seatsPerSide: 2,
    axis: "x",
    ceilingY: 3.18,
  });

  // Upper Projecting Wing Master Suite ([2.25, 4.72, 1.1] -> [4.3, 4.05, 2.1])
  const bedSuite = createBedEnsemble({
    cx: 4.3,
    cy: 3.49,
    cz: 2.0,
    rotY: -Math.PI / 2,
  });

  // Shaded Pergola Poolside Daybeds
  const lounger1 = createDaybedLounger({ cx: -4.6, cy: 0.18, cz: 1.15, rotY: 0 });
  const lounger2 = createDaybedLounger({ cx: -3.55, cy: 0.18, cz: 1.15, rotY: 0 });

  // Curated gallery micro-props: artwork, floor lanterns, shelving, indoor greenery & upper wing vines
  const livingArt = createFramedArtwork({ cx: -1.1, cy: 1.9, cz: -4.35, w: 2.1, h: 1.55, rotY: 0 });
  const suiteArt = createFramedArtwork({ cx: 5.86, cy: 4.8, cz: 2.0, w: 1.85, h: 1.45, rotY: -Math.PI / 2 });
  const pitBookshelf = createBookshelfConsole({ cx: 4.15, cy: 0.24, cz: -4.2, w: 2.1, d: 0.4, h: 0.76, rotY: 0 });
  const pitLantern = createFloorLantern({ cx: 0.85, cy: 0.24, cz: 0.3, h: 0.8, w: 0.28 });
  const suiteLantern = createFloorLantern({ cx: 5.45, cy: 3.49, cz: 0.4, h: 0.72, w: 0.26 });
  const diningPlanter = createIndoorPlanter({ cx: -5.75, cy: 0.22, cz: -0.65, scale: 1.0 });
  const wingBalconyVines = createTrailingBalconyVines({ cx: 3.8, cy: 3.5, cz: 4.38, span: 3.4, axis: "x", count: 5 });

  // Switchback L-Turn Core Staircase (camera [3.2, 1.8, -0.6] -> [3.6, 2.25, -3.1])
  const stairLower = createCantileverStairRun({
    x: 2.65,
    yStart: 0.36,
    zStart: -1.65,
    dx: 0,
    dz: -0.34,
    count: 6,
    rise: 0.26,
    treadW: 1.18,
    treadD: 0.35,
    treadThick: 0.08,
  });
  const stairUpper = createCantileverStairRun({
    x: 4.45,
    yStart: 2.15,
    zStart: -3.4,
    dx: 0,
    dz: 0.35,
    count: 6,
    rise: 0.26,
    treadW: 1.18,
    treadD: 0.35,
    treadThick: 0.08,
  });

  // Upper Cantilevered Cedar Brise-Soleil Picture Window & Glazed Rear Sliders
  const upperSuiteWin = createWindowAssembly({
    cx: 3.8,
    cy: 4.8,
    cz: 4.35,
    width: 4.1,
    height: 2.35,
    axis: "z",
    mullions: 2,
  });
  const rearUpperWin = createWindowAssembly({
    cx: -1.6,
    cy: 4.8,
    cz: -0.15,
    width: 4.8,
    height: 2.4,
    axis: "z",
    mullions: 2,
  });
  // Keep doorway x = [-1.5..0.8] at z = -0.1 OPEN for straight interior camera entry!
  const pocketSliderLeft = createWindowAssembly({
    cx: -4.1,
    cy: 1.72,
    cz: -0.15,
    width: 2.5,
    height: 2.95,
    axis: "z",
    mullions: 1,
  });
  const projectSideGlass = createWindowAssembly({
    cx: 1.65,
    cy: 4.8,
    cz: 1.8,
    width: 3.5,
    height: 2.4,
    axis: "x",
    mullions: 1,
  });

  const mainTerraceRail = createGlassBalustrade(-5.6, 0.25, 1.35, 0.25, 3.49, 1.0);
  const poolFrontRail = createGlassBalustrade(1.9, 4.35, 5.7, 4.35, 3.49, 0.96);

  return {
    sceneName: "MarenVilla2",
    occluders,
    warmLights,
    nodes: [
      {
        name: "SiteGround",
        material: "ground",
        parts: [
          ...poolKit.siteParts,
          createSmoothRoundedBox(-0.1, -0.06, -3.1, 19.2, 0.34, 8.2, 0.02, 1),
        ],
      },
      {
        name: "BasaltTrim",
        material: "charcoal",
        parts: [
          ...poolKit.basaltParts,
          ...pitHearth.charcoal,
          ...planterRocks,
          // Sculpted circular charcoal pilotis columns supporting the cantilevered East wing
          createCurvedCylinder(1.85, 0.14, 4.1, 0.16, 0.16, 3.16, 0, 0, 4, 12),
          createCurvedCylinder(5.85, 0.14, 4.1, 0.16, 0.16, 3.16, 0, 0, 4, 12),
          // Step-down rim curb around sunken pit
          createAutoBox(-1.1, 0.14, -1.02, 2.9, 0.06, 0.14, 1.0),
        ],
      },
      {
        name: "LagoonPool",
        material: "water",
        aoOptions: { aoStrength: 0.22 },
        parts: [
          ...poolKit.waterParts,
          // Side L-plunge water basin tucked beside pergola deck
          createAutoBox(0.35, 0.11, 2.25, 2.6, 0.05, 2.4, 1.0),
        ],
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
          // Main L-wing walls
          createAutoBox(-0.2, 3.25, -4.6, 12.6, 6.2, 0.44, 1.0),
          createAutoBox(-6.4, 3.25, -2.2, 0.44, 6.2, 5.1, 1.0),
          createAutoBox(6.1, 3.25, -0.2, 0.44, 6.2, 9.2, 1.0),
          // Architectural stair chimney core pier
          createAutoBox(1.55, 3.25, -2.3, 0.42, 6.2, 3.4, 1.0),
          // Upper projecting wing cantilevered slab & rear fascia
          createSmoothRoundedBox(3.8, 3.35, 1.85, 4.7, 0.3, 5.2, 0.03, 1),
          createAutoBox(-2.4, 3.35, -2.35, 7.9, 0.3, 4.6, 1.0),
          // Ground pavilion slabs (leaving sunken pit depressed cleanly!)
          createSmoothRoundedBox(-4.35, 0.14, -2.3, 3.9, 0.2, 4.4, 0.02, 1),
          createSmoothRoundedBox(3.6, 0.14, -2.3, 4.8, 0.2, 4.4, 0.02, 1),
          createSmoothRoundedBox(-1.1, 0.08, 0.2, 2.9, 0.14, 1.6, 0.02, 1),
        ],
      },
      {
        name: "TeakCladding",
        material: "teak",
        parts: [
          // Sheltered West Pergola Sun Deck & Louvered Beams (-4.2, 0.5, 1.1)
          createSmoothRoundedBox(-4.2, 0.2, 1.1, 3.9, 0.09, 3.8, 0.02, 1),
          ...createTimberRafters({ cx: -4.2, cy: 3.12, cz: 1.1, span: 3.5, count: 12, axis: "z", w: 0.07, h: 0.18, length: 3.7 }),
          // Upper wing signature 14 Vertical Timber Brise-Soleil Fins ([3.8, 4.8, 4.4])
          ...createTimberRafters({ cx: 3.8, cy: 4.8, cz: 4.44, span: 4.1, count: 14, axis: "x", w: 0.065, h: 2.38, length: 0.18 }),
          ...lounger1.wood,
          ...lounger2.wood,
        ],
      },
      {
        name: "InteriorCabinetry",
        material: "teak",
        parts: [
          ...kitchen.wood,
          ...dining.wood,
          ...pitChair.wood,
          ...bedSuite.wood,
          ...pitBookshelf.wood,
          ...pitLantern.wood,
          ...suiteLantern.wood,
          ...diningPlanter.wood,
        ],
      },
      {
        name: "InteriorRooms",
        material: "travertine",
        parts: [
          // Sunken pit honed stone plinth floor + upper slab floor
          createSmoothRoundedBox(-1.1, -0.05, -2.3, 2.9, 0.12, 3.3, 0.02, 1),
          createAutoBox(3.8, 3.45, 1.85, 4.4, 0.12, 4.9, 1.0),
          createAutoBox(-2.4, 3.45, -2.35, 7.6, 0.12, 4.3, 1.0),
          // Stair mid-landing slab
          createSmoothRoundedBox(3.55, 1.85, -3.75, 2.95, 0.14, 1.25, 0.02, 1),
          ...pitCoffee.stone,
          ...pitHearth.stone,
          ...kitchen.stone,
          ...dining.stone,
          ...bedSuite.stone,
          ...livingArt.stone,
          ...suiteArt.stone,
          ...pitBookshelf.stone,
          ...diningPlanter.stone,
          ...wingBalconyVines.stone,
        ],
      },
      {
        name: "TravertineStairs",
        material: "travertine",
        parts: [...stairLower.treads, ...stairUpper.treads, ...poolKit.stairParts],
      },
      {
        name: "InteriorRugs",
        material: "rug",
        parts: [
          createWovenRug(-1.1, -0.005, -2.15, 2.6, 2.7),
          createWovenRug(4.25, 3.49, 2.0, 3.3, 3.2),
        ],
      },
      {
        name: "InteriorFurnishings",
        material: "upholstery",
        parts: [
          ...pitSofaBack.upholstery,
          ...pitSofaWest.upholstery,
          ...pitChair.upholstery,
          ...kitchen.upholstery,
          ...dining.upholstery,
          ...bedSuite.upholstery,
          ...lounger1.upholstery,
          ...lounger2.upholstery,
          ...pitBookshelf.upholstery,
        ],
      },
      {
        name: "UpperWindowFrame",
        material: "bronze",
        parts: [...upperSuiteWin.frames],
      },
      {
        name: "UpperWindow",
        material: "glass",
        parts: [...upperSuiteWin.glass],
      },
      {
        name: "StructuralFrames",
        material: "bronze",
        parts: [
          ...rearUpperWin.frames,
          ...pocketSliderLeft.frames,
          ...projectSideGlass.frames,
          ...mainTerraceRail.frames,
          ...poolFrontRail.frames,
          ...poolKit.frameParts,
          // Pergola perimeter steel edge beam
          createAutoBox(-4.2, 3.14, 2.9, 3.9, 0.12, 0.12, 1.0),
          createAutoBox(-6.12, 1.7, 2.9, 0.11, 2.95, 0.11, 1.0),
          ...pitSofaBack.frames,
          ...pitSofaWest.frames,
          ...pitCoffee.frames,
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
          ...rearUpperWin.glass,
          ...pocketSliderLeft.glass,
          ...projectSideGlass.glass,
          ...mainTerraceRail.glass,
          ...poolFrontRail.glass,
        ],
      },
      {
        name: "WarmEmissive",
        material: "emissive",
        aoOptions: { skipAO: true },
        parts: [
          ...stairLower.emissive,
          ...stairUpper.emissive,
          ...pitHearth.emissive,
          ...dining.emissive,
          ...bedSuite.emissive,
          ...poolKit.emissiveParts,
          ...livingArt.emissive,
          ...suiteArt.emissive,
          ...pitLantern.emissive,
          ...suiteLantern.emissive,
          createAutoBox(-1.1, 0.08, -1.04, 2.7, 0.025, 0.04, 0.6),
          createAutoBox(3.8, 6.26, 2.0, 2.8, 0.03, 0.06, 0.8),
        ],
      },
      {
        name: "Roof",
        material: "limestone",
        parts: [
          createAutoBox(-0.2, 6.48, -2.3, 13.8, 0.34, 5.8, 1.2),
          createAutoBox(3.8, 6.48, 2.1, 5.4, 0.34, 5.4, 1.2),
          ...createTimberRafters({ cx: 3.8, cy: 6.25, cz: 3.6, span: 4.2, count: 10, axis: "x", w: 0.07, h: 0.14, length: 2.1 }),
          createAutoBox(3.8, 6.67, 4.78, 5.46, 0.08, 0.08, 2.0),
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
          ...wingBalconyVines.foliage,
        ],
      },
    ],
  };
}
