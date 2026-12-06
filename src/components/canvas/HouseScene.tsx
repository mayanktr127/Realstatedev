"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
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
  type ArchitecturalHotspot,
  type InsideViewPreset,
  type ScrollChapter,
  type VillaDoorwayWaypoints,
} from "@/data/properties";
import { VillaModel } from "./VillaModel";

export interface HouseSceneProps {
  selectedUnitId: string;
  inView: boolean;
  scrollProgress: number;
  freeExplore: boolean;
  cutaway: boolean;
  wallFinishId: string;
  timberFinishId: string;
  solarHour: number;
  unitAzimuthDeg: number;
  activeHotspot: ArchitecturalHotspot | null;
  activeInsideView: InsideViewPreset | null;
  insideFlightId?: number;
  showAllPins: boolean;
  isMobile: boolean;
  onSelectHotspot: (hotspot: ArchitecturalHotspot) => void;
  onUserOrbitStart?: () => void;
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

  const waypointsRef = useRef<FlightWaypoint[]>([]);
  const isFlyingRef = useRef(false);
  const prevFlightSignatureRef = useRef<string | null>(null);
  const arrivedInsideRef = useRef(false);
  const prevVillaIdRef = useRef(villaId);

  // Immediately reframe onto the newly chosen residence instead of dragging the camera through walls
  useEffect(() => {
    if (prevVillaIdRef.current === villaId) return;
    prevVillaIdRef.current = villaId;
    waypointsRef.current = [];
    isFlyingRef.current = false;
    arrivedInsideRef.current = false;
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
  }, [villaId, chapters, scrollProgress, unitYawRad, camera]);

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

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const aspect = size.width / Math.max(size.height, 1);
    const isPortrait = aspect < 0.95;

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = activeInsideView ? 50 : isPortrait ? 46 : 38;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = targetFov;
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

    // 2. When arrived inside or user enabled OrbitControls, keep floor safe & let user orbit
    const userControlsCamera =
      freeExplore || (Boolean(activeInsideView) && arrivedInsideRef.current && !activeHotspot);

    if (!userControlsCamera) {
      if (activeHotspot) {
        desiredPos.copy(rotateVecByYaw(activeHotspot.cameraPos, unitYawRad));
        desiredTarget.copy(rotateVecByYaw(activeHotspot.cameraTarget, unitYawRad));
        if (isPortrait) {
          const offset = desiredPos.clone().sub(desiredTarget).multiplyScalar(1.45);
          desiredTarget.y -= 2.2;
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

      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, 3.8, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, 3.8, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, 3.8, dt);

      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, 1 - Math.exp(-4.2 * dt));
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

  const orbitEnabled = freeExplore || (Boolean(activeInsideView) && !isFlyingRef.current);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      enabled={orbitEnabled}
      enablePan={freeExplore}
      enableZoom={orbitEnabled}
      minDistance={activeInsideView ? 1.15 : 4.2}
      maxDistance={activeInsideView ? 9.5 : 30}
      maxPolarAngle={activeInsideView ? Math.PI / 2 + 0.14 : Math.PI / 2 - 0.04}
      minPolarAngle={0.18}
      onStart={() => {
        isFlyingRef.current = false;
        arrivedInsideRef.current = true;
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
  let sunHex = "#FFF3DF";
  let sunIntensity = 2.05;
  let ambientIntensity = 0.42;
  let envIntensity = 0.72;

  if (solarHour < 11.5) {
    skyHex = "#DCE3E8";
    sunHex = "#FFF5E8";
    sunIntensity = 1.85;
    ambientIntensity = 0.45;
    envIntensity = 0.75;
  } else if (solarHour < 16.0) {
    skyHex = "#E6E4DC";
    sunHex = "#FFF9EF";
    sunIntensity = 2.25;
    ambientIntensity = 0.48;
    envIntensity = 0.78;
  } else if (solarHour < 18.1) {
    const t = (solarHour - 16.0) / 2.1;
    const c1 = new THREE.Color("#E5DCCB");
    const c2 = new THREE.Color("#C9A079");
    skyHex = `#${c1.lerp(c2, t).getHexString()}`;
    sunHex = t > 0.45 ? "#FFAB57" : "#FFD59B";
    sunIntensity = THREE.MathUtils.lerp(2.15, 1.75, t);
    ambientIntensity = THREE.MathUtils.lerp(0.44, 0.34, t);
    envIntensity = THREE.MathUtils.lerp(0.76, 0.62, t);
  } else {
    const t = THREE.MathUtils.clamp((solarHour - 18.1) / 1.15, 0, 1);
    const c1 = new THREE.Color("#566678");
    const c2 = new THREE.Color("#1E2833");
    skyHex = `#${c1.lerp(c2, t).getHexString()}`;
    sunHex = "#8FAAC8";
    sunIntensity = THREE.MathUtils.lerp(1.25, 0.5, t);
    ambientIntensity = THREE.MathUtils.lerp(0.32, 0.24, t);
    envIntensity = THREE.MathUtils.lerp(0.55, 0.36, t);
  }

  return { skyHex, sunHex, sunPos, sunIntensity, ambientIntensity, envIntensity };
}

export default function HouseScene({
  selectedUnitId,
  inView,
  scrollProgress,
  freeExplore,
  cutaway,
  wallFinishId,
  timberFinishId,
  solarHour,
  unitAzimuthDeg,
  activeHotspot,
  activeInsideView,
  insideFlightId = 0,
  showAllPins,
  isMobile,
  onSelectHotspot,
  onUserOrbitStart,
  onProgressChange,
  onSceneReady,
}: HouseSceneProps) {
  const villaConfig = useMemo(
    () => getVillaArchitectureConfig(selectedUnitId),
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
      dpr={isMobile ? [1, 1.35] : [1, 2]}
      camera={{ position: [14.5, 6.2, 16.5], fov: 38, near: 0.2, far: 140 }}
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
      <fog attach="fog" args={[atmo.skyHex, 26, 78]} />

      <ProgressRelay onProgressChange={onProgressChange} />

      <ambientLight intensity={atmo.ambientIntensity} color="#D8E0E6" />
      <hemisphereLight
        intensity={0.38}
        color="#FFF3E0"
        groundColor="#234357"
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
          modelUrl={villaConfig.modelUrl}
          hotspots={villaConfig.hotspots}
          cutaway={cutaway}
          wallFinishId={wallFinishId}
          timberFinishId={timberFinishId}
          solarHour={solarHour}
          unitAzimuthDeg={unitAzimuthDeg}
          activeHotspotId={activeHotspot?.id ?? null}
          showAllPins={showAllPins}
          isMobile={isMobile}
          isInsideView={Boolean(activeInsideView)}
          onSelectHotspot={onSelectHotspot}
          onSceneReady={onSceneReady}
        />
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
        unitYawRad={unitYawRad}
        activeHotspot={activeHotspot}
        activeInsideView={activeInsideView}
        insideFlightId={insideFlightId}
        onUserOrbitStart={onUserOrbitStart}
      />
    </Canvas>
  );
}
