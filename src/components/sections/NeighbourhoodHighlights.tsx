"use client";

import { Anchor, Building2, Clock, Compass } from "lucide-react";
import {
  DEVELOPER_CREDENTIALS,
  NEIGHBOURHOOD_HIGHLIGHTS,
} from "@/data/properties";

export function NeighbourhoodHighlights() {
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
              Positioned along the western tip of the coastal peninsula, all four residences combine walkable waterfront access with marine-grade limestone engineering.
            </p>
          </div>
          <span className="font-mono-tabular inline-flex items-center gap-2 text-xs text-[var(--sun-amber)]">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>West Peninsula Masterplan</span>
          </span>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          {/* Left: Developer Credentials & Handover Specs */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
              <Building2
                className="h-4 w-4 text-[var(--sun-amber)]"
                aria-hidden="true"
              />
              <h3>Developer &amp; Specification Highlights</h3>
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
            </div>
          </div>

          {/* Right: Neighbourhood & Coastal Travel Times */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
              <Anchor
                className="h-4 w-4 text-[var(--sun-amber)]"
                aria-hidden="true"
              />
              <h3>Neighbourhood Access &amp; Travel Times</h3>
            </div>

            <ul className="mt-4 divide-y divide-[var(--hairline-dark)] border-y border-[var(--hairline-dark)]">
              {NEIGHBOURHOOD_HIGHLIGHTS.map((item) => (
                <li
                  key={item.place}
                  className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      {item.place}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {item.note}
                    </p>
                  </div>
                  <span className="font-mono-tabular inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] px-3 py-1 text-xs font-medium text-[var(--sun-amber)]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{item.travelTime}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

