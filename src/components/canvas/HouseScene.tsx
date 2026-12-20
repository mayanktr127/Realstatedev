"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  OrbitControls,
  useProgress,
} from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  N8AO,
  ToneMapping,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  getVillaArchitectureConfig,
  VILLA_UNITS,
  type ArchitecturalHotspot,
  type InsideViewPreset,
  type ScrollChapter,
  type VillaDoorwayWaypoints,
} from "@/data/properties";
import { VillaModel } from "./VillaModel";
import { CONSTRUCTION_CONFIG } from "./constructionAnimation";

export interface HouseSceneProps {
  selectedUnitId: string;
  inView: boolean;
  scrollProgress: number;
  freeExplore: boolean;
  cutaway: boolean;
  clayMode?: boolean;
  arSpecsMode?: boolean;
  introActive?: boolean;
  replayIntroTriggerId?: number;
  masterplanMode?: boolean;
  terraceHorizonMode?: boolean;
  wallFinishId: string;
  timberFinishId: string;
  solarHour: number;
  unitAzimuthDeg: number;
  activeHotspot: ArchitecturalHotspot | null;
  activeInsideView: InsideViewPreset | null;
  insideFlightId?: number;
  scanTriggerId?: number;
  showAllPins: boolean;
  isMobile: boolean;
  onSelectHotspot: (hotspot: ArchitecturalHotspot) => void;
  onSelectPlot?: (unitId: string) => void;
  onUserOrbitStart?: () => void;
  onIntroStageChange?: (stage: number) => void;
  onIntroComplete?: () => void;
  onProgressChange?: (state: { active: boolean; progress: number }) => void;
  onSceneReady?: () => void;
}

