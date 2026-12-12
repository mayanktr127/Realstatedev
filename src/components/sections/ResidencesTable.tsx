"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calculator,
  Check,
  Columns3,
  Compass,
  Download,
  HardHat,
  Layers,
  MapPin,
  MessageSquare,
  RotateCcw,
  Search,
  Sun,
  X,
} from "lucide-react";
import {
  CONSTRUCTION_TRACKER,
  CURRENCY_CONFIG,
  formatGuidePrice,
  VILLA_UNITS,
  type CurrencyCode,
  type VillaStatus,
  type VillaUnit,
} from "@/data/properties";
import { buildExplorerHref } from "@/components/ResidenceConfigProvider";
import { downloadVillaBrochurePdf } from "@/lib/brochurePdf";
import { FloorPlanViewer } from "@/components/FloorPlanViewer";

interface ResidencesTableProps {
  selectedUnitId: string;
  wallFinishId: string;
  timberFinishId: string;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onSelectUnit: (unitId: string) => void;
  onBookUnit: (unitId: string) => void;
}

type StatusFilter = "All" | VillaStatus;
type PriceBand = "all" | "under-145" | "145-plus";

const PLOT_COORDS: Record<
  string,
  { x: number; y: number; rot: number; shortLabel: string }
> = {
  "villa-1": { x: 255, y: 278, rot: -12, shortLabel: "Plot I" },
  "villa-2": { x: 248, y: 205, rot: -24, shortLabel: "Plot II" },
  "villa-3": { x: 280, y: 132, rot: -6, shortLabel: "Plot III" },
  "villa-4": { x: 356, y: 76, rot: 14, shortLabel: "Plot IV" },
};

function getStatusBadgeClasses(status: VillaStatus) {
  if (status === "Available") {
    return "border-[#E09338] bg-[#E09338]/15 text-[#F6BA6F]";
  }
  if (status === "Reserved") {
    return "border-[#8FAAC8]/45 bg-[#234357]/35 text-[#BFD4E8]";
  }
  return "border-white/15 bg-white/5 text-[#B8B2A6]";
}

function getPlotPinColor(status: VillaStatus, isSelected: boolean) {
  if (isSelected) return "#E09338";
  if (status === "Available") return "#F6BA6F";
  if (status === "Reserved") return "#8FAAC8";
  return "#8D887D";
}

function formatTablePrice(unit: VillaUnit, currency: CurrencyCode) {
  const formatted = formatGuidePrice(unit.priceUsd, currency);
  if (unit.status === "Available") {
    return `${formatted} (Illustrative)`;
  }
  return `${unit.status} · Est. ${formatted}`;
}

