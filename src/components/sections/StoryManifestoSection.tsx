"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Pause, Play } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface ManifestoSlide {
  id: string;
  phrase: string;
  videoUrl: string;
  posterUrl: string;
  alt: string;
}

const MANIFESTO_SLIDES: ManifestoSlide[] = [
  {
    id: "intention",
    phrase: "shape sanctuaries in light.",
    videoUrl: "/videos/exterior-golden-hour.mp4",
    posterUrl: "/images/exterior-golden-hour.webp",
    alt: "Golden hour exterior terrace crafted in honed coastal limestone overlooking calm lagoon water",
  },
  {
    id: "precision",
    phrase: "elevate craft in quiet detail.",
    videoUrl: "/videos/balcony-window-detail.mp4",
    posterUrl: "/images/balcony-window-detail.webp",
    alt: "Close-up of bronze window mullions, glass balustrade, and oiled coastal teak soffit framing sunset",
  },
  {
    id: "living",
    phrase: "welcome dusk into every room.",
    videoUrl: "/videos/rooms/living-pavilion.mp4",
    posterUrl: "/images/rooms/living-pavilion.jpg",
    alt: "Double-height coastal living pavilion bathed in warm western sunset glow",
  },
  {
    id: "horizon",
    phrase: "curate rare horizons by water.",
    videoUrl: "/videos/rooms/lagoon-suite.mp4",
    posterUrl: "/images/rooms/lagoon-suite.jpg",
    alt: "Primary suite opening onto a cantilevered timber terrace above calm twilight lagoon water",
  },
];

