import {
  buildPalmCluster,
  createAutoBox,
  createBeveledBox,
  createCurvedCylinder,
  createSubdividedBox,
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
    [0.0, 3.35, -2.5, 4.0, 0.3, 2.8],
    [-4.3, 6.48, -0.9, 6.0, 0.34, 8.6],
    [4.3, 6.48, -0.9, 6.0, 0.34, 8.6],
    [0.0, 6.52, -2.5, 4.2, 0.34, 3.2],
  ];

  const warmLights = [
    [4.3, 3.1, -1.0, 4.2, 0.22], // East living pavilion
    [-4.3, 2.5, -1.1, 4.0, 0.22], // West banquet dining
    [-0.1, 2.2, -1.1, 3.4, 0.2], // Courtyard stair gallery
    [-4.3, 4.6, -1.3, 3.6, 0.22], // Upper primary suite
  ];

  const { trunks, canopy } = buildPalmCluster(
    [
      { x: -8.1, z: 2.3, height: 5.0, tiltX: 0.7, tiltZ: 0.4 },
      { x: 8.1, z: 2.6, height: 5.3, tiltX: -0.65, tiltZ: 0.45 },
      { x: 0.0, z: -6.4, height: 4.5, tiltX: 0.35, tiltZ: -0.4 },
    ],
    [
      [-6.8, 0.28, 3.3],
      [6.8, 0.28, 3.3],
      [-1.5, 0.25, -4.9],
      [1.5, 0.25, -4.9],
    ],
  );

  // Twin teak boardwalks wrapping central water court + pergola slats + dining & wine gallery
  const teakParts = [];
  for (let i = 0; i < 9; i++) {
    teakParts.push(createBeveledBox(-6.3 + i * 0.56, 0.14, 2.2, 0.5, 0.08, 1.45, 0.012));
    teakParts.push(createBeveledBox(1.8 + i * 0.56, 0.14, 2.2, 0.5, 0.08, 1.45, 0.012));
  }
  // Floating teak stepping pads across the central courtyard water spine
  for (let i = 0; i < 4; i++) {
    teakParts.push(createBeveledBox(0.0, 0.12, 2.1 - i * 1.15, 1.55, 0.08, 0.62, 0.015));
  }
  // Upper terrace balcony floors on both wings
  teakParts.push(createBeveledBox(-4.3, 3.38, 2.7, 4.9, 0.14, 1.65, 0.02));
  teakParts.push(createBeveledBox(4.3, 3.38, 2.7, 4.9, 0.14, 1.65, 0.02));
  // Teak soffit ribs beneath both pavilion overhangs + bridge pergola louvers
  for (let i = 0; i < 6; i++) {
    teakParts.push(createAutoBox(-6.0 + i * 0.68, 6.27, 0.8, 0.1, 0.08, 5.2, 1.5));
    teakParts.push(createAutoBox(2.6 + i * 0.68, 6.27, 0.8, 0.1, 0.08, 5.2, 1.5));
  }
  // Wine cellar & tasting bar wall in West dining wing + living credenza
  teakParts.push(createAutoBox(-6.22, 1.75, -1.1, 0.42, 3.0, 3.6, 1.0));
  teakParts.push(createBeveledBox(6.1, 0.52, -1.0, 0.48, 0.5, 3.4, 0.02));
  // 8 dining chairs (4 each side along X = -4.3, Z = -2.2..+0.4)
  for (let r = 0; r < 4; r++) {
    const cz = -2.0 + r * 0.78;
    teakParts.push(createBeveledBox(-5.05, 0.46, cz, 0.42, 0.06, 0.42, 0.015));
    teakParts.push(createBeveledBox(-5.25, 0.72, cz, 0.06, 0.46, 0.42, 0.015));
    teakParts.push(createBeveledBox(-3.55, 0.46, cz, 0.42, 0.06, 0.42, 0.015));
    teakParts.push(createBeveledBox(-3.35, 0.72, cz, 0.06, 0.46, 0.42, 0.015));
  }
  // Upper suite headboard slats on West wall
  for (let i = 0; i < 12; i++) {
    teakParts.push(createAutoBox(-6.22, 4.65, -2.1 + i * 0.24, 0.07, 2.3, 0.08, 1.2));
  }

  // Straight architectural travertine courtyard staircase ascending from Z = +0.5 -> Z = -3.4
  const stairParts = [];
  for (let step = 0; step < 12; step++) {
    stairParts.push(
      createBeveledBox(0.95, 0.42 + step * 0.26, 0.45 - step * 0.34, 1.32, 0.11, 0.34, 0.015),
    );
  }

  // Warm fixtures: 3 pendant globes in Dining, bridge stair lights, living sconces, bedroom glow
  const emissiveParts = [
    createCurvedCylinder(-4.3, 2.38, -1.55, 0.14, 0.14, 0.2, 0, 0, 2, 10),
    createCurvedCylinder(-4.3, 2.38, -0.85, 0.14, 0.14, 0.2, 0, 0, 2, 10),
    createCurvedCylinder(-4.3, 2.38, -0.15, 0.14, 0.14, 0.2, 0, 0, 2, 10),
    createAutoBox(6.05, 2.1, -1.0, 0.04, 0.04, 2.8, 1.0),
    createCurvedCylinder(-5.85, 3.88, -2.2, 0.12, 0.09, 0.32, 0, 0, 2, 10),
    createCurvedCylinder(-5.85, 3.88, 0.6, 0.12, 0.09, 0.32, 0, 0, 2, 10),
  ];
  for (let step = 0; step < 12; step++) {
    emissiveParts.push(
      createAutoBox(0.95, 0.35 + step * 0.26, 0.45 - step * 0.34, 1.18, 0.02, 0.05, 1.0),
    );
  }

  return {
    sceneName: "Villa1CourtyardTwin",
    occluders,
    warmLights,
    nodes: [
      {
        name: "SiteGround",
        material: "ground",
        parts: [
          createAutoBox(0, -0.35, -1.1, 19.2, 0.7, 14.2, 1.8),
          createBeveledBox(-4.3, 0.06, -0.8, 5.8, 0.12, 10.6, 0.03),
          createBeveledBox(4.3, 0.06, -0.8, 5.8, 0.12, 10.6, 0.03),
          createBeveledBox(0.0, 0.06, -4.6, 4.0, 0.12, 3.2, 0.03),
          createAutoBox(0, -0.25, 5.9, 19.4, 0.9, 0.38, 1.8),
        ],
      },
      {
        name: "LagoonPool",
        material: "water",
        aoOptions: { skipAO: true },
        parts: [
          // Wide front lagoon pool connected to central reflecting courtyard canal!
          createSubdividedBox(0, 0.06, 4.3, 12.6, 0.1, 2.8, 16, 1, 8),
          createSubdividedBox(0, 0.06, 0.3, 2.8, 0.1, 5.6, 8, 1, 12),
          createSubdividedBox(0, -0.44, 14.5, 128, 0.16, 100, 24, 1, 24),
        ],
      },
      {
        name: "DistantHeadland",
        material: "ground",
        aoOptions: { aoStrength: 0.2 },
        parts: [
          createBeveledBox(-26, -0.2, -28, 34, 0.85, 14, 0.12),
          createBeveledBox(24, -0.15, -31, 32, 1.1, 15, 0.15),
        ],
      },
      { name: "TeakCladding", material: "teak", parts: teakParts },
      {
        name: "ExteriorWalls",
        material: "limestone",
        parts: [
          // Back spine walls + open central sky frame
          createAutoBox(-4.3, 3.25, -4.55, 5.2, 6.3, 0.42, 0.9),
          createAutoBox(4.3, 3.25, -4.55, 5.2, 6.3, 0.42, 0.9),
          // Courtyard framing inner flank piers
          createAutoBox(-1.65, 3.25, -1.2, 0.36, 6.3, 6.4, 0.9),
          createAutoBox(1.65, 3.25, -1.2, 0.36, 6.3, 6.4, 0.9),
          // Outer wing walls
          createAutoBox(-6.65, 3.25, -0.9, 0.44, 6.3, 7.6, 0.9),
          createAutoBox(6.65, 3.25, -0.9, 0.44, 6.3, 7.6, 0.9),
          // Upper floor slabs on West, East, and Skybridge
          createAutoBox(-4.3, 3.35, -1.1, 5.0, 0.28, 6.6, 1.0),
          createAutoBox(4.3, 3.35, -1.1, 5.0, 0.28, 6.6, 1.0),
          createAutoBox(0.0, 3.35, -2.85, 3.5, 0.28, 2.5, 0.9),
          // Front upper spandrels framing wide twin gallery portals
          createAutoBox(-4.3, 3.15, 2.25, 4.9, 0.52, 0.34, 0.9),
          createAutoBox(4.3, 3.15, 2.25, 4.9, 0.52, 0.34, 0.9),
          // Pool coping border
          createBeveledBox(0, 0.11, 5.82, 13.0, 0.22, 0.28, 0.025),
        ],
      },
      {
        name: "StructuralFrames",
        material: "charcoal",
        parts: [
          // Colonnade steel pillars along front facade (leaving wide doorway at X = +2.6..+4.6!)
          createAutoBox(-6.35, 1.75, 2.35, 0.1, 3.2, 0.14, 1.5),
          createAutoBox(-4.1, 1.75, 2.35, 0.1, 3.2, 0.14, 1.5),
          createAutoBox(-1.95, 1.75, 2.35, 0.1, 3.2, 0.14, 1.5),
          createAutoBox(1.95, 1.75, 2.35, 0.1, 3.2, 0.14, 1.5), // doorway left jamb
          createAutoBox(4.55, 1.75, 2.35, 0.1, 3.2, 0.14, 1.5), // doorway right jamb
          createAutoBox(6.35, 1.75, 2.35, 0.1, 3.2, 0.14, 1.5),
          // Bridge railing cap + vertical stanchions
          createAutoBox(0, 3.92, -1.65, 3.2, 0.05, 0.05, 1.5),
          createAutoBox(-1.55, 3.68, -1.65, 0.05, 0.48, 0.05, 1.2),
          createAutoBox(0, 3.68, -1.65, 0.05, 0.48, 0.05, 1.2),
          createAutoBox(1.55, 3.68, -1.65, 0.05, 0.48, 0.05, 1.2),
          // Upper West & East terrace top rails + structural corner/mid stanchions
          createAutoBox(-4.3, 4.32, 3.48, 4.8, 0.05, 0.06, 2.0),
          createAutoBox(-6.62, 3.88, 3.48, 0.06, 0.9, 0.06, 1.2),
          createAutoBox(-4.3, 3.88, 3.48, 0.05, 0.9, 0.05, 1.2),
          createAutoBox(-1.95, 3.88, 3.48, 0.06, 0.9, 0.06, 1.2),
          createAutoBox(4.3, 4.32, 3.48, 4.8, 0.05, 0.06, 2.0),
          createAutoBox(1.95, 3.88, 3.48, 0.06, 0.9, 0.06, 1.2),
          createAutoBox(4.3, 3.88, 3.48, 0.05, 0.9, 0.05, 1.2),
          createAutoBox(6.62, 3.88, 3.48, 0.06, 0.9, 0.06, 1.2),
        ],
      },
      {
        name: "GlassWindows",
        material: "glass",
        aoOptions: { skipAO: true },
        parts: [
          // West wing dining bay with open patio pocket doorway between X = -4.1 and -1.95
          createSubdividedBox(-5.25, 1.75, 2.33, 2.2, 3.05, 0.05, 2, 2, 1),
          // East wing sliding bay (open doorway between X = 1.95 and 4.55!)
          createSubdividedBox(5.45, 1.75, 2.33, 1.8, 3.05, 0.05, 2, 2, 1),
          // Skybridge glazed railing wall
          createSubdividedBox(0, 3.95, -1.65, 3.2, 1.2, 0.05, 2, 1, 1),
          // Upper West & East balcony balustrades & West window
          createSubdividedBox(-4.3, 3.85, 3.46, 4.8, 0.92, 0.04, 3, 1, 1),
          createSubdividedBox(4.3, 3.85, 3.46, 4.8, 0.92, 0.04, 3, 1, 1),
          createSubdividedBox(-4.3, 4.75, 2.25, 4.6, 2.6, 0.05, 3, 2, 1),
        ],
      },
      {
        name: "UpperWindow",
        material: "glass",
        aoOptions: { skipAO: true },
        parts: [createSubdividedBox(4.3, 4.75, 2.25, 4.4, 2.55, 0.05, 2, 2, 1)],
      },
      {
        name: "UpperWindowFrame",
        material: "bronze",
        parts: [
          createBeveledBox(4.3, 6.02, 2.32, 4.56, 0.09, 0.34, 0.015),
          createBeveledBox(4.3, 3.48, 2.32, 4.56, 0.09, 0.36, 0.015),
          createAutoBox(2.08, 4.75, 2.3, 0.09, 2.58, 0.3, 1.2),
          createAutoBox(6.52, 4.75, 2.3, 0.09, 2.58, 0.3, 1.2),
        ],
      },
      { name: "TravertineStairs", material: "travertine", parts: stairParts },
      {
        name: "InteriorRooms",
        material: "travertine",
        parts: [
          createAutoBox(-4.3, 0.18, -1.0, 5.2, 0.12, 6.9, 0.85),
          createAutoBox(4.3, 0.18, -1.0, 5.2, 0.12, 6.9, 0.85),
          // 8-seat monumental travertine banquet dining table
          createBeveledBox(-4.3, 0.74, -0.8, 1.25, 0.1, 3.3, 0.025),
          createBeveledBox(-4.3, 0.42, -1.75, 0.65, 0.56, 0.55, 0.02),
          createBeveledBox(-4.3, 0.42, 0.15, 0.65, 0.56, 0.55, 0.02),
          // East wing carved stone hearth coffee table
          createBeveledBox(4.3, 0.42, -0.9, 1.2, 0.28, 1.75, 0.025),
          // Freestanding carved stone soaking tub in East upper spa wing
          createBeveledBox(4.4, 3.76, -1.8, 1.05, 0.56, 1.95, 0.05),
        ],
      },
      {
        name: "InteriorRugs",
        material: "rug",
        parts: [
          createBeveledBox(4.3, 0.25, -0.9, 3.8, 0.03, 4.4, 0.01),
          createBeveledBox(-4.3, 0.25, -0.8, 3.4, 0.03, 4.6, 0.01),
          createBeveledBox(-4.3, 3.5, -0.8, 3.6, 0.03, 3.6, 0.01),
        ],
      },
      {
        name: "InteriorFurnishings",
        material: "upholstery",
        parts: [
          // Twin facing deep sofas in East Living Pavilion
          createBeveledBox(2.95, 0.5, -0.9, 0.98, 0.34, 3.2, 0.04),
          createBeveledBox(2.58, 0.78, -0.9, 0.24, 0.42, 3.15, 0.04),
          createBeveledBox(5.55, 0.5, -0.9, 0.98, 0.34, 3.2, 0.04),
          createBeveledBox(5.92, 0.78, -0.9, 0.24, 0.42, 3.15, 0.04),
          // Upper West Master Suite canopy platform bed facing lagoon +Z
          createBeveledBox(-4.3, 3.68, -0.8, 2.35, 0.28, 2.3, 0.03),
          createBeveledBox(-4.3, 3.9, -0.7, 2.25, 0.18, 2.15, 0.04),
          createBeveledBox(-5.65, 4.06, -1.25, 0.46, 0.18, 0.85, 0.05),
          createBeveledBox(-5.65, 4.06, -0.25, 0.46, 0.18, 0.85, 0.05),
          // Courtyard pool sun islands
          createBeveledBox(-2.9, 0.28, 4.3, 1.0, 0.18, 2.0, 0.03),
          createBeveledBox(2.9, 0.28, 4.3, 1.0, 0.18, 2.0, 0.03),
        ],
      },
      { name: "WarmEmissive", material: "emissive", aoOptions: { skipAO: true }, parts: emissiveParts },
      {
        name: "Roof",
        material: "limestone",
        parts: [
          // Twin pavilion overhangs + linking bridge roof
          createAutoBox(-4.3, 6.48, -0.9, 6.2, 0.34, 8.8, 1.2),
          createAutoBox(4.3, 6.48, -0.9, 6.2, 0.34, 8.8, 1.2),
          createAutoBox(0, 6.5, -2.8, 3.8, 0.3, 3.2, 1.1),
          createAutoBox(0, 6.67, -4.5, 14.8, 0.08, 0.08, 2.0),
        ],
      },
      { name: "PalmTrunks", material: "teak", parts: trunks },
      { name: "CoastalLandscape", material: "foliage", parts: canopy },
    ],
  };
}
