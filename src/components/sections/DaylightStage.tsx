"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Box,
  Compass,
  DoorOpen,
  Eye,
  Film,
  Layers,
  Map as MapIcon,
  Minus,
  PenTool,
  Play,
  Plus,
  RotateCcw,
  Ruler,
  ScanLine,
  Sun,
  X,
  ZoomIn,
} from "lucide-react";
import { FloorPlanViewer } from "@/components/FloorPlanViewer";
import {
  getVillaArchitectureConfig,
  VILLA_UNITS,
  type ArchitecturalHotspot,
  type InsideViewPreset,
} from "@/data/properties";
import {
  CONSTRUCTION_CONFIG,
  ORDERED_CONSTRUCTION_PHASES,
} from "@/components/canvas/constructionAnimation";
import {
  getVillaMediaEntry,
  VILLA_MEDIA_ENTRIES,
  type VillaMediaEntry,
  type VillaMediaScene,
  type VillaVideoTabId,
} from "@/data/villas";
import { SceneWrapper } from "@/components/canvas/SceneWrapper";

gsap.registerPlugin(ScrollTrigger);

interface DaylightStageProps {
  selectedUnitId: string;
  onSelectUnit: (unitId: string) => void;
  wallFinishId: string;
  timberFinishId: string;
  viewMode?: "video" | "3d";
  onChangeViewMode?: (mode: "video" | "3d") => void;
  requestedHotspotId?: string | null;
  headingLevel?: "h1" | "h2";
}

interface NetworkInfoLike {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

function VillaPosterImage({
  posterUrl,
  fallbackPosterUrl,
  alt,
  className,
}: {
  posterUrl: string;
  fallbackPosterUrl: string;
  alt: string;
  className?: string;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    setUseFallback(false);
  }, [posterUrl]);

  // Catch 404 image errors that completed before React hydration attached onError
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0 && !useFallback) {
      setUseFallback(true);
    }
  }, [posterUrl, useFallback]);

  return (
    <img
      ref={imgRef}
      src={useFallback ? fallbackPosterUrl : posterUrl}
      alt={alt}
      onError={() => {
        if (!useFallback) setUseFallback(true);
      }}
      className={className}
    />
  );
}

