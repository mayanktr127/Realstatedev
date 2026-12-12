"use client";

import dynamic from "next/dynamic";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import type { HouseSceneProps } from "./HouseScene";

type SceneWrapperProps = Omit<
  HouseSceneProps,
  "inView" | "isMobile" | "onProgressChange" | "onSceneReady"
>;

const DynamicHouseScene = dynamic(() => import("./HouseScene"), {
  ssr: false,
  loading: () => null,
});

interface BoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Gracefully switches to fallback architectural photograph
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

function detectMobileViewport(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.innerWidth < 768 ||
    window.matchMedia("(pointer: coarse)").matches
  );
}

export function SceneWrapper(props: SceneWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [inView, setInView] = useState(true);
  const [loadState, setLoadState] = useState({ active: true, progress: 8 });
  const [sceneReady, setSceneReady] = useState(false);
  const [introHoldElapsed, setIntroHoldElapsed] = useState(false);
  const [introSkipped, setIntroSkipped] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setIntroHoldElapsed(true);
      return;
    }
    // Brief archival floorplan beat (950ms) so users see the drafted plan fold into 3D
    const timer = window.setTimeout(() => setIntroHoldElapsed(true), 950);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    setWebglReady(checkWebGLSupport());
    const syncDeviceTier = () => setIsMobile(detectMobileViewport());
    syncDeviceTier();
    window.addEventListener("resize", syncDeviceTier, { passive: true });
    return () => window.removeEventListener("resize", syncDeviceTier);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleProgressChange = useCallback(
    (next: { active: boolean; progress: number }) => {
      setLoadState((prev) => ({
        active: next.active,
        progress: Math.max(prev.progress, Math.round(next.progress)),
      }));
    },
    [],
  );

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
    setLoadState({ active: false, progress: 100 });
  }, []);

  const fallbackPoster = (
    <div className="relative h-full w-full overflow-hidden bg-[#16171A]">
      <img
        src="/images/poster-fallback.jpg"
        alt="MAREN coastal lagoon residence at golden hour"
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#16171A]/70 via-transparent to-[#16171A]/25" />
    </div>
  );

  if (webglReady === false) {
    return fallbackPoster;
  }

  const isLoadingVisible =
    !introSkipped && (!sceneReady || !introHoldElapsed);
  const displayProgress = sceneReady
    ? 100
    : Math.min(Math.max(Math.round(loadState.progress), 8), 99);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {/* Instant visual ground while WebGL assets stream */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#16171A]"
      >
        <img
          src="/images/poster-fallback.jpg"
          alt=""
          className="h-full w-full object-cover opacity-28"
        />
      </div>

      {/* Archival 1:1 Floorplan Blueprint Intro (dissolves cleanly into 3D Villa) */}
      <div
        aria-hidden={!isLoadingVisible}
        className={`absolute inset-0 z-25 flex items-center justify-center bg-[#121317]/88 backdrop-blur-sm transition-[opacity,transform] duration-700 ease-out ${
          isLoadingVisible
            ? "pointer-events-auto scale-100 opacity-100"
            : "pointer-events-none scale-[1.03] opacity-0"
        }`}
      >
        <div className="relative flex w-[min(92vw,540px)] flex-col items-center rounded-2xl border border-[#EAE4D8]/16 bg-[#16171A]/92 p-6 text-[#F4F0E8] shadow-2xl">
          <div className="flex w-full items-center justify-between gap-4 border-b border-white/10 pb-3">
            <span className="font-mono-tabular text-[11px] tracking-[0.12em] text-[#E09338] uppercase">
              {sceneReady ? "02 · Materializing 3D Villa" : "01 · Archival Floorplan"}
            </span>
            <button
              type="button"
              onClick={() => setIntroSkipped(true)}
              className="rounded-full border border-white/20 px-2.5 py-0.5 text-[11px] text-[#EAE4D8] transition-colors hover:border-[#E09338] hover:text-white"
            >
              Skip
            </button>
          </div>

          {/* Crisp SVG Drafted Architectural Floorplan */}
          <svg
            viewBox="0 0 360 190"
            aria-hidden="true"
            className="mt-4 h-40 w-full sm:h-44"
          >
            <g
              stroke="#EAE4D8"
              strokeWidth="1.2"
              fill="none"
              opacity="0.82"
            >
              {/* Outer Plinth & Pool */}
              <rect x="20" y="20" width="320" height="150" strokeOpacity="0.28" strokeDasharray="3 3" />
              <rect x="34" y="34" width="68" height="122" stroke="#67E8F9" strokeOpacity="0.7" />
              <text x="45" y="98" fill="#67E8F9" stroke="none" fontSize="8" fontFamily="monospace">
                POOL
              </text>
              {/* Main Living Pavilion */}
              <rect x="112" y="34" width="128" height="122" stroke="#F4F0E8" strokeWidth="1.6" />
              <line x1="112" y1="104" x2="240" y2="104" strokeOpacity="0.45" />
              <text x="126" y="72" fill="#EAE4D8" stroke="none" fontSize="8" fontFamily="monospace">
                LIVING 94M²
              </text>
              <text x="126" y="132" fill="#B8B2A6" stroke="none" fontSize="8" fontFamily="monospace">
                DINING GALLERY
              </text>
              {/* Primary Suite & Floating Stairway */}
              <rect x="248" y="34" width="78" height="72" stroke="#E09338" strokeWidth="1.4" />
              <text x="258" y="72" fill="#F6BA6F" stroke="none" fontSize="8" fontFamily="monospace">
                SUITE 68M²
              </text>
              <rect x="248" y="114" width="78" height="42" strokeOpacity="0.6" />
              {[0, 1, 2, 3, 4].map((step) => (
                <line
                  key={step}
                  x1={258 + step * 12}
                  y1={120}
                  x2={258 + step * 12}
                  y2={150}
                  stroke="#EAE4D8"
                  strokeOpacity="0.48"
                />
              ))}
            </g>
          </svg>

          <div className="mt-3 flex w-full items-baseline justify-between gap-4">
            <span className="text-xs font-medium text-[#EAE4D8]">
              Preparing 3D Villa, HDRI Sky &amp; Coastal Water
            </span>
            <span className="font-mono-tabular text-xs text-[#E09338]">
              {displayProgress}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="3D villa model loading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={displayProgress}
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15"
          >
            <div
              className="h-full rounded-full bg-[#E09338] transition-[width] duration-200"
              style={{ width: `${displayProgress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="relative z-10 h-full w-full">
        <CanvasErrorBoundary fallback={fallbackPoster}>
          {webglReady && (
            <DynamicHouseScene
              {...props}
              inView={inView}
              isMobile={isMobile}
              onProgressChange={handleProgressChange}
              onSceneReady={handleSceneReady}
            />
          )}
        </CanvasErrorBoundary>
      </div>
    </div>
  );
}
