---
name: MAREN — Four Lagoon Residences
description: Daylight-section 3D architectural residence showcase with limewash limestone, charcoal section poche, and golden-hour amber accents.
colors:
  limewash: "#F4F0E8"
  plaster: "#EAE4D8"
  charcoal: "#16171A"
  charcoal-raised: "#1E2024"
  ink-secondary: "#4B4A46"
  ink-light-muted: "#B8B2A6"
  sun-amber: "#B86B1B"
  sun-amber-bright: "#E09338"
  lagoon-blue: "#234357"
typography:
  display:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "2.85rem"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Baskervville, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  md: "8px"
  lg: "12px"
  pill: "9999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.sun-amber-bright}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
  button-dark:
    backgroundColor: "{colors.charcoal}"
    textColor: "{colors.limewash}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
---

# Design System: MAREN — Four Lagoon Residences

## Overview

**Creative North Star: "The Daylight Section"**

MAREN presents coastal waterfront residential architecture through the lens of an architectural daylight section drawing brought into real-time 3D. Rather than dark-glass SaaS card grids or static brochure galleries, the page alternates calm mineral plaster bands with a deep charcoal section-cut stage where live sun elevation, shadows, and reflections establish architectural proof.

**Key Characteristics:**
- Warm limewash and travertine paper grounds paired with deep structural charcoal contrast bands
- Self-hosted `Baskervville` display typography, `Schibsted Grotesk` UI copy, and tabular `JetBrains Mono` strictly for spatial dimensions and solar readouts
- Interactive Draco-compressed `.glb` villa model synchronized with Lenis smooth scrolling and GSAP ScrollTrigger

## Colors

The palette pairs sun-bleached coastal stone with structural charcoal section poche and a single amber daylight signal.

### Primary
- **Traveling Sunbeam Amber** (`#E09338` on dark / `#B86B1B` on light): Primary CTAs, active chapter tabs, solar time thumb, and structural mesh indicators.

### Secondary
- **Coastal Lagoon Blue** (`#234357` / `#1A4154` water depth / `#DCF0F6` low-E sky glass tint): Water surfaces, reserved-unit badge tint, cool shadow fill light, and sky reflections inside the 3D scene.

### Neutral
- **Limewash Ground** (`#F4F0E8`): Primary light page canvas and high-contrast ink on dark bands.
- **Raw Plaster** (`#EAE4D8`): Secondary tonal band for Materials and Booking form container.
- **Section Poche Charcoal** (`#16171A`): Dark architectural backdrop for the 3D stage overlays, translucent HUD, Residences ledger (`#1E2024` for selected row surface), and architectural Footer.
- **Warm Stone Muted** (`#4B4A46` on light / `#B8B2A6` on dark): Secondary descriptions and specification metadata.

### Named Rules
**The Daylight Contrast Rule.** Overlay panels inside the interactive 3D viewport sit on `#16171A/82`–`88` surfaces so text stays legible across bright noon sky and pale limestone reflections alike.

## Typography

**Display Font:** `Baskervville` (self-hosted WOFF2)
**Body Font:** `Schibsted Grotesk` (self-hosted WOFF2)
**Label/Mono Font:** `JetBrains Mono` (self-hosted WOFF2, `tabular-nums`)

**Character:** Literary architectural serif headings paired with crisp Nordic grotesk UI text and strictly tabular monospace numerals reserved exclusively for measurements (`3.40 m × 2.15 m`), azimuths (`288°`), and solar timestamps (`17:12 · 33° W`).

### Hierarchy
- **Display** (`400`, `1.9rem–2.85rem`, `1.08` line-height, `-0.02em` tracking): 3D chapter & hero headlines.
- **Headline** (`400`, `1.875rem–3rem`, `1.12` line-height): Section titles (`Materials`, `Interiors`, `Residences`, `Booking`).
- **Body** (`400`, `0.875rem–1rem`, `1.6` line-height, max `65ch` measure): Explanatory architectural copy.
- **Mono Data** (`400–500`, `0.75rem`, `tabular-nums`): Dimensions, plot areas, and solar elevation readouts.

## Layout

Two synchronized routes bounded by `max-w-[1440px]`, `px-5 sm:px-6 md:px-10`, and `overflow-x: clip` to preserve sticky scroll choreography:
- `/`: Architectural pitch overview pairing the `280vh` exterior walk-up film (`#arrival`) with alternating `Plaster` (`#materials`), `Limewash` (`#interiors`), `Charcoal` (`#residences`), and `Limewash` (`#booking`) bands.
- `/3d-model`: Dedicated `240vh` sticky interactive 3D Daylight Explorer (`DaylightStage`) paired with synced finish swatches and pin shortcuts.

