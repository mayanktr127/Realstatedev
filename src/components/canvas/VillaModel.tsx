"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, useGLTF } from "@react-three/drei";
import {
  TIMBER_FINISHES,
  WALL_FINISHES,
  type ArchitecturalHotspot,
} from "@/data/properties";
import { createWaterRippleTexture } from "./proceduralMaterials";

interface VillaModelProps {
  modelUrl: string;
  hotspots: ArchitecturalHotspot[];
  cutaway: boolean;
  wallFinishId: string;
  timberFinishId: string;
  solarHour: number;
  unitAzimuthDeg: number;
  activeHotspotId: string | null;
  showAllPins: boolean;
  isMobile: boolean;
  isInsideView: boolean;
  onSelectHotspot: (hotspot: ArchitecturalHotspot) => void;
  onSceneReady?: () => void;
}

const ALL_VILLA_GLBS = [
  "/models/villa-1.glb",
  "/models/villa-2.glb",
  "/models/villa-3.glb",
  "/models/villa-4.glb",
];

const textureCache = new Map<string, THREE.Texture>();
let pbrLoader: THREE.TextureLoader | null = null;

function getPbrTexture(
  url: string,
  { srgb, repeat, anisotropy }: { srgb: boolean; repeat: number; anisotropy: number },
): THREE.Texture | null {
  if (typeof window === "undefined") return null;
  const cached = textureCache.get(url);
  if (cached) {
    cached.anisotropy = Math.max(cached.anisotropy, anisotropy);
    return cached;
  }
  if (!pbrLoader) {
    pbrLoader = new THREE.TextureLoader();
  }
  const tex = pbrLoader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = anisotropy;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  textureCache.set(url, tex);
  return tex;
}

interface ProximityPinProps {
  spot: ArchitecturalHotspot;
  isActive: boolean;
  showAllPins: boolean;
  rootGroupRef: React.RefObject<THREE.Group | null>;
  onSelectHotspot: (hotspot: ArchitecturalHotspot) => void;
}

const CLICKABLE_MESHES = new Set([
  "UpperWindow",
  "UpperWindowFrame",
  "Roof",
  "TravertineStairs",
  "TeakCladding",
]);

function ProximityPin({
  spot,
  isActive,
  showAllPins,
  rootGroupRef,
  onSelectHotspot,
}: ProximityPinProps) {
  const { camera } = useThree();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const localPos = useMemo(() => new THREE.Vector3(...spot.position), [spot.position]);

  useFrame(() => {
    const el = wrapperRef.current;
    if (!el) return;

    let targetOpacity = 1;
    if (!showAllPins && !isActive) {
      worldPos.copy(localPos);
      if (rootGroupRef.current) {
        worldPos.applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          rootGroupRef.current.rotation.y,
        );
      }
      const dist = camera.position.distanceTo(worldPos);
      // Fade in smoothly once camera comes within spot.proximityRadius
      const fadeStart = spot.proximityRadius;
      const fadeFull = Math.max(fadeStart - 3.2, 4.0);
      targetOpacity = THREE.MathUtils.clamp(
        (fadeStart - dist) / (fadeStart - fadeFull),
        0,
        1,
      );
    }

    el.style.opacity = targetOpacity.toFixed(2);
    el.style.pointerEvents = targetOpacity > 0.2 ? "auto" : "none";
  });

  return (
    <Html
      position={spot.position}
      center
      zIndexRange={[10, 0]}
    >
      <div
        ref={wrapperRef}
        style={{ opacity: showAllPins || isActive ? 1 : 0 }}
        className="transition-opacity duration-200"
      >
        <button
          type="button"
          onClick={(ev) => {
            ev.stopPropagation();
            onSelectHotspot(spot);
          }}
          aria-label={`Inspect ${spot.label}: ${spot.dimensions}`}
          className={`group flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-transform duration-200 hover:scale-105 ${
            isActive
              ? "border-[#E09338] bg-[#16171A] text-[#F4F0E8] shadow-lg"
              : "border-[#16171A]/25 bg-[#F4F0E8]/92 text-[#16171A] shadow-md backdrop-blur-sm"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isActive ? "bg-[#E09338]" : "bg-[#B86B1B]"
            }`}
          />
          <span>{spot.label}</span>
        </button>
      </div>
    </Html>
  );
}

