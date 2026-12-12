"use client";

import { useState } from "react";
import {
  Anchor,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  Lock,
  MapPin,
  Sun,
} from "lucide-react";
import {
  DEVELOPER_CREDENTIALS,
  DEVELOPER_TRACK_RECORD,
  NEIGHBOURHOOD_HIGHLIGHTS,
} from "@/data/properties";

export function NeighbourhoodHighlights() {
  const [selectedPinId, setSelectedPinId] = useState<string>(
    NEIGHBOURHOOD_HIGHLIGHTS[0].id,
  );
  const [rightTab, setRightTab] = useState<"map" | "pedigree">("map");

  const activePin =
    NEIGHBOURHOOD_HIGHLIGHTS.find((p) => p.id === selectedPinId) ??
    NEIGHBOURHOOD_HIGHLIGHTS[0];

  return (
    <section
      id="neighbourhood"
      className="border-t border-[var(--hairline-dark)] bg-[var(--surface-secondary)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--hairline-dark)] pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-[1.12] tracking-[-0.02em] sm:text-5xl">
              Peninsula Setting &amp; Development Pedigree
            </h2>
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Explore marinas, cove clubs, nature reserves, and transit links around the western spit alongside MAREN&apos;s marine engineering record and escrow vault.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Neighbourhood map or pedigree documents"
              className="inline-flex rounded-full border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === "map"}
                onClick={() => setRightTab("map")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  rightTab === "map"
                    ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Interactive Peninsula Map</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === "pedigree"}
                onClick={() => setRightTab("pedigree")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  rightTab === "pedigree"
                    ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Track Record &amp; Legal Vault</span>
              </button>
            </div>
          </div>
        </div>

        {rightTab === "map" ? (
          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            {/* Interactive Stylized Peninsula SVG Map */}
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-2xl border border-[var(--hairline-dark)] bg-[#0F1B24] p-4 shadow-md sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#EAE4D8]">
                  <span className="font-mono-tabular inline-flex items-center gap-1.5 text-[#E09338]">
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WEST PENINSULA SPIT · CLICK ANY PIN</span>
                  </span>
                  <span className="font-mono-tabular text-[#8FAAC8]">
                    Sunset Axis: 242° – 288° W
                  </span>
                </div>

                <svg
                  viewBox="0 0 600 330"
                  role="img"
                  aria-label="Interactive coastal peninsula map with clickable destinations"
                  className="h-auto w-full rounded-xl bg-[#0D1922]"
                >
                  {/* Bathymetric Lagoon Contours */}
                  <ellipse cx="210" cy="175" rx="220" ry="135" fill="none" stroke="rgba(124,232,255,0.08)" strokeWidth="1" />
                  <ellipse cx="210" cy="175" rx="165" ry="100" fill="none" stroke="rgba(124,232,255,0.12)" strokeWidth="1" />

                  {/* Sunset Horizon Glow Arrow */}
                  <line
                    x1="280"
                    y1="175"
                    x2="45"
                    y2="132"
                    stroke="rgba(224,147,56,0.45)"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <circle cx="42" cy="132" r="14" fill="rgba(224,147,56,0.18)" />
                  <circle cx="42" cy="132" r="5" fill="#E09338" />
                  <text x="58" y="122" fill="#F6BA6F" fontSize="9" fontFamily="monospace">
                    SUNSET 272°W
                  </text>

                  {/* Coastal Peninsula Landmass */}
                  <path
                    d="M 600,15 L 395,25 C 315,35 235,62 200,98 C 165,134 128,150 135,182 C 142,216 205,244 295,260 C 378,275 470,295 600,310 Z"
                    fill="#22252A"
                    stroke="#E09338"
                    strokeOpacity="0.35"
                    strokeWidth="1.4"
                  />

                  {/* Peninsula Coastal Road */}
                  <path
                    d="M 595,62 C 515,72 475,112 435,148 C 390,188 335,192 275,175"
                    fill="none"
                    stroke="rgba(244,240,232,0.22)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  {/* MAREN Enclave Anchor (4 Villas) */}
                  <circle cx="275" cy="175" r="22" fill="rgba(224,147,56,0.14)" stroke="#E09338" strokeWidth="1.2" />
                  <rect x="261" y="167" width="28" height="16" rx="3" fill="#E09338" />
                  <text x="275" y="178" textAnchor="middle" fill="#16171A" fontSize="8.5" fontWeight="700">
                    MAREN
                  </text>
                  <text x="275" y="209" textAnchor="middle" fill="#F4F0E8" fontSize="8" fontFamily="monospace">
                    VILLAS I – IV
                  </text>

                  {/* Route Line from MAREN to Active Pin */}
                  <line
                    x1="275"
                    y1="175"
                    x2={activePin.coords.x}
                    y2={activePin.coords.y}
                    stroke="#7CE8FF"
                    strokeWidth="1.8"
                    strokeDasharray="5 3"
                  />

                  {/* 6 Clickable Landmark Pins */}
                  {NEIGHBOURHOOD_HIGHLIGHTS.map((pin) => {
                    const isActive = pin.id === activePin.id;
                    return (
                      <g
                        key={pin.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`${pin.place} (${pin.travelTime})`}
                        onClick={() => setSelectedPinId(pin.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedPinId(pin.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        <circle
                          cx={pin.coords.x}
                          cy={pin.coords.y}
                          r={isActive ? 17 : 11}
                          fill={isActive ? "rgba(224,147,56,0.28)" : "rgba(255,255,255,0.08)"}
                        />
                        <circle
                          cx={pin.coords.x}
                          cy={pin.coords.y}
                          r={isActive ? 7.5 : 5.5}
                          fill={isActive ? "#E09338" : "#F4F0E8"}
                          stroke="#16171A"
                          strokeWidth="1.5"
                        />
                        <text
                          x={pin.coords.x}
                          y={pin.coords.y - 13}
                          textAnchor="middle"
                          fill={isActive ? "#F6BA6F" : "#D5CEC0"}
                          fontSize="8.5"
                          fontWeight={isActive ? "700" : "500"}
                        >
                          {pin.category}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Quick Pin Pill Strip */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {NEIGHBOURHOOD_HIGHLIGHTS.map((pin) => {
                    const isActive = pin.id === activePin.id;
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setSelectedPinId(pin.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          isActive
                            ? "border-[#E09338] bg-[#E09338] text-[#16171A]"
                            : "border-white/15 bg-white/[0.04] text-[#EAE4D8] hover:border-white/35"
                        }`}
                      >
                        {pin.category} · {pin.travelTime}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Selected Landmark Detail Card + Full Distance List */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] shadow-sm">
                <div className="relative h-44 w-full overflow-hidden bg-[#16171A]">
                  <img
                    src={activePin.image}
                    alt={activePin.place}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16171A]/85 via-transparent to-transparent" />
                  <div className="absolute right-4 bottom-3 left-4 flex items-end justify-between gap-2 text-[#F4F0E8]">
                    <div>
                      <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#F6BA6F]">
                        {activePin.category} · {activePin.distance}
                      </span>
                      <h3 className="font-display text-xl leading-tight">
                        {activePin.place}
                      </h3>
                    </div>
                    <span className="font-mono-tabular shrink-0 rounded-full bg-[#E09338] px-2.5 py-1 text-xs font-semibold text-[#16171A]">
                      {activePin.travelTime}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[var(--sun-amber)]">
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="font-mono-tabular font-medium">
                      Solar Bearing: {activePin.sunsetAxis}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                    {activePin.note}
                  </p>
                  <ul className="mt-3 space-y-1.5 border-t border-[var(--hairline-dark)] pt-3">
                    {activePin.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-[var(--ink-primary)]"
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-[var(--sun-amber)]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <ul className="divide-y divide-[var(--hairline-dark)] border-y border-[var(--hairline-dark)]">
                {NEIGHBOURHOOD_HIGHLIGHTS.map((item) => {
                  const active = item.id === activePin.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedPinId(item.id)}
                        className={`flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors ${
                          active
                            ? "text-[var(--sun-amber)]"
                            : "text-[var(--ink-primary)] hover:text-[var(--sun-amber)]"
                        }`}
                      >
                        <span className="text-xs font-semibold sm:text-sm">
                          {item.place}
                        </span>
                        <span className="font-mono-tabular inline-flex shrink-0 items-center gap-1 text-xs">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>{item.travelTime}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : (
          /* Track Record, Awards & Escrow / Legal Document Vault */
          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                <Building2 className="h-4 w-4 text-[var(--sun-amber)]" aria-hidden="true" />
                <h3>Developer Track Record &amp; Design Credits</h3>
              </div>

              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                {DEVELOPER_CREDENTIALS.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] p-5"
                  >
                    <p className="text-xs font-medium text-[var(--ink-secondary)]">
                      {item.label}
                    </p>
                    <p className="font-display mt-2 text-2xl text-[var(--ink-primary)]">
                      {item.value}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {item.detail}
                    </p>
                  </div>
                ))}
                <div className="rounded-xl border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] p-5 sm:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[var(--ink-secondary)]">
                        Cumulative Waterfront Portfolio Delivered
                      </p>
                      <p className="font-display mt-1 text-2xl text-[var(--ink-primary)]">
                        {DEVELOPER_TRACK_RECORD.deliveredArea} ·{" "}
                        {DEVELOPER_TRACK_RECORD.completedProjects}
                      </p>
                    </div>
                    <span className="font-mono-tabular rounded-full border border-[var(--sun-amber)]/40 bg-[var(--sun-amber)]/10 px-3 py-1 text-xs font-medium text-[var(--sun-amber)]">
                      {DEVELOPER_TRACK_RECORD.architecturalLead}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                <FileCheck2 className="h-4 w-4 text-[var(--sun-amber)]" aria-hidden="true" />
                <h3>Escrow Registration, Recognition &amp; Legal Vault</h3>
              </div>

              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] p-5">
                  <p className="font-mono-tabular text-xs font-semibold text-[var(--sun-amber)]">
                    {DEVELOPER_TRACK_RECORD.escrowStatus}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {DEVELOPER_TRACK_RECORD.awards.map((award) => (
                      <li
                        key={award}
                        className="flex items-center gap-2 text-xs text-[var(--ink-primary)] sm:text-sm"
                      >
                        <Award className="h-4 w-4 shrink-0 text-[var(--sun-amber)]" aria-hidden="true" />
                        <span>{award}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="divide-y divide-[var(--hairline-dark)] rounded-xl border border-[var(--hairline-dark)] bg-[var(--surface-elevated)]">
                  {DEVELOPER_TRACK_RECORD.legalDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between gap-3 px-5 py-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[var(--ink-primary)]">
                          {doc.title}
                        </p>
                        <p className="font-mono-tabular mt-0.5 text-xs text-[var(--ink-secondary)]">
                          {doc.format}
                        </p>
                      </div>
                      {doc.access === "VIP" ? (
                        <a
                          href="#booking"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sun-amber)]/50 px-3 py-1.5 text-xs font-medium text-[var(--sun-amber)] transition-colors hover:bg-[var(--sun-amber)]/10"
                        >
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Unlock in VIP Dossier</span>
                        </a>
                      ) : (
                        <a
                          href="#booking"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline-dark)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--sun-amber)]"
                        >
                          <Anchor className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Request Spec</span>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
