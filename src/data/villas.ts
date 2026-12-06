export type VillaVideoTabId = "arrival" | "aperture" | "interior";

export interface VillaMediaScene {
  id: VillaVideoTabId;
  label: "Arrival" | "Aperture" | "Interior";
  videoUrl: string;
  posterUrl: string;
  fallbackPosterUrl: string;
  title: string;
  description: string;
  alt: string;
}

export interface VillaMediaEntry {
  id: "villa-1" | "villa-2" | "villa-3" | "villa-4";
  unitNumber: 1 | 2 | 3 | 4;
  name: string;
  orientationLabel: string;
  facingLabel: string;
  sizeLabel: string;
  shortDescription: string;
  scenes: [VillaMediaScene, VillaMediaScene, VillaMediaScene];
}

function buildVillaMediaEntry(config: {
  id: VillaMediaEntry["id"];
  unitNumber: VillaMediaEntry["unitNumber"];
  name: string;
  orientationLabel: string;
  facingLabel: string;
  sizeLabel: string;
  shortDescription: string;
  arrival: Omit<
    VillaMediaScene,
    "id" | "label" | "videoUrl" | "posterUrl" | "fallbackPosterUrl"
  >;
  aperture: Omit<
    VillaMediaScene,
    "id" | "label" | "videoUrl" | "posterUrl" | "fallbackPosterUrl"
  >;
  interior: Omit<
    VillaMediaScene,
    "id" | "label" | "videoUrl" | "posterUrl" | "fallbackPosterUrl"
  >;
}): VillaMediaEntry {
  const n = config.unitNumber;
  return {
    id: config.id,
    unitNumber: n,
    name: config.name,
    orientationLabel: config.orientationLabel,
    facingLabel: config.facingLabel,
    sizeLabel: config.sizeLabel,
    shortDescription: config.shortDescription,
    scenes: [
      {
        id: "arrival",
        label: "Arrival",
        videoUrl: `/video/villa-${n}-exterior.mp4`,
        posterUrl: `/images/villa-${n}-exterior.png`,
        fallbackPosterUrl: "/images/exterior-golden-hour.webp",
        ...config.arrival,
      },
      {
        id: "aperture",
        label: "Aperture",
        videoUrl: `/video/villa-${n}-detail.mp4`,
        posterUrl: `/images/villa-${n}-detail.png`,
        fallbackPosterUrl: "/images/balcony-window-detail.webp",
        ...config.aperture,
      },
      {
        id: "interior",
        label: "Interior",
        videoUrl: `/video/villa-${n}-interior.mp4`,
        posterUrl: `/images/villa-${n}-interior.png`,
        fallbackPosterUrl: "/images/living-room-interior.webp",
        ...config.interior,
      },
    ],
  };
}