interface FlightWaypoint {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

interface CameraRigProps {
  villaId: string;
  chapters: ScrollChapter[];
  doorwayWaypoints: VillaDoorwayWaypoints;
  scrollProgress: number;
  freeExplore: boolean;
  masterplanMode?: boolean;
  terraceHorizonMode?: boolean;
  introActive?: boolean;
  replayIntroTriggerId?: number;
  unitYawRad: number;
  activeHotspot: ArchitecturalHotspot | null;
  activeInsideView: InsideViewPreset | null;
  insideFlightId: number;
  onUserOrbitStart?: () => void;
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);

function rotateVecByYaw(coords: [number, number, number], yawRad: number) {
  return new THREE.Vector3(...coords).applyAxisAngle(UP_AXIS, yawRad);
}

function ProgressRelay({
  onProgressChange,
}: {
  onProgressChange?: (state: { active: boolean; progress: number }) => void;
}) {
  const { active, progress } = useProgress();

  useEffect(() => {
    onProgressChange?.({ active, progress });
  }, [active, progress, onProgressChange]);

  return null;
}

function lerpCameraAlongChapters(
  progress: number,
  chapters: ScrollChapter[],
  yawRad: number,
) {
  const count = chapters.length;
  const clamped = THREE.MathUtils.clamp(progress, 0, 1);
  const scaled = clamped * (count - 1);
  const idx = Math.min(Math.floor(scaled), count - 2);
  const localT = scaled - idx;
  const smoothT = localT * localT * (3 - 2 * localT);

  const a = chapters[idx];
  const b = chapters[idx + 1];

  const pos = rotateVecByYaw(a.cameraPos, yawRad).lerp(
    rotateVecByYaw(b.cameraPos, yawRad),
    smoothT,
  );
  const target = rotateVecByYaw(a.cameraTarget, yawRad).lerp(
    rotateVecByYaw(b.cameraTarget, yawRad),
    smoothT,
  );

  return { pos, target };
}

function CameraRig({
  villaId,
  chapters,
  doorwayWaypoints,
  scrollProgress,
  freeExplore,
  masterplanMode = false,
  terraceHorizonMode = false,
  introActive = false,
  replayIntroTriggerId = 0,
  unitYawRad,
  activeHotspot,
  activeInsideView,
  insideFlightId,
  onUserOrbitStart,
}: CameraRigProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const desiredPos = useMemo(() => new THREE.Vector3(14.5, 6.2, 16.5), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(0, 2.3, 0.5), []);
  const driftOffsetVec = useMemo(() => new THREE.Vector3(), []);
  const introCameraStartMsRef = useRef<number | null>(null);
  const userOrbitedDuringIntroRef = useRef(false);

  const waypointsRef = useRef<FlightWaypoint[]>([]);
  const isFlyingRef = useRef(false);
  const prevFlightSignatureRef = useRef<string | null>(null);
  const arrivedInsideRef = useRef(false);
  const prevVillaIdRef = useRef(villaId);

  // Cancel corridor flight immediately when entering Masterplan or Terrace Horizon preview
  useEffect(() => {
    if (terraceHorizonMode || masterplanMode) {
      waypointsRef.current = [];
      isFlyingRef.current = false;
      arrivedInsideRef.current = false;
    }
  }, [terraceHorizonMode, masterplanMode]);

  // Reframe cleanly onto newly chosen residence (gliding across coastal plot in masterplan mode)
  useEffect(() => {
    if (prevVillaIdRef.current === villaId) return;
    prevVillaIdRef.current = villaId;
    waypointsRef.current = [];
    isFlyingRef.current = false;
    arrivedInsideRef.current = false;
    if (masterplanMode) return;
    const { pos, target } = lerpCameraAlongChapters(
      scrollProgress,
      chapters,
      unitYawRad,
    );
    camera.position.copy(pos);
    if (controlsRef.current) {
      controlsRef.current.target.copy(target);
      controlsRef.current.update();
    } else {
      camera.lookAt(target);
    }
  }, [villaId, chapters, scrollProgress, unitYawRad, masterplanMode, camera]);

  // Queue smooth doorway pass-through flight rotated to match active Villa architecture & yaw
  useEffect(() => {
    const nextSig = activeInsideView
      ? `${villaId}:${activeInsideView.id}:${insideFlightId}:${unitYawRad.toFixed(3)}`
      : null;
    if (nextSig === prevFlightSignatureRef.current) return;
    prevFlightSignatureRef.current = nextSig;
    arrivedInsideRef.current = false;

    if (!activeInsideView) {
      waypointsRef.current = [];
      isFlyingRef.current = false;
      return;
    }

    const queue: FlightWaypoint[] = [];
    const localCurPos = camera.position.clone().applyAxisAngle(UP_AXIS, -unitYawRad);
    const isOutside =
      localCurPos.z > 2.25 ||
      localCurPos.y > 5.8 ||
      Math.abs(localCurPos.x) > 5.8;

    const usesSeparateWestWing =
      activeInsideView.id === "dining" &&
      Boolean(doorwayWaypoints.westEntryPos && doorwayWaypoints.westEntryTarget);

    if (usesSeparateWestWing && doorwayWaypoints.westEntryPos && doorwayWaypoints.westEntryTarget) {
      if (isOutside || localCurPos.x > -0.8) {
        queue.push({
          pos: rotateVecByYaw(doorwayWaypoints.westEntryPos, unitYawRad),
          target: rotateVecByYaw(doorwayWaypoints.westEntryTarget, unitYawRad),
        });
      }
    } else if (isOutside || (Boolean(doorwayWaypoints.westEntryPos) && localCurPos.x < -1.0 && localCurPos.y < 3.0)) {
      if (doorwayWaypoints.westEntryPos && localCurPos.x < -1.0) {
        queue.push({
          pos: rotateVecByYaw(doorwayWaypoints.westEntryPos, unitYawRad),
          target: rotateVecByYaw(doorwayWaypoints.exteriorApproachTarget, unitYawRad),
        });
      }
      queue.push({
        pos: rotateVecByYaw(doorwayWaypoints.exteriorApproachPos, unitYawRad),
        target: rotateVecByYaw(doorwayWaypoints.exteriorApproachTarget, unitYawRad),
      });
      queue.push({
        pos: rotateVecByYaw(doorwayWaypoints.interiorThresholdPos, unitYawRad),
        target: rotateVecByYaw(doorwayWaypoints.interiorThresholdTarget, unitYawRad),
      });
    }

    const wasUpperFloor = localCurPos.y > 3.1;
    const goingUpperFloor = activeInsideView.floorLevel === "upper";
    if (wasUpperFloor !== goingUpperFloor) {
      queue.push({
        pos: rotateVecByYaw(doorwayWaypoints.stairLandingPos, unitYawRad),
        target: rotateVecByYaw(doorwayWaypoints.stairLandingTarget, unitYawRad),
      });
    }

    if (
      activeInsideView.approachThroughCorridor &&
      doorwayWaypoints.corridorApproachPos &&
      doorwayWaypoints.corridorApproachTarget
    ) {
      queue.push({
        pos: rotateVecByYaw(doorwayWaypoints.corridorApproachPos, unitYawRad),
        target: rotateVecByYaw(doorwayWaypoints.corridorApproachTarget, unitYawRad),
      });
    }

    queue.push({
      pos: rotateVecByYaw(activeInsideView.cameraPos, unitYawRad),
      target: rotateVecByYaw(activeInsideView.cameraTarget, unitYawRad),
    });

    waypointsRef.current = queue;
    isFlyingRef.current = true;
  }, [villaId, doorwayWaypoints, activeInsideView, insideFlightId, unitYawRad, camera]);

  useEffect(() => {
    introCameraStartMsRef.current = introActive ? performance.now() : null;
    userOrbitedDuringIntroRef.current = false;
  }, [introActive, villaId, replayIntroTriggerId]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const aspect = size.width / Math.max(size.height, 1);
    const isPortrait = aspect < 0.95;

    if (camera instanceof THREE.PerspectiveCamera) {
      const scrollLensFov = THREE.MathUtils.lerp(40, 36, scrollProgress);
      const targetFov = activeInsideView
        ? 50
        : activeHotspot
          ? 33
          : isPortrait
            ? 46
            : scrollLensFov;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 4.5, dt);
        camera.updateProjectionMatrix();
      }
    }

