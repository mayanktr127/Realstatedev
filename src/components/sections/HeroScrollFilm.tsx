"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import heroManifest from "@/data/heroFramesManifest.json";
import { ScrollFilmCanvas } from "@/components/canvas/ScrollFilmCanvas";
import {
  buildExplorerHref,
  useResidenceConfig,
} from "@/components/ResidenceConfigProvider";

gsap.registerPlugin(ScrollTrigger);

const FILM_CHAPTERS = [
  {
    id: "approach",
    label: "Approach",
    headline: "Four Houses Shaped by Lagoon Light",
    summary:
      "Scroll to walk along the sun-warmed travertine pool deck straight up to the glazed entrance pavilion.",
  },
  {
    id: "precision",
    label: "Precision",
    headline: "Travertine Courses Framed in Bronze",
    summary:
      "Honed limestone slabs meet recessed bronze sliding frames designed to stay effortless in salt air.",
  },
  {
    id: "craft",
    label: "Craft",
    headline: "Oiled Teak Soffits Under Golden Dusk",
    summary:
      "Deep cantilevered eaves soften afternoon glare while drawing warm lagoon reflections inside.",
  },
  {
    id: "arrival",
    label: "Arrival",
    headline: "Crossing Into the Double-Height Pavilion",
    summary:
      "Open the interactive 3D architectural model or continue into the interior room films below.",
  },
] as const;

export function HeroScrollFilm() {
  const { selectedUnitId, wallFinishId, timberFinishId } = useResidenceConfig();
  const runwayRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (ev: MediaQueryListEvent) => setReducedMotion(ev.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    const trigger = ScrollTrigger.create({
      trigger: runway,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        setProgress(self.progress);
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  const activeChapterIdx = useMemo(() => {
    const raw = Math.round(progress * (FILM_CHAPTERS.length - 1));
    return Math.min(Math.max(raw, 0), FILM_CHAPTERS.length - 1);
  }, [progress]);

  const activeChapter = FILM_CHAPTERS[activeChapterIdx];

  const jumpToChapter = (idx: number) => {
    if (reducedMotion) {
      setProgress(idx / (FILM_CHAPTERS.length - 1));
      return;
    }
    const runway = runwayRef.current;
    if (!runway) return;
    const totalScrollable = runway.offsetHeight - window.innerHeight;
    const targetY =
      runway.offsetTop +
      (idx / (FILM_CHAPTERS.length - 1)) * Math.max(totalScrollable, 0);

    if (window.__marenLenis) {
      window.__marenLenis.scrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const jumpToInteriors = () => {
    const target = document.querySelector<HTMLElement>("#interiors");
    if (!target) return;
    if (window.__marenLenis) {
      window.__marenLenis.scrollTo(target, { offset: -64 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const explorerHref = buildExplorerHref({
    unitId: selectedUnitId,
    wallFinishId,
    timberFinishId,
  });

  return (
    <section
      id="arrival"
      ref={runwayRef}
      aria-label="Scroll-driven lagoon villa walk-up film"
      className="relative h-[280vh] bg-[#16171A]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <img
          src="/frames/hero/hd/frame-001.webp"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <ScrollFilmCanvas
          progress={progress}
          frameCount={heroManifest.frameCount}
          lowBasePath={heroManifest.lowBasePath}
          hdBasePath={heroManifest.hdBasePath}
          posterSrc="/frames/hero/hd/frame-001.webp"
          reducedMotion={reducedMotion}
        />

        {/* Subtle editorial scrims for guaranteed contrast without hiding sky/water */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#16171A]/65 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#16171A]/90 via-[#16171A]/45 to-transparent"
        />

        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1440px] flex-col justify-end px-5 pb-6 sm:px-6 sm:pb-8 md:px-10 md:pb-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {/* Hero Title & Primary Actions */}
            <div className="pointer-events-auto max-w-xl rounded-xl border border-white/12 bg-[#16171A]/72 p-4 text-[#F4F0E8] backdrop-blur-md sm:p-5">
              <h1 className="font-display text-3xl leading-[1.08] tracking-[-0.02em] sm:text-4xl lg:text-[2.85rem]">
                {activeChapter.headline}
              </h1>
              <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#EAE4D8]/90 sm:mt-3">
                {activeChapter.summary}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  href={explorerHref}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--sun-amber-bright)] px-4 py-2 text-xs font-medium text-[#16171A] transition-transform duration-150 active:scale-[0.98] sm:text-sm"
                >
                  <span>Inspect 3D Model</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={jumpToInteriors}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#16171A]/60 px-4 py-2 text-xs font-medium text-[#F4F0E8] transition-colors hover:border-[#E09338] sm:text-sm"
                >
                  <span>Watch Interior Tour</span>
                </button>
              </div>
            </div>

            {/* VELA-Style 4-Chapter Scroll Indicator */}
            <div className="pointer-events-auto flex flex-col items-start gap-2 rounded-xl border border-white/12 bg-[#16171A]/78 px-4 py-3 text-[#F4F0E8] backdrop-blur-md lg:items-end">
              <span className="font-mono-tabular text-xs font-medium text-[#EAE4D8]">
                {activeChapter.label}
              </span>
              <div
                role="tablist"
                aria-label="Hero walkthrough chapters"
                className="flex items-center gap-2"
              >
                {FILM_CHAPTERS.map((chapter, idx) => {
                  const isActive = idx === activeChapterIdx;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Jump to ${chapter.label}`}
                      onClick={() => jumpToChapter(idx)}
                      className="group py-1.5 focus-visible:outline-none"
                    >
                      <span
                        className={`block h-1 rounded-full transition-[width,background-color] duration-300 ${
                          isActive
                            ? "w-10 bg-[#E09338]"
                            : "w-4 bg-white/35 group-hover:bg-white/65"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
