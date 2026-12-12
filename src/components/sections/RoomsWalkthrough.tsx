"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Pause, Play } from "lucide-react";
import { ROOM_WALKTHROUGH, type RoomTourItem } from "@/data/properties";

gsap.registerPlugin(ScrollTrigger);

function RoomVideoMedia({
  room,
  reducedMotion,
}: {
  room: RoomTourItem;
  reducedMotion: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [pausedByUser, setPausedByUser] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Autoplay gently only while visible in viewport to save GPU/battery
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !room.video || reducedMotion) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !pausedByUser) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(video);
    return () => {
      observer.disconnect();
    };
  }, [room.video, pausedByUser, reducedMotion]);

  if (!room.video || reducedMotion) {
    return (
      <img
        src={room.image}
        alt={room.alt}
        loading="lazy"
        className="aspect-video w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02]"
      />
    );
  }

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setPausedByUser(false);
      video.play().catch(() => {});
    } else {
      setPausedByUser(true);
      video.pause();
    }
  };

  return (
    <div className="relative aspect-video w-full bg-[#16171A]">
      <video
        ref={videoRef}
        src={room.video}
        poster={room.image}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={room.alt}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={togglePlay}
        aria-pressed={!isPlaying}
        aria-label={
          isPlaying
            ? `Pause ${room.title} walkthrough video`
            : `Play ${room.title} walkthrough video`
        }
        className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#16171A]/75 text-[#F4F0E8] backdrop-blur-md transition-colors hover:border-[#E09338]"
      >
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Play className="h-3.5 w-3.5 translate-x-[1px]" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export function RoomsWalkthrough() {
  const sectionRef = useRef<HTMLElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (ev: MediaQueryListEvent) => setReducedMotion(ev.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>("[data-room-row]");
      items.forEach((item) => {
        gsap.from(item, {
          opacity: 0,
          y: 28,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: item,
            start: "top 82%",
            once: true,
          },
        });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="interiors"
      ref={sectionRef}
      className="border-t border-[var(--hairline-dark)] bg-[var(--bg-limewash)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="max-w-2xl pb-12">
          <h2 className="font-display text-3xl leading-[1.12] tracking-[-0.02em] sm:text-5xl">
            Inside the Daylight Path
          </h2>
          <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            Step inside the residence across three sequenced interior films. Every room sits along a deliberate west-to-east axis so afternoon water light reaches from the terrace to the staircase.
          </p>
        </div>

        <div className="space-y-16 md:space-y-24">
          {ROOM_WALKTHROUGH.map((room, index) => {
            const reverse = index % 2 === 1;
            return (
              <article
                key={room.id}
                data-room-row
                className="grid items-center gap-8 border-t border-[var(--hairline-dark)] pt-12 lg:grid-cols-12 lg:gap-12"
              >
                <div
                  className={`group relative overflow-hidden rounded-xl border border-[var(--hairline-dark)] bg-[var(--bg-plaster)] lg:col-span-7 ${
                    reverse ? "lg:order-2" : ""
                  }`}
                >
                  <RoomVideoMedia room={room} reducedMotion={reducedMotion} />
                  {/* Architectural blueprint corner reticles revealed subtly on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 rounded-lg border border-dashed border-[#EAE4D8]/45 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  >
                    <span className="font-mono-tabular absolute top-2.5 left-3 rounded bg-[#16171A]/75 px-2 py-0.5 text-[10px] tracking-wider text-[#F6BA6F] backdrop-blur-sm">
                      {room.area}
                    </span>
                  </div>
                </div>

                <div
                  className={`space-y-5 lg:col-span-5 ${
                    reverse ? "lg:order-1" : ""
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--hairline-dark)] pb-3">
                    <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
                      {room.level}
                    </span>
                    <span className="font-mono-tabular text-xs text-[var(--sun-amber)]">
                      {room.area}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl leading-tight sm:text-3xl">
                    {room.title}
                  </h3>

                  <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
                    {room.daylightNote}
                  </p>

                  <ul className="flex flex-wrap gap-2 pt-1">
                    {room.materials.map((mat) => (
                      <li
                        key={mat}
                        className="rounded-full border border-[var(--hairline-dark)] bg-[var(--bg-plaster)] px-3 py-1 text-xs font-medium text-[var(--ink-primary)]"
                      >
                        {mat}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