    // 1. Multi-waypoint fly-through through doorway into Inside presets
    if (isFlyingRef.current && waypointsRef.current.length > 0) {
      const head = waypointsRef.current[0];
      const dampRate = waypointsRef.current.length > 1 ? 8.2 : 5.6;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, head.pos.x, dampRate, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, head.pos.y, dampRate, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, head.pos.z, dampRate, dt);

      if (controlsRef.current) {
        controlsRef.current.target.lerp(head.target, 1 - Math.exp(-5.8 * dt));
        controlsRef.current.update();
      } else {
        camera.lookAt(head.target);
      }

      const dist = camera.position.distanceTo(head.pos);
      if (waypointsRef.current.length > 1 && dist < 0.95) {
        waypointsRef.current.shift();
      } else if (waypointsRef.current.length === 1 && dist < 0.08) {
        isFlyingRef.current = false;
        arrivedInsideRef.current = true;
      }
      return;
    }

    // 2. When user drags/zooms (including mid-construction!), hands off cleanly without fighting
    const userControlsCamera =
      freeExplore ||
      (introActive && userOrbitedDuringIntroRef.current) ||
      (Boolean(activeInsideView) && arrivedInsideRef.current && !activeHotspot && !terraceHorizonMode && !masterplanMode);

    if (!userControlsCamera) {
      if (masterplanMode) {
        desiredPos.set(0.0, 25.0, 56.0);
        desiredTarget.set(0.0, 1.4, -1.0);
      } else if (terraceHorizonMode && activeInsideView) {
        const terraceOrigin: [number, number, number] =
          activeInsideView.floorLevel === "upper"
            ? [-1.6, 4.92, 2.35]
            : [-0.2, 1.95, 2.95];
        desiredPos.copy(rotateVecByYaw(terraceOrigin, unitYawRad));
        desiredTarget.copy(rotateVecByYaw([-1.4, 2.8, 28], unitYawRad));
      } else if (activeHotspot) {
        desiredPos.copy(rotateVecByYaw(activeHotspot.cameraPos, unitYawRad));
        desiredTarget.copy(rotateVecByYaw(activeHotspot.cameraTarget, unitYawRad));
        if (isPortrait) {
          const offset = desiredPos.clone().sub(desiredTarget).multiplyScalar(1.45);
          desiredTarget.y -= 2.2;
          desiredPos.copy(desiredTarget).add(offset);
        }
      } else if (introActive && CONSTRUCTION_CONFIG.subtleCameraDrift.enabled) {
        const elapsed =
          introCameraStartMsRef.current !== null
            ? (performance.now() - introCameraStartMsRef.current) / 1000
            : 0;
        const frac = THREE.MathUtils.clamp(elapsed / CONSTRUCTION_CONFIG.totalDurationSec, 0, 1);
        const driftYaw =
          Math.sin(frac * Math.PI) * CONSTRUCTION_CONFIG.subtleCameraDrift.yawAmplitudeRad;
        const base = lerpCameraAlongChapters(0, chapters, unitYawRad);
        driftOffsetVec.copy(base.pos).sub(base.target).applyAxisAngle(UP_AXIS, driftYaw);
        desiredTarget.copy(base.target);
        desiredPos.copy(base.target).add(driftOffsetVec);
        if (isPortrait) {
          const offset = desiredPos.clone().sub(desiredTarget).multiplyScalar(1.62);
          offset.y += 4.0;
          desiredTarget.y -= 4.2;
          desiredPos.copy(desiredTarget).add(offset);
        }
      } else {
        const { pos, target } = lerpCameraAlongChapters(
          scrollProgress,
          chapters,
          unitYawRad,
        );
        desiredPos.copy(pos);
        desiredTarget.copy(target);
        if (isPortrait) {
          const offset = desiredPos.clone().sub(desiredTarget).multiplyScalar(1.62);
          offset.y += 4.0;
          desiredTarget.y -= 4.2;
          desiredPos.copy(desiredTarget).add(offset);
        }
      }

      const lerpFactor = terraceHorizonMode || masterplanMode ? 9.5 : 4.2;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, lerpFactor, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, lerpFactor, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, lerpFactor, dt);

      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, 1 - Math.exp(-lerpFactor * dt));
      } else {
        camera.lookAt(desiredTarget);
      }
    }

    // 3. Enforce strict floor height boundary so OrbitControls never dips beneath deck/water
    const floorLimitY = activeInsideView?.floorLevel === "upper" ? 3.9 : 1.05;
    if (camera.position.y < floorLimitY) {
      camera.position.y = floorLimitY;
    }
    if (controlsRef.current) {
      if (controlsRef.current.target.y < 0.35) {
        controlsRef.current.target.y = 0.35;
      }
      controlsRef.current.update();
    }
  });

  const orbitEnabled =
    freeExplore ||
    (introActive && CONSTRUCTION_CONFIG.allowOrbitDuringConstruction) ||
    (Boolean(activeInsideView) && !isFlyingRef.current);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      enabled={orbitEnabled}
      enablePan={freeExplore}
      enableZoom={orbitEnabled}
      minDistance={activeInsideView ? 1.15 : 4.2}
      maxDistance={masterplanMode ? 90 : activeInsideView ? 9.5 : 34}
      maxPolarAngle={activeInsideView ? Math.PI / 2 + 0.14 : Math.PI / 2 - 0.04}
      minPolarAngle={0.18}
      onStart={() => {
        isFlyingRef.current = false;
        arrivedInsideRef.current = true;
        userOrbitedDuringIntroRef.current = true;
        onUserOrbitStart?.();
      }}
    />
  );
}

