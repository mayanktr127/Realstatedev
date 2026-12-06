import {
  buildPalmCluster,
  createAngledBox,
  createAutoBox,
  createBeveledBox,
  createCurvedCylinder,
  createSubdividedBox,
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
    [-1.2, 3.45, -2.55, 9.6, 0.28, 3.8], // Recessed mezzanine loft slab
    [0.0, 6.55, -0.5, 14.0, 0.34, 9.4], // Sloped vaulted roof
  ];

  const warmLights = [
    [-0.4, 3.2, 0.4, 4.5, 0.22], // Double-height living below bridge
    [-4.1, 2.5, -0.4, 3.6, 0.2], // Dining gallery bar
    [4.1, 2.2, -1.6, 3.2, 0.2], // Open-riser stair wall
    [-2.5, 4.7, -2.5, 3.8, 0.22], // Mezzanine study & bedroom loft
  ];

  const { trunks, canopy } = buildPalmCluster(
    [
      { x: -7.5, z: 3.1, height: 5.4, tiltX: 0.65, tiltZ: 0.45 },
      { x: 7.4, z: 2.5, height: 4.9, tiltX: -0.7, tiltZ: 0.35 },
      { x: -7.9, z: -2.2, height: 4.1, tiltX: -0.4, tiltZ: -0.2 },
    ],
    [
      [-6.3, 0.28, 3.6],
      [6.3, 0.28, 3.6],
      [-5.6, 0.25, -5.2],
      [5.5, 0.25, -5.2],
    ],
  );

  // Extended teak jetty pier cantilevering out into the lagoon (Z = +2.4..+8.4!)
  const teakParts = [];
  for (let i = 0; i < 16; i++) {
    teakParts.push(createBeveledBox(-0.1, 0.14, 2.2 + i * 0.4, 3.2, 0.08, 0.34, 0.01));
  }
  // West poolside sun deck beside pier
  for (let i = 0; i < 8; i++) {
    teakParts.push(createBeveledBox(-5.6 + i * 0.48, 0.14, 3.5, 0.42, 0.08, 2.5, 0.01));
  }
  // Acoustic cedar ceiling beams angled along mono-pitch roof underside (-0.16 rad pitch ascending toward +Z!)
  for (let i = 0; i < 11; i++) {
    teakParts.push(createAngledBox(-5.6 + i * 1.12, 6.22, -0.6, 0.14, 0.18, 9.2, -0.16, 0));
  }
  // Tall acoustic oak wall ribs behind soaring living room & library bookshelves
  for (let i = 0; i < 16; i++) {
    teakParts.push(createAutoBox(-5.6 + i * 0.34, 2.9, -4.25, 0.09, 5.2, 0.12, 1.4));
  }
  // Mezzanine cantilevered desk & bookshelf credenza overlooking lagoon
  teakParts.push(createBeveledBox(-1.4, 4.15, -1.05, 2.8, 0.09, 0.85, 0.02));
  // Open-riser teak treads matching steel stringer
  for (let s = 0; s < 12; s++) {
    teakParts.push(createBeveledBox(4.3, 0.42 + s * 0.26, 0.85 - s * 0.32, 1.38, 0.1, 0.32, 0.015));
  }
  // Dining chairs along X = -4.0 bar (-4.4..-3.2, Z = -0.3)
  for (const [cx, cz, dir] of [
    [-4.5, 0.25, 1],
    [-3.7, 0.25, 1],
    [-2.9, 0.25, 1],
    [-4.5, -0.95, -1],
    [-3.7, -0.95, -1],
    [-2.9, -0.95, -1],
  ]) {
    teakParts.push(createBeveledBox(cx, 0.46, cz, 0.42, 0.06, 0.42, 0.015));
    teakParts.push(createBeveledBox(cx, 0.72, cz + dir * 0.19, 0.42, 0.44, 0.06, 0.015));
  }

  const stairParts = [];
  // Stone base anchor plinths for open-riser loft stair
  stairParts.push(createBeveledBox(4.3, 0.18, 0.9, 1.48, 0.14, 0.65, 0.02));

  const emissiveParts = [
    createAutoBox(-3.7, 2.38, -0.35, 2.2, 0.04, 0.06, 1.0), // Long dining linear light
    createAutoBox(-1.2, 3.36, -0.78, 8.6, 0.03, 0.05, 1.0), // Under-mezzanine warm cove strip
    createCurvedCylinder(-4.5, 3.88, -3.7, 0.12, 0.09, 0.32, 0, 0, 2, 10),
    createCurvedCylinder(-2.4, 3.88, -3.7, 0.12, 0.09, 0.32, 0, 0, 2, 10),
  ];

  return {
    sceneName: "Villa3VaultedPierMezzanine",
    occluders,
    warmLights,
    nodes: [
      {
        name: "SiteGround",
        material: "ground",
        parts: [
          createAutoBox(0, -0.35, -1.2, 18.0, 0.7, 12.8, 1.8),
          createBeveledBox(0, 0.06, -0.9, 13.4, 0.12, 9.6, 0.03),
          createAutoBox(0, -0.25, 5.1, 18.2, 0.9, 0.38, 1.8),
        ],
      },
      {
        name: "LagoonPool",
        material: "water",
        aoOptions: { skipAO: true },
        parts: [
          // Deep wrap lagoon water right around the protruding jetty pier!
          createSubdividedBox(-3.6, 0.04, 3.7, 4.4, 0.1, 2.6, 10, 1, 8),
          createSubdividedBox(3.6, 0.04, 3.7, 4.4, 0.1, 2.6, 10, 1, 8),
          createSubdividedBox(0, -0.44, 15.0, 130, 0.16, 104, 24, 1, 24),
        ],
      },
      {
        name: "DistantHeadland",
        material: "ground",
        aoOptions: { aoStrength: 0.2 },
        parts: [
          createBeveledBox(-25, -0.2, -26, 35, 0.9, 14, 0.12),
          createBeveledBox(27, -0.15, -31, 32, 1.1, 15, 0.15),
        ],
      },
      { name: "TeakCladding", material: "teak", parts: teakParts },
      {
        name: "ExteriorWalls",
        material: "limestone",
        parts: [
          createAutoBox(0, 2.95, -4.6, 12.6, 5.7, 0.42, 0.9), // Rear tapered height spine
          createAutoBox(-6.25, 3.45, -0.9, 0.44, 6.7, 7.6, 0.9),
          createAutoBox(6.25, 3.45, -0.9, 0.44, 6.7, 7.6, 0.9),
          // Overhanging Mezzanine Bridge Slab overlooking living pavilion below
          createAutoBox(-1.2, 3.45, -2.55, 9.6, 0.28, 3.8, 1.0),
          // East wing stair spine pier
          createAutoBox(3.45, 3.3, -1.6, 0.32, 6.2, 4.8, 0.9),
          // Front high sculptural spandrel clerestory wall on East top edge
          createAutoBox(4.0, 6.3, 2.45, 4.3, 0.9, 0.36, 0.9),
        ],
      },
      {
        name: "StructuralFrames",
        material: "charcoal",
        parts: [
          // Tall double-height steel mullions rising to sloped ceiling! (Open pivot portal X = -1.2..+1.3 at Z = 2.48!)
          createAutoBox(-5.8, 3.1, 2.48, 0.1, 6.1, 0.14, 1.5),
          createAutoBox(-3.5, 3.1, 2.48, 0.1, 6.1, 0.14, 1.5),
          createAutoBox(-1.25, 3.1, 2.48, 0.12, 6.1, 0.18, 1.5), // Portal left jamb
          createAutoBox(1.35, 3.1, 2.48, 0.12, 6.1, 0.18, 1.5), // Portal right jamb
          createAutoBox(3.75, 3.1, 2.48, 0.1, 6.1, 0.14, 1.5),
          createAutoBox(5.95, 3.1, 2.48, 0.1, 6.1, 0.14, 1.5),
          // Pier underwater/quay steel pilings
          createCurvedCylinder(-1.45, -0.5, 8.2, 0.1, 0.1, 0.7, 0, 0, 2, 10),
          createCurvedCylinder(1.25, -0.5, 8.2, 0.1, 0.1, 0.7, 0, 0, 2, 10),
          // Mezzanine bridge glass-top slim rail + stanchion posts
          createAutoBox(-1.2, 4.5, -0.68, 9.4, 0.05, 0.06, 2.0),
          createAutoBox(-5.85, 4.0, -0.68, 0.05, 0.95, 0.05, 1.2),
          createAutoBox(-3.5, 4.0, -0.68, 0.05, 0.95, 0.05, 1.2),
          createAutoBox(-1.2, 4.0, -0.68, 0.05, 0.95, 0.05, 1.2),
          createAutoBox(1.1, 4.0, -0.68, 0.05, 0.95, 0.05, 1.2),
          createAutoBox(3.45, 4.0, -0.68, 0.05, 0.95, 0.05, 1.2),
          // Diagonal steel stringer spine beneath open-riser loft stairs!
          createAngledBox(4.3, 1.85, -1.1, 0.12, 0.22, 4.8, 0.68, 0),
        ],
      },
      {
        name: "GlassWindows",
        material: "glass",
        aoOptions: { skipAO: true },
        parts: [
          // Tall soaring facade glazing flanking open jetty-axis pivot doorway (X = -1.25..+1.35)
          createSubdividedBox(-3.55, 3.1, 2.46, 4.45, 5.8, 0.05, 3, 3, 1),
          createSubdividedBox(3.65, 3.1, 2.46, 4.45, 5.8, 0.05, 3, 3, 1),
          // Mezzanine glass balustrade
          createSubdividedBox(-1.2, 4.02, -0.7, 9.4, 0.92, 0.04, 4, 1, 1),
        ],
      },
      {
        name: "UpperWindow",
        material: "glass",
        aoOptions: { skipAO: true },
        parts: [createSubdividedBox(0.05, 4.85, 2.46, 2.55, 2.45, 0.05, 2, 2, 1)],
      },
      {
        name: "UpperWindowFrame",
        material: "bronze",
        parts: [
          createBeveledBox(0.05, 6.08, 2.5, 2.65, 0.09, 0.28, 0.015),
          createBeveledBox(0.05, 3.62, 2.5, 2.65, 0.09, 0.28, 0.015),
        ],
      },
      { name: "TravertineStairs", material: "travertine", parts: stairParts },
      {
        name: "InteriorRooms",
        material: "travertine",
        parts: [
          createAutoBox(0, 0.18, -1.0, 12.1, 0.12, 6.8, 0.85),
          // Elongated dining table & cantilevered stone slab island bar
          createBeveledBox(-3.7, 0.74, -0.35, 2.6, 0.1, 1.05, 0.025),
          createBeveledBox(-4.3, 0.65, -2.55, 2.7, 0.88, 0.96, 0.03),
          // Sculptural low travertine pedestal coffee table in living loft
          createBeveledBox(0.0, 0.38, 0.45, 1.55, 0.12, 1.15, 0.025),
          createBeveledBox(0.0, 0.26, 0.45, 0.72, 0.14, 0.65, 0.02),
          // Mezzanine bedside stone pedestals
          createBeveledBox(-5.2, 3.74, -3.55, 0.48, 0.36, 0.48, 0.02),
          createBeveledBox(-2.2, 3.74, -3.55, 0.48, 0.36, 0.48, 0.02),
        ],
      },
      {
        name: "InteriorRugs",
        material: "rug",
        parts: [
          createBeveledBox(0.0, 0.25, -0.1, 4.2, 0.03, 3.4, 0.01),
          createBeveledBox(-3.7, 3.6, -2.6, 4.0, 0.03, 3.0, 0.01),
        ],
      },
      {
        name: "InteriorFurnishings",
        material: "upholstery",
        parts: [
          // Curved paired modular sofas facing out across the extended lagoon pier!
          createBeveledBox(0.0, 0.48, -1.1, 3.4, 0.32, 1.05, 0.04),
          createBeveledBox(0.0, 0.78, -1.52, 3.3, 0.38, 0.22, 0.04),
          createBeveledBox(-1.45, 0.46, 0.6, 0.85, 0.28, 0.88, 0.04),
          createBeveledBox(1.45, 0.46, 0.6, 0.85, 0.28, 0.88, 0.04),
          // Mezzanine sheltered platform bed tucked along west loft
          createBeveledBox(-3.7, 3.74, -2.95, 2.25, 0.26, 2.1, 0.03),
          createBeveledBox(-3.7, 3.94, -2.9, 2.15, 0.18, 2.0, 0.04),
          // Wide sunken pier daybeds out over the lagoon (Z = +6.8!)
          createBeveledBox(-0.65, 0.3, 7.15, 0.9, 0.2, 2.05, 0.03),
          createBeveledBox(0.45, 0.3, 7.15, 0.9, 0.2, 2.05, 0.03),
        ],
      },
      { name: "WarmEmissive", material: "emissive", aoOptions: { skipAO: true }, parts: emissiveParts },
      {
        name: "Roof",
        material: "limestone",
        parts: [
          // Vaulted upward-tilted mono-pitch cantilevered roof canopy!
          createAngledBox(0, 6.45, -0.5, 14.2, 0.32, 9.6, -0.16, 0),
          createAngledBox(0, 6.62, -0.5, 14.28, 0.08, 9.66, -0.16, 0),
        ],
      },
      { name: "PalmTrunks", material: "teak", parts: trunks },
      { name: "CoastalLandscape", material: "foliage", parts: canopy },
    ],
  };
}

