import {
  CONSTRUCTION_TRACKER,
  DEVELOPER_TRACK_RECORD,
  formatGuidePrice,
  getVillaArchitectureConfig,
  ROOM_WALKTHROUGH,
  TIMBER_FINISHES,
  VILLA_FLOOR_PLANS,
  WALL_FINISHES,
  type CurrencyCode,
  type VillaUnit,
} from "@/data/properties";

function escapePdfText(input: string): string {
  // Normalize non-WinAnsi glyphs to crisp ASCII equivalents for standard Type1 Helvetica
  const normalized = input
    .replace(/·/g, "-")
    .replace(/°/g, " deg")
    .replace(/—/g, "--")
    .replace(/–/g, "-")
    .replace(/²/g, "2")
    .replace(/€/g, "EUR ")
    .replace(/[^\x20-\x7E]/g, " ");
  return normalized
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function buildTextOps(
  x: number,
  y: number,
  size: number,
  text: string,
  bold = false,
): string {
  const font = bold ? "/F2" : "/F1";
  return `BT ${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfText(text)}) Tj ET`;
}

function createSinglePagePdfBytes(contentStream: string): Uint8Array {
  const encoder = new TextEncoder();
  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${encoder.encode(contentStream).length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  let body = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(encoder.encode(body).length);
    body += obj;
  }

  const xrefOffset = encoder.encode(body).length;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return encoder.encode(body + xref + trailer);
}

export function downloadVillaBrochurePdf(options: {
  unit: VillaUnit;
  currency: CurrencyCode;
  wallFinishId: string;
  timberFinishId: string;
  vipMode?: boolean;
}) {
  const { unit, currency, wallFinishId, timberFinishId, vipMode = false } = options;
  const arch = getVillaArchitectureConfig(unit.id);
  const floorPlan = VILLA_FLOOR_PLANS[unit.id] ?? VILLA_FLOOR_PLANS["villa-4"];
  const buildStatus = CONSTRUCTION_TRACKER[unit.id] ?? CONSTRUCTION_TRACKER["villa-4"];
  const wall =
    WALL_FINISHES.find((w) => w.id === wallFinishId) ?? WALL_FINISHES[0];
  const timber =
    TIMBER_FINISHES.find((t) => t.id === timberFinishId) ?? TIMBER_FINISHES[0];

  const guidePrice =
    unit.status === "Available"
      ? `${formatGuidePrice(unit.priceUsd, currency)} (Illustrative)`
      : `${unit.status} (Est. ${formatGuidePrice(unit.priceUsd, currency)})`;

  const ops: string[] = [];

  // Header band
  ops.push("0.086 0.090 0.102 rg 0 742 595 100 re f");
  ops.push("0.957 0.941 0.910 rg");
  ops.push(buildTextOps(42, 800, 20, "MAREN - LAGOON RESIDENCES", true));
  ops.push("0.878 0.576 0.220 rg");
  ops.push(
    buildTextOps(
      42,
      776,
      11,
      `${unit.name} Architectural Dossier & Floor Plan Schematic (${arch.architecturalSubtitle})`,
      true,
    ),
  );
  ops.push("0.722 0.698 0.651 rg");
  ops.push(
    buildTextOps(
      42,
      758,
      9,
      "West Peninsula - Coastal Lagoon | Illustrative Architectural Brochure",
    ),
  );

  // Key specifications grid
  ops.push("0.086 0.090 0.102 rg");
  ops.push(buildTextOps(42, 710, 12, "RESIDENCE SPECIFICATIONS", true));
  ops.push("0.82 0.80 0.76 RG 0.8 w 42 702 m 553 702 l S");

  const specs: Array<[string, string]> = [
    ["Residence & Orientation", `${unit.name} (${unit.orientation})`],
    ["Availability & Guide Price", guidePrice],
    ["Plot / Built Area", `${unit.plotSqm} m2 Plot / ${unit.builtSqm} m2 Built (${floorPlan.groundTotalSqm}m2 Ground + ${floorPlan.upperTotalSqm}m2 Upper)`],
    ["Waterfront & Suites", `${unit.frontageM} m Lagoon Frontage | ${unit.bedrooms} Suites`],
    ["Selected Exterior Envelope", `${wall.name} + ${timber.name}`],
    ["Build Progress & Handover", `${buildStatus.overallPercent}% Complete | ${unit.handoverQuarter}`],
  ];

  specs.forEach(([label, value], i) => {
    const y = 682 - i * 19;
    ops.push("0.294 0.290 0.275 rg");
    ops.push(buildTextOps(42, y, 9.5, label, true));
    ops.push("0.086 0.090 0.102 rg");
    ops.push(buildTextOps(215, y, 9.5, value));
  });

  // Architectural floor plan schematic box
  ops.push("0.086 0.090 0.102 rg");
  ops.push(
    buildTextOps(42, 545, 12, "ARCHITECTURAL FLOOR PLAN SCHEMATIC (GROUND & POOL DECK)", true),
  );
  ops.push("0.918 0.894 0.847 rg 42 325 511 205 re f");
  ops.push("0.086 0.090 0.102 RG 1 w 42 325 511 205 re S");

  // Lagoon water strip (west/left side)
  ops.push("0.137 0.263 0.341 rg 52 335 92 185 re f");
  ops.push("0.957 0.941 0.910 rg");
  ops.push(buildTextOps(68, 430, 8.5, "WEST LAGOON", true));
  ops.push(buildTextOps(68, 416, 8, `${unit.azimuthDeg} deg Sun`));

  // Infinity pool & travertine terrace
  ops.push("0.220 0.435 0.561 rg 152 360 72 135 re f");
  ops.push("0.957 0.941 0.910 rg");
  ops.push(buildTextOps(161, 424, 7.5, "INFINITY POOL", true));

  // Main living pavilion + dining + stairs + courtyard
  ops.push("0.96 0.95 0.93 rg 234 345 148 165 re f");
  ops.push("0.086 0.090 0.102 RG 1.2 w 234 345 148 165 re S");
  ops.push("0.086 0.090 0.102 rg");
  ops.push(buildTextOps(248, 476, 9, "LIVING PAVILION", true));
  ops.push(buildTextOps(248, 463, 8, "6.4m Double Height (94 m2)"));
  ops.push(buildTextOps(248, 396, 9, "DINING & GALLEY", true));
  ops.push(buildTextOps(248, 383, 8, "Recessed Bronze Glazing"));

  // Floating stair core + Upper suite footprint
  ops.push("0.878 0.576 0.220 rg 394 420 144 90 re f");
  ops.push("0.086 0.090 0.102 RG 1 w 394 420 144 90 re S");
  ops.push("0.086 0.090 0.102 rg");
  ops.push(buildTextOps(406, 474, 8.5, "PRIMARY LAGOON SUITE", true));
  ops.push(buildTextOps(406, 460, 7.5, "Upper Level 68 m2 + Teak Balcony"));

  ops.push("0.96 0.95 0.93 rg 394 345 144 66 re f");
  ops.push("0.086 0.090 0.102 RG 1 w 394 345 144 66 re S");
  ops.push("0.086 0.090 0.102 rg");
  ops.push(buildTextOps(406, 384, 8.5, "FLOATING STAIR GALLERY", true));
  ops.push(buildTextOps(406, 370, 7.5, "12 Travertine Treads | Oculus"));

  // Interior Spatial Schedule
  ops.push("0.086 0.090 0.102 rg");
  ops.push(buildTextOps(42, 292, 12, "INTERIOR WALKTHROUGH & ROOM SCHEDULE", true));
  ops.push("0.82 0.80 0.76 RG 0.8 w 42 284 m 553 284 l S");

  ROOM_WALKTHROUGH.forEach((room, i) => {
    const y = 264 - i * 38;
    ops.push("0.086 0.090 0.102 rg");
    ops.push(buildTextOps(42, y, 10, `${room.title}  (${room.level} | ${room.area})`, true));
    ops.push("0.294 0.290 0.275 rg");
    ops.push(buildTextOps(42, y - 14, 8.5, room.daylightNote));
  });

  // Measured rooms summary from floorplan spec + Architectural Hotspots
  ops.push("0.086 0.090 0.102 rg");
  ops.push(
    buildTextOps(
      42,
      148,
      11,
      vipMode ? "VIP PRIVATE DOSSIER: ESCROW, MILESTONES & DETAILS" : "STRUCTURAL DETAILS & DIMENSIONS",
      true,
    ),
  );
  ops.push("0.82 0.80 0.76 RG 0.8 w 42 141 m 553 141 l S");
  arch.hotspots.slice(0, 3).forEach((spot, i) => {
    const y = 124 - i * 16;
    ops.push("0.086 0.090 0.102 rg");
    ops.push(buildTextOps(42, y, 8.5, `${spot.label}: ${spot.dimensions} (${spot.material})`));
  });
  if (vipMode) {
    ops.push("0.722 0.420 0.106 rg");
    ops.push(buildTextOps(42, 74, 8.5, `Escrow: ${DEVELOPER_TRACK_RECORD.escrowStatus}`, true));
    ops.push(buildTextOps(42, 58, 8.5, `Live Status: ${buildStatus.lastDispatch}`));
  }

  // Footer
  ops.push("0.45 0.44 0.42 rg");
  ops.push(
    buildTextOps(
      42,
      36,
      8,
      vipMode
        ? "MAREN Lagoon Residences - Confidential VIP Dossier (SHGC 0.24 Triple Low-E / C50 Marine Spec)."
        : "MAREN Lagoon Residences - Illustrative brochure generated dynamically for private viewing inquiries.",
    ),
  );

  const bytes = createSinglePagePdfBytes(ops.join("\n"));
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: "application/pdf",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `MAREN-${unit.name.replace(/\s+/g, "-")}${vipMode ? "-VIP-Dossier" : "-Brochure"}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