function computeSolarAtmosphere(solarHour: number) {
  const norm = THREE.MathUtils.clamp((solarHour - 8.5) / (19.25 - 8.5), 0, 1);
  const azimuthRad = THREE.MathUtils.lerp(-1.1, 1.45, norm);
  const elevationRad = Math.sin(norm * Math.PI) * 0.92 + 0.07;

  const radius = 26;
  const sunPos: [number, number, number] = [
    Math.sin(azimuthRad) * Math.cos(elevationRad) * -radius,
    Math.sin(elevationRad) * radius,
    Math.cos(azimuthRad) * Math.cos(elevationRad) * radius,
  ];

  let skyHex = "#DDE3E6";
  let zenithHex = "#7A9BB8";
  let midSkyHex = "#BFD0DC";
  let sunHex = "#FFF3DF";
  let sunIntensity = 2.05;
  let ambientIntensity = 0.42;
  let envIntensity = 0.72;
  let nightStars = 0;

  if (solarHour < 11.5) {
    skyHex = "#DCE4EA";
    zenithHex = "#6E92B2";
    midSkyHex = "#B7CCD9";
    sunHex = "#FFF5E8";
    sunIntensity = 1.9;
    ambientIntensity = 0.45;
    envIntensity = 0.78;
  } else if (solarHour < 16.0) {
    skyHex = "#E6E4DC";
    zenithHex = "#7898B5";
    midSkyHex = "#CAD5DC";
    sunHex = "#FFF9EF";
    sunIntensity = 2.25;
    ambientIntensity = 0.48;
    envIntensity = 0.8;
  } else if (solarHour < 18.1) {
    const t = (solarHour - 16.0) / 2.1;
    skyHex = `#${new THREE.Color("#E5DAC8").lerp(new THREE.Color("#DE9F68"), t).getHexString()}`;
    zenithHex = `#${new THREE.Color("#416284").lerp(new THREE.Color("#1E314A"), t).getHexString()}`;
    midSkyHex = `#${new THREE.Color("#A8B9CA").lerp(new THREE.Color("#7B7686"), t).getHexString()}`;
    sunHex = t > 0.4 ? "#FFB364" : "#FFD8A1";
    sunIntensity = THREE.MathUtils.lerp(2.4, 2.05, t);
    ambientIntensity = THREE.MathUtils.lerp(0.42, 0.34, t);
    envIntensity = THREE.MathUtils.lerp(0.76, 0.68, t);
  } else {
    const t = THREE.MathUtils.clamp((solarHour - 18.1) / 1.15, 0, 1);
    skyHex = `#${new THREE.Color("#58677A").lerp(new THREE.Color("#18212C"), t).getHexString()}`;
    zenithHex = `#${new THREE.Color("#1E2C3E").lerp(new THREE.Color("#0A1019"), t).getHexString()}`;
    midSkyHex = `#${new THREE.Color("#3D4E63").lerp(new THREE.Color("#121A26"), t).getHexString()}`;
    sunHex = "#8FAAC8";
    sunIntensity = THREE.MathUtils.lerp(1.25, 0.55, t);
    ambientIntensity = THREE.MathUtils.lerp(0.32, 0.25, t);
    envIntensity = THREE.MathUtils.lerp(0.55, 0.38, t);
    nightStars = THREE.MathUtils.clamp(t * 1.1, 0, 1);
  }

  return {
    skyHex,
    zenithHex,
    midSkyHex,
    sunHex,
    sunPos,
    sunIntensity,
    ambientIntensity,
    envIntensity,
    nightStars,
  };
}

