/**
 * Prepares Veo / real-footage video assets for smooth web playback:
 * 1. Extracts progressive `low/` (480px) and `hd/` (1600px) WebP sequences from
 *    `assets-raw/hero-walkthrough.mp4` into `public/frames/hero/`.
 * 2. Writes `src/data/heroFramesManifest.json` with exact frame count & dimensions.
 * 3. Losslessly strips audio (`-an`) and adds `-movflags +faststart` to room MP4s
 *    in `public/videos/rooms/` for instant streaming and muted autoplay.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const HERO_INPUT = path.resolve("assets-raw/hero-walkthrough.mp4");
const FRAMES_LOW_DIR = path.resolve("public/frames/hero/low");
const FRAMES_HD_DIR = path.resolve("public/frames/hero/hd");
const MANIFEST_PATH = path.resolve("src/data/heroFramesManifest.json");
const ROOM_VIDEOS_DIR = path.resolve("public/videos/rooms");

const MAX_HERO_FRAMES = 180;

function probeVideo(filePath) {
  const raw = execFileSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height,nb_frames,r_frame_rate:format=duration",
      "-of",
      "json",
      filePath,
    ],
    { encoding: "utf8" },
  );
  const parsed = JSON.parse(raw);
  const stream = parsed.streams?.[0] ?? {};
  const duration = Number.parseFloat(parsed.format?.duration ?? "0") || 4;
  const [num, den] = String(stream.r_frame_rate ?? "24/1")
    .split("/")
    .map(Number);
  const nativeFps = den ? num / den : 24;
  const estimatedTotal = Math.round(duration * nativeFps);
  return {
    width: stream.width ?? 1920,
    height: stream.height ?? 1080,
    duration,
    nativeFps,
    estimatedTotal,
  };
}

function cleanDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function extractHeroFrames() {
  if (!fs.existsSync(HERO_INPUT)) {
    throw new Error(`Missing hero source video at ${HERO_INPUT}`);
  }

  const meta = probeVideo(HERO_INPUT);
  // If native frames <= MAX_HERO_FRAMES, extract every native frame; otherwise cap evenly at 180
  const targetFps =
    meta.estimatedTotal <= MAX_HERO_FRAMES
      ? meta.nativeFps
      : MAX_HERO_FRAMES / meta.duration;

  cleanDir(FRAMES_LOW_DIR);
  cleanDir(FRAMES_HD_DIR);

  const fpsFilter = `fps=${targetFps.toFixed(4)}`;

  console.log(
    `Extracting low-res progressive frames from ${path.basename(HERO_INPUT)} (${meta.duration.toFixed(2)}s @ ${targetFps.toFixed(2)} fps)...`,
  );
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      HERO_INPUT,
      "-vf",
      `${fpsFilter},scale=480:-2`,
      "-frames:v",
      String(MAX_HERO_FRAMES),
      "-c:v",
      "libwebp",
      "-quality",
      "58",
      path.join(FRAMES_LOW_DIR, "frame-%03d.webp"),
    ],
    { stdio: "inherit" },
  );

  console.log("Extracting HD frames...");
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      HERO_INPUT,
      "-vf",
      `${fpsFilter},scale=1600:-2`,
      "-frames:v",
      String(MAX_HERO_FRAMES),
      "-c:v",
      "libwebp",
      "-quality",
      "84",
      path.join(FRAMES_HD_DIR, "frame-%03d.webp"),
    ],
    { stdio: "inherit" },
  );

  const lowFiles = fs
    .readdirSync(FRAMES_LOW_DIR)
    .filter((f) => f.endsWith(".webp"))
    .sort();
  const hdFiles = fs
    .readdirSync(FRAMES_HD_DIR)
    .filter((f) => f.endsWith(".webp"))
    .sort();

  const frameCount = Math.min(lowFiles.length, hdFiles.length);
  const manifest = {
    frameCount,
    width: meta.width,
    height: meta.height,
    durationSeconds: Number(meta.duration.toFixed(2)),
    lowBasePath: "/frames/hero/low",
    hdBasePath: "/frames/hero/hd",
  };

  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(
    `Wrote ${frameCount} frames (low + hd) and manifest at ${MANIFEST_PATH}`,
  );
}

function optimizeRoomVideos() {
  if (!fs.existsSync(ROOM_VIDEOS_DIR)) return;
  const files = fs
    .readdirSync(ROOM_VIDEOS_DIR)
    .filter((f) => f.endsWith(".mp4"));

  for (const file of files) {
    const fullPath = path.join(ROOM_VIDEOS_DIR, file);
    const tmpPath = path.join(ROOM_VIDEOS_DIR, `.tmp-${file}`);
    // Lossless video copy, drop audio stream (-an), enable faststart for web streaming
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        fullPath,
        "-c:v",
        "copy",
        "-an",
        "-movflags",
        "+faststart",
        tmpPath,
      ],
      { stdio: "pipe" },
    );
    fs.renameSync(tmpPath, fullPath);
    const sizeMb = (fs.statSync(fullPath).size / (1024 * 1024)).toFixed(2);
    console.log(`Optimized ${file} (${sizeMb} MB, muted + faststart)`);
  }
}

extractHeroFrames();
optimizeRoomVideos();

