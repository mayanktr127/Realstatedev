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

  const isLoadingVisible = !sceneReady;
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
          className="h-full w-full object-cover opacity-22"
        />
      </div>

      {/* Non-blocking compact GLB stream progress pill (reveals full live WebGL 4-Act intro immediately upon load) */}
      <div
        aria-hidden={!isLoadingVisible}
        className={`pointer-events-none fixed inset-x-0 bottom-8 z-25 flex justify-center px-4 transition-opacity duration-300 ease-out ${
          isLoadingVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="pointer-events-auto flex w-[min(92vw,380px)] items-center gap-3 rounded-full border border-[#EAE4D8]/16 bg-[#16171A]/90 px-4 py-2 text-[#F4F0E8] shadow-2xl backdrop-blur-md">
          <span className="font-mono-tabular text-[11px] tracking-[0.12em] text-[#E09338] uppercase whitespace-nowrap">
            Loading 3D Villa
          </span>
          <div
            role="progressbar"
            aria-label="3D villa model loading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={displayProgress}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15"
          >
            <div
              className="h-full rounded-full bg-[#E09338] transition-[width] duration-200"
              style={{ width: `${displayProgress}%` }}
            />
          </div>
          <span className="font-mono-tabular text-xs text-[#E09338]">
            {displayProgress}%
          </span>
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
