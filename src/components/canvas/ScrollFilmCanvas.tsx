"use client";

import { useEffect, useRef } from "react";

interface ScrollFilmCanvasProps {
  progress: number;
  frameCount: number;
  lowBasePath: string;
  hdBasePath: string;
  posterSrc: string;
  reducedMotion: boolean;
}

function formatFrameUrl(basePath: string, indexZeroBased: number) {
  const num = String(indexZeroBased + 1).padStart(3, "0");
  return `${basePath}/frame-${num}.webp`;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  alpha = 1,
) {
  if (!img.complete || img.naturalWidth === 0) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = canvasWidth / canvasHeight;

  let drawW = canvasWidth;
  let drawH = canvasHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    drawW = canvasWidth;
    drawH = canvasWidth / imgRatio;
    offsetY = (canvasHeight - drawH) * 0.5;
  } else {
    drawH = canvasHeight;
    drawW = canvasHeight * imgRatio;
    offsetX = (canvasWidth - drawW) * 0.5;
  }

  ctx.globalAlpha = alpha;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

/**
 * Draws a scroll-controlled image sequence with:
 * 1. Progressive loading (coarse `low/` first, crisp `hd/` second).
 * 2. Weighted damping toward scroll target.
 * 3. Dual-frame alpha blending between nearest frames for 60fps smoothness.
 * 4. Automatic rAF pause once settled to avoid idle battery/GPU burn.
 */
export function ScrollFilmCanvas({
  progress,
  frameCount,
  lowBasePath,
  hdBasePath,
  posterSrc,
  reducedMotion,
}: ScrollFilmCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const hdLoadedRef = useRef<boolean[]>([]);
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const posterImgRef = useRef<HTMLImageElement | null>(null);

  const paintRef = useRef<() => void>(() => {});

  paintRef.current = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    if (w === 0 || h === 0) return;

    const clamped = Math.min(Math.max(currentFrameRef.current, 0), frameCount - 1);
    const idxA = Math.floor(clamped);
    const idxB = Math.min(idxA + 1, frameCount - 1);
    const blend = clamped - idxA;

    const findBestLoaded = (idx: number): HTMLImageElement | null => {
      const direct = framesRef.current[idx];
      if (direct && direct.complete && direct.naturalWidth > 0) return direct;
      for (let offset = 1; offset < frameCount; offset++) {
        const prev = framesRef.current[idx - offset];
        if (prev && prev.complete && prev.naturalWidth > 0) return prev;
        const next = framesRef.current[idx + offset];
        if (next && next.complete && next.naturalWidth > 0) return next;
      }
      return posterImgRef.current;
    };

    const imgA = findBestLoaded(idxA);
    const imgB = findBestLoaded(idxB);

    ctx.clearRect(0, 0, w, h);
    if (imgA) {
      drawCoverImage(ctx, imgA, w, h, 1);
    }
    if (imgB && imgB !== imgA && blend > 0.01) {
      drawCoverImage(ctx, imgB, w, h, blend);
    }
    ctx.globalAlpha = 1;
  };

  // Start or wake the self-pausing damping animation loop
  const scheduleTick = () => {
    if (rafIdRef.current !== null) return;

    const tick = () => {
      rafIdRef.current = null;
      if (reducedMotion) {
        currentFrameRef.current = targetFrameRef.current;
        paintRef.current();
        return;
      }

      const diff = targetFrameRef.current - currentFrameRef.current;
      if (Math.abs(diff) < 0.01) {
        currentFrameRef.current = targetFrameRef.current;
        paintRef.current();
        return;
      }

      // Weighted Steadicam-like lag behind scroll
      currentFrameRef.current += diff * 0.16;
      paintRef.current();
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  };

  // Update target frame when scroll progress changes
  useEffect(() => {
    const clamped = Math.min(Math.max(progress, 0), 1);
    targetFrameRef.current = clamped * Math.max(frameCount - 1, 0);
    scheduleTick();
  });

  // Resize canvas cleanly to container DPR
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const syncSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        paintRef.current();
      }
    };

    syncSize();
    const observer = new ResizeObserver(syncSize);
    if (canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  // Two-stage progressive frame loader: low-res first, HD upgrade second
  useEffect(() => {
    let cancelled = false;
    framesRef.current = new Array(frameCount).fill(null);
    hdLoadedRef.current = new Array(frameCount).fill(false);

    const poster = new Image();
    poster.src = posterSrc;
    poster.onload = () => {
      if (!cancelled) {
        posterImgRef.current = poster;
        paintRef.current();
      }
    };

    // Prioritize spread keyframes so full scroll range responds within ~1s
    const order: number[] = [];
    const seen = new Set<number>();
    for (const step of [8, 4, 2, 1]) {
      for (let i = 0; i < frameCount; i += step) {
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
      }
    }

    const loadImage = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    async function runBatch(
      indices: number[],
      basePath: string,
      isHd: boolean,
      concurrency: number,
    ) {
      let cursor = 0;
      const worker = async () => {
        while (!cancelled && cursor < indices.length) {
          const idx = indices[cursor++];
          try {
            const img = await loadImage(formatFrameUrl(basePath, idx));
            if (cancelled) return;
            if (isHd || !hdLoadedRef.current[idx]) {
              framesRef.current[idx] = img;
              if (isHd) hdLoadedRef.current[idx] = true;
            }
            if (Math.abs(idx - currentFrameRef.current) < 2.5) {
              paintRef.current();
            }
          } catch {
            // Skip missing frame safely
          }
        }
      };

      const workers = Array.from({ length: concurrency }, () => worker());
      await Promise.all(workers);
    }

    (async () => {
      await runBatch(order, lowBasePath, false, 6);
      if (cancelled) return;
      paintRef.current();
      await runBatch(order, hdBasePath, true, 4);
      if (!cancelled) paintRef.current();
    })();

    return () => {
      cancelled = true;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [frameCount, lowBasePath, hdBasePath, posterSrc]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Scroll-controlled architectural walk-up sequence"
      className="relative block h-full w-full"
    />
  );
}