export const VILLA_MEDIA_ENTRIES: VillaMediaEntry[] = [
  buildVillaMediaEntry({
    id: "villa-1",
    unitNumber: 1,
    name: "Villa I",
    orientationLabel: "West-facing · 268°",
    facingLabel: "West-facing",
    sizeLabel: "525 m² built · 760 m² plot",
    shortDescription:
      "Symmetrical twin courtyard pavilions separated by a central reflecting canal, stepping stone pads, and an upper glazed skybridge.",
    arrival: {
      title: "Twin Courtyard Lagoon Arrival",
      description:
        "Dual honed-travertine volumes frame a reflective central water spine and open-air staircase beneath twin teal-lit pergolas.",
      alt: "Villa I exterior twilight view showing symmetrical twin courtyard pavilions and stepping stones over a central water canal",
    },
    aperture: {
      title: "Skybridge Terrace & Bronze Balustrade",
      description:
        "Cantilevered oiled-teak upper deck with flush bronze glass rails and slatted privacy screening overlooking calm dusk tide.",
      alt: "Villa I upper cantilevered balcony terrace detail with glass guardrail and timber ceiling soffit",
    },
    interior: {
      title: "Double-Height Living & Banquet Gallery",
      description:
        "Six-meter timber soffit pairing sunken stone hearth seating in the East pavilion with an eight-seat banquet dining wing.",
      alt: "Villa I double-height living room interior with linen sectional, floating travertine stair treads, and sunset ocean view",
    },
  }),
  buildVillaMediaEntry({
    id: "villa-2",
    unitNumber: 2,
    name: "Villa II",
    orientationLabel: "South-West · 242°",
    facingLabel: "South-West",
    sizeLabel: "525 m² built · 760 m² plot",
    shortDescription:
      "Cantilevered L-wing sanctuary poised on slender steel pilotis above an L-shaped plunge pool, louvered cedar deck, and sunken pit.",
    arrival: {
      title: "Cantilevered L-Wing Plunge Sanctuary",
      description:
        "An elevated master volume extends gracefully over still plunge water on slim pilotis, sheltering a cedar-louvered poolside lounge.",
      alt: "Villa II cantilevered L-wing residence with steel pilotis over a plunge pool at dusk",
    },
    aperture: {
      title: "14-Fin Cedar Brise-Soleil Screen",
      description:
        "Vertical oiled Burma teak fins rhythmically filter low southwest twilight across the projecting bedroom corner glazing.",
      alt: "Villa II vertical cedar brise-soleil slats filtering western sunlight across the cantilevered suite window",
    },
    interior: {
      title: "Sunken Conversation Pit & Switchback Core",
      description:
        "Stepped-down honed stone hearth pit wrapped in oak peninsula cabinetry beside an L-turn monolithic stair core.",
      alt: "Villa II sunken living conversation pit and open kitchen island overlooking the shaded terrace",
    },
  }),
  buildVillaMediaEntry({
    id: "villa-3",
    unitNumber: 3,
    name: "Villa III",
    orientationLabel: "West-facing · 272°",
    facingLabel: "West-facing",
    sizeLabel: "545 m² built · 780 m² plot",
    shortDescription:
      "Soaring mono-pitch roof with exposed timber rafters, double-height lagoon glass, 5.5 m teak pier jetty, and mezzanine loft.",
    arrival: {
      title: "Vaulted Roofline & 5.5 m Lagoon Pier",
      description:
        "Upward-angled cedar canopy lifts toward the horizon above a projecting teak pier and floating twilight daybeds.",
      alt: "Villa III mono-pitch vaulted roofline and extending teak pier over evening lagoon water",
    },
    aperture: {
      title: "6 m Double-Height Colonnade & Clerestory",
      description:
        "Full-height slender structural mullions frame an open pivot entrance and mezzanine axis overlooking the jetty.",
      alt: "Villa III double-height glazed colonnade and central bronze clerestory aperture",
    },
    interior: {
      title: "Mezzanine Study Bridge & Steel-Stringer Stair",
      description:
        "Overhanging timber-screened loft suite suspended above the vaulted living hall and open-riser blackened steel stairs.",
      alt: "Villa III double-height hall with cantilevered study mezzanine and open-riser staircase",
    },
  }),
  buildVillaMediaEntry({
    id: "villa-4",
    unitNumber: 4,
    name: "Villa IV",
    orientationLabel: "North-West · 288°",
    facingLabel: "North-West",
    sizeLabel: "560 m² built · 810 m² plot",
    shortDescription:
      "End-peninsula flagship anchored by a 14.2 m roof oculus canopy, flush 3.40 m bronze window box, and golden-hour water terrace.",
    arrival: {
      title: "End-Peninsula Flagship Arrival",
      description:
        "Anchored at the quietest water tip with an unobstructed north-west sunset axis, infinity stone lip, and dual sun loungers.",
      alt: "Villa IV coastal peninsula residence with infinity pool and warm dusk interior glow",
    },
    aperture: {
      title: "3.40 m × 2.15 m Recessed Bronze Aperture",
      description:
        "Signature cantilevered bronze window casing set into honed travertine walls to channel warm low sun deep indoors.",
      alt: "Villa IV cantilevered bronze window aperture and teak balcony detail at sunset",
    },
    interior: {
      title: "Travertine Floating Stair & Living Hall",
      description:
        "Monolithic kitchen bar, double-height lagoon sliders, and twelve under-lit travertine treads rising beneath the roof oculus.",
      alt: "Villa IV sunlit travertine living pavilion with floating staircase and kitchen island",
    },
  }),
];

export function getVillaMediaEntry(unitId: string): VillaMediaEntry {
  return (
    VILLA_MEDIA_ENTRIES.find((entry) => entry.id === unitId) ??
    VILLA_MEDIA_ENTRIES[0]
  );
}