interface NetworkInfoLike {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

export function StoryManifestoSection() {
  const runwayRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const [activeIndex, setActiveIndex] = useState(0);
  const [activatedIds, setActivatedIds] = useState<Set<string>>(
    () => new Set([MANIFESTO_SLIDES[0].id]),
  );
  const [failedVideos, setFailedVideos] = useState<Set<string>>(() => new Set());
  const [reducedMotion, setReducedMotion] = useState(false);
  const [preferPosterOnly, setPreferPosterOnly] = useState(false);
  const [envChecked, setEnvChecked] = useState(false);
  const [pausedByUser, setPausedByUser] = useState(false);
  const [isInView, setIsInView] = useState(false);

  // Respect prefers-reduced-motion and slow cellular connections
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const navConn = (navigator as Navigator & { connection?: NetworkInfoLike })
      .connection;

    const evaluate = () => {
      setReducedMotion(mq.matches);
      const slow = Boolean(
        navConn?.saveData ||
          (navConn?.effectiveType &&
            ["slow-2g", "2g", "3g"].includes(navConn.effectiveType)),
      );
      setPreferPosterOnly(slow);
      setEnvChecked(true);
    };

    evaluate();
    mq.addEventListener("change", evaluate);
    navConn?.addEventListener?.("change", evaluate);
    return () => {
      mq.removeEventListener("change", evaluate);
      navConn?.removeEventListener?.("change", evaluate);
    };
  }, []);

  // Track viewport visibility so off-screen videos pause cleanly
  useEffect(() => {
    const el = runwayRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Scroll-scrub index across 4 narrative chapters
  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: runway,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const nextIdx = Math.min(
            Math.max(Math.floor(self.progress * MANIFESTO_SLIDES.length), 0),
            MANIFESTO_SLIDES.length - 1,
          );
          setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
        },
      });
    }, runway);

    return () => ctx.revert();
  }, []);

  const activeSlide = MANIFESTO_SLIDES[activeIndex];

  // Mark active slide as visited so inactive clips lazy-load only when reached
  useEffect(() => {
    setActivatedIds((prev) => {
      if (prev.has(activeSlide.id)) return prev;
      const next = new Set(prev);
      next.add(activeSlide.id);
      return next;
    });
  }, [activeSlide.id]);

  // Play only the currently visible slide video; pause others after cross-fade
  useEffect(() => {
    if (!envChecked || reducedMotion || preferPosterOnly) return;

    const activeEl = videoRefs.current[activeSlide.id];
    if (activeEl) {
      if (isInView && !pausedByUser) {
        activeEl.play().catch(() => {});
      } else {
        activeEl.pause();
      }
    }

    const timer = window.setTimeout(() => {
      for (const [id, el] of Object.entries(videoRefs.current)) {
        if (!el) continue;
        if (id !== activeSlide.id || !isInView || pausedByUser) {
          el.pause();
        }
      }
    }, 700);

    return () => window.clearTimeout(timer);
  }, [
    activeSlide.id,
    envChecked,
    reducedMotion,
    preferPosterOnly,
    isInView,
    pausedByUser,
  ]);

  const jumpToStep = (idx: number) => {
    if (reducedMotion) {
      setActiveIndex(idx);
      return;
    }
    const runway = runwayRef.current;
    if (!runway) return;
    const totalScrollable = Math.max(
      runway.offsetHeight - window.innerHeight,
      0,
    );
    // Aim slightly past each step boundary so activeIndex lands reliably on target
    const stepMidFraction = (idx + 0.35) / MANIFESTO_SLIDES.length;
    const targetY = runway.offsetTop + stepMidFraction * totalScrollable;

    if (window.__marenLenis) {
      window.__marenLenis.scrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const showVideos = envChecked && !reducedMotion && !preferPosterOnly;

  return (
    <section
      id="manifesto"
      ref={runwayRef}
      aria-label="Scroll-driven architectural vision"
      className="relative h-[340vh] border-t border-[var(--hairline-light)] bg-[#16171A] text-[#F4F0E8]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Stacked Background Layers: Poster + Active Video with Cross-Fade */}
        {MANIFESTO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          const shouldMountVideo =
            showVideos &&
            !failedVideos.has(slide.videoUrl) &&
            (idx === 0 || activatedIds.has(slide.id));

          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isCurrent ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
              }`}
            >
              <img
                src={slide.posterUrl}
                alt={slide.alt}
                loading={idx === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover"
              />
              {shouldMountVideo && (
                <video
                  ref={(el) => {
                    videoRefs.current[slide.id] = el;
                  }}
                  src={slide.videoUrl}
                  poster={slide.posterUrl}
                  muted
                  loop
                  playsInline
                  preload={idx === 0 ? "auto" : "metadata"}
                  aria-label={slide.alt}
                  onError={() =>
                    setFailedVideos((prev) => {
                      if (prev.has(slide.videoUrl)) return prev;
                      const next = new Set(prev);
                      next.add(slide.videoUrl);
                      return next;
                    })
                  }
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </div>
          );
        })}

        {/* Editorial Gradient Scrims for Guaranteed Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-[#0E0F12]/84 via-[#0E0F12]/48 to-[#0E0F12]/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-44 bg-gradient-to-t from-[#0E0F12]/78 to-transparent"
        />

        {/* Centered Sticky Manifesto Statement */}
        <div className="relative z-30 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pt-24 pb-8 sm:px-8 md:px-10 md:pb-10">
          <div className="my-auto flex flex-col gap-3 sm:flex-row sm:items-baseline sm:gap-7 md:gap-9">
            <span
              aria-hidden="true"
              className="font-display italic font-normal text-3xl leading-[1.2] tracking-[-0.01em] text-[#E8C99B] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)] select-none sm:text-5xl lg:text-[3.65rem]"
            >
              We
            </span>

            <div
              role="tablist"
              aria-label="Architectural vision statements"
              className="flex flex-col items-start gap-2 sm:gap-3"
            >
              {MANIFESTO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => jumpToStep(idx)}
                    className={`font-sans text-left text-3xl leading-[1.18] font-semibold tracking-[-0.025em] transition-[opacity,color,transform] duration-500 ease-out focus-visible:outline-none sm:text-5xl lg:text-[3.45rem] ${
                      isActive
                        ? "translate-x-1.5 text-[#FAF7F2] opacity-100 drop-shadow-[0_4px_18px_rgba(0,0,0,0.5)]"
                        : "translate-x-0 text-[#EAE4D8] opacity-25 hover:opacity-60"
                    }`}
                  >
                    {slide.phrase}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Minimal Corner Step Indicators & Background Motion Control */}
          <div className="flex items-center justify-end gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {MANIFESTO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  tabIndex={-1}
                  onClick={() => jumpToStep(idx)}
                  className="py-1.5"
                >
                  <span
                    className={`block h-1 rounded-full transition-[width,background-color] duration-300 ${
                      idx === activeIndex
                        ? "w-8 bg-[#E09338]"
                        : "w-3 bg-white/35 hover:bg-white/60"
                    }`}
                  />
                </button>
              ))}
            </div>

            {showVideos && (
              <button
                type="button"
                onClick={() => setPausedByUser((prev) => !prev)}
                aria-pressed={pausedByUser}
                aria-label={
                  pausedByUser
                    ? "Play background video"
                    : "Pause background video"
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#16171A]/70 text-[#F4F0E8] backdrop-blur-md transition-colors hover:border-[#E09338]"
              >
                {pausedByUser ? (
                  <Play className="h-3.5 w-3.5 translate-x-[1px]" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

