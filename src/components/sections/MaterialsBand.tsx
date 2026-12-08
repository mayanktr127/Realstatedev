"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getVillaArchitectureConfig } from "@/data/properties";
import { MaterialFinishPicker } from "@/components/sections/MaterialFinishPicker";
import { buildExplorerHref } from "@/components/ResidenceConfigProvider";

interface MaterialsBandProps {
  selectedUnitId: string;
  wallFinishId: string;
  timberFinishId: string;
  onChangeWallFinish: (id: string) => void;
  onChangeTimberFinish: (id: string) => void;
}

const ARCHITECTURAL_SPECS = [
  { element: "Upper Gallery Window", spec: "3.40 m × 2.15 m · Low-E triple glazing + bronze louvres" },
  { element: "Living Pavilion Clear Height", spec: "6.40 m double-height volume facing lagoon" },
  { element: "Cantilevered Roof Overhang", spec: "14.20 m span · 2.10 m solar shade projection" },
  { element: "Infinity Lagoon Pool", spec: "10.20 m × 3.10 m heated mineral basin" },
  { element: "Floating Staircase", spec: "12 monolithic travertine treads · 1.45 m width" },
];

export function MaterialsBand({
  selectedUnitId,
  wallFinishId,
  timberFinishId,
  onChangeWallFinish,
  onChangeTimberFinish,
}: MaterialsBandProps) {
  const villaConfig = getVillaArchitectureConfig(selectedUnitId);
  const explorerHref = buildExplorerHref({
    unitId: selectedUnitId,
    wallFinishId,
    timberFinishId,
  });

  return (
    <section
      id="materials"
      className="border-t border-[var(--hairline-dark)] bg-[var(--bg-plaster)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--hairline-dark)] pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-[1.12] tracking-[-0.02em] sm:text-5xl">
              Stone, Coastal Teak, and Calibrated Daylight
            </h2>
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Every exterior plane is finished to age gracefully beside salt water. Switch materials below, then open the dedicated 3D Explorer to inspect them in sunlight.
            </p>
          </div>
          <Link
            href={explorerHref}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--ink-primary)]/25 px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--sun-amber)] hover:bg-[var(--surface-elevated)]"
          >
            <span>Inspect Changes in 3D</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          {/* Left: Material Finish Selector */}
          <div className="lg:col-span-6">
            <MaterialFinishPicker
              wallFinishId={wallFinishId}
              timberFinishId={timberFinishId}
              onChangeWallFinish={onChangeWallFinish}
              onChangeTimberFinish={onChangeTimberFinish}
            />
          </div>

          {/* Right: Architectural Schedule & Tracked Part Dimensions */}
          <div className="lg:col-span-6">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">
              Measured Spatial Schedule
            </h3>
            <dl className="mt-4 divide-y divide-[var(--hairline-dark)] border-y border-[var(--hairline-dark)]">
              {ARCHITECTURAL_SPECS.map((row) => (
                <div
                  key={row.element}
                  className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-baseline"
                >
                  <dt className="text-sm font-medium text-[var(--ink-primary)]">
                    {row.element}
                  </dt>
                  <dd className="font-mono-tabular text-xs text-[var(--ink-secondary)] sm:text-right">
                    {row.spec}
                  </dd>
                </div>
              ))}
            </dl>

            <h3 className="mt-9 text-lg font-semibold tracking-[-0.01em]">
              Interactive 3D Structural Parts
            </h3>
            <ul className="mt-3 divide-y divide-[var(--hairline-dark)] border-y border-[var(--hairline-dark)]">
              {villaConfig.hotspots.map((spot) => (
                <li key={spot.id}>
                  <Link
                    href={buildExplorerHref({
                      unitId: selectedUnitId,
                      wallFinishId,
                      timberFinishId,
                      hotspotId: spot.id,
                    })}
                    className="group flex flex-col justify-between gap-1 py-3.5 transition-colors hover:bg-[var(--surface-elevated)]/65 sm:flex-row sm:items-center sm:px-2"
                  >
                    <div>
                      <span className="text-sm font-medium group-hover:underline">
                        {spot.label}
                      </span>
                      <span className="ml-2 font-mono-tabular text-xs text-[var(--sun-amber)]">
                        {spot.meshName}
                      </span>
                    </div>
                    <span className="font-mono-tabular inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                      <span>{spot.dimensions}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
