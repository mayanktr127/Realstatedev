"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, ArrowUpRight, Compass, MapPin } from "lucide-react";
import { SITE_INFO, VILLA_UNITS } from "@/data/properties";
import {
  buildExplorerHref,
  useResidenceConfig,
} from "@/components/ResidenceConfigProvider";
import { handleHomeSectionClick, scrollToTarget } from "@/lib/navigation";

const TOUR_LINKS = [
  { label: "Exterior Approach", sectionId: "#arrival" },
  { label: "Stone & Timber Finishes", sectionId: "#materials" },
  { label: "Architectural Philosophy", sectionId: "#manifesto" },
  { label: "Interior Film Walkthrough", sectionId: "#interiors" },
  { label: "Peninsula & Neighbourhood", sectionId: "#neighbourhood" },
  { label: "Four Lagoon Plots", sectionId: "#residences" },
  { label: "Private Sunset Viewing", sectionId: "#booking" },
];

export function Footer() {
  const pathname = usePathname();
  const isExplorerRoute = pathname === "/3d-model";
  const {
    selectedUnitId,
    setSelectedUnitId,
    wallFinishId,
    timberFinishId,
  } = useResidenceConfig();

  const explorerHref = buildExplorerHref({
    unitId: selectedUnitId,
    wallFinishId,
    timberFinishId,
  });

  return (
    <footer className="border-t border-[var(--hairline-light)] bg-[var(--surface-band)] text-[#F4F0E8]">
      <div className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left: Residence Identity & Direct Entry */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl tracking-[-0.02em] text-[#F4F0E8]">
                {SITE_INFO.brand}
              </span>
              <span className="text-sm text-[#B8B2A6]">
                {SITE_INFO.subtitle}
              </span>
            </div>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#B8B2A6]">
              Four sunlit courtyard villas set along a quiet coastal peninsula, pairing honed travertine slabs, oiled teak soffits, blackened bronze framing, and unobstructed western lagoon views.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isExplorerRoute ? (
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-full bg-[#E09338] px-4 py-2 text-xs font-medium text-[#16171A] transition-transform duration-150 active:scale-[0.98] sm:text-sm"
                >
                  <span>Return to Residence Overview</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  href={explorerHref}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E09338] px-4 py-2 text-xs font-medium text-[#16171A] transition-transform duration-150 active:scale-[0.98] sm:text-sm"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Open 3D Daylight Explorer</span>
                </Link>
              )}

              <Link
                href="/#booking"
                onClick={(e) => handleHomeSectionClick(e, pathname, "#booking")}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-[#F4F0E8] transition-colors hover:border-[#E09338] sm:text-sm"
              >
                <span>Schedule Viewing</span>
              </Link>
            </div>
          </div>

          {/* Middle Left: Residence Sections */}
          <nav aria-label="Footer site navigation" className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-[#F4F0E8]">
              Architecture &amp; Tour
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B8B2A6]">
              {TOUR_LINKS.map((item) => (
                <li key={item.sectionId}>
                  <Link
                    href={`/${item.sectionId}`}
                    onClick={(e) =>
                      handleHomeSectionClick(e, pathname, item.sectionId)
                    }
                    className="inline-flex items-center transition-colors hover:text-[#F4F0E8]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={explorerHref}
                  className="inline-flex items-center gap-1 text-[#E09338] transition-colors hover:text-[#F2AA52]"
                >
                  <span>3D Daylight Model</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </nav>

          {/* Middle Right: Four Residences Plot Ledger */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-[#F4F0E8]">
              Four Residences
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {VILLA_UNITS.map((unit) => {
                const isSelected = unit.id === selectedUnitId;
                return (
                  <li key={unit.id}>
                    <Link
                      href={buildExplorerHref({
                        unitId: unit.id,
                        wallFinishId,
                        timberFinishId,
                      })}
                      onClick={() => setSelectedUnitId(unit.id)}
                      className="group flex items-baseline justify-between gap-2 text-[#B8B2A6] transition-colors hover:text-[#F4F0E8]"
                    >
                      <span className={isSelected ? "text-[#F4F0E8]" : ""}>
                        {unit.name}
                      </span>
                      <span
                        className={`font-mono-tabular text-xs ${
                          unit.status === "Available"
                            ? "text-[#E09338]"
                            : "text-[#B8B2A6]"
                        }`}
                      >
                        {unit.status}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right: Site Pavilion & Sunset Hours */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-[#F4F0E8]">
              Site Pavilion
            </h2>
            <div className="mt-4 space-y-3 text-sm text-[#B8B2A6]">
              <p className="flex items-start gap-2 leading-relaxed">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#E09338]"
                  aria-hidden="true"
                />
                <span>{SITE_INFO.location}</span>
              </p>
              <div className="border-t border-white/10 pt-3">
                <p className="text-xs text-[#EAE4D8]">Private Sunset Hours</p>
                <p className="font-mono-tabular mt-1 text-xs text-[#E09338]">
                  Fri – Sun · 16:45 – 19:00
                </p>
                <p className="font-mono-tabular mt-1 text-xs text-[#B8B2A6]">
                  Azimuth 242° – 288° W
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Bar */}
        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-[var(--hairline-light)] pt-7 text-xs text-[#B8B2A6] md:flex-row md:items-center">
          <div className="space-y-1">
            <p className="text-[#EAE4D8]">
              MAREN Lagoon Residences · Private Architectural Showcase
            </p>
            <p>
              Illustrative development concept — availability statuses, dimensions, and pricing figures are demonstration placeholders.
            </p>
          </div>

          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-[#F4F0E8] transition-colors hover:border-[#E09338]"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