function CoastalSkyBackground({
  sunPos,
  zenithHex,
  midSkyHex,
  horizonHex,
  sunHex,
  nightStars,
}: {
  sunPos: [number, number, number];
  zenithHex: string;
  midSkyHex: string;
  horizonHex: string;
  sunHex: string;
  nightStars: number;
}) {
  const { scene } = useThree();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (!canvasRef.current) {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 256;
      canvasRef.current = c;
      const tex = new THREE.CanvasTexture(c);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      textureRef.current = tex;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const tex = textureRef.current;
    if (!ctx || !tex) return;

    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, zenithHex);
    grad.addColorStop(0.32, midSkyHex);
    grad.addColorStop(0.5, horizonHex);
    grad.addColorStop(0.56, horizonHex);
    grad.addColorStop(1.0, "#101E28");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Draw warm directional solar halo matching sunPos azimuth & elevation
    const sunDir = new THREE.Vector3(...sunPos).normalize();
    const phi = Math.atan2(sunDir.z, sunDir.x); // -pi..pi
    const theta = Math.acos(THREE.MathUtils.clamp(sunDir.y, -1, 1)); // 0..pi
    const sunU = (phi / (Math.PI * 2) + 0.5) % 1;
    const sunV = theta / Math.PI;
    const sx = sunU * w;
    const sy = sunV * h;

    for (const offsetX of [-w, 0, w]) {
      const halo = ctx.createRadialGradient(sx + offsetX, sy, 4, sx + offsetX, sy, 145);
      halo.addColorStop(0, sunHex);
      halo.addColorStop(0.24, `${sunHex}99`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
    }

    // Soft layered coastal cloud wisps along golden horizon band
    if (nightStars < 0.7) {
      for (let c = 0; c < 14; c++) {
        const cx = ((c * 97 + 23) % (w - 90)) + 20;
        const cy = Math.floor(h * (0.28 + ((c * 31) % 16) * 0.01));
        const cw = 68 + (c % 4) * 28;
        const ch = 4 + (c % 3) * 2;
        const cGrad = ctx.createLinearGradient(cx, cy, cx + cw, cy);
        cGrad.addColorStop(0, "rgba(255,244,230,0)");
        cGrad.addColorStop(0.5, `rgba(255,235,214,${(0.14 * (1 - nightStars)).toFixed(2)})`);
        cGrad.addColorStop(1, "rgba(255,244,230,0)");
        ctx.fillStyle = cGrad;
        ctx.fillRect(cx, cy, cw, ch);
      }
    }

    if (nightStars > 0.05) {
      ctx.fillStyle = `rgba(245, 240, 232, ${(nightStars * 0.75).toFixed(2)})`;
      for (let i = 0; i < 90; i++) {
        const x = (i * 197 + 41) % w;
        const y = (i * 89 + 17) % Math.floor(h * 0.44);
        const r = i % 5 === 0 ? 1.3 : 0.8;
        ctx.fillRect(x, y, r, r);
      }
    }

    tex.needsUpdate = true;
    scene.background = tex;

    return () => {
      if (scene.background === tex) {
        scene.background = null;
      }
    };
  }, [scene, sunPos, zenithHex, midSkyHex, horizonHex, sunHex, nightStars]);

  useEffect(() => {
    return () => {
      textureRef.current?.dispose();
    };
  }, []);

  return null;
}

