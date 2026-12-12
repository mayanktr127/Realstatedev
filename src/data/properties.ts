export type VillaStatus = "Available" | "Reserved" | "Sold";
export type CurrencyCode = "USD" | "EUR" | "AED";

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { code: CurrencyCode; symbol: string; rateFromUsd: number; label: string }
> = {
  USD: { code: "USD", symbol: "$", rateFromUsd: 1, label: "USD" },
  EUR: { code: "EUR", symbol: "€", rateFromUsd: 0.92, label: "EUR" },
  AED: { code: "AED", symbol: "AED ", rateFromUsd: 3.6725, label: "AED" },
};

export function formatGuidePrice(
  priceUsd: number,
  currency: CurrencyCode,
  compact = false,
): string {
  const cfg = CURRENCY_CONFIG[currency];
  const converted = Math.round((priceUsd * cfg.rateFromUsd) / 1000) * 1000;
  if (compact) {
    const millions = converted / 1_000_000;
    return `${cfg.code} ${millions.toFixed(2)}M`;
  }
  return `${cfg.code} ${converted.toLocaleString("en-US")}`;
}

export interface VillaUnit {
  id: string;
  name: string;
  orientation: string;
  azimuthDeg: number;
  plotSqm: number;
  builtSqm: number;
  bedrooms: number;
  priceUsd: number;
  priceLabel: string;
  status: VillaStatus;
  frontageM: number;
  handoverQuarter: string;
  summary: string;
}

export interface RoomTourItem {
  id: string;
  title: string;
  level: string;
  area: string;
  image: string;
  video?: string;
  alt: string;
  daylightNote: string;
  materials: string[];
}

export interface MaterialFinish {
  id: string;
  name: string;
  role: string;
  origin: string;
  swatchHex: string;
  roughness: number;
  description: string;
}

export interface ScrollChapter {
  id: string;
  label: string;
  solarHour: number;
  title: string;
  detail: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  cutaway?: boolean;
}

export interface ArchitecturalHotspot {
  id: string;
  meshName: string;
  label: string;
  dimensions: string;
  material: string;
  description: string;
  position: [number, number, number];
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  proximityRadius: number;
}

