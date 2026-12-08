"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUp, Compass } from "lucide-react";
import { getVillaArchitectureConfig } from "@/data/properties";
import { Navbar } from "@/components/Navbar";
import { DaylightStage } from "@/components/sections/DaylightStage";
import { MaterialFinishPicker } from "@/components/sections/MaterialFinishPicker";
import { Footer } from "@/components/Footer";
import { useResidenceConfig } from "@/components/ResidenceConfigProvider";

export function ExplorerPageClient() {
  const {
    selectedUnitId,
    setSelectedUnitId,
    wallFinishId,
    setWallFinishId,
    timberFinishId,
    setTimberFinishId,
    applyConfigFromParams,
  } = useResidenceConfig();
  const [viewMode, setViewMode] = useState<"video" | "3d">("video");
  const [requestedHotspotId, setRequestedHotspotId] = useState<string | null>(
    null,
  );
  const villaConfig = getVillaArchitectureConfig(selectedUnitId);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hotspot = applyConfigFromParams(params);
    if (hotspot) {
      setRequestedHotspotId(hotspot);
      setViewMode("3d");
    }
  }, [applyConfigFromParams]);

  const scrollToViewport = (hotspotId?: string) => {
    setViewMode("3d");
    if (hotspotId) {
      setRequestedHotspotId(hotspotId);
    }
    if (window.__marenLenis) {
      window.__marenLenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <Navbar />
      <main>
        <DaylightStage
          selectedUnitId={selectedUnitId}
          onSelectUnit={setSelectedUnitId}
          wallFinishId={wallFinishId}
          timberFinishId={timberFinishId}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          requestedHotspotId={requestedHotspotId}
          headingLevel="h1"
        />

        <section
          aria-label="Live finishes and structural pins for the 3D villa model"
          className="border-t border-[var(--hairline-dark)] bg-[var(--surface-secondary)] py-16 md:py-20"
        >
          <div className="mx-auto max-w-[1440px] px-6 md:px-10">
            <div className="flex flex-col justify-between gap-6 border-b border-[var(--hairline-dark)] pb-8 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl leading-[1.12] tracking-[-0.02em] sm:text-4xl">
                  {viewMode === "3d"
                    ? "Configure Finishes & Focus 3D Elements"
                    : "Explore Structural Elements in 3D"}
                </h2>
                <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {viewMode === "3d"
                    ? "Changes below apply directly to the 3D villa model above and stay synced when you return to the overview or schedule a viewing."
                    : "Switch to 3D View above or select any architectural element below to jump directly to its interactive 3D inspection view and material controls."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => scrollToViewport()}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-4 py-2 text-xs font-medium text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover-bg)] sm:text-sm"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  <span>Return to 3D Stage</span>
                </button>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--ink-primary)]/25 px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--sun-amber)] hover:bg-[var(--surface-elevated)] sm:text-sm"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Home</span>
                </Link>
              </div>
            </div>

            <div className="mt-10 grid gap-12 lg:grid-cols-12">
              {viewMode === "3d" && (
                <div className="lg:col-span-6">
                  <MaterialFinishPicker
                    wallFinishId={wallFinishId}
                    timberFinishId={timberFinishId}
                    onChangeWallFinish={setWallFinishId}
                    onChangeTimberFinish={setTimberFinishId}
                  />
                </div>
              )}

              <div className={viewMode === "3d" ? "lg:col-span-6" : "lg:col-span-12"}>
                <h3 className="text-lg font-semibold tracking-[-0.01em]">
                  Focus Structural Pin in 3D
                </h3>
                <ul className="mt-4 divide-y divide-[var(--hairline-dark)] border-y border-[var(--hairline-dark)]">
                  {villaConfig.hotspots.map((spot) => (
                    <li
                      key={spot.id}
                      className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <span className="text-sm font-medium text-[var(--ink-primary)]">
                          {spot.label}
                        </span>
                        <span className="font-mono-tabular mt-0.5 block text-xs text-[var(--ink-secondary)]">
                          {spot.dimensions} · {spot.material}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => scrollToViewport(spot.id)}
                        className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[var(--ink-primary)]/25 px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--sun-amber)] hover:bg-[var(--surface-elevated)]"
                      >
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Focus in 3D</span>
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] p-5">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      Ready to see sunset light in person?
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      Your chosen residence orientation stays selected in the viewing scheduler.
                    </p>
                  </div>
                  <Link
                    href="/#booking"
                    className="inline-flex items-center rounded-full bg-[var(--sun-amber-bright)] px-4 py-2 text-xs font-medium text-[#16171A] transition-transform duration-150 active:scale-[0.98] sm:text-sm"
                  >
                    Book Private Viewing
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