function SurroundingLagoonOcean({
  sunPos,
  sunHex,
  horizonHex,
}: {
  sunPos: [number, number, number];
  sunHex: string;
  horizonHex: string;
}) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(...sunPos).normalize() },
      uSunColor: { value: new THREE.Color(sunHex) },
      uHorizonColor: { value: new THREE.Color(horizonHex) },
    }),
    [],
  );

  useEffect(() => {
    uniforms.uSunDir.value.set(...sunPos).normalize();
    uniforms.uSunColor.value.set(sunHex);
    uniforms.uHorizonColor.value.set(horizonHex);
  }, [sunPos, sunHex, horizonHex, uniforms]);

  useFrame((_, delta) => {
    uniforms.uTime.value += Math.min(delta, 0.05);
  });

  return (
    <mesh position={[0, -0.34, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[125, 64]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uSunDir;
          uniform vec3 uSunColor;
          uniform vec3 uHorizonColor;
          varying vec3 vWorldPos;
          void main() {
            vec3 viewDir = normalize(cameraPosition - vWorldPos);
            float t = uTime * 0.65;
            float w1 = sin(vWorldPos.x * 0.42 + t * 1.1) * cos(vWorldPos.z * 0.56 - t * 0.8);
            float w2 = sin((vWorldPos.x + vWorldPos.z) * 0.85 - t * 1.5);
            vec3 n = normalize(vec3((w1 * 0.025 + w2 * 0.015), 1.0, (w1 * 0.022 - w2 * 0.014)));

            float fresnel = pow(clamp(1.0 - max(dot(viewDir, n), 0.0), 0.0, 1.0), 3.4);
            vec3 deepSea = vec3(0.055, 0.135, 0.195);
            vec3 shallowSea = vec3(0.115, 0.255, 0.325);
            vec3 base = mix(shallowSea, deepSea, smoothstep(10.0, 42.0, length(vWorldPos.xz)));

            vec3 halfVec = normalize(uSunDir + viewDir);
            float spec = pow(max(dot(n, halfVec), 0.0), 72.0) * 0.72;
            vec3 col = mix(base, uHorizonColor * 0.78, fresnel * 0.52) + uSunColor * spec;

            float fogDist = length(cameraPosition - vWorldPos);
            float fogMix = smoothstep(32.0, 96.0, fogDist);
            col = mix(col, uHorizonColor, fogMix);
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

function EnclaveMasterplanCluster({
  selectedUnitId,
  onSelectPlot,
}: {
  selectedUnitId: string;
  onSelectPlot?: (unitId: string) => void;
}) {
  const activeIdx = Math.max(
    0,
    VILLA_UNITS.findIndex((u) => u.id === selectedUnitId),
  );

  return (
    <group>
      {/* Continuous Peninsula Quay Seawall Connecting All 4 Plots */}
      <mesh position={[0, -0.18, -1.2]} receiveShadow>
        <boxGeometry args={[108, 0.36, 20]} />
        <meshStandardMaterial color="#DCD3C5" roughness={0.86} />
      </mesh>
      <mesh position={[0, -0.36, 9.2]} receiveShadow>
        <boxGeometry args={[108, 0.14, 1.4]} />
        <meshStandardMaterial color="#1E2024" roughness={0.58} />
      </mesh>

      {VILLA_UNITS.map((unit, idx) => {
        const relX = (idx - activeIdx) * 24.5;
        const relZ = Math.abs(idx - activeIdx) * 1.4;
        const isCurrent = unit.id === selectedUnitId;

        return (
          <group key={unit.id} position={[relX, 0, relZ]}>
            {!isCurrent && (
              <>
                {/* Architectural Massing Silhouette of Neighboring Plot */}
                <mesh position={[0, 1.65, -0.8]} castShadow receiveShadow>
                  <boxGeometry args={[12.8, 3.2, 7.4]} />
                  <meshStandardMaterial color="#EAE3D6" roughness={0.82} />
                </mesh>
                <mesh position={[1.2, 4.75, -0.4]} castShadow receiveShadow>
                  <boxGeometry args={[9.4, 2.8, 6.2]} />
                  <meshStandardMaterial color="#EFE9DD" roughness={0.82} />
                </mesh>
                <mesh position={[0, 6.45, -0.5]} castShadow>
                  <boxGeometry args={[14.2, 0.34, 8.8]} />
                  <meshStandardMaterial color="#DFD6C7" roughness={0.8} />
                </mesh>
                <mesh position={[-0.4, 0.11, 5.2]}>
                  <boxGeometry args={[10.4, 0.08, 3.8]} />
                  <meshPhysicalMaterial color="#174D66" roughness={0.08} clearcoat={1} />
                </mesh>
                <mesh position={[0, 0.18, 8.8]}>
                  <boxGeometry args={[2.8, 0.12, 3.4]} />
                  <meshStandardMaterial color="#825233" roughness={0.6} />
                </mesh>
              </>
            )}

            <Html position={[0, 7.8, 1.5]} center zIndexRange={[15, 0]}>
              <button
                type="button"
                onClick={(ev) => {
                  ev.stopPropagation();
                  onSelectPlot?.(unit.id);
                }}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap shadow-xl transition-transform hover:scale-105 ${
                  isCurrent
                    ? "border-[#E09338] bg-[#E09338] text-[#16171A]"
                    : "border-white/25 bg-[#16171A]/90 text-[#F4F0E8] hover:border-[#E09338]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isCurrent ? "bg-[#16171A]" : "bg-[#E09338]"
                  }`}
                />
                <span>{unit.name}</span>
                <span className="font-mono-tabular opacity-75">· {unit.status}</span>
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export default function HouseScene({
  selectedUnitId,
  inView,
  scrollProgress,
  freeExplore,
  cutaway,
  clayMode = false,
  arSpecsMode = false,
  introActive = false,
  replayIntroTriggerId = 0,
  masterplanMode = false,
  terraceHorizonMode = false,
  wallFinishId,
  timberFinishId,
  solarHour,
  unitAzimuthDeg,
  activeHotspot,
  activeInsideView,
  insideFlightId = 0,
  scanTriggerId = 0,
  showAllPins,
  isMobile,
  onSelectHotspot,
  onSelectPlot,
  onUserOrbitStart,
  onIntroStageChange,
  onIntroComplete,
  onProgressChange,
  onSceneReady,
}: HouseSceneProps) {
  const villaConfig = useMemo(
    () => getVillaArchitectureConfig(selectedUnitId),
    [selectedUnitId],
  );
  const selectedUnit = useMemo(
    () => VILLA_UNITS.find((u) => u.id === selectedUnitId) ?? VILLA_UNITS[3],
    [selectedUnitId],
  );
  const atmo = useMemo(() => computeSolarAtmosphere(solarHour), [solarHour]);
  const unitYawRad = useMemo(
    () => THREE.MathUtils.degToRad((unitAzimuthDeg - 268) * 0.65),
    [unitAzimuthDeg],
  );

  return (
    <Canvas
      frameloop={inView ? "always" : "demand"}
      shadows="soft"
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [14.5, 6.2, 16.5], fov: 38, near: 0.2, far: 160 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: isMobile
          ? THREE.ACESFilmicToneMapping
          : THREE.NoToneMapping,
        toneMappingExposure: isMobile ? 1.04 : 1.0,
      }}
    >
      <color attach="background" args={[atmo.skyHex]} />
      <CoastalSkyBackground
        sunPos={atmo.sunPos}
        zenithHex={atmo.zenithHex}
        midSkyHex={atmo.midSkyHex}
        horizonHex={atmo.skyHex}
        sunHex={atmo.sunHex}
        nightStars={atmo.nightStars}
      />
      <fog attach="fog" args={[atmo.skyHex, 34, 96]} />

      <ProgressRelay onProgressChange={onProgressChange} />

      <ambientLight intensity={atmo.ambientIntensity} color="#D8E0E6" />
      <hemisphereLight
        intensity={0.42}
        color="#FFF3E0"
        groundColor="#234357"
      />
      {/* Warm architectural interior lantern lights visible through glazing at dusk & twilight */}
      <pointLight
        position={[0, 2.7, -1.3]}
        intensity={solarHour >= 15.8 ? 3.2 : 1.1}
        distance={13}
        decay={2}
        color="#FFBE76"
      />
      <pointLight
        position={[-2.2, 4.7, -0.9]}
        intensity={solarHour >= 15.8 ? 2.4 : 0.8}
        distance={11}
        decay={2}
        color="#FFC88A"
      />

      <directionalLight
        castShadow
        position={atmo.sunPos}
        intensity={atmo.sunIntensity}
        color={atmo.sunHex}
        shadow-mapSize={isMobile ? [1024, 1024] : [2048, 2048]}
        shadow-radius={isMobile ? 2 : 4}
        shadow-bias={-0.0004}
        shadow-camera-near={2}
        shadow-camera-far={64}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={16}
        shadow-camera-bottom={-14}
      />

      <Suspense fallback={null}>
        <Environment
          files="/env/coastal-sunset.hdr"
          environmentIntensity={atmo.envIntensity}
        />

        <SurroundingLagoonOcean
          sunPos={atmo.sunPos}
          sunHex={atmo.sunHex}
          horizonHex={atmo.skyHex}
        />

        <ContactShadows
          position={[0, 0.13, 0]}
          opacity={0.32}
          scale={26}
          blur={2.4}
          far={5.5}
          frames={1}
          resolution={isMobile ? 256 : 512}
          color="#16171A"
        />

        <VillaModel
          key={villaConfig.id}
          villaId={villaConfig.id}
          villaName={selectedUnit.name}
          modelUrl={villaConfig.modelUrl}
          hotspots={villaConfig.hotspots}
          cutaway={cutaway}
          clayMode={clayMode}
          arSpecsMode={arSpecsMode}
          introActive={introActive}
          replayIntroTriggerId={replayIntroTriggerId}
          wallFinishId={wallFinishId}
          timberFinishId={timberFinishId}
          solarHour={solarHour}
          sunPos={atmo.sunPos}
          sunHex={atmo.sunHex}
          unitAzimuthDeg={unitAzimuthDeg}
          activeHotspotId={activeHotspot?.id ?? null}
          showAllPins={showAllPins}
          isMobile={isMobile}
          isInsideView={Boolean(activeInsideView)}
          scanTriggerId={scanTriggerId}
          onSelectHotspot={onSelectHotspot}
          onIntroStageChange={onIntroStageChange}
          onIntroComplete={onIntroComplete}
          onSceneReady={onSceneReady}
        />

        {masterplanMode && (
          <EnclaveMasterplanCluster
            selectedUnitId={selectedUnitId}
            onSelectPlot={onSelectPlot}
          />
        )}
      </Suspense>

      {!isMobile && (
        <EffectComposer multisampling={0}>
          <N8AO
            aoRadius={0.75}
            distanceFalloff={1.15}
            intensity={1.65}
            halfRes
          />
          <Bloom
            mipmapBlur
            luminanceThreshold={1.06}
            intensity={0.35}
            radius={0.58}
          />
          <ToneMapping mode={ToneMappingMode.AGX} />
        </EffectComposer>
      )}

      <CameraRig
        villaId={villaConfig.id}
        chapters={villaConfig.chapters}
        doorwayWaypoints={villaConfig.doorwayWaypoints}
        scrollProgress={scrollProgress}
        freeExplore={freeExplore}
        masterplanMode={masterplanMode}
        terraceHorizonMode={terraceHorizonMode}
        introActive={introActive}
        replayIntroTriggerId={replayIntroTriggerId}
        unitYawRad={unitYawRad}
        activeHotspot={activeHotspot}
        activeInsideView={activeInsideView}
        insideFlightId={insideFlightId}
        onUserOrbitStart={onUserOrbitStart}
      />
    </Canvas>
  );
}
