# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, Three.js, React Three Fiber, Drei, GSAP + ScrollTrigger, and Lenis smooth scrolling (explicitly selected by the user; static/client-rendered 3D WebGL scene loaded dynamically with `ssr: false`).

## Users

Prospective luxury residential buyers, architectural investors, and private real-estate clients browsing on desktop or mobile to evaluate a boutique waterfront villa development, inspect spatial architecture and finishes, check unit availability, and request a private viewing.

## Product Purpose

Deliver an architectural, scroll-choreographed 3D showcase website (concept name: **MAREN — Four Lagoon Residences**, illustrative demo data) that turns property discovery into a spatial walkthrough: visitors explore a clean interactive 3D villa model (`Roof`, `ExteriorWalls`, `GlassWindows`, `TeakCladding`, `Pool`, `UpperWindow`), switch finishes and inspect dimensions, browse interior spaces, verify unit status, and send a pre-filled WhatsApp viewing request.

## Positioning

Unlike conventional real-estate brochure galleries made of static sliders and contact forms, the site pairs a continuous scroll-directed 3D architectural model (with roof cutaway, live sunset lighting, material switching, and interactive measurement callouts) with smooth Lenis inertia scrolling and single-tap WhatsApp tour scheduling.

## Operating Context

- Showcases four coastal courtyard villas oriented toward an evening lagoon sunset (`Unit I`–`Unit IV`, illustrative availability: Sold, Reserved, Available).
- Designed for effortless inspection across desktop mouse/trackpad scroll and touch mobile devices, with fallback poster imagery and `prefers-reduced-motion` support.

## Capabilities and Constraints

- Interactive `.glb` 3D house model compressed with Draco/Meshopt and separated named meshes (`Roof`, `ExteriorWalls`, `GlassWindows`, `TeakCladding`, `Pool`, `UpperWindow`, `Terrace`, `InteriorFloor`) enabling camera walkthrough, orbit exploration, roof cutaway toggle, and material switching.
- Golden-hour HDRI environment lighting and PBR material textures (travertine stone, oiled teak, architectural concrete, tinted glass, lagoon water).
- Lenis smooth scroll synchronized with GSAP ScrollTrigger camera waypoints + non-hijacked manual 3D exploration mode.
- Architectural detail & window dimension overlay, room-by-room visual walkthrough, property availability table, and WhatsApp pre-filled viewing builder.
- All unit names, prices, plot/built-up dimensions, and WhatsApp phone placeholder (`+00 0000 000000`) are explicitly marked illustrative demo data until client data is supplied.

## Evidence on Hand

- Workspace currently has no client `.glb` or photos; we will generate a real compressed architectural `.glb` villa model (with named interactive meshes and PBR materials), HDRI lighting, and high-craft architectural room/material/poster visuals inside `public/` using clean, modular paths so the client's final Blender `.glb` and photography can be dropped in later with zero code refactoring.
- Absences: real client architectural CAD/photos, real developer legal disclosures, and live sales phone number (do not fabricate testimonials, partner logos, or real-person claims).

## Product Principles

1. **Architecture leads from viewport one:** Let the 3D residence and natural evening light carry authority without generic hero chrome or card clutter.
2. **Smooth, controllable spatial storytelling:** Scroll choreography feels weighted via Lenis + GSAP, yet users can always take free orbit control or toggle reduced motion.
3. **Real asset modularity:** Keep `.glb`, textures, HDRI, fallback poster, and property inventory cleanly separated in `public/` and `src/data/` for instant replacement.
4. **Actionable enquiry without friction:** Every unit specification leads directly to an unmistakable, pre-filled WhatsApp viewing scheduler.

## Accessibility & Inclusion

- WCAG AA contrast across light/dark surfaces and 3D HUD overlays.
- Keyboard-accessible camera presets, cutaway/material controls, unit selectors, and WhatsApp booking form.
- Full `prefers-reduced-motion: reduce` support and static fallback poster imagery when WebGL or motion is disabled.

