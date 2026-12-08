"use client";

import Link from "next/link";
import { Compass, MessageSquare } from "lucide-react";
import { VILLA_UNITS, type VillaStatus } from "@/data/properties";
import { buildExplorerHref } from "@/components/ResidenceConfigProvider";

interface ResidencesTableProps {
  selectedUnitId: string;
  wallFinishId: string;
  timberFinishId: string;
  onSelectUnit: (unitId: string) => void;
  onBookUnit: (unitId: string) => void;
}

function getStatusBadgeClasses(status: VillaStatus) {
  if (status === "Available") {
    return "border-[#E09338] bg-[#E09338]/15 text-[#F6BA6F]";
  }
  if (status === "Reserved") {
    return "border-[#8FAAC8]/45 bg-[#234357]/35 text-[#BFD4E8]";
  }
  return "border-white/15 bg-white/5 text-[#B8B2A6]";
}

export function ResidencesTable({
  selectedUnitId,
  wallFinishId,
  timberFinishId,
  onSelectUnit,
  onBookUnit,
}: ResidencesTableProps) {
  return (
    <section
      id="residences"
      className="border-t border-[var(--hairline-light)] bg-[var(--surface-band)] py-20 text-[var(--ink-light)] md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--hairline-light)] pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-[1.12] tracking-[-0.02em] sm:text-5xl">
              Four Lagoon Plots, One Architectural Plan
            </h2>
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--ink-light-muted)]">
              Each residence rotates to align its west terrace and pool coping directly with evening light across the water. Select any residence to preview its exact azimuth in the 3D viewport.
            </p>
          </div>
          <p className="font-mono-tabular text-xs text-[var(--ink-light-muted)]">
            Illustrative demonstration schedule
          </p>
        </div>

        <div className="mt-8 overflow-x-auto">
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
                  Guide Price
                </th>
                <th scope="col" className="py-4 pl-4 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline-light)]">
              {VILLA_UNITS.map((unit) => {
                const isSelected = unit.id === selectedUnitId;
                return (
                  <tr
                    key={unit.id}
                    className={`transition-colors ${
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
                      {unit.priceLabel}
                    </td>
                    <td className="py-6 pl-4 text-right align-top">
                      <div className="inline-flex flex-wrap justify-end gap-2">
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
        </div>
      </div>
    </section>
  );
}