export function VillaModel({
  modelUrl,
  hotspots,
  cutaway,
  wallFinishId,
  timberFinishId,
  solarHour,
  unitAzimuthDeg,
  activeHotspotId,
  showAllPins,
  isMobile,
  isInsideView,
  onSelectHotspot,
  onSceneReady,
}: VillaModelProps) {
  const gltf = useGLTF(modelUrl, "/draco/");
  const rootGroupRef = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Object3D | null>(null);
  const waterMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const wallMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const teakMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const roofMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const emissiveMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const [hoveredMesh, setHoveredMesh] = useState<string | null>(null);

  const highResMaps = !isMobile;
  const anisotropy = isMobile ? 2 : 8;

  const pbrMaps = useMemo(
    () => ({
      plasterNor: getPbrTexture("/textures/plaster_nor.jpg", {
        srgb: false,
        repeat: 2.8,
        anisotropy,
      }),
      plasterRough: getPbrTexture("/textures/plaster_rough.jpg", {
        srgb: false,
        repeat: 2.8,
        anisotropy,
      }),
      travertineDiff: getPbrTexture("/textures/travertine_diff.jpg", {
        srgb: true,
        repeat: 1.75,
        anisotropy,
      }),
      travertineNor: getPbrTexture("/textures/travertine_nor.jpg", {
        srgb: false,
        repeat: 1.75,
        anisotropy,
      }),
      travertineRough: getPbrTexture("/textures/travertine_rough.jpg", {
        srgb: false,
        repeat: 1.75,
        anisotropy,
      }),
      teakDiff: getPbrTexture("/textures/teak_diff.jpg", {
        srgb: true,
        repeat: 2.1,
        anisotropy,
      }),
      teakNor: getPbrTexture("/textures/teak_nor.jpg", {
        srgb: false,
        repeat: 2.1,
        anisotropy,
      }),
      teakRough: getPbrTexture("/textures/teak_rough.jpg", {
        srgb: false,
        repeat: 2.1,
        anisotropy,
      }),
    }),
    [anisotropy],
  );
  const waterNormal = useMemo(
    () => createWaterRippleTexture(highResMaps),
    [highResMaps],
  );

  // Warm-cache remaining residences gently after the active model mounts
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const candidateUrl of ALL_VILLA_GLBS) {
        if (candidateUrl !== modelUrl) {
          useGLTF.preload(candidateUrl, "/draco/");
        }
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [modelUrl]);

  const villaScene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  useEffect(() => {
    roofRef.current = null;
    waterMatRef.current = null;
    wallMatRef.current = null;
    teakMatRef.current = null;
    roofMatRef.current = null;
    emissiveMatRef.current = null;

    villaScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow =
        obj.name !== "LagoonPool" &&
        obj.name !== "SiteGround" &&
        obj.name !== "InteriorRugs" &&
        obj.name !== "WarmEmissive";
      obj.receiveShadow = obj.name !== "WarmEmissive";

      const hasVertexColors = Boolean(obj.geometry.getAttribute("color"));

      if (obj.material instanceof THREE.MeshStandardMaterial) {
        if (obj.name === "LagoonPool") {
          const waterMat = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#1A4154"),
            roughness: 0.055,
            metalness: 0.14,
            reflectivity: 0.96,
            ior: 1.333,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            envMapIntensity: isMobile ? 1.1 : 1.6,
            transparent: true,
            opacity: 0.9,
          });
          if (waterNormal) {
            waterMat.normalMap = waterNormal;
            waterMat.normalScale = new THREE.Vector2(0.24, 0.24);
          }
          waterMatRef.current = waterMat;
          obj.material = waterMat;
          return;
        }

        if (obj.name === "GlassWindows" || obj.name === "UpperWindow") {
          const glassMat = new THREE.MeshPhysicalMaterial({
            name: obj.name,
            color: new THREE.Color("#DCF0F6"),
            roughness: 0.04,
            metalness: 0.08,
            reflectivity: 1.0,
            ior: 1.52,
            clearcoat: 1.0,
            clearcoatRoughness: 0.03,
            envMapIntensity: isMobile ? 1.15 : 1.75,
            transparent: true,
            opacity: 0.27,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          obj.material = glassMat;
          return;
        }

        const cloned = obj.material.clone();
        cloned.vertexColors = hasVertexColors;
        cloned.envMapIntensity = isMobile ? 0.78 : 1.05;

        if (obj.name === "ExteriorWalls") {
          cloned.normalMap = pbrMaps.plasterNor;
          cloned.normalScale.set(0.32, 0.32);
          cloned.envMapIntensity = isMobile ? 0.44 : 0.52;
          wallMatRef.current = cloned;
        } else if (obj.name === "InteriorRooms" || obj.name === "TravertineStairs") {
          cloned.map = pbrMaps.travertineDiff;
          cloned.normalMap = pbrMaps.travertineNor;
          cloned.roughnessMap = pbrMaps.travertineRough;
          cloned.normalScale.set(0.42, 0.42);
          cloned.color.set("#F4ECE2");
          cloned.roughness = 0.68;
        } else if (obj.name === "Roof") {
          cloned.normalMap = pbrMaps.plasterNor;
          cloned.normalScale.set(0.28, 0.28);
          cloned.envMapIntensity = isMobile ? 0.44 : 0.52;
          cloned.transparent = true;
          roofMatRef.current = cloned;
          roofRef.current = obj;
        } else if (obj.name === "TeakCladding") {
          cloned.map = pbrMaps.teakDiff;
          cloned.normalMap = pbrMaps.teakNor;
          cloned.roughnessMap = pbrMaps.teakRough;
          cloned.normalScale.set(0.48, 0.48);
          teakMatRef.current = cloned;
        } else if (obj.name === "InteriorCabinetry") {
          cloned.map = pbrMaps.teakDiff;
          cloned.normalMap = pbrMaps.teakNor;
          cloned.roughnessMap = pbrMaps.teakRough;
          cloned.normalScale.set(0.4, 0.4);
          cloned.color.set("#D8AF84");
        } else if (obj.name === "WarmEmissive") {
          cloned.emissive = new THREE.Color("#FFCB87");
          cloned.emissiveIntensity = 1.65;
          emissiveMatRef.current = cloned;
        }

        cloned.needsUpdate = true;
        obj.material = cloned;
      }
    });

    onSceneReady?.();

    return () => {
      waterNormal?.dispose();
    };
  }, [villaScene, pbrMaps, waterNormal, isMobile, onSceneReady]);

  // Apply chosen architectural finishes live onto ExteriorWalls, Roof, TeakCladding
  useEffect(() => {
    const wallFinish =
      WALL_FINISHES.find((item) => item.id === wallFinishId) ?? WALL_FINISHES[0];
    const isTravertine = wallFinishId === "travertine";

    const applyWallPbr = (mat: THREE.MeshStandardMaterial | null) => {
      if (!mat) return;
      if (isTravertine) {
        mat.map = pbrMaps.travertineDiff;
        mat.normalMap = pbrMaps.travertineNor;
        mat.roughnessMap = pbrMaps.travertineRough;
        mat.normalScale.set(0.44, 0.44);
        mat.color.set("#F2EAE0");
        mat.roughness = 0.82;
        mat.envMapIntensity = isMobile ? 0.48 : 0.56;
      } else {
        mat.map = null;
        mat.normalMap = pbrMaps.plasterNor;
        mat.roughnessMap = null;
        mat.normalScale.set(0.32, 0.32);
        mat.color.set(wallFinish.swatchHex);
        mat.roughness = wallFinishId === "limewash" ? 0.94 : 0.88;
        mat.envMapIntensity = isMobile ? 0.44 : 0.52;
      }
      mat.needsUpdate = true;
    };

    applyWallPbr(wallMatRef.current);
    applyWallPbr(roofMatRef.current);
  }, [wallFinishId, pbrMaps, villaScene, isMobile]);

  useEffect(() => {
    const timberFinish =
      TIMBER_FINISHES.find((item) => item.id === timberFinishId) ??
      TIMBER_FINISHES[0];
    if (teakMatRef.current) {
      teakMatRef.current.color.set(
        timberFinishId === "charred-cedar" ? "#4B403B" : "#DFB78C",
      );
      teakMatRef.current.roughness = timberFinish.roughness;
      teakMatRef.current.needsUpdate = true;
    }
  }, [timberFinishId, pbrMaps, villaScene]);

  // Subtle emissive highlight for active/hovered interactive meshes
  useEffect(() => {
    const activeHotspot = hotspots.find((h) => h.id === activeHotspotId);
    const activeMeshName = activeHotspot?.meshName ?? null;

    villaScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (!(obj.material instanceof THREE.MeshStandardMaterial)) return;
      if (!CLICKABLE_MESHES.has(obj.name)) return;

      const isActive = obj.name === activeMeshName;
      const isHovered = obj.name === hoveredMesh;
      if (isActive) {
        obj.material.emissive.set("#E09338");
        obj.material.emissiveIntensity = 0.26;
      } else if (isHovered) {
        obj.material.emissive.set("#E09338");
        obj.material.emissiveIntensity = 0.14;
      } else {
        obj.material.emissive.set("#000000");
        obj.material.emissiveIntensity = 0;
      }
    });
  }, [villaScene, hotspots, activeHotspotId, hoveredMesh]);

  // Update warm interior practical glow intensity based on solarHour
  useEffect(() => {
    if (!emissiveMatRef.current) return;
    emissiveMatRef.current.emissiveIntensity =
      solarHour >= 16.5
        ? THREE.MathUtils.clamp((solarHour - 16.5) * 0.95 + 0.9, 0.9, 2.35)
        : 0.48;
  }, [solarHour]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.cursor = hoveredMesh ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hoveredMesh]);

  const targetYaw = useMemo(
    () => THREE.MathUtils.degToRad((unitAzimuthDeg - 268) * 0.65),
    [unitAzimuthDeg],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (rootGroupRef.current) {
      rootGroupRef.current.rotation.y = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.y,
        targetYaw,
        4.2,
        dt,
      );
    }

    if (roofRef.current && roofMatRef.current) {
      const targetY = cutaway ? 4.3 : 0;
      const targetOpacity = cutaway ? 0.28 : 1;
      roofRef.current.position.y = THREE.MathUtils.damp(
        roofRef.current.position.y,
        targetY,
        4.8,
        dt,
      );
      roofMatRef.current.opacity = THREE.MathUtils.damp(
        roofMatRef.current.opacity,
        targetOpacity,
        5.2,
        dt,
      );
    }

    // Animated two-axis coastal water shimmer
    if (waterNormal && waterMatRef.current) {
      const t = state.clock.elapsedTime;
      waterNormal.offset.x = (t * 0.015) % 1;
      waterNormal.offset.y = (t * 0.01) % 1;
      waterMatRef.current.normalScale.set(
        0.21 + Math.sin(t * 0.85) * 0.04,
        0.21 + Math.cos(t * 0.72) * 0.04,
      );
    }

    if (beamRef.current) {
      const t = THREE.MathUtils.clamp((solarHour - 9) / 10, 0, 1);
      beamRef.current.position.x = THREE.MathUtils.lerp(2.2, -1.9, t);
      beamRef.current.rotation.z = THREE.MathUtils.lerp(0.28, -0.52, t);
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (CLICKABLE_MESHES.has(e.object.name)) {
      e.stopPropagation();
      setHoveredMesh(e.object.name);
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (e.object.name === hoveredMesh) {
      setHoveredMesh(null);
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    const normalizedName =
      e.object.name === "UpperWindowFrame" ? "UpperWindow" : e.object.name;
    const hotspot = hotspots.find((item) => item.meshName === normalizedName);
    if (hotspot) {
      e.stopPropagation();
      onSelectHotspot(hotspot);
    }
  };

  const interiorWarmth = useMemo(() => {
    if (solarHour < 16.5) return 0.4;
    return THREE.MathUtils.clamp((solarHour - 16.5) * 1.15, 0.4, 3.2);
  }, [solarHour]);

  const sunbeamOpacity = useMemo(() => {
    if (isInsideView || solarHour > 18.6 || solarHour < 9.0) return 0;
    return 0.1;
  }, [isInsideView, solarHour]);

  useEffect(() => {
    if (rootGroupRef.current) {
      rootGroupRef.current.rotation.y = targetYaw;
    }
  }, [villaScene, targetYaw]);

  return (
    <group ref={rootGroupRef} rotation={[0, targetYaw, 0]}>
      <primitive
        object={villaScene}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      />

      {/* Architectural sunbeam plane slicing inside living pavilion */}
      <mesh
        ref={beamRef}
        position={[0.1, 2.2, 0.1]}
        rotation={[0.36, 0, -0.3]}
      >
        <planeGeometry args={[2.8, 5.2]} />
        <meshBasicMaterial
          color="#F5B259"
          transparent
          opacity={sunbeamOpacity}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Warm interior practicals spanning ground wings, stairships & upper suites */}
      <pointLight
        position={[0.0, 2.8, -0.6]}
        intensity={interiorWarmth * 5.6}
        distance={10}
        decay={1.9}
        color="#FFBF78"
      />
      <pointLight
        position={[-3.2, 2.35, -0.5]}
        intensity={interiorWarmth * 4.6}
        distance={8.5}
        decay={1.9}
        color="#FFCA8C"
      />
      <pointLight
        position={[2.5, 2.7, -0.6]}
        intensity={interiorWarmth * 4.8}
        distance={8.5}
        decay={1.9}
        color="#FFCA8C"
      />
      <pointLight
        position={[-2.6, 4.9, -0.8]}
        intensity={interiorWarmth * 4.2}
        distance={8}
        decay={1.9}
        color="#FFD29E"
      />

      {/* Proximity-aware architectural detail pins */}
      {hotspots.map((spot) => (
        <ProximityPin
          key={spot.id}
          spot={spot}
          isActive={spot.id === activeHotspotId}
          showAllPins={showAllPins}
          rootGroupRef={rootGroupRef}
          onSelectHotspot={onSelectHotspot}
        />
      ))}
    </group>
  );
}

useGLTF.preload("/models/villa-4.glb", "/draco/");