function HeroVideoBackdrop({
  activeVilla,
  activeTabId,
  envChecked,
  preferPosterOnly,
}: {
  activeVilla: VillaMediaEntry;
  activeTabId: VillaVideoTabId;
  envChecked: boolean;
  preferPosterOnly: boolean;
}) {
  const activeScene =
    activeVilla.scenes.find((s) => s.id === activeTabId) ?? activeVilla.scenes[0];
  const activeKey = `${activeVilla.id}:${activeScene.id}`;

  // Track which villa/tab videos have been visited so only the active villa's first video preloads
  const [activatedKeys, setActivatedKeys] = useState<Set<string>>(
    () => new Set([activeKey]),
  );
  const [failedVideos, setFailedVideos] = useState<Set<string>>(() => new Set());
  const [underlayScene, setUnderlayScene] = useState<{
    key: string;
    posterUrl: string;
    fallbackPosterUrl: string;
    alt: string;
  } | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  const prevSceneRef = useRef<{
    key: string;
    posterUrl: string;
    fallbackPosterUrl: string;
    alt: string;
  }>({
    key: activeKey,
    posterUrl: activeScene.posterUrl,
    fallbackPosterUrl: activeScene.fallbackPosterUrl,
    alt: activeScene.alt,
  });
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  useEffect(() => {
    setActivatedKeys((prev) => {
      if (prev.has(activeKey)) return prev;
      const next = new Set(prev);
      next.add(activeKey);
      return next;
    });
  }, [activeKey]);

  // Smooth cross-fade across both villa switches and scene tab switches
  useEffect(() => {
    if (prevSceneRef.current.key === activeKey) return;
    setUnderlayScene(prevSceneRef.current);
    setIsVisible(false);
    prevSceneRef.current = {
      key: activeKey,
      posterUrl: activeScene.posterUrl,
      fallbackPosterUrl: activeScene.fallbackPosterUrl,
      alt: activeScene.alt,
    };

    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setIsVisible(true));
    });
    const timer = window.setTimeout(() => setUnderlayScene(null), 740);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [
    activeKey,
    activeScene.posterUrl,
    activeScene.fallbackPosterUrl,
    activeScene.alt,
  ]);

  useEffect(() => {
    if (!envChecked || preferPosterOnly) return;

    const activeEl = videoRefs.current[activeKey];
    if (activeEl) {
      activeEl.play().catch(() => { });
    }

    const timer = window.setTimeout(() => {
      for (const [k, el] of Object.entries(videoRefs.current)) {
        if (k !== activeKey && el) {
          el.pause();
        }
      }
    }, 750);

    return () => window.clearTimeout(timer);
  }, [activeKey, envChecked, preferPosterOnly]);

  const markVideoFailed = (url: string) => {
    setFailedVideos((prev) => {
      if (prev.has(url)) return prev;
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#16171A]">
      {underlayScene && (
        <div
          key={`underlay-${underlayScene.key}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <VillaPosterImage
            posterUrl={underlayScene.posterUrl}
            fallbackPosterUrl={underlayScene.fallbackPosterUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {activeVilla.scenes.map((scene, index) => {
        const sceneKey = `${activeVilla.id}:${scene.id}`;
        const isCurrent = scene.id === activeTabId;
        const shouldLoadVideo =
          envChecked &&
          !preferPosterOnly &&
          !failedVideos.has(scene.videoUrl) &&
          (index === 0 || activatedKeys.has(sceneKey));

        return (
          <div
            key={sceneKey}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${isCurrent && isVisible
                ? "z-10 opacity-100"
                : "pointer-events-none z-0 opacity-0"
              }`}
          >
            <VillaPosterImage
              posterUrl={scene.posterUrl}
              fallbackPosterUrl={scene.fallbackPosterUrl}
              alt={scene.alt}
              className="h-full w-full object-cover"
            />
            {shouldLoadVideo && (
              <video
                ref={(el) => {
                  videoRefs.current[sceneKey] = el;
                }}
                src={scene.videoUrl}
                poster={scene.posterUrl}
                muted
                loop
                autoPlay
                playsInline
                preload={index === 0 ? "auto" : "none"}
                aria-label={scene.alt}
                onError={() => markVideoFailed(scene.videoUrl)}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function VillaZoomModal({
  villa,
  initialTabId,
  onSelectTab,
  onSelectUnit,
  wallFinishId,
  timberFinishId,
  onClose,
}: {
  villa: VillaMediaEntry;
  initialTabId: VillaVideoTabId;
  onSelectTab: (tabId: VillaVideoTabId) => void;
  onSelectUnit: (unitId: string) => void;
  wallFinishId: string;
  timberFinishId: string;
  onClose: () => void;
}) {
  const [inspectMode, setInspectMode] = useState<"stills" | "floorplan">("stills");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const scene: VillaMediaScene =
    villa.scenes.find((s) => s.id === initialTabId) ?? villa.scenes[0];

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [villa.id, initialTabId]);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const adjustZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.min(Math.max(Number((prev + delta).toFixed(2)), 1), 3);
      if (next <= 1.01) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault();
      adjustZoom(ev.deltaY < 0 ? 0.3 : -0.3);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Inspect ${villa.name} — ${scene.label}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#16171A]/95 text-[#F4F0E8] backdrop-blur-md"
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 px-4 py-3 sm:px-6">
        <div>
          <p className="font-mono-tabular text-xs text-[var(--sun-amber-bright)]">
            {villa.name} · {villa.orientationLabel} · {villa.sizeLabel}
          </p>
          <p className="font-display text-lg leading-tight sm:text-xl">
            {scene.title}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Inspect mode: photography stills or architectural floor plans"
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 p-1"
          >
            <button
              type="button"
              aria-pressed={inspectMode === "stills"}
              onClick={() => setInspectMode("stills")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                inspectMode === "stills"
                  ? "bg-[#F4F0E8] text-[#16171A]"
                  : "text-[#EAE4D8]/85 hover:text-white"
              }`}
            >
              Stills &amp; Joinery
            </button>
            <button
              type="button"
              aria-pressed={inspectMode === "floorplan"}
              onClick={() => setInspectMode("floorplan")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                inspectMode === "floorplan"
                  ? "bg-[#E09338] text-[#16171A]"
                  : "text-[#EAE4D8]/85 hover:text-white"
              }`}
            >
              2D Floor Plans
            </button>
          </div>

          {inspectMode === "stills" && (
            <>
              <div
                role="tablist"
                aria-label="Inspect villa scene still"
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/30 p-1"
              >
                {villa.scenes.map((item) => {
                  const active = item.id === scene.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSelectTab(item.id)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${active
                          ? "bg-[var(--sun-amber-bright)] text-[#16171A]"
                          : "text-[#EAE4D8]/85 hover:text-white"
                        }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/30 px-2 py-1">
                <button
                  type="button"
                  onClick={() => adjustZoom(-0.5)}
                  aria-label="Zoom out"
                  disabled={zoom <= 1}
                  className="rounded-full p-1 text-[#EAE4D8] hover:text-white disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="font-mono-tabular min-w-[3.2rem] text-center text-xs text-[#EAE4D8]">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => adjustZoom(0.5)}
                  aria-label="Zoom in"
                  disabled={zoom >= 3}
                  className="rounded-full p-1 text-[#EAE4D8] hover:text-white disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  aria-label="Reset zoom"
                  className="rounded-full px-2 py-0.5 text-xs text-[#B8B2A6] hover:text-white"
                >
                  Reset
                </button>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspect viewer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1.5 text-xs font-medium text-[#F4F0E8] hover:border-[#E09338]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Body: Interactive Stills OR 2D Architectural Floor Plans */}
      {inspectMode === "floorplan" ? (
        <div className="flex flex-1 items-center justify-center overflow-y-auto p-4 sm:p-8">
          <FloorPlanViewer
            unitId={villa.id}
            wallFinishId={wallFinishId}
            timberFinishId={timberFinishId}
            onSelectUnit={onSelectUnit}
          />
        </div>
      ) : (
        <div
          ref={stageRef}
          onDoubleClick={() => {
            if (zoom > 1.2) {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            } else {
              setZoom(2);
            }
          }}
          onPointerDown={(ev) => {
            if (zoom <= 1) return;
            dragRef.current = {
              active: true,
              startX: ev.clientX,
              startY: ev.clientY,
              origX: pan.x,
              origY: pan.y,
            };
            ev.currentTarget.setPointerCapture(ev.pointerId);
          }}
          onPointerMove={(ev) => {
            if (!dragRef.current.active) return;
            const limit = (zoom - 1) * 380;
            const nx = dragRef.current.origX + (ev.clientX - dragRef.current.startX);
            const ny = dragRef.current.origY + (ev.clientY - dragRef.current.startY);
            setPan({
              x: Math.min(Math.max(nx, -limit), limit),
              y: Math.min(Math.max(ny, -limit * 0.7), limit * 0.7),
            });
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          className={`relative flex flex-1 items-center justify-center overflow-hidden p-4 select-none sm:p-8 ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
            }`}
        >
          <div
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
            className="max-h-full max-w-6xl transition-transform duration-150 ease-out"
          >
            <VillaPosterImage
              posterUrl={scene.posterUrl}
              fallbackPosterUrl={scene.fallbackPosterUrl}
              alt={scene.alt}
              className="max-h-[76vh] w-auto rounded-lg object-contain shadow-2xl"
            />
          </div>
        </div>
      )}

      <div className="border-t border-white/10 px-4 py-2.5 text-center text-xs text-[#B8B2A6]">
        {inspectMode === "floorplan"
          ? "Click any room zone to inspect exact room dimensions · Switch Ground & Upper levels above"
          : "Scroll or double-click to zoom · Drag when zoomed to inspect architectural joinery & finishes"}
      </div>
    </div>
  );
}

function formatSolarClock(hourFloat: number) {
  const hrs = Math.floor(hourFloat);
  const mins = Math.round((hourFloat - hrs) * 60);
  const adjustedHrs = mins === 60 ? hrs + 1 : hrs;
  const adjustedMins = mins === 60 ? 0 : mins;
  const norm = Math.min(Math.max((hourFloat - 8.5) / 10.75, 0), 1);
  const elevationDeg = Math.round(Math.sin(norm * Math.PI) * 52 + 4);
  const dir = hourFloat < 12.8 ? "E" : "W";
  return {
    clock: `${String(adjustedHrs).padStart(2, "0")}:${String(adjustedMins).padStart(2, "0")}`,
    elevation: `${elevationDeg}° ${dir}`,
  };
}

export function DaylightStage({
  selectedUnitId,
  onSelectUnit,
  wallFinishId,
  timberFinishId,
  viewMode: controlledViewMode,
  onChangeViewMode,
  requestedHotspotId = null,
  headingLevel = "h1",
}: DaylightStageProps) {
  const HeadingTag = headingLevel;
  const runwayRef = useRef<HTMLDivElement>(null);
  const [internalViewMode, setInternalViewMode] = useState<"video" | "3d">("video");
  const viewMode = controlledViewMode ?? internalViewMode;
  const setViewMode = (mode: "video" | "3d") => {
    setInternalViewMode(mode);
    onChangeViewMode?.(mode);
  };
  const prevViewModeRef = useRef(viewMode);
  useEffect(() => {
    if (viewMode === "3d" && prevViewModeRef.current !== "3d" && !requestedHotspotId) {
      setIntroStage(1);
      setIntroActive(true);
      setReplayIntroTriggerId((n) => n + 1);
    }
    prevViewModeRef.current = viewMode;
  }, [viewMode, requestedHotspotId]);

  const [activeVideoId, setActiveVideoId] =
    useState<VillaVideoTabId>("arrival");
  const [inspectOpen, setInspectOpen] = useState(false);
  const [envChecked, setEnvChecked] = useState(false);
  const [preferPosterOnly, setPreferPosterOnly] = useState(false);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [freeExplore, setFreeExplore] = useState(false);
  const [masterplanMode, setMasterplanMode] = useState(false);
  const [terraceHorizonMode, setTerraceHorizonMode] = useState(false);
  const [cutawayOverride, setCutawayOverride] = useState<boolean | null>(null);
  const [clayMode, setClayMode] = useState(false);
  const [arSpecsMode, setArSpecsMode] = useState(false);
  const [introActive, setIntroActive] = useState(true);
  const [introStage, setIntroStage] = useState(1);
  const [replayIntroTriggerId, setReplayIntroTriggerId] = useState(0);
  const [solarOverride, setSolarOverride] = useState<number | null>(null);
  const [showAllPins, setShowAllPins] = useState(false);
  const [activeHotspot, setActiveHotspot] =
    useState<ArchitecturalHotspot | null>(null);
  const [activeInsideView, setActiveInsideView] =
    useState<InsideViewPreset | null>(null);
  const [insideFlightId, setInsideFlightId] = useState(0);
  const [scanTriggerId, setScanTriggerId] = useState(0);

  const LIGHT_MOODS = [
    { id: "morning", label: "Morning", hour: 10.2 },
    { id: "noon", label: "Daylight", hour: 13.8 },
    { id: "golden", label: "Golden Dusk", hour: 17.45 },
    { id: "twilight", label: "Twilight", hour: 18.75 },
  ] as const;

  // Detect mobile viewport or data-saver / slow cellular connections for poster fallback
  useEffect(() => {
    const mobileMq = window.matchMedia("(max-width: 767px)");
    const navConn = (navigator as Navigator & { connection?: NetworkInfoLike })
      .connection;

    const evaluateConnection = () => {
      const slowConnection = Boolean(
        navConn?.saveData ||
        (navConn?.effectiveType &&
          ["slow-2g", "2g", "3g"].includes(navConn.effectiveType)),
      );
      setPreferPosterOnly(mobileMq.matches || slowConnection);
      setEnvChecked(true);
    };

    evaluateConnection();
    mobileMq.addEventListener("change", evaluateConnection);
    navConn?.addEventListener?.("change", evaluateConnection);
    return () => {
      mobileMq.removeEventListener("change", evaluateConnection);
      navConn?.removeEventListener?.("change", evaluateConnection);
    };
  }, []);

  const selectedUnit = useMemo(
    () => VILLA_UNITS.find((u) => u.id === selectedUnitId) ?? VILLA_UNITS[3],
    [selectedUnitId],
  );

  const villaConfig = useMemo(
    () => getVillaArchitectureConfig(selectedUnit.id),
    [selectedUnit.id],
  );

  const activeVillaMedia = useMemo(
    () => getVillaMediaEntry(selectedUnit.id),
    [selectedUnit.id],
  );

  useEffect(() => {
    if (!requestedHotspotId) return;
    const match = villaConfig.hotspots.find((h) => h.id === requestedHotspotId);
    if (!match) return;
    setInternalViewMode("3d");
    onChangeViewMode?.("3d");
    setIntroActive(false);
    setActiveInsideView(null);
    setActiveHotspot(match);
    setShowAllPins(true);
    setFreeExplore(false);
    if (match.meshName === "TravertineStairs") {
      setCutawayOverride(true);
    }
  }, [requestedHotspotId, villaConfig, onChangeViewMode]);

  // Sync scroll progress to GSAP ScrollTrigger only when active in 3D View
  useEffect(() => {
    if (viewMode !== "3d") return;
    const runway = runwayRef.current;
    if (!runway) return;

    const trigger = ScrollTrigger.create({
      trigger: runway,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });
    ScrollTrigger.refresh();

    return () => {
      trigger.kill();
      ScrollTrigger.refresh();
    };
  }, [viewMode]);

  const chapters = villaConfig.chapters;
  const insideViews = villaConfig.insideViews;
  const hotspots = villaConfig.hotspots;

  const activeChapterIndex = useMemo(() => {
    const raw = Math.round(scrollProgress * (chapters.length - 1));
    return Math.min(Math.max(raw, 0), chapters.length - 1);
  }, [scrollProgress, chapters.length]);

  const activeChapter = chapters[activeChapterIndex];

  const solarHour = solarOverride ?? activeChapter.solarHour;
  const cutaway = cutawayOverride ?? Boolean(activeChapter.cutaway);
  const solarReadout = formatSolarClock(solarHour);

  const jumpToChapter = (index: number) => {
    setIntroActive(false);
    setFreeExplore(false);
    setMasterplanMode(false);
    setTerraceHorizonMode(false);
    setActiveHotspot(null);
    setActiveInsideView(null);
    setCutawayOverride(null);
    setSolarOverride(null);

    const runway = runwayRef.current;
    if (!runway) return;
    const totalScrollable = runway.offsetHeight - window.innerHeight;
    const targetY =
      runway.offsetTop +
      (index / (chapters.length - 1)) * Math.max(totalScrollable, 0);

    if (window.__marenLenis) {
      window.__marenLenis.scrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const handleSelectHotspot = (hotspot: ArchitecturalHotspot) => {
    setIntroActive(false);
    setActiveInsideView(null);
    setMasterplanMode(false);
    setTerraceHorizonMode(false);
    setActiveHotspot(hotspot);
    setFreeExplore(false);
    setScanTriggerId((n) => n + 1);
    if (hotspot.meshName === "TravertineStairs") {
      setCutawayOverride(true);
    }
  };

  const handleSelectResidence = (unitId: string) => {
    const isSameVilla = unitId === selectedUnit.id;
    if (isSameVilla && !CONSTRUCTION_CONFIG.replayOnSameVillaClick) {
      return;
    }
    setActiveHotspot(null);
    setActiveInsideView(null);
    setTerraceHorizonMode(false);
    setCutawayOverride(null);
    setFreeExplore(false);
    setMasterplanMode(false);
    setIntroStage(1);
    setIntroActive(true);
    setReplayIntroTriggerId((n) => n + 1);
    if (!isSameVilla) {
      onSelectUnit(unitId);
    }
  };

  const handleEnterInsideView = (view: InsideViewPreset) => {
    setIntroActive(false);
    setActiveHotspot(null);
    setMasterplanMode(false);
    setTerraceHorizonMode(false);
    setFreeExplore(false);
    setCutawayOverride(false);
    setActiveInsideView(view);
    setInsideFlightId((n) => n + 1);
  };

  const handleReplayIntro = () => {
    setActiveHotspot(null);
    setActiveInsideView(null);
    setMasterplanMode(false);
    setTerraceHorizonMode(false);
    setFreeExplore(false);
    setCutawayOverride(false);
    setIntroStage(1);
    setIntroActive(true);
    setReplayIntroTriggerId((n) => n + 1);
  };

  const resetCameraToScroll = () => {
    setIntroActive(false);
    setActiveHotspot(null);
    setActiveInsideView(null);
    setMasterplanMode(false);
    setTerraceHorizonMode(false);
    setFreeExplore(false);
    setCutawayOverride(null);
    setSolarOverride(null);
  };

  const activeVideoSlide =
    activeVillaMedia.scenes.find((s) => s.id === activeVideoId) ??
    activeVillaMedia.scenes[0];

  return (
    <section
      id="daylight"
      ref={runwayRef}
      aria-label={
        viewMode === "video"
          ? "Architectural film showcase"
          : "Interactive 3D architectural daylight explorer"
      }
      className={`relative bg-[#16171A] ${viewMode === "3d" ? "h-[240vh]" : "h-[100svh]"
        }`}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {viewMode === "video" ? (
          <HeroVideoBackdrop
            activeVilla={activeVillaMedia}
            activeTabId={activeVideoId}
            envChecked={envChecked}
            preferPosterOnly={preferPosterOnly}
          />
        ) : (
          <SceneWrapper
            selectedUnitId={selectedUnit.id}
            scrollProgress={scrollProgress}
            freeExplore={freeExplore}
            cutaway={cutaway}
            clayMode={clayMode}
            arSpecsMode={arSpecsMode}
            introActive={introActive}
            replayIntroTriggerId={replayIntroTriggerId}
            masterplanMode={masterplanMode}
            terraceHorizonMode={terraceHorizonMode}
            wallFinishId={wallFinishId}
            timberFinishId={timberFinishId}
            solarHour={solarHour}
            unitAzimuthDeg={selectedUnit.azimuthDeg}
            activeHotspot={activeHotspot}
            activeInsideView={activeInsideView}
            insideFlightId={insideFlightId}
            scanTriggerId={scanTriggerId}
            showAllPins={showAllPins}
            onSelectHotspot={handleSelectHotspot}
            onUserOrbitStart={() => setFreeExplore(true)}
            onIntroStageChange={(stage) => setIntroStage(stage)}
            onIntroComplete={() => setIntroActive(false)}
            onSelectPlot={(unitId) => {
              onSelectUnit(unitId);
              setMasterplanMode(false);
            }}
          />
        )}

        {/* Subtle legibility gradient along lower viewport edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-72 bg-gradient-to-t from-[#16171A]/90 via-[#16171A]/48 to-transparent"
        />

        {/* Top Navigation Controls & Lower Architectural Overlay */}
        <div className="pointer-events-none absolute inset-0 z-30 mx-auto flex max-w-[1440px] flex-col justify-between px-4 pt-20 pb-4 sm:px-6 sm:pt-22 sm:pb-6 md:px-10 md:pb-9">
          {/* Top Bar: Chapters / Video Tabs · 3D Inside · Villa I–IV Switcher · Video / 3D View Toggle */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2">
            {/* Tab Pills: Video View vs Active Intro Act Pill vs 3D Chapters */}
            {viewMode === "video" ? (
              <div
                role="tablist"
                aria-label="Architectural video scenes"
                className="liquid-glass-pill inline-flex items-center gap-1 rounded-full p-1"
              >
                {activeVillaMedia.scenes.map((scene) => {
                  const isCurrent = scene.id === activeVideoId;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => setActiveVideoId(scene.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors duration-200 sm:px-3.5 ${isCurrent
                          ? "bg-[var(--sun-amber-bright)] text-[#16171A]"
                          : "text-[#EAE4D8]/85 hover:text-white"
                        }`}
                    >
                      {scene.label}
                    </button>
                  );
                })}
              </div>
            ) : introActive ? (
              <div
                aria-live="polite"
                className="liquid-glass-pill inline-flex flex-wrap items-center gap-2.5 rounded-full px-3.5 py-1.5 text-[#F4F0E8] shadow-xl"
              >
                <span className="font-mono-tabular text-[11px] font-semibold tracking-[0.06em] text-[var(--sun-amber-bright)]">
                  0{introStage}/06 ·{" "}
                  {(
                    ORDERED_CONSTRUCTION_PHASES.find((p) => p.id === introStage) ??
                    ORDERED_CONSTRUCTION_PHASES[0]
                  ).label}
                </span>
                <div className="hidden items-center gap-1 sm:flex" aria-hidden="true">
                  {ORDERED_CONSTRUCTION_PHASES.map((phase) => {
                    const isNow = introStage === phase.id;
                    const isDone = introStage > phase.id;
                    return (
                      <span
                        key={phase.id}
                        title={`0${phase.id} · ${phase.label}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          isNow
                            ? "w-5 bg-[var(--sun-amber-bright)]"
                            : isDone
                              ? "w-2.5 bg-[#EAE4D8]/80"
                              : "w-2.5 bg-white/20"
                        }`}
                      />
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setIntroActive(false)}
                  className="ml-0.5 rounded-full border border-white/20 px-2.5 py-0.5 text-[11px] font-medium text-[#F4F0E8] transition-colors hover:border-[#E09338] hover:text-white"
                >
                  Skip
                </button>
              </div>
            ) : (
              <div
                role="tablist"
                aria-label="Spatial walkthrough chapters"
                className="liquid-glass-pill inline-flex items-center gap-1 rounded-full p-1"
              >
                {chapters.map((chapter, idx) => {
                  const isCurrent =
                    idx === activeChapterIndex &&
                    !activeHotspot &&
                    !activeInsideView &&
                    !masterplanMode &&
                    !freeExplore;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => jumpToChapter(idx)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors duration-200 sm:px-3 ${isCurrent
                          ? "bg-[var(--sun-amber-bright)] text-[#16171A]"
                          : "text-[#EAE4D8]/85 hover:text-white"
                        }`}
                    >
                      {chapter.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  role="tab"
                  aria-selected={masterplanMode}
                  onClick={() => {
                    setIntroActive(false);
                    setActiveHotspot(null);
                    setActiveInsideView(null);
                    setTerraceHorizonMode(false);
                    setFreeExplore(false);
                    setMasterplanMode((prev) => !prev);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium sm:px-3 ${
                    masterplanMode
                      ? "bg-[#E09338] text-[#16171A]"
                      : "text-[#EAE4D8]/90 hover:text-white"
                  }`}
                >
                  <MapIcon className="h-3 w-3" aria-hidden="true" />
                  <span>Enclave</span>
                </button>
              </div>
            )}

            {/* Center 3D-Only Navigation: Inside Room Fly-Throughs (hidden cleanly during Intro reveal) */}
            {viewMode === "3d" && !introActive && (
              <div
                role="group"
                aria-label="Fly inside architectural rooms"
                className="inline-flex flex-wrap items-center gap-1 rounded-full border border-white/15 bg-[#16171A]/82 p-1 backdrop-blur-md"
              >
                <span className="inline-flex items-center gap-1 px-2 text-xs font-medium text-[#E09338]">
                  <DoorOpen className="h-3 w-3" aria-hidden="true" />
                  <span>Inside</span>
                </span>
                {insideViews.map((view) => {
                  const isActive = activeInsideView?.id === view.id;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleEnterInsideView(view)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors duration-200 ${isActive
                          ? "bg-[#E09338] text-[#16171A]"
                          : "text-[#EAE4D8]/90 hover:text-white"
                        }`}
                    >
                      {view.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Villa I–IV Residence Switcher (shared across Video View & 3D View) */}
            <div
              role="group"
              aria-label="Select villa residence"
              className="liquid-glass-pill inline-flex items-center gap-1 rounded-full p-1"
            >
              {VILLA_MEDIA_ENTRIES.map((villa) => {
                const isSelected = villa.id === activeVillaMedia.id;
                return (
                  <button
                    key={villa.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectResidence(villa.id)}
                    className={`rounded-full px-2 py-1 text-xs font-medium transition-colors duration-100 sm:px-2.5 ${isSelected
                        ? "bg-[#F4F0E8] font-semibold !text-[#16171A]"
                        : "text-[#EAE4D8]/80 hover:text-white"
                      }`}
                  >
                    {villa.name}
                  </button>
                );
              })}
            </div>

            {/* Top-Right View Mode Switcher: Video View / 3D View */}
            <div
              role="group"
              aria-label="Toggle between Video View and interactive 3D View"
              className="liquid-glass-pill ml-auto inline-flex items-center gap-1 rounded-full p-1"
            >
              <button
                type="button"
                aria-pressed={viewMode === "video"}
                onClick={() => setViewMode("video")}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors duration-200 sm:px-3 ${viewMode === "video"
                    ? "bg-[#F4F0E8] text-[#16171A]"
                    : "text-[#EAE4D8]/85 hover:text-white"
                  }`}
              >
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Video View</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "3d"}
                onClick={() => setViewMode("3d")}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors duration-200 sm:px-3 ${viewMode === "3d"
                    ? "bg-[var(--sun-amber-bright)] text-[#16171A]"
                    : "text-[#EAE4D8]/85 hover:text-white"
                  }`}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                <span>3D View</span>
              </button>
            </div>
          </div>

          {/* Bottom Split: Left Narrative / Room Card · Right 3D Workbench (interactive during construction too) */}
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between lg:gap-5">
            {/* Left Copy Block */}
            <div className="pointer-events-auto max-w-xl text-[#F4F0E8]">
              {viewMode === "video" ? (
                <div className="liquid-glass-card rounded-xl p-4 sm:p-5">
                  <p className="font-mono-tabular mb-1.5 text-xs text-[var(--sun-amber-bright)]">
                    {activeVillaMedia.name} · {activeVillaMedia.facingLabel} ·{" "}
                    {activeVillaMedia.sizeLabel}
                  </p>
                  <HeadingTag className="font-display text-2xl leading-[1.08] tracking-[-0.02em] sm:text-4xl lg:text-[2.85rem]">
                    {activeVideoSlide.title}
                  </HeadingTag>
                  <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#EAE4D8]/92 sm:mt-2.5 sm:text-sm">
                    {activeVideoSlide.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-2.5">
                    <button
                      type="button"
                      onClick={() => setInspectOpen(true)}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--sun-amber-bright)] px-3.5 py-2 text-xs font-medium text-[#16171A] transition-transform duration-150 active:scale-[0.98] sm:px-4 sm:text-sm"
                    >
                      <ZoomIn className="h-4 w-4" aria-hidden="true" />
                      <span>Inspect</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("3d")}
                      className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#16171A]/70 px-3.5 py-2 text-xs font-medium text-[#F4F0E8] backdrop-blur-sm transition-colors hover:border-[#E09338] sm:px-4 sm:text-sm"
                    >
                      <Box className="h-4 w-4 text-[#E09338]" aria-hidden="true" />
                      <span>Open Interactive 3D View</span>
                    </button>
                  </div>
                </div>
              ) : activeInsideView ? (
                <div className="rounded-xl border border-[#E09338]/40 bg-[#16171A]/90 p-4 backdrop-blur-md sm:p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <HeadingTag className="font-display text-2xl leading-tight sm:text-3xl">
                        {terraceHorizonMode
                          ? `${selectedUnit.name} Terrace Horizon (${selectedUnit.azimuthDeg}° W)`
                          : activeInsideView.title}
                      </HeadingTag>
                      <p className="font-mono-tabular mt-1 text-xs text-[var(--sun-amber-bright)]">
                        {terraceHorizonMode
                          ? `Real-World Sunset Axis · ${solarReadout.elevation} Solar Elevation`
                          : activeInsideView.specs}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={resetCameraToScroll}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-xs text-[#F4F0E8] hover:border-[#E09338]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Exit Outside</span>
                    </button>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#EAE4D8]">
                    {terraceHorizonMode
                      ? `Looking directly outward from ${activeInsideView.label.toLowerCase()} level along ${selectedUnit.name}'s ${selectedUnit.azimuthDeg}° lagoon sunset sightline.`
                      : activeInsideView.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTerraceHorizonMode((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        terraceHorizonMode
                          ? "bg-[#E09338] text-[#16171A]"
                          : "border border-[#E09338]/55 bg-[#E09338]/15 text-[#F6BA6F] hover:bg-[#E09338]/25"
                      }`}
                    >
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {terraceHorizonMode ? "Back Inside Room" : "View from Terrace"}
                      </span>
                    </button>
                    <span className="text-xs text-[#B8B2A6]">
                      Drag to look around or switch rooms above.
                    </span>
                  </div>
                </div>
              ) : activeHotspot ? (
                <div className="rounded-xl border border-[#E09338]/40 bg-[#16171A]/88 p-4 backdrop-blur-md sm:p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <HeadingTag className="font-display text-2xl leading-tight">
                        {activeHotspot.label}
                      </HeadingTag>
                      <p className="font-mono-tabular mt-1 text-xs text-[var(--sun-amber-bright)]">
                        {activeHotspot.dimensions}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={resetCameraToScroll}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-xs text-[#F4F0E8] hover:border-[#E09338]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Return to Tour</span>
                    </button>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#EAE4D8]">
                    {activeHotspot.description}
                  </p>
                  <p className="mt-1.5 text-xs text-[#B8B2A6]">
                    Finish: {activeHotspot.material}
                  </p>
                </div>
              ) : (
                <div className="liquid-glass-card rounded-xl p-4 sm:p-5">
                  <p className="font-mono-tabular mb-1.5 text-xs text-[var(--sun-amber-bright)]">
                    {masterplanMode
                      ? "West Peninsula Enclave · Plots I – IV Side-by-Side"
                      : `${activeVillaMedia.name} · ${activeVillaMedia.facingLabel} · ${activeVillaMedia.sizeLabel}`}
                  </p>
                  <HeadingTag className="font-display text-2xl leading-[1.08] tracking-[-0.02em] sm:text-4xl lg:text-[2.85rem]">
                    {masterplanMode
                      ? "Four Waterfront Plots Along Sunset Water"
                      : activeChapterIndex === 0
                        ? `${selectedUnit.name} · ${villaConfig.architecturalSubtitle}`
                        : activeChapter.title}
                  </HeadingTag>
                  <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#EAE4D8]/92 sm:mt-3 sm:text-sm">
                    {masterplanMode
                      ? "Click any floating Plot I–IV badge above to fly directly along the peninsula seawall onto that residence."
                      : activeChapter.detail}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIntroActive(false);
                        setActiveInsideView(null);
                        setFreeExplore((prev) => !prev);
                        setActiveHotspot(null);
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--sun-amber-bright)] px-3.5 py-2 text-xs font-medium text-[#16171A] transition-transform duration-150 active:scale-[0.98] sm:px-4 sm:text-sm"
                    >
                      <Compass className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {freeExplore ? "Lock to Scroll Path" : "Explore 3D Freely"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEnterInsideView(insideViews[0])}
                      className="inline-flex items-center gap-2 rounded-full border border-[#E09338]/60 bg-[#16171A]/70 px-3.5 py-2 text-xs font-medium text-[#F4F0E8] backdrop-blur-sm hover:border-[#E09338] sm:px-4 sm:text-sm"
                    >
                      <DoorOpen className="h-4 w-4 text-[#E09338]" aria-hidden="true" />
                      <span>Step Inside</span>
                    </button>
                    {hotspots[0] && (
                      <button
                        type="button"
                        onClick={() => handleSelectHotspot(hotspots[0])}
                        className="hidden items-center gap-2 rounded-full border border-white/25 bg-[#16171A]/65 px-3.5 py-2 text-xs font-medium text-[#F4F0E8] backdrop-blur-sm hover:border-[#E09338] sm:inline-flex sm:px-4 sm:text-sm"
                      >
                        <span>{hotspots[0].label}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Interactive Workbench Panel (shown in 3D View only) */}
            {viewMode === "3d" && (
              <div className="liquid-glass-card pointer-events-auto w-full max-w-md rounded-xl border border-white/14 bg-[#121317]/82 p-3.5 text-[#F4F0E8] shadow-2xl sm:p-4">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="solar-time-slider"
                    className="flex items-center gap-2 text-xs font-medium text-[#F4F0E8]"
                  >
                    <Sun
                      className="h-3.5 w-3.5 text-[var(--sun-amber-bright)]"
                      aria-hidden="true"
                    />
                    <span>Daylight &amp; Atmosphere</span>
                  </label>
                  <span className="font-mono-tabular text-xs text-[var(--sun-amber-bright)]">
                    {solarReadout.clock} · {solarReadout.elevation}
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Coastal lighting mood presets"
                  className="mt-2.5 grid grid-cols-4 gap-1 rounded-full border border-white/15 bg-black/45 p-0.5"
                >
                  {LIGHT_MOODS.map((mood) => {
                    const active = Math.abs(solarHour - mood.hour) < 0.35;
                    return (
                      <button
                        key={mood.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSolarOverride(mood.hour)}
                        className={`rounded-full px-2 py-1 text-[11px] font-medium ${
                          active
                            ? "bg-[#E09338] text-[#16171A] shadow-sm"
                            : "text-[#F4F0E8]/90 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {mood.label}
                      </button>
                    );
                  })}
                </div>

                <input
                  id="solar-time-slider"
                  type="range"
                  min={8.5}
                  max={19.25}
                  step={0.05}
                  value={solarHour}
                  onChange={(e) => setSolarOverride(parseFloat(e.target.value))}
                  aria-label="Adjust time of day sunlight angle"
                  className="solar-slider mt-2.5 w-full sm:mt-3"
                />

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2.5 sm:mt-3 sm:pt-3">
                  <button
                    type="button"
                    aria-pressed={cutaway}
                    onClick={() => {
                      setIntroActive(false);
                      setCutawayOverride(!cutaway);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors ${cutaway
                        ? "border-[#E09338] bg-[#E09338]/20 text-[#F4F0E8]"
                        : "border-white/20 text-[#EAE4D8] hover:border-white/40"
                      }`}
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{cutaway ? "Close Roof" : "Cutaway"}</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={clayMode}
                    onClick={() => {
                      setIntroActive(false);
                      setClayMode((prev) => !prev);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors ${clayMode
                        ? "border-[#EAE4D8] bg-[#EAE4D8]/22 text-white"
                        : "border-white/20 text-[#EAE4D8] hover:border-white/40"
                      }`}
                  >
                    <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clay Study</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={arSpecsMode}
                    onClick={() => {
                      setIntroActive(false);
                      setArSpecsMode((prev) => !prev);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors ${arSpecsMode
                        ? "border-[#E09338] bg-[#E09338]/20 text-[#F6BA6F]"
                        : "border-white/20 text-[#EAE4D8] hover:border-white/40"
                      }`}
                  >
                    <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>AR Specs</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIntroActive(false);
                      setScanTriggerId((n) => n + 1);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/35 bg-cyan-400/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-400/20"
                  >
                    <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Scan Model</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={showAllPins}
                    onClick={() => setShowAllPins((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors ${showAllPins
                        ? "border-[#E09338] bg-[#E09338]/20 text-[#F4F0E8]"
                        : "border-white/20 text-[#EAE4D8] hover:border-white/40"
                      }`}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showAllPins ? "All Pins" : "Pins Auto"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReplayIntro}
                    title="Replay 4-Act Floorplan-to-3D Intro"
                    className="inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1.5 text-xs font-medium text-[#EAE4D8] transition-colors hover:border-[#E09338] hover:text-white"
                  >
                    <Play className="h-3 w-3 text-[#E09338]" aria-hidden="true" />
                    <span>Replay Intro</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Slim Right-Edge Vertical Architectural Chapter Rail (Desktop 3D View) */}
        {viewMode === "3d" && !introActive && (
          <nav
            aria-label="Architectural chapter rail"
            className="pointer-events-auto absolute top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex"
          >
            {chapters.map((chapter, idx) => {
              const isCurrent =
                idx === activeChapterIndex &&
                !activeHotspot &&
                !activeInsideView &&
                !masterplanMode &&
                !freeExplore;
              return (
                <button
                  key={`rail-${chapter.id}`}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  aria-label={`Jump to chapter ${idx + 1}: ${chapter.label}`}
                  className="group flex items-center gap-2 py-0.5 text-right"
                >
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono-tabular text-[10px] tracking-[0.12em] uppercase transition-opacity ${
                      isCurrent
                        ? "bg-[#121317]/75 text-[var(--sun-amber-bright)] opacity-100 backdrop-blur-sm"
                        : "bg-[#121317]/60 text-[#EAE4D8]/85 opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    0{idx + 1} · {chapter.label}
                  </span>
                  <span
                    className={`block h-[2px] rounded-full transition-all duration-300 ${
                      isCurrent
                        ? "w-7 bg-[var(--sun-amber-bright)]"
                        : "w-3 bg-white/35 group-hover:w-5 group-hover:bg-white/75"
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {inspectOpen && (
        <VillaZoomModal
          villa={activeVillaMedia}
          initialTabId={activeVideoId}
          onSelectTab={setActiveVideoId}
          onSelectUnit={handleSelectResidence}
          wallFinishId={wallFinishId}
          timberFinishId={timberFinishId}
          onClose={() => setInspectOpen(false)}
        />
      )}
    </section>
  );
}