## Elevation & Depth

Surfaces are flat-by-default and separated by tonal shifts and `1px` hairlines (`rgba(22, 23, 26, 0.14)` on light, `rgba(244, 240, 232, 0.16)` on dark). Real spatial depth is carried by Three.js directional sunlight shadows (`2048×2048` shadow map) and backdrop-blurred HUD controls floating over the 3D scene.

## Shapes

- **Panels & Containers:** `12px` (`rounded-xl`) or `8px` (`rounded-lg`) on form cards and inset blocks.
- **Controls & Badges:** Full capsule (`rounded-full`) for navigation CTAs, chapter pills, finish pills, and status indicators.

## Components

### Buttons & Controls
- **Primary Pill:** `#E09338` fill with `#16171A` ink on dark, `#16171A` fill with `#F4F0E8` ink on light, active press `scale-[0.98]`.
- **Outline Pill:** `1px` hairline border transitioning border color to `#B86B1B` / `#E09338` on hover.

### Signature Component: 3D Daylight Stage (`HouseScene` + `VillaModel`)
- Sticky full-viewport WebGL `<Canvas>` loading four distinct Draco-compressed `.glb` residence models (`/models/villa-1.glb` through `/models/villa-4.glb`) via local `/draco/` decoders with self-hosted 1K CC0 PBR stone/plaster/teak maps, animated water ripples, and instant `/images/poster-fallback.jpg` backdrop.
- Synchronized with Lenis smooth scroll + GSAP ScrollTrigger across 4 per-villa architectural chapters, with live Roof Cutaway lift, interactive mesh hotspots, interior `Inside` fly-through rooms, finish swatch swapping, and `OrbitControls` exploration mode.

## Do's and Don'ts

### Do:
- **Do** keep `overflow-x: clip` on `html` and `body` (never `overflow-x: hidden`) so the sticky 3D runway works smoothly.
- **Do** declare `:root` tokens for any new colors or fonts and preserve `prefers-reduced-motion` fallbacks.
- **Do** keep tabular monospace styling strictly on numbers, angles, and dimensions.

### Don't:
- **Don't** add tracked uppercase eyebrows above headings, decorative gradient text, or `transition: all`.
- **Don't** rely on external CDNs for fonts or Draco decoders; keep self-hosted assets in `public/`.

## Asset Provenance

- `public/frames/hero/low/` & `public/frames/hero/hd/`: 94 progressive WebP frames extracted via `npm run build:frames` (`scripts/build-video-assets.mjs`) from `assets-raw/hero-walkthrough.mp4` for the scroll-controlled `ScrollFilmCanvas` hero.
- `public/video/` & `public/images/`: Per-villa architectural media (`villa-N-exterior.mp4`, `villa-N-detail.mp4`, `villa-N-interior.mp4` and `.png` posters) mapped in `src/data/villas.ts`, with full-HD architectural film loops and `.webp` posters (`exterior-golden-hour.webp`, `balcony-window-detail.webp`, `living-room-interior.webp`) serving as fallbacks, alongside room clips (`public/videos/rooms/*`) and still imagery (`public/images/poster-fallback.jpg`, `public/images/rooms/*`).
- `public/models/villa-1.glb` – `villa-4.glb`: Four distinct procedurally authored multi-part GLB residences (`scripts/villas/villa1.mjs`–`villa4.mjs`) with baked spatial Ambient Occlusion (`COLOR_0`), open sliding doorways, bespoke exterior wings/roofs/pools, and furnished interior rooms (`Living`, `Dining`, `Bedroom`, `Stairs`) generated via `npm run build:glb` (`scripts/generate-villa-glb.mjs`) and Draco-compressed (`58 KB – 73 KB` each).
- `public/env/coastal-sunset.hdr`: Self-hosted 1K CC0 coastal sunset HDRI environment map driving reflective glazing, lagoon water highlights, and skylight reflections.
- `public/textures/`: Self-hosted 1K CC0 Poly Haven PBR texture maps (`travertine_{diff,nor,rough}.jpg`, `plaster_{diff,nor,rough}.jpg`, `teak_{diff,nor,rough}.jpg`).
- `public/fonts/*`: Self-hosted variable WOFF2 subsets (`Schibsted Grotesk`, `Baskervville`, `JetBrains Mono`) fetched into `public/fonts/`.