export function ResidencesTable({
  selectedUnitId,
  wallFinishId,
  timberFinishId,
  currency,
  onChangeCurrency,
  onSelectUnit,
  onBookUnit,
}: ResidencesTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [priceBand, setPriceBand] = useState<PriceBand>("all");
  const [bedroomFilter, setBedroomFilter] = useState<string>("all");

  // Interactive Comparison & Floorplan modals
  const [compareIds, setCompareIds] = useState<string[]>(["villa-3", "villa-4"]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [floorPlanOpen, setFloorPlanOpen] = useState(false);

  // Payment Milestone & Mortgage/Yield Calculator state
  const [calcTab, setCalcTab] = useState<"milestones" | "mortgage">("milestones");
  const [bookingPct, setBookingPct] = useState(20);
  const [constructionPct, setConstructionPct] = useState(50);
  const [downPaymentPct, setDownPaymentPct] = useState(35);
  const [interestRatePct, setInterestRatePct] = useState(4.75);
  const [termYears, setTermYears] = useState(20);
  const [grossYieldPct, setGrossYieldPct] = useState(6.8);

  const toggleCompareId = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handoverPct = Math.max(0, 100 - bookingPct - constructionPct);

  const bedroomOptions = useMemo(
    () => Array.from(new Set(VILLA_UNITS.map((u) => u.bedrooms))).sort(),
    [],
  );

  const selectedUnit = useMemo(
    () => VILLA_UNITS.find((u) => u.id === selectedUnitId) ?? VILLA_UNITS[3],
    [selectedUnitId],
  );

  const filteredUnits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VILLA_UNITS.filter((unit) => {
      if (statusFilter !== "All" && unit.status !== statusFilter) return false;
      if (bedroomFilter !== "all" && unit.bedrooms !== Number(bedroomFilter)) {
        return false;
      }
      if (priceBand === "under-145" && unit.priceUsd >= 1_450_000) {
        return false;
      }
      if (priceBand === "145-plus" && unit.priceUsd < 1_450_000) {
        return false;
      }
      if (q) {
        const haystack = `${unit.name} ${unit.orientation} ${unit.summary} ${unit.status}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, statusFilter, priceBand, bedroomFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "All" ||
    priceBand !== "all" ||
    bedroomFilter !== "all";

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setPriceBand("all");
    setBedroomFilter("all");
  };

  const thresholdLabel = formatGuidePrice(1_450_000, currency, true);

  return (
    <section
      id="residences"
      className="border-t border-[var(--hairline-light)] bg-[var(--surface-band)] py-20 text-[var(--ink-light)] md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        {/* Header + Currency Toggle */}
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--hairline-light)] pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-[1.12] tracking-[-0.02em] sm:text-5xl">
              Four Lagoon Plots, One Architectural Plan
            </h2>
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--ink-light-muted)]">
              Compare availability, switch display currencies, explore each waterfront plot on the peninsula masterplan, or jump straight into the 3D daylight explorer.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 md:items-end">
            <span className="font-mono-tabular text-xs text-[var(--ink-light-muted)]">
              Display Currency (Illustrative)
            </span>
            <div
              role="group"
              aria-label="Select guide price currency"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] p-1"
            >
              {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => {
                const active = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeCurrency(code)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[var(--sun-amber-bright)] text-[#16171A]"
                        : "text-[#EAE4D8]/80 hover:text-white"
                    }`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Peninsula Lagoon Plot Map + Selected Plot Card */}
        <div className="mt-10 grid gap-6 rounded-2xl border border-[var(--hairline-light)] bg-[var(--surface-band-raised)]/65 p-5 sm:p-7 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#EAE4D8]">
                <MapPin
                  className="h-3.5 w-3.5 text-[var(--sun-amber-bright)]"
                  aria-hidden="true"
                />
                <span>Interactive West Peninsula Plot Map</span>
              </div>
              <span className="font-mono-tabular inline-flex items-center gap-1.5 text-xs text-[var(--ink-light-muted)]">
                <Sun
                  className="h-3.5 w-3.5 text-[var(--sun-amber-bright)]"
                  aria-hidden="true"
                />
                <span>Click any plot to inspect</span>
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0E1821]">
              <svg
                viewBox="0 0 560 340"
                role="img"
                aria-label="Interactive coastal peninsula masterplan showing Villas I through IV facing western lagoon sunset"
                className="h-auto w-full select-none"
              >
                <defs>
                  <linearGradient id="lagoonGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#142C3D" />
                    <stop offset="100%" stopColor="#0C1722" />
                  </linearGradient>
                  <linearGradient id="peninsulaSand" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#2A2620" />
                    <stop offset="100%" stopColor="#1D1B17" />
                  </linearGradient>
                  <radialGradient id="sunsetGlow" cx="14%" cy="38%" r="48%">
                    <stop offset="0%" stopColor="#E09338" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#E09338" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Lagoon Water Background & Sunset Glow */}
                <rect width="560" height="340" fill="url(#lagoonGrad)" />
                <rect width="560" height="340" fill="url(#sunsetGlow)" />

                {/* Multi-Level Bathymetry Isolines (-1m, -3m, -5m) */}
                <path
                  d="M 190 340 C 165 250, 178 135, 290 52 C 345 12, 435 16, 560 36"
                  fill="none"
                  stroke="#8FAAC8"
                  strokeOpacity="0.18"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <path
                  d="M 155 340 C 128 242, 146 116, 268 34 C 330 -6, 440 -2, 560 18"
                  fill="none"
                  stroke="#8FAAC8"
                  strokeOpacity="0.12"
                  strokeWidth="0.9"
                />
                <path
                  d="M 118 340 C 90 232, 114 96, 240 16"
                  fill="none"
                  stroke="#67E8F9"
                  strokeOpacity="0.09"
                  strokeWidth="0.8"
                  strokeDasharray="2 5"
                />

                {/* Sunset Horizon & Bathymetry Labels */}
                <text
                  x="26"
                  y="36"
                  fill="#F6BA6F"
                  fontSize="10"
                  fontFamily="monospace"
                  opacity="0.85"
                >
                  WNW 288° SUNSET
                </text>
                <text
                  x="130"
                  y="74"
                  fill="#8FAAC8"
                  fontSize="8.5"
                  fontFamily="monospace"
                  opacity="0.55"
                >
                  -3.0M LAGOON
                </text>
                <text
                  x="26"
                  y="305"
                  fill="#BFD4E8"
                  fontSize="10"
                  fontFamily="monospace"
                  opacity="0.7"
                >
                  SW 242° LAGOON CHANNEL
                </text>

                {/* Peninsula Shoreline Landmass */}
                <path
                  d="M 218 340 C 194 252, 206 155, 295 82 C 348 38, 445 38, 560 64 L 560 340 Z"
                  fill="url(#peninsulaSand)"
                  stroke="#EAE4D8"
                  strokeOpacity="0.25"
                  strokeWidth="1.5"
                />

                {/* Raised Peninsula Elevation Contours (+2m, +4m, +6m) */}
                <path
                  d="M 272 340 C 254 256, 266 168, 344 102 C 396 58, 476 62, 560 88"
                  fill="none"
                  stroke="#E09338"
                  strokeOpacity="0.18"
                  strokeWidth="0.9"
                />
                <path
                  d="M 332 340 C 322 262, 336 194, 408 134 C 454 96, 508 102, 560 120"
                  fill="none"
                  stroke="#E09338"
                  strokeOpacity="0.13"
                  strokeWidth="0.8"
                  strokeDasharray="3 4"
                />
                <path
                  d="M 398 340 C 392 276, 408 218, 468 172 C 498 148, 530 152, 560 162"
                  fill="none"
                  stroke="#EAE4D8"
                  strokeOpacity="0.1"
                  strokeWidth="0.8"
                />
                <text
                  x="448"
                  y="214"
                  fill="#E09338"
                  fontSize="8.5"
                  fontFamily="monospace"
                  opacity="0.55"
                >
                  +4.0M RIDGE
                </text>

                {/* Private Access Spine & Jetty */}
                <path
                  d="M 326 340 C 314 256, 326 176, 404 114 C 446 82, 498 84, 544 96"
                  fill="none"
                  stroke="#EAE4D8"
                  strokeOpacity="0.18"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <line
                  x1="210"
                  y1="308"
                  x2="132"
                  y2="318"
                  stroke="#865736"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <text
                  x="80"
                  y="322"
                  fill="#B8B2A6"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  JETTY
                </text>

                {/* Villa Plots I–IV */}
                {VILLA_UNITS.map((unit) => {
                  const pos = PLOT_COORDS[unit.id] ?? {
                    x: 300,
                    y: 200,
                    rot: 0,
                    shortLabel: unit.name,
                  };
                  const isSelected = unit.id === selectedUnit.id;
                  const pinColor = getPlotPinColor(unit.status, isSelected);
                  // Azimuth ray pointing west/northwest into lagoon
                  const angleRad = ((unit.azimuthDeg - 90) * Math.PI) / 180;
                  const rayX = pos.x - Math.sin(angleRad) * 90;
                  const rayY = pos.y - Math.cos(angleRad) * 90;

                  return (
                    <g
                      key={unit.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${unit.name} (${unit.status})`}
                      aria-pressed={isSelected}
                      onClick={() => onSelectUnit(unit.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectUnit(unit.id);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      {isSelected && (
                        <>
                          <circle
                            key={`pulse-${selectedUnit.id}`}
                            cx={pos.x}
                            cy={pos.y}
                            r="12"
                            fill="none"
                            stroke="#E09338"
                            className="topo-ripple-ring pointer-events-none"
                          />
                          <line
                            x1={pos.x}
                            y1={pos.y}
                            x2={rayX}
                            y2={rayY}
                            stroke="#E09338"
                            strokeWidth="1.5"
                            strokeDasharray="4 4"
                            opacity="0.85"
                          />
                        </>
                      )}

                      <g
                        transform={`translate(${pos.x}, ${pos.y}) rotate(${pos.rot})`}
                      >
                        {/* Plot Boundary */}
                        <rect
                          x="-24"
                          y="-16"
                          width="52"
                          height="34"
                          rx="4"
                          fill={isSelected ? "#2C2418" : "#25262B"}
                          stroke={pinColor}
                          strokeWidth={isSelected ? 2 : 1.2}
                        />
                        {/* Pool Facing Water */}
                        <rect
                          x="-21"
                          y="-11"
                          width="12"
                          height="24"
                          rx="2"
                          fill="#2D5E78"
                        />
                        {/* Architectural Pavilion Roof */}
                        <rect
                          x="-6"
                          y="-12"
                          width="30"
                          height="26"
                          rx="2"
                          fill={isSelected ? "#E09338" : "#EAE4D8"}
                          fillOpacity={isSelected ? 0.92 : 0.72}
                        />
                      </g>

                      {/* Plot Name Badge */}
                      <text
                        x={pos.x + 36}
                        y={pos.y + 4}
                        fill={isSelected ? "#F6BA6F" : "#F4F0E8"}
                        fontSize="11"
                        fontWeight={isSelected ? "700" : "500"}
                        fontFamily="sans-serif"
                      >
                        {unit.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Selected Plot Details Card */}
          <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#16171A]/75 p-5 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${getStatusBadgeClasses(
                    selectedUnit.status,
                  )}`}
                >
                  {selectedUnit.status}
                </span>
                <span className="font-mono-tabular text-xs text-[var(--sun-amber-bright)]">
                  {selectedUnit.orientation}
                </span>
              </div>

              <h3 className="font-display mt-4 text-2xl text-[#F4F0E8] sm:text-3xl">
                {selectedUnit.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B8B2A6]">
                {selectedUnit.summary}
              </p>

              <dl className="mt-5 grid grid-cols-2 gap-3 border-y border-white/10 py-4 text-xs">
                <div>
                  <dt className="text-[#B8B2A6]">Plot / Built Area</dt>
                  <dd className="font-mono-tabular mt-1 font-medium text-[#F4F0E8]">
                    {selectedUnit.plotSqm} m² / {selectedUnit.builtSqm} m²
                  </dd>
                </div>
                <div>
                  <dt className="text-[#B8B2A6]">Waterfront &amp; Suites</dt>
                  <dd className="font-mono-tabular mt-1 font-medium text-[#F4F0E8]">
                    {selectedUnit.frontageM} m · {selectedUnit.bedrooms} Suites
                  </dd>
                </div>
                <div>
                  <dt className="text-[#B8B2A6]">Guide Value ({currency})</dt>
                  <dd className="font-mono-tabular mt-1 font-medium text-[#F6BA6F]">
                    {formatGuidePrice(selectedUnit.priceUsd, currency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#B8B2A6]">Delivery Status</dt>
                  <dd className="font-mono-tabular mt-1 font-medium text-[#F4F0E8]">
                    {selectedUnit.handoverQuarter}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href={buildExplorerHref({
                  unitId: selectedUnit.id,
                  wallFinishId,
                  timberFinishId,
                })}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sun-amber-bright)] px-4 py-2 text-xs font-medium text-[#16171A] transition-transform active:scale-[0.98]"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inspect in 3D</span>
              </Link>
              <button
                type="button"
                onClick={() => setFloorPlanOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-[#F4F0E8] transition-colors hover:border-[#E09338]"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>2D Floor Plan</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadVillaBrochurePdf({
                    unit: selectedUnit,
                    currency,
                    wallFinishId,
                    timberFinishId,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-[#F4F0E8] transition-colors hover:border-[#E09338]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PDF Brochure</span>
              </button>
              <button
                type="button"
                onClick={() => onBookUnit(selectedUnit.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-[#F4F0E8] transition-colors hover:border-[#E09338]"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inquire</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Search & Filter Controls */}
        <div className="mt-8 flex flex-col gap-4 rounded-xl border border-[var(--hairline-light)] bg-white/[0.03] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <label className="relative min-w-[210px] flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#B8B2A6]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search villa, orientation, feature..."
                aria-label="Filter residences by keyword"
                className="w-full rounded-full border border-white/15 bg-[#16171A]/75 py-1.5 pr-3 pl-9 text-xs text-[#F4F0E8] placeholder:text-[#B8B2A6]/70 focus:border-[#E09338] focus:outline-none"
              />
            </label>

            {/* Availability Status Pills */}
            <div
              role="group"
              aria-label="Filter by availability status"
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-white/15 bg-[#16171A]/75 p-1"
            >
              {(["All", "Available", "Reserved", "Sold"] as StatusFilter[]).map(
                (status) => {
                  const active = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatusFilter(status)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        active
                          ? "bg-[#F4F0E8] text-[#16171A]"
                          : "text-[#EAE4D8]/80 hover:text-white"
                      }`}
                    >
                      {status}
                    </button>
                  );
                },
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by bedrooms"
              value={bedroomFilter}
              onChange={(e) => setBedroomFilter(e.target.value)}
              className="rounded-full border border-white/15 bg-[#16171A]/85 px-3 py-1.5 text-xs text-[#F4F0E8] focus:border-[#E09338] focus:outline-none"
            >
              <option value="all">All Suites</option>
              {bedroomOptions.map((count) => (
                <option key={count} value={String(count)}>
                  {count} Suites
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by guide price range"
              value={priceBand}
              onChange={(e) => setPriceBand(e.target.value as PriceBand)}
              className="rounded-full border border-white/15 bg-[#16171A]/85 px-3 py-1.5 text-xs text-[#F4F0E8] focus:border-[#E09338] focus:outline-none"
            >
              <option value="all">All Guide Values</option>
              <option value="under-145">Under {thresholdLabel}</option>
              <option value="145-plus">{thresholdLabel} and above</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-full border border-[#E09338]/50 px-3 py-1.5 text-xs font-medium text-[#F6BA6F] transition-colors hover:bg-[#E09338]/15"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E09338]/55 bg-[#E09338]/12 px-3.5 py-1.5 text-xs font-medium text-[#F6BA6F] transition-colors hover:bg-[#E09338]/22"
            >
              <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Compare ({Math.max(compareIds.length, 2)})</span>
            </button>

            <span className="font-mono-tabular text-xs text-[var(--ink-light-muted)]">
              {filteredUnits.length} / {VILLA_UNITS.length} shown
            </span>
          </div>
        </div>

        {/* Inventory Schedule Table */}
        <div className="mt-6 overflow-x-auto">
          {filteredUnits.length === 0 ? (
            <div className="rounded-xl border border-[var(--hairline-light)] bg-white/[0.02] px-6 py-12 text-center">
              <p className="font-display text-xl text-[#F4F0E8]">
                No residences match the selected filters
              </p>
              <p className="mt-2 text-xs text-[var(--ink-light-muted)]">
                Clear the availability, bedroom, or guide price filters to compare all four lagoon plots.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--sun-amber-bright)] px-4 py-2 text-xs font-medium text-[#16171A]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show All Residences</span>
              </button>
            </div>
          ) : (
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--hairline-light)] text-xs font-medium text-[var(--ink-light-muted)]">
                  <th scope="col" className="py-4 pr-4">
                    Residence
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Orientation
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Plot / Built
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Bedrooms
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-4">
                    Guide Price ({currency})
                  </th>
                  <th scope="col" className="py-4 pl-4 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline-light)]">
                {filteredUnits.map((unit) => {
                  const isSelected = unit.id === selectedUnitId;
                  return (
                    <tr
                      key={unit.id}
                      onClick={() => onSelectUnit(unit.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[var(--surface-band-raised)]"
                          : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <th scope="row" className="py-6 pr-4 align-top">
                        <div className="font-display text-xl text-[var(--ink-light)]">
                          {unit.name}
                        </div>
                        <p className="mt-1 max-w-xs text-xs font-normal leading-relaxed text-[var(--ink-light-muted)]">
                          {unit.summary}
                        </p>
                      </th>
                      <td className="font-mono-tabular px-4 py-6 align-top text-xs text-[#EAE4D8]">
                        {unit.orientation}
                      </td>
                      <td className="font-mono-tabular px-4 py-6 align-top text-xs text-[#EAE4D8]">
                        {unit.plotSqm} m² / {unit.builtSqm} m²
                      </td>
                      <td className="font-mono-tabular px-4 py-6 align-top text-xs text-[#EAE4D8]">
                        {unit.bedrooms} Suites
                      </td>
                      <td className="px-4 py-6 align-top">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${getStatusBadgeClasses(
                            unit.status,
                          )}`}
                        >
                          {unit.status}
                        </span>
                      </td>
                      <td className="font-mono-tabular px-4 py-6 align-top text-xs text-[#EAE4D8]">
                        {formatTablePrice(unit, currency)}
                      </td>
                      <td
                        className="py-6 pl-4 text-right align-top"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            aria-pressed={compareIds.includes(unit.id)}
                            onClick={() => toggleCompareId(unit.id)}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                              compareIds.includes(unit.id)
                                ? "border-[#E09338] bg-[#E09338]/20 text-[#F6BA6F]"
                                : "border-white/15 text-[#B8B2A6] hover:border-white/35 hover:text-white"
                            }`}
                          >
                            {compareIds.includes(unit.id) && (
                              <Check className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>Compare</span>
                          </button>
                          <Link
                            href={buildExplorerHref({
                              unitId: unit.id,
                              wallFinishId,
                              timberFinishId,
                            })}
                            onClick={() => onSelectUnit(unit.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium text-[#F4F0E8] transition-colors hover:border-[#E09338]"
                          >
                            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Inspect in 3D</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => onBookUnit(unit.id)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sun-amber-bright)] px-3 py-1.5 text-xs font-medium text-[#16171A] transition-transform duration-150 active:scale-[0.98]"
                          >
                            <MessageSquare
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>
                              {unit.status === "Available"
                                ? "Request Viewing"
                                : "Waitlist Inquiry"}
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Interactive Payment Plan / Mortgage ROI Calculator & Live Construction Timeline */}
        {(() => {
          const constructionTrack =
            CONSTRUCTION_TRACKER[selectedUnit.id] ?? CONSTRUCTION_TRACKER["villa-4"];
          const convertedTotal = selectedUnit.priceUsd * CURRENCY_CONFIG[currency].rateFromUsd;
          const downAmt = convertedTotal * (downPaymentPct / 100);
          const loanPrincipal = Math.max(0, convertedTotal - downAmt);
          const monthlyRate = interestRatePct / 100 / 12;
          const numPayments = termYears * 12;
          const monthlyPayment =
            monthlyRate > 0
              ? (loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
                (Math.pow(1 + monthlyRate, numPayments) - 1)
              : loanPrincipal / numPayments;
          const annualRentalIncome = convertedTotal * (grossYieldPct / 100);
          const netYieldPct = Math.max(0, grossYieldPct - 0.65);

          const fmtMoney = (amt: number) =>
            `${CURRENCY_CONFIG[currency].code} ${Math.round(amt).toLocaleString("en-US")}`;

          return (
            <div className="mt-10 grid gap-6 lg:grid-cols-12">
              {/* Financial Workbench */}
              <div className="rounded-2xl border border-[var(--hairline-light)] bg-[#1C1E24] p-5 sm:p-6 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Calculator className="h-4 w-4 text-[#E09338]" aria-hidden="true" />
                    <h3 className="font-display text-xl text-[#F4F0E8]">
                      {selectedUnit.name} Payment &amp; ROI Workbench
                    </h3>
                  </div>

                  <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-0.5">
                    <button
                      type="button"
                      onClick={() => setCalcTab("milestones")}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        calcTab === "milestones"
                          ? "bg-[#E09338] text-[#16171A]"
                          : "text-[#EAE4D8]/85 hover:text-white"
                      }`}
                    >
                      Payment Milestones
                    </button>
                    <button
                      type="button"
                      onClick={() => setCalcTab("mortgage")}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        calcTab === "mortgage"
                          ? "bg-[#E09338] text-[#16171A]"
                          : "text-[#EAE4D8]/85 hover:text-white"
                      }`}
                    >
                      Mortgage &amp; Yield
                    </button>
                  </div>
                </div>

                {calcTab === "milestones" ? (
                  <div className="mt-5 space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-xs">
                        <div className="flex justify-between text-[#B8B2A6]">
                          <span>Booking Deposit</span>
                          <span className="font-mono-tabular text-[#E09338]">{bookingPct}%</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={35}
                          step={5}
                          value={bookingPct}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setBookingPct(v);
                            if (v + constructionPct > 90) {
                              setConstructionPct(90 - v);
                            }
                          }}
                          className="solar-slider mt-2 w-full"
                        />
                      </label>
                      <label className="block text-xs">
                        <div className="flex justify-between text-[#B8B2A6]">
                          <span>During Construction</span>
                          <span className="font-mono-tabular text-[#E09338]">{constructionPct}%</span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={70}
                          step={5}
                          value={constructionPct}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setConstructionPct(Math.min(v, 90 - bookingPct));
                          }}
                          className="solar-slider mt-2 w-full"
                        />
                      </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                        <span className="font-mono-tabular text-[11px] text-[#B8B2A6]">
                          01 · Booking ({bookingPct}%)
                        </span>
                        <p className="font-mono-tabular mt-1 text-base font-semibold text-[#F4F0E8]">
                          {fmtMoney(convertedTotal * (bookingPct / 100))}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                        <span className="font-mono-tabular text-[11px] text-[#B8B2A6]">
                          02 · Staged Build ({constructionPct}%)
                        </span>
                        <p className="font-mono-tabular mt-1 text-base font-semibold text-[#F4F0E8]">
                          {fmtMoney(convertedTotal * (constructionPct / 100))}
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#E09338]/35 bg-[#E09338]/10 p-3.5">
                        <span className="font-mono-tabular text-[11px] text-[#F6BA6F]">
                          03 · Handover ({handoverPct}%)
                        </span>
                        <p className="font-mono-tabular mt-1 text-base font-semibold text-[#F6BA6F]">
                          {fmtMoney(convertedTotal * (handoverPct / 100))}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 space-y-5">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <label className="block text-xs">
                        <div className="flex justify-between text-[#B8B2A6]">
                          <span>Equity Down</span>
                          <span className="font-mono-tabular text-[#E09338]">{downPaymentPct}%</span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={75}
                          step={5}
                          value={downPaymentPct}
                          onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                          className="solar-slider mt-2 w-full"
                        />
                      </label>
                      <label className="block text-xs">
                        <div className="flex justify-between text-[#B8B2A6]">
                          <span>Annual Rate</span>
                          <span className="font-mono-tabular text-[#E09338]">{interestRatePct.toFixed(2)}%</span>
                        </div>
                        <input
                          type="range"
                          min={3.5}
                          max={7.5}
                          step={0.25}
                          value={interestRatePct}
                          onChange={(e) => setInterestRatePct(Number(e.target.value))}
                          className="solar-slider mt-2 w-full"
                        />
                      </label>
                      <label className="block text-xs">
                        <div className="flex justify-between text-[#B8B2A6]">
                          <span>Gross Rental Yield</span>
                          <span className="font-mono-tabular text-[#E09338]">{grossYieldPct.toFixed(1)}%</span>
                        </div>
                        <input
                          type="range"
                          min={5.0}
                          max={9.0}
                          step={0.2}
                          value={grossYieldPct}
                          onChange={(e) => setGrossYieldPct(Number(e.target.value))}
                          className="solar-slider mt-2 w-full"
                        />
                      </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                        <span className="font-mono-tabular text-[11px] text-[#B8B2A6]">
                          Monthly Mortgage ({termYears} yr)
                        </span>
                        <p className="font-mono-tabular mt-1 text-base font-semibold text-[#F4F0E8]">
                          {fmtMoney(monthlyPayment)} / mo
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                        <span className="font-mono-tabular text-[11px] text-[#B8B2A6]">
                          Est. Annual Lease Income
                        </span>
                        <p className="font-mono-tabular mt-1 text-base font-semibold text-[#F4F0E8]">
                          {fmtMoney(annualRentalIncome)} / yr
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#E09338]/35 bg-[#E09338]/10 p-3.5">
                        <span className="font-mono-tabular text-[11px] text-[#F6BA6F]">
                          Est. Net Yield ({termYears}yr Loan Term)
                        </span>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span className="font-mono-tabular text-base font-semibold text-[#F6BA6F]">
                            {netYieldPct.toFixed(2)}% p.a.
                          </span>
                          <select
                            aria-label="Mortgage tenure in years"
                            value={termYears}
                            onChange={(e) => setTermYears(Number(e.target.value))}
                            className="rounded border border-white/20 bg-[#16171A] px-1.5 py-0.5 text-[11px] text-[#F4F0E8]"
                          >
                            <option value={10}>10y</option>
                            <option value={15}>15y</option>
                            <option value={20}>20y</option>
                            <option value={25}>25y</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Live Construction Progress & Site Dispatch Timeline */}
              <div className="rounded-2xl border border-[var(--hairline-light)] bg-[#1C1E24] p-5 sm:p-6 lg:col-span-5">
                <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <HardHat className="h-4 w-4 text-[#E09338]" aria-hidden="true" />
                    <h3 className="font-display text-xl text-[#F4F0E8]">
                      Construction Milestone Log
                    </h3>
                  </div>
                  <span className="font-mono-tabular rounded-full bg-[#E09338]/15 px-2.5 py-1 text-xs font-semibold text-[#F6BA6F]">
                    {constructionTrack.overallPercent}% Complete
                  </span>
                </div>

                <p className="mt-3 text-xs font-medium text-[#EAE4D8]">
                  {constructionTrack.phaseSummary}
                </p>
                <p className="mt-1 text-xs text-[#B8B2A6]">
                  {constructionTrack.lastDispatch}
                </p>

                <ul className="mt-4 space-y-3">
                  {constructionTrack.stages.map((st) => (
                    <li key={st.label}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#EAE4D8]">{st.label}</span>
                        <span className="font-mono-tabular text-[#B8B2A6]">
                          {st.percent}% · {st.dateNote}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#E09338] transition-[width] duration-300"
                          style={{ width: `${st.percent}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Side-by-Side Villa Comparison Modal */}
      {compareOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compare lagoon residences side by side"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0E12]/90 p-4 backdrop-blur-md"
        >
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/15 bg-[#16171A] p-6 text-[#F4F0E8] shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
              <div>
                <span className="font-mono-tabular text-xs uppercase tracking-wider text-[#E09338]">
                  Residence Comparison Matrix
                </span>
                <h3 className="font-display text-2xl">
                  Side-by-Side Architectural &amp; Value Breakdown
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1.5 text-xs font-medium hover:border-[#E09338]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {VILLA_UNITS.map((u) => {
                const checked = compareIds.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => toggleCompareId(u.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      checked
                        ? "border-[#E09338] bg-[#E09338] text-[#16171A]"
                        : "border-white/20 text-[#EAE4D8] hover:border-white/40"
                    }`}
                  >
                    {u.name}
                  </button>
                );
              })}
            </div>

            {(() => {
              const cols =
                compareIds.length >= 2
                  ? VILLA_UNITS.filter((u) => compareIds.includes(u.id))
                  : VILLA_UNITS;
              return (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/15 text-[#B8B2A6]">
                        <th className="py-3 pr-4">Specification</th>
                        {cols.map((u) => (
                          <th key={u.id} className="font-display px-3 py-3 text-lg text-[#F4F0E8]">
                            {u.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      <tr>
                        <td className="py-3 pr-4 text-[#B8B2A6]">Status</td>
                        {cols.map((u) => (
                          <td key={u.id} className="px-3 py-3 font-medium text-[#F6BA6F]">
                            {u.status}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#B8B2A6]">Signature Architecture</td>
                        {cols.map((u) => (
                          <td key={u.id} className="px-3 py-3 leading-relaxed text-[#EAE4D8]">
                            {u.summary}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#B8B2A6]">Orientation &amp; Sun</td>
                        {cols.map((u) => (
                          <td key={u.id} className="font-mono-tabular px-3 py-3 text-[#EAE4D8]">
                            {u.orientation}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#B8B2A6]">Plot / Built Area</td>
                        {cols.map((u) => (
                          <td key={u.id} className="font-mono-tabular px-3 py-3 text-[#EAE4D8]">
                            {u.plotSqm} m² / {u.builtSqm} m²
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#B8B2A6]">Rate per Built m²</td>
                        {cols.map((u) => {
                          const rate =
                            (u.priceUsd * CURRENCY_CONFIG[currency].rateFromUsd) /
                            u.builtSqm;
                          return (
                            <td key={u.id} className="font-mono-tabular px-3 py-3 text-[#EAE4D8]">
                              {CURRENCY_CONFIG[currency].code}{" "}
                              {Math.round(rate).toLocaleString("en-US")}/m²
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#B8B2A6]">Build Completion</td>
                        {cols.map((u) => (
                          <td key={u.id} className="font-mono-tabular px-3 py-3 text-[#EAE4D8]">
                            {(CONSTRUCTION_TRACKER[u.id] ?? CONSTRUCTION_TRACKER["villa-4"]).overallPercent}% · {u.handoverQuarter}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#B8B2A6]">Guide Price ({currency})</td>
                        {cols.map((u) => (
                          <td key={u.id} className="font-mono-tabular px-3 py-3 font-semibold text-[#F6BA6F]">
                            {formatGuidePrice(u.priceUsd, currency)}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 text-[#B8B2A6]">Quick Action</td>
                        {cols.map((u) => (
                          <td key={u.id} className="px-3 py-3">
                            <button
                              type="button"
                              onClick={() => {
                                setCompareOpen(false);
                                onBookUnit(u.id);
                              }}
                              className="rounded-full bg-[#E09338] px-3 py-1 text-xs font-medium text-[#16171A]"
                            >
                              Select {u.name}
                            </button>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 2D Architectural Floor Plan Modal */}
      {floorPlanOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Measured 2D architectural floor plans"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0D0E12]/90 p-4 backdrop-blur-md"
        >
          <div className="relative w-full max-w-5xl">
            <button
              type="button"
              onClick={() => setFloorPlanOpen(false)}
              className="mb-3 ml-auto flex items-center gap-1.5 rounded-full border border-white/25 bg-[#16171A] px-3.5 py-1.5 text-xs font-medium text-[#F4F0E8] hover:border-[#E09338]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Close Floor Plans</span>
            </button>
            <FloorPlanViewer
              unitId={selectedUnit.id}
              wallFinishId={wallFinishId}
              timberFinishId={timberFinishId}
              currency={currency}
              onSelectUnit={onSelectUnit}
            />
          </div>
        </div>
      )}
    </section>
  );
}
