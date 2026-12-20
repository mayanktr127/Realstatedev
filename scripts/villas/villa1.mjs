import {
  buildPalmCluster,
  createAutoBox,
  createBeveledBox,
  createCantileverStairRun,
  createCoastalHeadlands,
  createCoffeeTable,
  createDaybedLounger,
  createDiningEnsemble,
  createGlassBalustrade,
  createHearthAssembly,
  createInfinityPoolEnsemble,
  createLoungeChair,
  createSmoothRoundedBox,
  createSofaAssembly,
  createTimberRafters,
  createWindowAssembly,
  createWovenRug,
  createBedEnsemble,
  createBookshelfConsole,
  createFloorLantern,
  createFramedArtwork,
  createIndoorPlanter,
  createTrailingBalconyVines,
} from "./common.mjs";

/**
 * Villa I — The Twin-Pavilion Courtyard Residence
 * Two mirror-balanced coastal pavilions joined by a raised upper skybridge across
 * an open central reflective water court, straight courtyard bridge stair,
 * colonnade veranda, opposing twin living sofas, and 8-seat wine banquet gallery.
 */
export function buildVilla1Spec() {
  const occluders = [
    [-4.3, 3.2, -4.55, 5.2, 6.2, 0.42],
    [4.3, 3.2, -4.55, 5.2, 6.2, 0.42],
    [-6.65, 3.2, -0.9, 0.44, 6.2, 7.6],
    [6.65, 3.2, -0.9, 0.44, 6.2, 7.6],
    [-4.3, 3.35, -1.1, 4.9, 0.28, 6.6],
    [4.3, 3.35, -1.1, 4.9, 0.28, 6.6],
    [0.0, 3.35, -2.85, 3.8, 0.3, 2.4],
    [-4.3, 6.48, -0.9, 6.0, 0.34, 8.6],
    [4.3, 6.48, -0.9, 6.0, 0.34, 8.6],
    [0.0, 6.52, -2.8, 4.0, 0.34, 3.2],
  ];

  const warmLights = [
    [4.3, 3.1, -1.0, 4.2, 0.22],
    [-4.3, 2.5, -1.1, 4.0, 0.22],
    [0.95, 2.2, -1.1, 3.4, 0.2],
    [-4.3, 4.6, -1.3, 3.6, 0.22],
  ];

  const { trunks, canopy, planterRocks } = buildPalmCluster(
    [
      { x: -9.1, z: 3.1, height: 5.5, tiltX: 0.72, tiltZ: 0.45 },
      { x: -9.2, z: -1.4, height: 6.1, tiltX: 0.52, tiltZ: -0.35 },
      { x: 9.3, z: 1.6, height: 5.7, tiltX: -0.58, tiltZ: 0.35 },
      { x: 9.4, z: -2.2, height: 6.2, tiltX: -0.46, tiltZ: -0.4 },
      { x: -8.8, z: 6.1, height: 4.8, tiltX: 0.45, tiltZ: 0.52 },
    ],
    [
      [-7.2, 0.14, 4.5],
      [7.2, 0.14, 4.5],
      [-7.2, 0.14, 0.9],
      [7.2, 0.14, 0.9],
    ],
  );

  // Pool, stepped terrace plinth & courtyard water canal
  const poolKit = createInfinityPoolEnsemble({
    plinthX: 0,
    plinthZ: 2.8,
    plinthW: 19.4,
    plinthD: 15.8,
    poolX: 0,
    poolZ: 4.95,
    poolW: 11.4,
    poolD: 3.9,
    waterY: 0.11,
  });

  // Sculpted interior furnishings & millwork
  const sofaWestWall = createSofaAssembly({
    cx: 2.95,
    cy: 0.22,
    cz: -0.9,
    length: 3.25,
    depth: 0.98,
    facingAngle: Math.PI / 2,
    seats: 3,
  });
  const sofaEastWall = createSofaAssembly({
    cx: 5.65,
    cy: 0.22,
    cz: -0.9,
    length: 3.25,
    depth: 0.98,
    facingAngle: -Math.PI / 2,
    seats: 3,
  });
  const coffee = createCoffeeTable({ cx: 4.3, cy: 0.22, cz: -0.9, w: 0.92, d: 1.68, h: 0.36 });
  const accentChair = createLoungeChair({ cx: 4.3, cy: 0.22, cz: 0.72, rotY: Math.PI });
  const livingHearth = createHearthAssembly({ cx: 4.3, cy: 0.22, cz: -4.05, w: 2.6, d: 0.72, axis: "z" });

  const dining = createDiningEnsemble({
    cx: -4.3,
    cy: 0.22,
    cz: -1.0,
    length: 3.15,
    width: 1.08,
    seatsPerSide: 3,
    axis: "z",
    ceilingY: 3.21,
  });

  const bedSuite = createBedEnsemble({
    cx: -4.45,
    cy: 3.49,
    cz: -0.85,
    rotY: Math.PI / 2,
  });

  // East Upper Gallery Lounge overlooking lagoon (visible right through UpperWindow)
  const eastUpperSofa = createSofaAssembly({
    cx: 4.35,
    cy: 3.49,
    cz: -1.85,
    length: 2.55,
    depth: 0.92,
    facingAngle: 0,
    seats: 2,
  });
  const eastUpperTable = createCoffeeTable({ cx: 4.35, cy: 3.49, cz: -0.55, w: 1.25, d: 0.78, h: 0.36 });
  const eastUpperChair = createLoungeChair({ cx: 3.15, cy: 3.49, cz: 0.15, rotY: Math.PI * 0.72 });

  const loungerW = createDaybedLounger({ cx: -3.1, cy: 0.18, cz: 4.3, rotY: 0 });
  const loungerE = createDaybedLounger({ cx: 3.1, cy: 0.18, cz: 4.3, rotY: 0 });

  // Curated gallery micro-props: framed artwork, floor lanterns, shelving, indoor greenery & balcony vines
  const livingArt = createFramedArtwork({ cx: 2.02, cy: 1.85, cz: -0.9, w: 1.5, h: 1.95, rotY: Math.PI / 2 });
  const diningArt = createFramedArtwork({ cx: -4.3, cy: 1.95, cz: -4.31, w: 2.1, h: 1.65, rotY: 0 });
  const suiteArt = createFramedArtwork({ cx: -6.4, cy: 4.85, cz: -0.85, w: 1.6, h: 1.45, rotY: Math.PI / 2 });
  const livingBookshelf = createBookshelfConsole({ cx: 5.95, cy: 0.22, cz: -3.2, w: 1.8, d: 0.4, h: 0.78, rotY: Math.PI / 2 });
  const livingLantern = createFloorLantern({ cx: 2.45, cy: 0.22, cz: -3.55, h: 0.84, w: 0.3 });
  const suiteLantern = createFloorLantern({ cx: -5.65, cy: 3.49, cz: -2.4, h: 0.72, w: 0.26 });
  const livingPlanter = createIndoorPlanter({ cx: 2.35, cy: 0.22, cz: 1.35, scale: 1.0 });
  const diningPlanter = createIndoorPlanter({ cx: -5.75, cy: 0.22, cz: 1.35, scale: 0.95 });
  const westBalconyVines = createTrailingBalconyVines({ cx: -4.3, cy: 3.48, cz: 3.25, span: 3.8, axis: "x", count: 5 });
  const eastBalconyVines = createTrailingBalconyVines({ cx: 4.3, cy: 3.48, cz: 3.25, span: 3.8, axis: "x", count: 5 });

  // Windows & glass balustrades (keeping ground doorways cleanly open for inside traversal!)
  const eastUpperWin = createWindowAssembly({
    cx: 4.3,
    cy: 4.75,
    cz: 2.4,
    width: 4.4,
    height: 2.55,
    axis: "z",
    mullions: 2,
  });
  const westUpperWin = createWindowAssembly({
    cx: -4.3,
    cy: 4.75,
    cz: 2.4,
    width: 4.4,
    height: 2.55,
    axis: "z",
    mullions: 2,
  });
  // Ground pocketed slider glass leaves tucked to flanks so doorway approach & interior entry stay 100% open
  const eastSlider = createWindowAssembly({
    cx: 5.55,
    cy: 1.72,
    cz: 2.4,
    width: 1.9,
    height: 2.95,
    axis: "z",
    mullions: 0,
  });
  const westSlider = createWindowAssembly({
    cx: -5.55,
    cy: 1.72,
    cz: 2.4,
    width: 1.9,
    height: 2.95,
    axis: "z",
    mullions: 0,
  });
  const skybridgeGlass = createWindowAssembly({
    cx: 0.0,
    cy: 4.82,
    cz: -1.9,
    width: 3.4,
    height: 2.55,
    axis: "z",
    mullions: 1,
  });

  const westBalconyRail = createGlassBalustrade(-6.6, 3.15, -2.0, 3.15, 3.49, 1.0);
  const eastBalconyRail = createGlassBalustrade(2.0, 3.15, 6.6, 3.15, 3.49, 1.0);
  const canalRail = createGlassBalustrade(0.2, 0.85, 0.2, -2.45, 0.55, 1.02);

  // Courtyard straight gallery stair
  const stairs = createCantileverStairRun({
    x: 0.95,
    yStart: 0.42,
    zStart: 0.85,
    dx: 0,
    dz: -0.3,
    count: 12,
    rise: 0.27,
    treadW: 1.45,
    treadD: 0.34,
    treadThick: 0.08,
  });

  return {
    sceneName: "MarenVilla1",
    occluders,
    warmLights,
    nodes: [
      {
        name: "SiteGround",
        material: "ground",
        parts: [
          ...poolKit.siteParts,
          createSmoothRoundedBox(0, -0.06, -3.2, 19.4, 0.34, 8.6, 0.02, 1),
        ],
      },
      {
        name: "BasaltTrim",
        material: "charcoal",
        parts: [
          ...poolKit.basaltParts,
          ...livingHearth.charcoal,
          ...planterRocks,
          // Subtle recessed planter borders around outer palms
          createSmoothRoundedBox(-7.2, 0.22, 2.7, 1.4, 0.14, 5.4, 0.02, 1),
          createSmoothRoundedBox(7.2, 0.22, 2.7, 1.4, 0.14, 5.4, 0.02, 1),
        ],
      },
      {
        name: "LagoonPool",
        material: "water",
        aoOptions: { aoStrength: 0.22 },
        parts: [
          ...poolKit.waterParts,
          // Central reflecting water spine canal flowing between twin pavilions
          createAutoBox(0.0, 0.125, -0.45, 3.15, 0.05, 6.8, 1.1),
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
          // Wing rear & flank monolithic walls with crisp chamfers
          createAutoBox(-4.3, 3.25, -4.55, 5.2, 6.2, 0.44, 1.0),
          createAutoBox(4.3, 3.25, -4.55, 5.2, 6.2, 0.44, 1.0),
          createAutoBox(-6.65, 3.25, -0.9, 0.44, 6.2, 7.6, 1.0),
          createAutoBox(6.65, 3.25, -0.9, 0.44, 6.2, 7.6, 1.0),
          // Inner courtyard cheek piers framing central water canal
          createAutoBox(-1.82, 3.25, -0.9, 0.34, 6.2, 7.2, 1.0),
          createAutoBox(1.82, 3.25, -0.9, 0.34, 6.2, 7.2, 1.0),
          // Front spandrel beams & upper corner piers
          createAutoBox(-4.3, 3.35, 2.4, 5.1, 0.34, 0.46, 1.0),
          createAutoBox(4.3, 3.35, 2.4, 5.1, 0.34, 0.46, 1.0),
          // Skybridge side spandrels & floor soffit
          createAutoBox(0.0, 3.35, -2.85, 3.7, 0.32, 2.5, 1.0),
          createAutoBox(0.0, 6.22, -1.9, 3.7, 0.42, 0.36, 1.0),
          // Ground pavilion floor slabs projecting smoothly to threshold
          createSmoothRoundedBox(-4.3, 0.14, -1.0, 5.1, 0.2, 7.0, 0.02, 1),
          createSmoothRoundedBox(4.3, 0.14, -1.0, 5.1, 0.2, 7.0, 0.02, 1),
        ],
      },
      {
        name: "TeakCladding",
        material: "teak",
        parts: [
          // Courtyard floating teak stepping pads across still water canal
          createSmoothRoundedBox(0.0, 0.24, 3.4, 1.55, 0.09, 0.72, 0.02, 2),
          createSmoothRoundedBox(0.0, 0.24, 2.1, 1.55, 0.09, 0.72, 0.02, 2),
          createSmoothRoundedBox(0.0, 0.24, 0.95, 1.55, 0.09, 0.72, 0.02, 2),
          // Upper balcony cantilevered oiled-teak decks
          createSmoothRoundedBox(-4.3, 3.43, 2.8, 4.9, 0.1, 1.05, 0.02, 1),
          createSmoothRoundedBox(4.3, 3.43, 2.8, 4.9, 0.1, 1.05, 0.02, 1),
          // Courtyard terrace oiled-teak sun pergola & vertical privacy louver bays
          ...createTimberRafters({ cx: -4.3, cy: 3.35, cz: 2.9, span: 4.4, count: 12, axis: "x", w: 0.065, h: 0.14, length: 1.15 }),
          ...createTimberRafters({ cx: 4.3, cy: 3.35, cz: 2.9, span: 4.4, count: 12, axis: "x", w: 0.065, h: 0.14, length: 1.15 }),
          ...loungerW.wood,
          ...loungerE.wood,
        ],
      },
      {
        name: "InteriorCabinetry",
        material: "teak",
        parts: [
          // Backlit West wine cellar & fluted vertical dining gallery cabinetry wall
          ...createTimberRafters({ cx: -6.26, cy: 1.75, cz: -1.1, span: 4.6, count: 18, axis: "z", w: 0.06, h: 2.95, length: 0.14 }),
          createSmoothRoundedBox(-6.34, 1.75, -1.1, 0.12, 2.98, 4.8, 0.015, 1),
          // East wing vertical fluted wall features (ground & upper spa gallery)
          ...createTimberRafters({ cx: 6.26, cy: 1.75, cz: -1.1, span: 4.2, count: 16, axis: "z", w: 0.06, h: 2.95, length: 0.12 }),
          ...createTimberRafters({ cx: 6.26, cy: 4.85, cz: -1.1, span: 4.0, count: 15, axis: "z", w: 0.06, h: 2.6, length: 0.12 }),
          ...dining.wood,
          ...accentChair.wood,
          ...eastUpperChair.wood,
          ...bedSuite.wood,
          ...livingBookshelf.wood,
          ...livingLantern.wood,
          ...suiteLantern.wood,
          ...livingPlanter.wood,
          ...diningPlanter.wood,
        ],
      },
      {
        name: "InteriorRooms",
        material: "travertine",
        parts: [
          // Upper floor travertine slabs
          createAutoBox(-4.3, 3.35, -1.0, 4.8, 0.24, 6.4, 1.2),
          createAutoBox(4.3, 3.35, -1.0, 4.8, 0.24, 6.4, 1.2),
          // Hearth, sculpted coffee table, banquet dining table & bedroom stone tables
          ...livingHearth.stone,
          ...coffee.stone,
          ...eastUpperTable.stone,
          ...dining.stone,
          ...bedSuite.stone,
          ...livingArt.stone,
          ...diningArt.stone,
          ...suiteArt.stone,
          ...livingBookshelf.stone,
          ...livingPlanter.stone,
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
          createWovenRug(4.3, 0.245, -0.9, 3.4, 4.4),
          createWovenRug(-4.3, 0.245, -1.0, 3.4, 4.4),
          createWovenRug(-4.35, 3.485, -0.85, 3.5, 3.4),
          createWovenRug(4.35, 3.485, -0.85, 3.3, 3.3),
        ],
      },
      {
        name: "InteriorFurnishings",
        material: "upholstery",
        parts: [
          ...sofaWestWall.upholstery,
          ...sofaEastWall.upholstery,
          ...accentChair.upholstery,
          ...eastUpperSofa.upholstery,
          ...eastUpperChair.upholstery,
          ...dining.upholstery,
          ...bedSuite.upholstery,
          ...loungerW.upholstery,
          ...loungerE.upholstery,
          ...livingBookshelf.upholstery,
        ],
      },
      {
        name: "UpperWindowFrame",
        material: "bronze",
        parts: [...eastUpperWin.frames],
      },
      {
        name: "UpperWindow",
        material: "glass",
        parts: [...eastUpperWin.glass],
      },
      {
        name: "StructuralFrames",
        material: "bronze",
        parts: [
          ...westUpperWin.frames,
          ...eastSlider.frames,
          ...westSlider.frames,
          ...skybridgeGlass.frames,
          ...westBalconyRail.frames,
          ...eastBalconyRail.frames,
          ...canalRail.frames,
          ...poolKit.frameParts,
          ...sofaWestWall.frames,
          ...sofaEastWall.frames,
          ...eastUpperSofa.frames,
          ...coffee.frames,
          ...eastUpperTable.frames,
          ...dining.frames,
          ...livingArt.frames,
          ...diningArt.frames,
          ...suiteArt.frames,
        ],
      },
      {
        name: "GlassWindows",
        material: "glass",
        parts: [
          ...westUpperWin.glass,
          ...eastSlider.glass,
          ...westSlider.glass,
          ...skybridgeGlass.glass,
          ...westBalconyRail.glass,
          ...eastBalconyRail.glass,
          ...canalRail.glass,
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
          ...livingHearth.emissive,
          ...poolKit.emissiveParts,
          ...livingArt.emissive,
          ...diningArt.emissive,
          ...suiteArt.emissive,
          ...livingLantern.emissive,
          ...suiteLantern.emissive,
          // Warm pavilion soffit light channels
          createAutoBox(-4.3, 3.16, -2.5, 3.6, 0.03, 0.08, 0.8),
          createAutoBox(4.3, 3.16, -2.5, 3.6, 0.03, 0.08, 0.8),
          createAutoBox(0.0, 0.16, 2.1, 1.35, 0.025, 0.05, 0.5),
        ],
      },
      {
        name: "Roof",
        material: "limestone",
        parts: [
          createAutoBox(-4.3, 6.48, -0.9, 6.2, 0.34, 8.8, 1.2),
          createAutoBox(4.3, 6.48, -0.9, 6.2, 0.34, 8.8, 1.2),
          createAutoBox(0, 6.5, -2.8, 3.8, 0.3, 3.2, 1.1),
          // Cohesive soffit beams & architectural fascia edge bands that lift cleanly on cutaway
          ...createTimberRafters({ cx: -4.3, cy: 6.25, cz: 1.5, span: 4.6, count: 12, axis: "x", w: 0.07, h: 0.14, length: 3.1 }),
          ...createTimberRafters({ cx: 4.3, cy: 6.25, cz: 1.5, span: 4.6, count: 12, axis: "x", w: 0.07, h: 0.14, length: 3.1 }),
          createAutoBox(-4.3, 6.66, 3.45, 6.26, 0.08, 0.1, 1.2),
          createAutoBox(4.3, 6.66, 3.45, 6.26, 0.08, 0.1, 1.2),
        ],
      },
      { name: "PalmTrunks", material: "teak", parts: trunks },
      {
        name: "CoastalLandscape",
        material: "foliage",
        aoOptions: { aoStrength: 0.3 },
        parts: [
          ...canopy,
          ...livingPlanter.foliage,
          ...diningPlanter.foliage,
          ...westBalconyVines.foliage,
          ...eastBalconyVines.foliage,
        ],
      },
    ],
  };
}