export interface InsideViewPreset {
  id: "living" | "dining" | "bedroom" | "stairs";
  label: string;
  title: string;
  specs: string;
  description: string;
  floorLevel: "ground" | "upper";
  approachThroughCorridor?: boolean;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface VillaDoorwayWaypoints {
  exteriorApproachPos: [number, number, number];
  exteriorApproachTarget: [number, number, number];
  interiorThresholdPos: [number, number, number];
  interiorThresholdTarget: [number, number, number];
  stairLandingPos: [number, number, number];
  stairLandingTarget: [number, number, number];
  corridorApproachPos?: [number, number, number];
  corridorApproachTarget?: [number, number, number];
  westEntryPos?: [number, number, number];
  westEntryTarget?: [number, number, number];
}

export interface VillaArchitectureConfig {
  id: string;
  modelUrl: string;
  architecturalSubtitle: string;
  chapters: ScrollChapter[];
  hotspots: ArchitecturalHotspot[];
  doorwayWaypoints: VillaDoorwayWaypoints;
  insideViews: InsideViewPreset[];
}

export const SITE_INFO = {
  brand: "MAREN",
  subtitle: "Four Lagoon Residences",
  location: "West Peninsula · Coastal Lagoon",
  whatsappNumber: "000000000000", // Illustrative placeholder — replace with client sales number
  isIllustrativeDemo: true,
};

export const VILLA_UNITS: VillaUnit[] = [
  {
    id: "villa-1",
    name: "Villa I",
    orientation: "West-facing · 268°",
    azimuthDeg: 268,
    plotSqm: 760,
    builtSqm: 525,
    bedrooms: 5,
    priceUsd: 1_360_000,
    priceLabel: "Sold",
    status: "Sold",
    frontageM: 28,
    handoverQuarter: "Completed Showcase",
    summary:
      "Twin courtyard pavilions split by an open reflective water spine and glazed skybridge.",
  },
  {
    id: "villa-2",
    name: "Villa II",
    orientation: "South-West · 242°",
    azimuthDeg: 242,
    plotSqm: 760,
    builtSqm: 525,
    bedrooms: 5,
    priceUsd: 1_390_000,
    priceLabel: "Sold",
    status: "Sold",
    frontageM: 29,
    handoverQuarter: "Completed Showcase",
    summary:
      "L-wing residence with cantilevered brise-soleil suite on pilotis and sunken conversation pit.",
  },
  {
    id: "villa-3",
    name: "Villa III",
    orientation: "West-facing · 272°",
    azimuthDeg: 272,
    plotSqm: 780,
    builtSqm: 545,
    bedrooms: 5,
    priceUsd: 1_440_000,
    priceLabel: "Reserved",
    status: "Reserved",
    frontageM: 31,
    handoverQuarter: "Q4 2027 (Est.)",
    summary:
      "Vaulted mono-pitch pavilion with 5.5 m lagoon teak pier and overhanging mezzanine study bridge.",
  },
  {
    id: "villa-4",
    name: "Villa IV",
    orientation: "North-West · 288°",
    azimuthDeg: 288,
    plotSqm: 810,
    builtSqm: 560,
    bedrooms: 5,
    priceUsd: 1_480_000,
    priceLabel: "USD 1,480,000 (Illustrative)",
    status: "Available",
    frontageM: 34,
    handoverQuarter: "Q4 2027 (Est.)",
    summary:
      "End peninsula flagship featuring 14.2 m oculus cantilever, bronze aperture, and golden-hour terrace.",
  },
];

export const VILLA_ARCHITECTURE_CONFIGS: Record<string, VillaArchitectureConfig> = {
  "villa-1": {
    id: "villa-1",
    modelUrl: "/models/villa-1.glb",
    architecturalSubtitle: "Courtyard Pavilions",
    chapters: [
      {
        id: "arrival",
        label: "Arrival",
        solarHour: 17.1,
        title: "Twin limestone pavilions parted around calm water",
        detail:
          "Two symmetrical coastal wings open down the middle onto a reflective water courtyard linked overhead by a glazed skybridge.",
        cameraPos: [14.8, 6.2, 16.8],
        cameraTarget: [0, 2.4, 0.2],
        cutaway: false,
      },
      {
        id: "aperture",
        label: "Aperture",
        solarHour: 17.65,
        title: "East gallery bronze frame above the pool terrace",
        detail:
          "Broad horizon glazing captures western sky reflection while recessed pergola soffits temper late solar gain.",
        cameraPos: [8.4, 5.2, 7.6],
        cameraTarget: [4.3, 4.75, 2.25],
        cutaway: false,
      },
      {
        id: "section",
        label: "Section",
        solarHour: 15.4,
        title: "Lift twin roofs to trace the skybridge and water spine",
        detail:
          "A monumental courtyard stair bridges past the central water canal cleanly up to the west primary suite.",
        cameraPos: [10.4, 10.8, 10.6],
        cameraTarget: [0, 2.2, -0.6],
        cutaway: true,
      },
      {
        id: "lagoon",
        label: "Lagoon",
        solarHour: 18.2,
        title: "Reflecting canal merging indoor terraces to twilight water",
        detail:
          "Floating teak stepping pads carry visitors across shallow still water straight from the pool apron into the central court.",
        cameraPos: [-10.2, 3.6, 13.8],
        cameraTarget: [0, 2.1, 1.5],
        cutaway: false,
      },
    ],
    hotspots: [
      {
        id: "upper-window",
        meshName: "UpperWindow",
        label: "East Gallery Picture Window",
        dimensions: "4.40 m × 2.55 m · Bronze Casing",
        material: "Brushed Bronze & Low-E Triple Glazing",
        description:
          "Full-span upper frame aligning the eastern spa suite directly with the water court.",
        position: [4.3, 4.75, 2.4],
        cameraPos: [7.8, 5.1, 7.4],
        cameraTarget: [4.3, 4.75, 2.25],
        proximityRadius: 11.0,
      },
      {
        id: "roof-canopy",
        meshName: "Roof",
        label: "Twin Pavilion Canopies & Bridge",
        dimensions: "6.20 m × 8.80 m Paired Overhangs",
        material: "Limewash Concrete & Fluted Teak Soffits",
        description:
          "Matched horizontal roofs lift upward in cutaway view to expose both symmetrical living and dining wings.",
        position: [-4.2, 6.7, 2.1],
        cameraPos: [10.8, 10.2, 11.4],
        cameraTarget: [0, 3.4, 0],
        proximityRadius: 12.0,
      },
      {
        id: "travertine-stair",
        meshName: "TravertineStairs",
        label: "Courtyard Water-Bridge Stair",
        dimensions: "12 Treads · Straight Gallery Ascent",
        material: "Honed Roman Travertine & Glass Balustrade",
        description:
          "Monumental central stair rising directly alongside the inner reflecting canal toward the upper bridge.",
        position: [0.95, 2.1, -1.1],
        cameraPos: [-0.4, 2.3, 2.6],
        cameraTarget: [0.95, 2.0, -1.2],
        proximityRadius: 9.5,
      },
      {
        id: "teak-deck",
        meshName: "TeakCladding",
        label: "Courtyard Stepping Pads",
        dimensions: "1.55 m Solid Marine Teak Pads",
        material: "Oiled Burma Teak / Charred Cedar Option",
        description:
          "Cantilevered boardwalk pavers crossing the shallow courtyard basin straight into the skybridge court.",
        position: [0.0, 0.45, 2.1],
        cameraPos: [-4.2, 2.8, 7.8],
        cameraTarget: [0, 0.9, 1.5],
        proximityRadius: 10.5,
      },
    ],
    doorwayWaypoints: {
      exteriorApproachPos: [3.25, 1.85, 5.1],
      exteriorApproachTarget: [3.6, 1.5, 0.2],
      interiorThresholdPos: [3.25, 1.75, 1.45],
      interiorThresholdTarget: [4.2, 1.3, -1.1],
      stairLandingPos: [0.1, 3.65, -0.5],
      stairLandingTarget: [-2.8, 3.9, -1.0],
      westEntryPos: [-2.8, 1.8, 4.6],
      westEntryTarget: [-4.2, 1.3, -0.8],
    },
    insideViews: [
      {
        id: "living",
        label: "Living",
        title: "East Living Salon & Hearth",
        specs: "Opposing Sofas · Courtyard Glass Wall",
        description:
          "Paired deep boucle sofas flanking a carved travertine hearth with floor-to-ceiling views across the central canal.",
        floorLevel: "ground",
        cameraPos: [3.25, 1.78, 1.4],
        cameraTarget: [4.35, 1.1, -1.2],
      },
      {
        id: "dining",
        label: "Dining",
        title: "West Wine Banquet Gallery",
        specs: "8-Seat Travertine Banquet · Pendant Trio",
        description:
          "Monumental stone dining table beneath three glowing alabaster pendants paired with a full-height teak wine cellar wall.",
        floorLevel: "ground",
        cameraPos: [-2.75, 1.82, 1.45],
        cameraTarget: [-4.45, 1.15, -1.0],
      },
      {
        id: "bedroom",
        label: "Bedroom",
        title: "West Courtyard Canopy Suite",
        specs: "Upper Pavilion · Private Sunset Balcony",
        description:
          "Timber-slatted sleeping alcove opening directly across its pergola balcony toward the western water horizon.",
        floorLevel: "upper",
        cameraPos: [-2.35, 4.7, 1.45],
        cameraTarget: [-4.55, 3.95, -0.85],
      },
      {
        id: "stairs",
        label: "Stairs",
        title: "Central Water-Court Stair",
        specs: "12 Under-Lit Treads · Skybridge Spine",
        description:
          "Open-sky stair promenade suspended beside the inner water canal linking lower courtyard pads to the skybridge.",
        floorLevel: "ground",
        approachThroughCorridor: true,
        cameraPos: [-0.25, 1.9, 2.05],
        cameraTarget: [0.95, 1.95, -1.2],
      },
    ],
  },
  "villa-2": {
    id: "villa-2",
    modelUrl: "/models/villa-2.glb",
    architecturalSubtitle: "Cantilevered L-Wing",
    chapters: [
      {
        id: "arrival",
        label: "Arrival",
        solarHour: 17.25,
        title: "L-frame sanctuary cantilevered above still plunge water",
        detail:
          "An elevated studio bedroom wing rests on steel pilotis over the lagoon edge, wrapping a sheltered cedar-shaded deck.",
        cameraPos: [15.4, 6.4, 17.6],
        cameraTarget: [-0.2, 2.35, 0.2],
        cutaway: false,
      },
      {
        id: "aperture",
        label: "Aperture",
        solarHour: 17.85,
        title: "Vertical cedar brise-soleil filtering southwest twilight",
        detail:
          "Fourteen vertical timber fins rhythmically slice grazing sunset light across the projecting cantilevered suite.",
        cameraPos: [8.8, 5.1, 9.2],
        cameraTarget: [3.8, 4.75, 4.3],
        cutaway: false,
      },
      {
        id: "section",
        label: "Section",
        solarHour: 15.5,
        title: "Exposed L-turn switchback stair and sunken pit",
        detail:
          "Lift the dual roof planes to inspect the sunken living pit, kitchen peninsula, and wrap-around stair core.",
        cameraPos: [10.6, 10.6, 10.8],
        cameraTarget: [0.4, 2.2, -1.2],
        cutaway: true,
      },
      {
        id: "lagoon",
        label: "Lagoon",
        solarHour: 18.25,
        title: "Two-sided L-pool tucked beneath louvered teak shade",
        detail:
          "Wraparound plunge basin catches reflections from the projecting upper glass corner and pergola beams.",
        cameraPos: [-10.5, 3.6, 12.6],
        cameraTarget: [-0.5, 2.0, 1.0],
        cutaway: false,
      },
    ],
    hotspots: [
      {
        id: "upper-window",
        meshName: "UpperWindow",
        label: "Cedar Brise-Soleil Suite Screen",
        dimensions: "4.20 m × 2.35 m · 14 Vertical Timber Fins",
        material: "Oiled Burma Teak & Low-E Corner Glass",
        description:
          "Slatted screen shielding the cantilevered master bed from harsh low western sun glare.",
        position: [3.8, 4.8, 4.4],
        cameraPos: [7.8, 5.1, 8.8],
        cameraTarget: [3.8, 4.75, 4.25],
        proximityRadius: 11.0,
      },
      {
        id: "roof-canopy",
        meshName: "Roof",
        label: "Asymmetric L-Wing Roofs",
        dimensions: "Dual Cantilever · 5.40 m Projecting Wing",
        material: "Limewash Concrete & Drip Fascia",
        description:
          "Toggle Roof Cutaway to view the sunken pit, peninsula kitchen bar, and dog-leg stairwell from above.",
        position: [3.8, 6.7, 2.4],
        cameraPos: [10.6, 10.2, 11.6],
        cameraTarget: [0.5, 3.2, -0.4],
        proximityRadius: 12.0,
      },
      {
        id: "travertine-stair",
        meshName: "TravertineStairs",
        label: "Switchback Core Staircase",
        dimensions: "12 Treads · Mid-Landing L-Turn",
        material: "Honed Roman Travertine Around Feature Core",
        description:
          "Doubles back neatly around a central stone architectural core pier up to the cantilevered wing.",
        position: [3.8, 2.1, -3.1],
        cameraPos: [3.2, 2.0, -0.1],
        cameraTarget: [3.6, 2.25, -3.1],
        proximityRadius: 9.5,
      },
      {
        id: "teak-deck",
        meshName: "TeakCladding",
        label: "Pergola Plunge Pool Deck",
        dimensions: "Louvered Sun Pergola · Marine Teak",
        material: "Oiled Burma Teak / Charred Cedar Option",
        description:
          "Sheltered southwest timber deck shaded by overhead pergola beams alongside the L-shaped plunge pool.",
        position: [-4.2, 0.5, 1.1],
        cameraPos: [-8.4, 3.2, 8.2],
        cameraTarget: [-2.8, 1.2, 1.0],
        proximityRadius: 10.5,
      },
    ],
    doorwayWaypoints: {
      exteriorApproachPos: [-0.3, 1.85, 3.6],
      exteriorApproachTarget: [-0.6, 1.35, -1.8],
      interiorThresholdPos: [-0.3, 1.68, -0.7],
      interiorThresholdTarget: [-1.0, 1.0, -2.2],
      stairLandingPos: [2.8, 3.55, -0.4],
      stairLandingTarget: [3.4, 3.85, 1.4],
      corridorApproachPos: [2.1, 1.75, 0.3],
      corridorApproachTarget: [3.5, 2.1, -2.9],
    },
    insideViews: [
      {
        id: "living",
        label: "Living",
        title: "Sunken Conversation Pit",
        specs: "-0.24 m Step-Down · U-Shaped Hearth Lounge",
        description:
          "Stepped-down honed stone lounge ringed by wraparound boucle seating and low fireplace island facing the plunge pool.",
        floorLevel: "ground",
        cameraPos: [0.55, 1.65, -0.8],
        cameraTarget: [-1.1, 0.72, -2.2],
      },
      {
        id: "dining",
        label: "Dining",
        title: "L-Corner Kitchen & Dining Bar",
        specs: "Peninsula Stone Counter · Pergola Sightline",
        description:
          "Six-seat timber dining table flowing directly beside the kitchen island out onto the shaded poolside deck.",
        floorLevel: "ground",
        cameraPos: [-1.45, 1.78, -0.75],
        cameraTarget: [-4.25, 1.1, -1.85],
      },
      {
        id: "bedroom",
        label: "Bedroom",
        title: "Cantilevered Brise-Soleil Suite",
        specs: "Upper Projecting Wing · Over Water Pilotis",
        description:
          "Elevated corner bedroom cantilevered directly over the water edge behind vertical cedar sun-filtering fins.",
        floorLevel: "upper",
        cameraPos: [2.25, 4.72, 1.1],
        cameraTarget: [4.3, 4.05, 2.1],
      },
      {
        id: "stairs",
        label: "Stairs",
        title: "Dog-Leg Core Staircase",
        specs: "Twin Flight L-Turn · Illuminated Treads",
        description:
          "Twelve travertine treads wrapping neatly around the spine chimney wall up toward the cantilevered bedroom bridge.",
        floorLevel: "ground",
        approachThroughCorridor: true,
        cameraPos: [3.2, 1.8, -0.6],
        cameraTarget: [3.6, 2.25, -3.1],
      },
    ],
  },
  "villa-3": {
    id: "villa-3",
    modelUrl: "/models/villa-3.glb",
    architecturalSubtitle: "Vaulted Lagoon Pier",
    chapters: [
      {
        id: "arrival",
        label: "Arrival",
        solarHour: 17.2,
        title: "Soaring vaulted roofline poised above a teak water pier",
        detail:
          "An upward-sloping cedar-lined canopy lifts skyward above double-height glass and an extended lagoon jetty deck.",
        cameraPos: [-14.2, 6.4, 18.0],
        cameraTarget: [0.0, 2.5, 1.6],
        cutaway: false,
      },
      {
        id: "aperture",
        label: "Aperture",
        solarHour: 17.75,
        title: "Monumental 6 m double-height colonnade & loft clerestory",
        detail:
          "Full-height slender mullions frame the overhanging mezzanine study bridge right down the pier sightline.",
        cameraPos: [7.6, 5.2, 9.2],
        cameraTarget: [0.05, 4.4, 2.45],
        cutaway: false,
      },
      {
        id: "section",
        label: "Section",
        solarHour: 15.6,
        title: "Lift the mono-pitch vault to view the mezzanine bridge",
        detail:
          "An open-riser steel & teak stair climbs neatly beside tall acoustic wall louvers onto the cantilevered library loft.",
        cameraPos: [10.8, 10.6, 11.0],
        cameraTarget: [-0.2, 2.5, -1.0],
        cutaway: true,
      },
      {
        id: "lagoon",
        label: "Lagoon",
        solarHour: 18.25,
        title: "Extended teak pier reaching straight out into evening tide",
        detail:
          "Twin floating pier daybeds sit on pilings 5.5 m beyond the seawall for uninterrupted sunset water vistas.",
        cameraPos: [-10.8, 3.5, 14.2],
        cameraTarget: [0, 1.6, 4.0],
        cutaway: false,
      },
    ],
    hotspots: [
      {
        id: "upper-window",
        meshName: "UpperWindow",
        label: "Mezzanine Axis Clerestory",
        dimensions: "2.55 m × 2.45 m · Central Portal Top",
        material: "Brushed Bronze & Acoustic Double Glazing",
        description:
          "Elevated upper window bay aligning the interior study mezzanine straight down the wooden lagoon jetty.",
        position: [0.05, 4.85, 2.5],
        cameraPos: [2.2, 5.0, 8.6],
        cameraTarget: [0.05, 4.7, 2.4],
        proximityRadius: 11.0,
      },
      {
        id: "roof-canopy",
        meshName: "Roof",
        label: "Vaulted Mono-Pitch Canopy",
        dimensions: "14.20 m Span · Angled Cedar Beam Soffit",
        material: "Limewash Roof Deck & Angled Teak Beams",
        description:
          "Dramatic tilted roof rising toward the lagoon horizon; lift in Cutaway mode to reveal the study bridge loft.",
        position: [0, 6.75, 1.5],
        cameraPos: [11.0, 10.2, 12.2],
        cameraTarget: [0, 3.6, -0.2],
        proximityRadius: 12.0,
      },
      {
        id: "travertine-stair",
        meshName: "TravertineStairs",
        label: "Open-Riser Steel & Teak Stair",
        dimensions: "12 Floating Timber Treads · Spine Stringer",
        material: "Blackened Steel Beam & Oiled Burma Teak",
        description:
          "Light open-riser flight rising onto the cantilevered mezzanine library overlooking the soaring living hall.",
        position: [4.3, 2.2, -1.1],
        cameraPos: [4.3, 2.0, 2.4],
        cameraTarget: [4.3, 2.5, -1.4],
        proximityRadius: 9.5,
      },
      {
        id: "teak-deck",
        meshName: "TeakCladding",
        label: "5.5 m Lagoon Pier Jetty",
        dimensions: "3.20 m Wide · Piling-Supported Teak Pier",
        material: "Oiled Burma Teak / Charred Cedar Option",
        description:
          "Signature waterfront pier extending out between infinity plunge basins toward calm sunset anchorage water.",
        position: [0.0, 0.4, 6.2],
        cameraPos: [-6.5, 2.8, 11.5],
        cameraTarget: [0, 0.8, 5.5],
        proximityRadius: 10.5,
      },
    ],
    doorwayWaypoints: {
      exteriorApproachPos: [0.05, 1.85, 5.4],
      exteriorApproachTarget: [0.0, 1.5, 0.0],
      interiorThresholdPos: [0.05, 1.85, 1.65],
      interiorThresholdTarget: [-0.2, 1.4, -1.2],
      stairLandingPos: [0.6, 4.75, 1.2],
      stairLandingTarget: [-2.4, 4.1, -2.2],
      corridorApproachPos: [2.2, 1.82, 1.75],
      corridorApproachTarget: [4.3, 2.4, -1.4],
    },
    insideViews: [
      {
        id: "living",
        label: "Living",
        title: "Soaring Loft & Study Bridge",
        specs: "6.80 m Vaulted Volume · Acoustic Timber Wall",
        description:
          "Grand living loft positioned directly beneath the overhanging study mezzanine facing down the open lagoon pier.",
        floorLevel: "ground",
        cameraPos: [0.25, 1.88, 1.85],
        cameraTarget: [-0.2, 1.3, -1.4],
      },
      {
        id: "dining",
        label: "Dining",
        title: "Colonnade Long-Table Dining",
        specs: "2.60 m Monolith Island · Acoustic Baffle Ceiling",
        description:
          "Custom elongated travertine bar & dining setting beneath ribbed timber acoustic baffles along the western glass.",
        floorLevel: "ground",
        cameraPos: [-1.25, 1.85, 1.5],
        cameraTarget: [-3.9, 1.1, -1.0],
      },
      {
        id: "bedroom",
        label: "Bedroom",
        title: "Mezzanine Study & Loft Suite",
        specs: "Cantilevered Study Bridge · Screened Suite",
        description:
          "Elevated studio bridge and sheltered loft platform bed overlooking the vaulted living room out toward the pier.",
        floorLevel: "upper",
        cameraPos: [-1.1, 4.65, -1.25],
        cameraTarget: [-3.7, 3.95, -2.95],
      },
      {
        id: "stairs",
        label: "Stairs",
        title: "Steel-Stringer Loft Stair",
        specs: "Open-Riser Teak Treads · Gallery Ascent",
        description:
          "Floating timber risers mounted cleanly along a diagonal blackened-steel spine leading directly up onto the loft study.",
        floorLevel: "ground",
        approachThroughCorridor: true,
        cameraPos: [4.3, 1.82, 1.95],
        cameraTarget: [4.3, 2.6, -1.4],
      },
    ],
  },
  "villa-4": {
    id: "villa-4",
    modelUrl: "/models/villa-4.glb",
    architecturalSubtitle: "Peninsula Flagship",
    chapters: [
      {
        id: "arrival",
        label: "Arrival",
        solarHour: 17.2,
        title: "Four courtyard houses oriented to the lagoon sunset",
        detail:
          "A monolithic limestone volume anchored on an oiled teak plinth, shaped so the late afternoon sun reaches deep across the travertine floor.",
        cameraPos: [14.5, 6.2, 16.5],
        cameraTarget: [0, 2.3, 0.5],
        cutaway: false,
      },
      {
        id: "aperture",
        label: "Aperture",
        solarHour: 17.75,
        title: "Measured glazing calibrated to late afternoon glare",
        detail:
          "The 3.40 m × 2.15 m upper gallery aperture pairs brushed bronze sun-louvres with low-iron glass to hold warmth without midday overheat.",
        cameraPos: [7.6, 5.1, 7.8],
        cameraTarget: [3.9, 4.45, 2.45],
        cutaway: false,
      },
      {
        id: "section",
        label: "Section",
        solarHour: 15.6,
        title: "Lift the canopy to read circulation and daylight depth",
        detail:
          "An open roof oculus drops direct noon sun onto twelve cantilevered travertine treads, drawing daylight down into the double-height living pavilion.",
        cameraPos: [10.8, 10.6, 10.8],
        cameraTarget: [0.4, 2.4, -0.3],
        cutaway: true,
      },
      {
        id: "lagoon",
        label: "Lagoon",
        solarHour: 18.25,
        title: "Built for the last two hours of coastal light",
        detail:
          "Infinity water edge, brushed teak boards, and honed stone surfaces reflect shifting amber dusk right up to the living room threshold.",
        cameraPos: [-10.5, 3.6, 13.5],
        cameraTarget: [-0.5, 2.2, 1.5],
        cutaway: false,
      },
    ],
    hotspots: [
      {
        id: "upper-window",
        meshName: "UpperWindow",
        label: "Upper Gallery Aperture",
        dimensions: "3.40 m × 2.15 m · Sill +3.43 m",
        material: "Brushed Bronze & Low-E Triple Glazing",
        description:
          "Recessed sun-louvre cheeks block high summer sun while admitting horizontal golden-hour light.",
        position: [4.1, 4.55, 2.75],
        cameraPos: [7.2, 4.9, 7.2],
        cameraTarget: [4.1, 4.5, 2.55],
        proximityRadius: 11.0,
      },
      {
        id: "roof-canopy",
        meshName: "Roof",
        label: "Cantilevered Oculus Roof",
        dimensions: "14.20 m Span · 2.10 m Overhang",
        material: "Limewash Concrete & Dark Drip Fascia",
        description:
          "Deep overhang shades the panoramic ground glazing; toggle Cutaway to inspect the stair and mezzanine below.",
        position: [-2.8, 6.75, 2.2],
        cameraPos: [11.5, 9.8, 12.2],
        cameraTarget: [0, 3.5, 0],
        proximityRadius: 12.0,
      },
      {
        id: "travertine-stair",
        meshName: "TravertineStairs",
        label: "Cantilevered Travertine Stair",
        dimensions: "12 Treads · 1.45 m Clear Width",
        material: "Honed Roman Travertine",
        description:
          "Anchored directly into the double-height spine pier beneath the roof daylight slot.",
        position: [2.95, 2.25, -0.5],
        cameraPos: [3.15, 1.9, 2.15],
        cameraTarget: [2.95, 2.4, -0.6],
        proximityRadius: 9.5,
      },
      {
        id: "teak-deck",
        meshName: "TeakCladding",
        label: "Waterfront Boardwalk & Louvers",
        dimensions: "38 mm Solid Planks · Marine Grade",
        material: "Oiled Burma Teak / Charred Cedar Option",
        description:
          "Ventilated plank terrace wrapping the infinity lap pool down to the lagoon quay wall.",
        position: [-2.5, 0.45, 2.3],
        cameraPos: [-8.2, 3.2, 10.6],
        cameraTarget: [-1.5, 1.2, 2.5],
        proximityRadius: 10.5,
      },
    ],
    doorwayWaypoints: {
      exteriorApproachPos: [0.8, 1.85, 5.1],
      exteriorApproachTarget: [0.55, 1.6, 0.4],
      interiorThresholdPos: [0.8, 1.75, 1.75],
      interiorThresholdTarget: [0.0, 1.45, -1.1],
      stairLandingPos: [1.3, 3.55, 1.35],
      stairLandingTarget: [-1.6, 3.9, -0.55],
      corridorApproachPos: [2.2, 1.75, 1.9],
      corridorApproachTarget: [2.95, 2.2, -0.5],
    },
    insideViews: [
      {
        id: "living",
        label: "Living",
        title: "Double-Height Living Pavilion",
        specs: "94 m² · 6.40 m Clear Height",
        description:
          "Linen modular seating and carved travertine table opening straight through pocketed bronze sliders to the lagoon pool.",
        floorLevel: "ground",
        cameraPos: [0.95, 1.78, 1.65],
        cameraTarget: [-1.0, 1.0, -0.95],
      },
      {
        id: "dining",
        label: "Dining",
        title: "Gallery Dining & Monolithic Kitchen",
        specs: "6-Seat Travertine Table · Fluted Teak",
        description:
          "Suspended linear bronze luminaire above honed stone dining paired with a travertine kitchen island and fluted oak wall.",
        floorLevel: "ground",
        cameraPos: [-1.05, 1.82, 1.45],
        cameraTarget: [-3.75, 1.08, -0.85],
      },
      {
        id: "bedroom",
        label: "Bedroom",
        title: "West Lagoon Primary Suite",
        specs: "Upper Level · 68 m² + Sunset Deck",
        description:
          "Elevated timber-slatted sleeping alcove opening across a frameless glass balustrade onto the western lagoon horizon.",
        floorLevel: "upper",
        cameraPos: [-0.35, 4.72, 1.3],
        cameraTarget: [-3.05, 4.0, -0.75],
      },
      {
        id: "stairs",
        label: "Stairs",
        title: "Cantilevered Travertine Stair Gallery",
        specs: "12 Under-Lit Stone Treads · Roof Oculus",
        description:
          "Warm indirect cove strips under twelve floating stone risers anchored into the spine wall beneath the overhead oculus.",
        floorLevel: "ground",
        approachThroughCorridor: true,
        cameraPos: [3.15, 1.8, 2.05],
        cameraTarget: [2.95, 2.45, -0.65],
      },
    ],
  },
};

export function getVillaArchitectureConfig(unitId: string): VillaArchitectureConfig {
  return VILLA_ARCHITECTURE_CONFIGS[unitId] ?? VILLA_ARCHITECTURE_CONFIGS["villa-4"];
}

export interface HeroVideoSlide {
  id: "arrival" | "aperture" | "interior";
  label: string;
  videoUrl: string;
  posterUrl: string;
  title: string;
  detail: string;
  alt: string;
}

export const HERO_VIDEO_SLIDES: HeroVideoSlide[] = [
  {
    id: "arrival",
    label: "Arrival",
    videoUrl: "/videos/exterior-golden-hour.mp4",
    posterUrl: "/images/exterior-golden-hour.webp",
    title: "Golden Hour Lagoon Arrival",
    detail:
      "Monolithic travertine massing, cantilevered teak deck, and calm evening reflection caught in natural golden hour light.",
    alt: "Architectural film of the two-story coastal villa illuminated at golden hour beside the calm lagoon",
  },
  {
    id: "aperture",
    label: "Aperture",
    videoUrl: "/videos/balcony-window-detail.mp4",
    posterUrl: "/images/balcony-window-detail.webp",
    title: "Bronze Aperture & Cantilever Deck",
    detail:
      "Flush anodized bronze framing, clear glass terrace railing, and low western light grazing honed limestone slabs.",
    alt: "Close-up film of the upper bronze-framed picture window and cantilevered balcony reflecting palm fronds at dusk",
  },
  {
    id: "interior",
    label: "Interior",
    videoUrl: "/videos/living-room-interior.mp4",
    posterUrl: "/images/living-room-interior.webp",
    title: "Double-Height Living Pavilion",
    detail:
      "Soaring timber-lined soffits, suspended travertine staircase, and unobstructed floor-to-ceiling ocean twilight.",
    alt: "Interior architectural film panning across the double-height living room, floating travertine stair treads, dining table, and sunset water",
  },
];

// Default aliases retained for overview components such as MaterialsBand
export const SCROLL_CHAPTERS = VILLA_ARCHITECTURE_CONFIGS["villa-4"].chapters;
export const ARCHITECTURAL_HOTSPOTS = VILLA_ARCHITECTURE_CONFIGS["villa-4"].hotspots;
export const INSIDE_VIEWS = VILLA_ARCHITECTURE_CONFIGS["villa-4"].insideViews;

export const WALL_FINISHES: MaterialFinish[] = [
  {
    id: "limewash",
    name: "Warm Limewash",
    role: "Wall Envelope",
    origin: "Mineral lime plaster · Matte reflectance",
    swatchHex: "#EDE6DA",
    roughness: 0.86,
    description:
      "Hand-troweled pale mineral wash that softens sharp late-afternoon shadows across courtyard planes.",
  },
  {
    id: "travertine",
    name: "Roman Travertine",
    role: "Wall Envelope",
    origin: "Honed unfilled stone · Warm sand",
    swatchHex: "#DDD2BF",
    roughness: 0.72,
    description:
      "Porous honed limestone slabs laid in wide horizontal courses matching the interior stair treads.",
  },
  {
    id: "basalt",
    name: "Flamed Basalt",
    role: "Wall Envelope",
    origin: "Volcanic stone · Deep charcoal",
    swatchHex: "#3C3E42",
    roughness: 0.65,
    description:
      "High-contrast dark volcanic stone cladding suited to dramatic sunset glass reflections.",
  },
];

export const TIMBER_FINISHES: MaterialFinish[] = [
  {
    id: "oiled-teak",
    name: "Oiled Coastal Teak",
    role: "Deck & Cladding",
    origin: "Natural marine oil · Warm amber",
    swatchHex: "#865736",
    roughness: 0.56,
    description:
      "Weather-resilient hardwood decking and vertical screen louvers that deepen under salt air.",
  },
  {
    id: "charred-cedar",
    name: "Charred Cedar",
    role: "Deck & Cladding",
    origin: "Brushed Shou Sugi Ban · Espresso",
    swatchHex: "#342822",
    roughness: 0.68,
    description:
      "Kiln-charred timber finish creating crisp dark rhythm against pale limestone masonry.",
  },
];

export const ROOM_WALKTHROUGH: RoomTourItem[] = [
  {
    id: "living-pavilion",
    title: "Double-Height Living Pavilion",
    level: "Ground Level · 94 m²",
    area: "6.40 m clear ceiling",
    image: "/images/rooms/living-pavilion.jpg",
    video: "/videos/rooms/living-pavilion.mp4",
    alt: "Double-height coastal living pavilion with floor-to-ceiling glass overlooking a sunset lagoon",
    daylightNote:
      "Late-day sun sweeps 6.5 m inward across the travertine slab from 16:40 to sunset.",
    materials: ["Honed Travertine", "Limewash Plaster", "Bronze Mullions"],
  },
  {
    id: "travertine-stair-hall",
    title: "Daylight Stair Gallery",
    level: "Ground to Mezzanine · 38 m²",
    area: "12 cantilevered treads",
    image: "/images/rooms/travertine-stair.jpg",
    video: "/videos/rooms/travertine-stair.mp4",
    alt: "Cantilevered floating travertine staircase illuminated by golden afternoon light slots",
    daylightNote:
      "Overhead roof oculus tracks solar noon directly across each stone riser.",
    materials: ["Solid Travertine", "Blackened Bronze Rail", "Mineral Wash"],
  },
  {
    id: "lagoon-suite",
    title: "West Lagoon Primary Suite",
    level: "Upper Level · 68 m²",
    area: "5.60 m cantilevered balcony",
    image: "/images/rooms/lagoon-suite.jpg",
    video: "/videos/rooms/lagoon-suite.mp4",
    alt: "Minimalist primary suite with oiled teak ceiling beams opening to a sunset lagoon terrace",
    daylightNote:
      "Recessed overhang prevents midday heat gain while framing the evening water horizon.",
    materials: ["Oiled Teak Soffit", "Natural Linen", "Low-E Glass"],
  },
];

export const VIEWING_DAYS = ["Friday", "Saturday", "Sunday"] as const;

export const VIEWING_SLOTS = [
  {
    id: "golden",
    label: "16:45 — Golden Hour",
    solarNote: "Sun at 18° W · Deep interior beam",
  },
  {
    id: "sunset",
    label: "17:35 — Lagoon Sunset",
    solarNote: "Sun at 6° W · Horizon reflection",
  },
  {
    id: "blue",
    label: "18:20 — Blue Hour",
    solarNote: "Twilight dusk · Interior warm glow",
  },
] as const;

export const DEVELOPER_CREDENTIALS = [
  {
    label: "Development Enclave",
    value: "4 Freehold Plots",
    detail: "Low-density private peninsula masterplan",
  },
  {
    label: "Delivery Milestone",
    value: "Q4 2027 (Est.)",
    detail: "Shell & core complete · Custom interior fit-out",
  },
  {
    label: "Marine Specification",
    value: "316L Bronze & Low-E",
    detail: "Salt-mist resistant glazing and Roman travertine",
  },
  {
    label: "Solar Orientation",
    value: "242° – 288° W",
    detail: "Direct water sunset axis per residence",
  },
] as const;

export const NEIGHBOURHOOD_HIGHLIGHTS = [
  {
    id: "marina-jetty",
    place: "Private Lagoon Jetty & Marina",
    category: "Marina",
    travelTime: "2 min walk",
    distance: "140 m South Cove",
    sunsetAxis: "252° SW Shelter",
    coords: { x: 430, y: 278 },
    image: "/images/villa-3-exterior.png",
    highlights: ["Four 14 m private tender slips", "Kayak & paddle launch ramp", "24/7 harbormaster security"],
    note: "Protected deep-water tender moorings along the south cove.",
  },
  {
    id: "beach-pavilion",
    place: "West Cove Beach Pavilion",
    category: "Club & Spa",
    travelTime: "4 min walk",
    distance: "320 m Peninsula Tip",
    sunsetAxis: "276° W Horizon",
    coords: { x: 145, y: 142 },
    image: "/images/villa-4-exterior.png",
    highlights: ["25 m mineral lap pool", "Cedar sauna & ice plunge", "Sunset bar for residents"],
    note: "Residents-only lap pool, sauna pavilion, and sunset deck.",
  },
  {
    id: "lagoon-reserve",
    place: "Tidal Mangrove Kayak Reserve",
    category: "Nature",
    travelTime: "5 min walk",
    distance: "410 m North Spit",
    sunsetAxis: "305° NW Estuary",
    coords: { x: 240, y: 68 },
    image: "/images/villa-1-exterior.png",
    highlights: ["Zero-motor protected waters", "Flamingo & osprey sanctuary", "Dawn boardwalk trail"],
    note: "Engine-free saltwater sanctuary bordering the north dunes.",
  },
  {
    id: "promenade-dining",
    place: "Peninsula Promenade & Dining",
    category: "Dining",
    travelTime: "7 min drive",
    distance: "3.8 km Coastal Drive",
    sunsetAxis: "260° W Quarter",
    coords: { x: 486, y: 120 },
    image: "/images/rooms/living-pavilion.jpg",
    highlights: ["Artisan sourdough & espresso", "Waterfront seafood brasserie", "Curated sculpture gallery"],
    note: "Waterfront bakery, art gallery, and coastal restaurants.",
  },
  {
    id: "coastal-golf",
    place: "Headland Links & Wellness Club",
    category: "Leisure",
    travelTime: "11 min drive",
    distance: "7.2 km Ridge",
    sunsetAxis: "235° SW Ridge",
    coords: { x: 512, y: 205 },
    image: "/images/villa-2-exterior.png",
    highlights: ["18-hole oceanside links", "Clay tennis courts", "Longevity & physiotherapy suite"],
    note: "Championship sea-breeze course and private court club.",
  },
  {
    id: "heliport-airport",
    place: "International Heliport & Airport Link",
    category: "Transit",
    travelTime: "22 min drive",
    distance: "18.5 km Express Causeway",
    sunsetAxis: "East Mainland Gate",
    coords: { x: 536, y: 58 },
    image: "/images/rooms/lagoon-suite.jpg",
    highlights: ["Private helipad pad (8 min slot)", "Dedicated chauffeur lounge", "Direct customs FBO link"],
    note: "Express coastal highway connection with private transfer.",
  },
] as const;

export interface FloorPlanRoom {
  id: string;
  label: string;
  dims: string;
  areaSqm: number;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "living" | "dining" | "water" | "deck" | "stair" | "suite" | "service";
}

export interface VillaFloorPlanSpec {
  unitId: string;
  plotDims: string;
  groundTotalSqm: number;
  upperTotalSqm: number;
  terraceTotalSqm: number;
  groundRooms: FloorPlanRoom[];
  upperRooms: FloorPlanRoom[];
}

export const VILLA_FLOOR_PLANS: Record<string, VillaFloorPlanSpec> = {
  "villa-1": {
    unitId: "villa-1",
    plotDims: "28.0 m × 27.1 m",
    groundTotalSqm: 310,
    upperTotalSqm: 215,
    terraceTotalSqm: 148,
    groundRooms: [
      { id: "v1-g1", label: "East Living Salon", dims: "5.2 × 8.0 m", areaSqm: 92, x: 252, y: 120, w: 126, h: 112, kind: "living" },
      { id: "v1-g2", label: "Reflecting Water Spine", dims: "3.2 × 9.6 m", areaSqm: 31, x: 184, y: 96, w: 62, h: 136, kind: "water" },
      { id: "v1-g3", label: "West Wine Banquet", dims: "5.2 × 8.0 m", areaSqm: 88, x: 52, y: 120, w: 126, h: 112, kind: "dining" },
      { id: "v1-g4", label: "Courtyard Stair Gallery", dims: "1.5 × 5.8 m", areaSqm: 24, x: 196, y: 102, w: 38, h: 52, kind: "stair" },
      { id: "v1-g5", label: "Lagoon Infinity Pool", dims: "11.4 × 3.9 m", areaSqm: 44, x: 64, y: 242, w: 300, h: 64, kind: "water" },
    ],
    upperRooms: [
      { id: "v1-u1", label: "West Primary Canopy Suite", dims: "5.2 × 6.8 m", areaSqm: 68, x: 52, y: 118, w: 126, h: 108, kind: "suite" },
      { id: "v1-u2", label: "Glazed Skybridge", dims: "3.7 × 2.8 m", areaSqm: 18, x: 184, y: 118, w: 62, h: 54, kind: "stair" },
      { id: "v1-u3", label: "East Spa Gallery Suite", dims: "5.2 × 6.8 m", areaSqm: 64, x: 252, y: 118, w: 126, h: 108, kind: "suite" },
      { id: "v1-u4", label: "Paired Sunset Balconies", dims: "10.2 × 2.0 m", areaSqm: 42, x: 52, y: 232, w: 326, h: 36, kind: "deck" },
    ],
  },
  "villa-2": {
    unitId: "villa-2",
    plotDims: "29.0 m × 26.2 m",
    groundTotalSqm: 315,
    upperTotalSqm: 210,
    terraceTotalSqm: 152,
    groundRooms: [
      { id: "v2-g1", label: "Sunken Conversation Pit", dims: "5.4 × 4.8 m", areaSqm: 64, x: 158, y: 104, w: 96, h: 86, kind: "living" },
      { id: "v2-g2", label: "L-Corner Kitchen & Dining", dims: "5.8 × 5.2 m", areaSqm: 78, x: 52, y: 104, w: 100, h: 86, kind: "dining" },
      { id: "v2-g3", label: "Switchback Core Stair", dims: "3.4 × 4.0 m", areaSqm: 28, x: 260, y: 104, w: 114, h: 86, kind: "stair" },
      { id: "v2-g4", label: "Sheltered Pergola Deck", dims: "4.2 × 4.0 m", areaSqm: 42, x: 52, y: 196, w: 108, h: 74, kind: "deck" },
      { id: "v2-g5", label: "L-Turn Plunge Pool", dims: "8.4 × 4.0 m", areaSqm: 41, x: 64, y: 248, w: 236, h: 58, kind: "water" },
    ],
    upperRooms: [
      { id: "v2-u1", label: "Cantilevered Brise-Soleil Suite", dims: "4.8 × 5.6 m", areaSqm: 72, x: 260, y: 138, w: 114, h: 128, kind: "suite" },
      { id: "v2-u2", label: "Gallery Library & Void", dims: "7.8 × 4.4 m", areaSqm: 66, x: 52, y: 104, w: 200, h: 82, kind: "living" },
      { id: "v2-u3", label: "Switchback Arrival Bridge", dims: "3.4 × 3.0 m", areaSqm: 22, x: 260, y: 104, w: 114, h: 30, kind: "stair" },
    ],
  },
  "villa-3": {
    unitId: "villa-3",
    plotDims: "31.0 m × 25.2 m",
    groundTotalSqm: 330,
    upperTotalSqm: 215,
    terraceTotalSqm: 164,
    groundRooms: [
      { id: "v3-g1", label: "6.8 m Vaulted Living Hall", dims: "6.4 × 7.6 m", areaSqm: 106, x: 146, y: 104, w: 138, h: 118, kind: "living" },
      { id: "v3-g2", label: "Colonnade Long-Table Dining", dims: "4.6 × 7.6 m", areaSqm: 74, x: 52, y: 104, w: 88, h: 118, kind: "dining" },
      { id: "v3-g3", label: "Steel-Stringer Loft Stair", dims: "3.2 × 7.6 m", areaSqm: 34, x: 290, y: 104, w: 88, h: 118, kind: "stair" },
      { id: "v3-g4", label: "5.5 m Lagoon Teak Pier", dims: "3.2 × 5.8 m", areaSqm: 38, x: 178, y: 230, w: 74, h: 84, kind: "deck" },
      { id: "v3-g5", label: "Flanking Horizon Pools", dims: "11.4 × 4.6 m", areaSqm: 52, x: 56, y: 230, w: 316, h: 74, kind: "water" },
    ],
    upperRooms: [
      { id: "v3-u1", label: "Mezzanine Study Bridge", dims: "9.4 × 3.8 m", areaSqm: 58, x: 158, y: 104, w: 158, h: 72, kind: "living" },
      { id: "v3-u2", label: "Vaulted Loft Primary Suite", dims: "5.0 × 4.8 m", areaSqm: 68, x: 52, y: 104, w: 100, h: 84, kind: "suite" },
      { id: "v3-u3", label: "Double-Height Living Void", dims: "12.0 × 3.6 m", areaSqm: 44, x: 52, y: 194, w: 326, h: 42, kind: "deck" },
    ],
  },
  "villa-4": {
    unitId: "villa-4",
    plotDims: "34.0 m × 23.8 m",
    groundTotalSqm: 340,
    upperTotalSqm: 220,
    terraceTotalSqm: 175,
    groundRooms: [
      { id: "v4-g1", label: "Living Pavilion", dims: "7.8 × 6.8 m", areaSqm: 94, x: 156, y: 104, w: 114, h: 116, kind: "living" },
      { id: "v4-g2", label: "Gallery Dining", dims: "5.4 × 6.8 m", areaSqm: 72, x: 52, y: 104, w: 98, h: 116, kind: "dining" },
      { id: "v4-g3", label: "Travertine Stair", dims: "3.6 × 6.8 m", areaSqm: 38, x: 276, y: 104, w: 98, h: 116, kind: "stair" },
      { id: "v4-g4", label: "Infinity Lap Pool", dims: "10.2 × 3.9 m", areaSqm: 46, x: 56, y: 234, w: 236, h: 68, kind: "water" },
      { id: "v4-g5", label: "Teak Deck", dims: "3.4 × 4.1 m", areaSqm: 32, x: 300, y: 234, w: 74, h: 68, kind: "deck" },
    ],
    upperRooms: [
      { id: "v4-u1", label: "West Lagoon Primary Suite", dims: "7.6 × 5.8 m", areaSqm: 68, x: 52, y: 104, w: 204, h: 112, kind: "suite" },
      { id: "v4-u2", label: "Oculus Mezzanine Gallery", dims: "3.6 × 6.2 m", areaSqm: 44, x: 262, y: 104, w: 112, h: 112, kind: "living" },
      { id: "v4-u3", label: "Wraparound Glass Sunset Deck", dims: "12.0 × 2.1 m", areaSqm: 48, x: 52, y: 222, w: 322, h: 36, kind: "deck" },
    ],
  },
};

export interface ConstructionStage {
  label: string;
  percent: number;
  dateNote: string;
}

export interface VillaConstructionStatus {
  unitId: string;
  overallPercent: number;
  phaseSummary: string;
  lastDispatch: string;
  stages: ConstructionStage[];
}

export const CONSTRUCTION_TRACKER: Record<string, VillaConstructionStatus> = {
  "villa-1": {
    unitId: "villa-1",
    overallPercent: 100,
    phaseSummary: "Completed Showcase · Handed Over",
    lastDispatch: "Final commissioning & marine landscape mature · Plot I",
    stages: [
      { label: "Marine Piling & Seawall", percent: 100, dateNote: "Complete" },
      { label: "Superstructure & Skybridge", percent: 100, dateNote: "Complete" },
      { label: "Low-E Glazing & Bronze", percent: 100, dateNote: "Complete" },
      { label: "Travertine & Teak Fit-Out", percent: 100, dateNote: "Complete" },
    ],
  },
  "villa-2": {
    unitId: "villa-2",
    overallPercent: 100,
    phaseSummary: "Completed Showcase · Handed Over",
    lastDispatch: "Cantilevered brise-soleil & plunge pergola commissioned · Plot II",
    stages: [
      { label: "Marine Piling & Seawall", percent: 100, dateNote: "Complete" },
      { label: "L-Wing Steel Cantilever", percent: 100, dateNote: "Complete" },
      { label: "Cedar Screens & Glazing", percent: 100, dateNote: "Complete" },
      { label: "Conversation Pit & Commissioning", percent: 100, dateNote: "Complete" },
    ],
  },
  "villa-3": {
    unitId: "villa-3",
    overallPercent: 74,
    phaseSummary: "74% Complete · Facade & Pier Glazing Active",
    lastDispatch: "5.5 m jetty pilings cured; bronze mezzanine frames arriving · Nov 2026",
    stages: [
      { label: "Marine Piling & Pier Foundation", percent: 100, dateNote: "Mar 2026" },
      { label: "Mono-Pitch Canopy & Mezzanine", percent: 100, dateNote: "Aug 2026" },
      { label: "Double-Height Bronze & Glass", percent: 68, dateNote: "In Progress" },
      { label: "Acoustic Teak & MEP Fit-Out", percent: 28, dateNote: "Est. Q4 2027" },
    ],
  },
  "villa-4": {
    unitId: "villa-4",
    overallPercent: 68,
    phaseSummary: "68% Complete · Shell Complete, Glazing Underway",
    lastDispatch: "14.2 m oculus slab poured; Roman travertine stair anchor tested · Dec 2026",
    stages: [
      { label: "Peninsula Seawall & Infinity Basin", percent: 100, dateNote: "Apr 2026" },
      { label: "Cantilever Oculus Superstructure", percent: 100, dateNote: "Oct 2026" },
      { label: "Brushed Bronze & Triple Low-E", percent: 54, dateNote: "In Progress" },
      { label: "Custom Millwork & Lighting", percent: 18, dateNote: "Est. Q4 2027" },
    ],
  },
};

export const ENGINEERING_SPECS = [
  {
    metric: "SHGC 0.24",
    title: "Solar-Calibrated Triple Low-E Glazing",
    detail: "Argon-filled 3.40 m acoustic panes block 76% of late-afternoon heat while keeping visible daylight crystal clear.",
  },
  {
    metric: "C50 · 316L",
    title: "Marine Sulfate Concrete & Bronze Hardware",
    detail: "Micro-silica sea-wall footings and brushed 316L marine bronze frames engineered for zero coastal pitting.",
  },
  {
    metric: "18.4 kWp",
    title: "Concealed Solar Array & Rainwater Cistern",
    detail: "Flush rooftop PV panels paired with a 45,000 L sub-plinth filtration cistern feeding landscape irrigation.",
  },
  {
    metric: "MERV-15 · UV",
    title: "Hospital-Grade Air & Mineral Pool Loops",
    detail: "Whisper-quiet enthalpy fresh-air recovery paired with low-chlorine copper-silver mineral pool sanitation.",
  },
] as const;

export const DEVELOPER_TRACK_RECORD = {
  deliveredArea: "1.45M sq. ft.",
  completedProjects: "6 Waterfront Enclaves",
  architecturalLead: "Atelier Nord & Coastal Structural Partners",
  escrowStatus: "100% Ring-Fenced Construction Escrow · Registration #MRN-WP-2027",
  awards: [
    "International Architecture Coastal Honour — Shortlisted",
    "LEED Gold Equivalent Envelope Efficiency Target",
  ],
  legalDocs: [
    { id: "escrow-cert", title: "Escrow & Plot Title Summary", format: "PDF Dossier · 1.2 MB", access: "Open" },
    { id: "mep-spec", title: "316L Marine & Low-E Envelope Schedule", format: "PDF Spec · 2.4 MB", access: "Open" },
    { id: "vip-bim", title: "Private VIP Broker Stack & BIM CAD Pack", format: "Encrypted Archive", access: "VIP" },
  ],
} as const;

export const CLUB_AMENITIES = [
  {
    title: "Deep-Water Resident Marina",
    tag: "4 Private Slips",
    detail: "Allocated 14 m protected mooring beside South Cove with shore power, fresh water hookup, and deckhand concierge.",
  },
  {
    title: "The West Cove Bathhouse",
    tag: "25 m Mineral Pool",
    detail: "Heated basalt saltwater lap pool, Finnish cedar sauna, vitality plunge, and private treatment suite for owners.",
  },
  {
    title: "Acoustic Salon & Wine Cellar",
    tag: "Private Lockers",
    detail: "Sound-isolated listening lounge, resident humidity-controlled cellar lockers, and private sunset chef dining.",
  },
] as const;

export const COASTAL_INSIGHTS = [
  {
    tag: "Solar Microclimate",
    title: "Why West-Azimuth Peninsulas Hold Value",
    summary: "Plots between 242° and 288° W capture year-round evening water reflections while cantilevered 2.1 m soffits block zenith summer glare.",
  },
  {
    tag: "Material Longevity",
    title: "Roman Travertine vs. Cast Coastal Stone",
    summary: "Honed open-pore travertine patinates gracefully under salt air and stays cool underfoot around infinity water edges without slippery gloss.",
  },
  {
    tag: "Low-Density Supply",
    title: "Four Freehold Residences on an 810 m² Avg. Footprint",
    summary: "Restricting the entire headland tip to four detached pavilions preserves permanent horizon sightlines and acoustic privacy.",
  },
] as const;
