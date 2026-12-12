"use client";

import { useState } from "react";
import {
  BookOpen,
  Compass,
  Droplets,
  Leaf,
  ShieldCheck,
  Sparkles,
  Waves,
} from "lucide-react";
import {
  CLUB_AMENITIES,
  COASTAL_INSIGHTS,
  ENGINEERING_SPECS,
} from "@/data/properties";

export function EngineeringJournalSection() {
  const [activeTab, setActiveTab] = useState<
    "engineering" | "club" | "insights"
  >("engineering");

  return (
    <section
      id="engineering-club"
      aria-label="Coastal engineering, residents club, and architectural insights"
      className="border-t border-[var(--hairline-dark)] bg-[var(--surface-primary)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--hairline-dark)] pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl leading-[1.12] tracking-[-0.02em] sm:text-5xl">
              Coastal Engineering, Quay Club &amp; Insights
            </h2>
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Marine-grade thermal glazing and solar cistern resilience paired with the private West Cove residents&apos; club and architectural notes.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Explore engineering, residents club, or insights"
            className="inline-flex flex-wrap gap-1 rounded-full border border-[var(--hairline-dark)] bg-[var(--surface-secondary)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "engineering"}
              onClick={() => setActiveTab("engineering")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeTab === "engineering"
                  ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sustainability &amp; Tech</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "club"}
              onClick={() => setActiveTab("club")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeTab === "club"
                  ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Waves className="h-3.5 w-3.5" aria-hidden="true" />
              <span>The Quay Club</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "insights"}
              onClick={() => setActiveTab("insights")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                activeTab === "insights"
                  ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Coastal Insights</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Coastal Sustainability, Glazing & Smart-Home Engineering */}
        {activeTab === "engineering" && (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ENGINEERING_SPECS.map((spec, idx) => {
              const Icons = [ShieldCheck, Compass, Leaf, Droplets];
              const Icon = Icons[idx % Icons.length];
              return (
                <div
                  key={spec.title}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--hairline-dark)] bg-[var(--surface-secondary)] p-6 transition-colors hover:border-[var(--sun-amber)]/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular rounded-full border border-[var(--sun-amber)]/35 bg-[var(--sun-amber)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--sun-amber)]">
                        {spec.metric}
                      </span>
                      <Icon
                        className="h-4 w-4 text-[var(--sun-amber)]"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-display mt-5 text-xl leading-snug text-[var(--ink-primary)]">
                      {spec.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                    {spec.detail}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Private Residents' Club Showcase */}
        {activeTab === "club" && (
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-[var(--hairline-dark)] bg-[#16171A] text-[#F4F0E8] lg:col-span-5">
              <div className="relative h-52 w-full overflow-hidden">
                <img
                  src="/images/villa-3-exterior.png"
                  alt="West Cove Residents Quay Club marina and sunset pavilion"
                  className="h-full w-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#16171A] via-transparent to-transparent" />
                <div className="absolute right-5 bottom-4 left-5">
                  <span className="font-mono-tabular inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#E09338]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Residents Only · 4 Memberships</span>
                  </span>
                  <h3 className="font-display mt-1 text-2xl">
                    The West Cove Quay House
                  </h3>
                </div>
              </div>
              <div className="p-6">
                <p className="text-sm leading-relaxed text-[#EAE4D8]/90">
                  Deeded exclusively to the four peninsula homeowners—a private waterfront sanctuary linking deep-water tender slips, hydrotherapy bathhouse, and cellar dining.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              {CLUB_AMENITIES.map((item) => (
                <div
                  key={item.title}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--hairline-dark)] bg-[var(--surface-secondary)] p-6"
                >
                  <div>
                    <span className="font-mono-tabular text-xs font-medium text-[var(--sun-amber)]">
                      {item.tag}
                    </span>
                    <h4 className="font-display mt-2 text-xl text-[var(--ink-primary)]">
                      {item.title}
                    </h4>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Architectural & Coastal Investment Insights */}
        {activeTab === "insights" && (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {COASTAL_INSIGHTS.map((article) => (
              <article
                key={article.title}
                className="flex flex-col justify-between rounded-2xl border border-[var(--hairline-dark)] bg-[var(--surface-secondary)] p-6"
              >
                <div>
                  <span className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--sun-amber)]">
                    {article.tag}
                  </span>
                  <h3 className="font-display mt-2 text-2xl leading-snug text-[var(--ink-primary)]">
                    {article.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {article.summary}
                  </p>
                </div>
                <div className="mt-5 border-t border-[var(--hairline-dark)] pt-3">
                  <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
                    MAREN Architectural Brief · 2 min read
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

