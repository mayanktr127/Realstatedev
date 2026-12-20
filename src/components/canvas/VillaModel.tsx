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
import {
  buildConstructibleAssembly,
  CONSTRUCTION_CONFIG,
  disposeConstructibleAssembly,
  setConstructionUnbuiltInitialState,
  updateConstructibleAssembly,
  type ConstructibleAssembly,
} from "./constructionAnimation";
import {
  createArchitecturalPlanTexture,
  createBrushedMetalRoughnessTexture,
  createDustSpriteTexture,
  createLinenWeaveTexture,
  createSunbeamAlphaTexture,
  createTeakGrainTexture,
  createWaterRippleTexture,
} from "./proceduralMaterials";

interface VillaModelProps {
  villaId: string;
  villaName: string;
  modelUrl: string;
  hotspots: ArchitecturalHotspot[];
  cutaway: boolean;
  clayMode?: boolean;
  arSpecsMode?: boolean;
  introActive?: boolean;
  replayIntroTriggerId?: number;
  wallFinishId: string;
  timberFinishId: string;
  solarHour: number;
  sunPos: [number, number, number];
  sunHex: string;
  unitAzimuthDeg: number;
  activeHotspotId: string | null;
  showAllPins: boolean;
  isMobile: boolean;
  isInsideView: boolean;
  scanTriggerId?: number;
  onSelectHotspot: (hotspot: ArchitecturalHotspot) => void;
  onIntroStageChange?: (stage: number) => void;
  onIntroComplete?: () => void;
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
  "StructuralFrames",
]);

const SCAN_TARGET_MESHES = new Set([
  "ExteriorWalls",
  "Roof",
  "TeakCladding",
  "TravertineStairs",
  "StructuralFrames",
  "UpperWindowFrame",
  "InteriorRooms",
]);

function patchArchitecturalIntroShader(
  mat: THREE.Material,
  introUniforms: {
    uIntroClayMix: { value: number };
    uIntroWaveRadius: { value: number };
    uIntroWaveOrigin: { value: THREE.Vector3 };
  },
  cacheKey: string,
) {
  mat.customProgramCacheKey = () => cacheKey;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uIntroClayMix = introUniforms.uIntroClayMix;
    shader.uniforms.uIntroWaveRadius = introUniforms.uIntroWaveRadius;
    shader.uniforms.uIntroWaveOrigin = introUniforms.uIntroWaveOrigin;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vIntroWorldPos;
        varying vec3 vIntroWorldNormal;`,
      )
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        vIntroWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vIntroWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uIntroClayMix;
        uniform float uIntroWaveRadius;
        uniform vec3 uIntroWaveOrigin;
        varying vec3 vIntroWorldPos;
        varying vec3 vIntroWorldNormal;`,
      )
      .replace(
        "#include <opaque_fragment>",
        `#include <opaque_fragment>
        if (uIntroClayMix > 0.004) {
          vec3 nW = length(vIntroWorldNormal) > 0.001 ? normalize(vIntroWorldNormal) : vec3(0.0, 1.0, 0.0);
          vec3 sunC = normalize(vec3(0.46, 0.74, 0.49));
          float ndl = max(dot(nW, sunC), 0.0);
          float hemiC = 0.5 + 0.5 * nW.y;
          vec3 clayTone = vec3(0.84, 0.80, 0.72) * (0.34 + 0.46 * ndl + 0.22 * hemiC);
          float shade = clamp(1.0 - (ndl * 0.72 + hemiC * 0.34), 0.0, 1.0);
          vec2 hp = vIntroWorldPos.xz + vIntroWorldPos.xy * 0.68;
          float fw = clamp(max(fwidth(hp.x + hp.y), 0.001) * 5.2, 0.015, 0.35);
          float diagA = abs(fract((hp.x + hp.y) * 5.2) - 0.5);
          float diagB = abs(fract((hp.x - hp.y) * 5.2) - 0.5);
          float lineA = 1.0 - smoothstep(0.06, 0.06 + fw, diagA);
          float lineB = 1.0 - smoothstep(0.06, 0.06 + fw, diagB);
          float hatchMask = smoothstep(0.24, 0.54, shade) * lineA * 0.34 + smoothstep(0.56, 0.86, shade) * lineB * 0.32;
          vec3 clayFinal = mix(clayTone, vec3(0.14, 0.12, 0.10), clamp(hatchMask, 0.0, 0.54));

          float distW = length(vIntroWorldPos - uIntroWaveOrigin);
          float waveEdge = distW - uIntroWaveRadius;
          float revealWeight = 1.0 - smoothstep(-0.4, 0.45, waveEdge);
          float kintsugiGlow = exp(-pow(waveEdge / 0.52, 2.0)) * step(0.02, uIntroClayMix) * step(uIntroWaveRadius, 22.0) * smoothstep(-2.0, -0.5, -uIntroWaveRadius + 24.0);
          float showClay = clamp(uIntroClayMix * (1.0 - revealWeight), 0.0, 1.0);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, clayFinal, showClay);
          gl_FragColor.rgb += vec3(1.18, 0.78, 0.24) * kintsugiGlow * 1.45;
        }`,
      );
  };
  mat.needsUpdate = true;
}

function SunlitDustMotes({
  sprite,
  intensity,
}: {
  sprite: THREE.Texture;
  intensity: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 96;

  const { positions, initialPositions, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const s = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Pseudo-random deterministic distribution across indoor-outdoor living volume
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 19341.123;
      const c = Math.sin(i * 45.164) * 87123.321;
      const rx = a - Math.floor(a);
      const ry = b - Math.floor(b);
      const rz = c - Math.floor(c);
      pos[i * 3] = (rx - 0.5) * 10.8;
      pos[i * 3 + 1] = 0.55 + ry * 4.6;
      pos[i * 3 + 2] = (rz - 0.5) * 8.4;
      s[i * 3] = rx * Math.PI * 2;
      s[i * 3 + 1] = 0.22 + ry * 0.45;
      s[i * 3 + 2] = rz * 0.6;
    }
    return { positions: pos, initialPositions: pos.slice(), seeds: s };
  }, []);

  useFrame((state) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const attr = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const phase = seeds[i * 3];
      const spd = seeds[i * 3 + 1];
      attr.setX(i, positions[i * 3] + Math.sin(t * spd + phase) * 0.16);
      attr.setY(i, positions[i * 3 + 1] + Math.cos(t * spd * 0.72 + phase) * 0.14);
      attr.setZ(i, positions[i * 3 + 2] + Math.sin(t * spd * 0.55 + phase * 1.3) * 0.14);
    }
    attr.needsUpdate = true;
  });

  if (intensity <= 0.01) return null;

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[initialPositions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        size={0.11}
        sizeAttenuation
        transparent
        opacity={0.48 * intensity}
        color="#FFE2AD"
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function ArcCaliperOverlay({
  hotspots,
  onSelectHotspot,
}: {
  hotspots: ArchitecturalHotspot[];
  onSelectHotspot: (hotspot: ArchitecturalHotspot) => void;
}) {
  const { roofLineObj, heightLineObj, disposables } = useMemo(() => {
    const roofPts = [
      new THREE.Vector3(-7.1, 6.72, 3.65),
      new THREE.Vector3(-7.1, 6.95, 3.65),
      new THREE.Vector3(7.1, 6.95, 3.65),
      new THREE.Vector3(7.1, 6.72, 3.65),
    ];
    const heightPts = [
      new THREE.Vector3(6.85, 0.22, 3.65),
      new THREE.Vector3(7.1, 0.22, 3.65),
      new THREE.Vector3(7.1, 6.48, 3.65),
      new THREE.Vector3(6.85, 6.48, 3.65),
    ];
    const rGeo = new THREE.BufferGeometry().setFromPoints(roofPts);
    const hGeo = new THREE.BufferGeometry().setFromPoints(heightPts);
    const rMat = new THREE.LineBasicMaterial({ color: "#E09338", transparent: true, opacity: 0.82 });
    const hMat = new THREE.LineBasicMaterial({ color: "#7CE8FF", transparent: true, opacity: 0.76 });
    return {
      roofLineObj: new THREE.Line(rGeo, rMat),
      heightLineObj: new THREE.Line(hGeo, hMat),
      disposables: [rGeo, hGeo, rMat, hMat],
    };
  }, []);

  useEffect(() => {
    return () => {
      for (const d of disposables) {
        d.dispose();
      }
    };
  }, [disposables]);

  return (
    <group>
      <primitive object={roofLineObj} />
      <primitive object={heightLineObj} />
      <Html position={[0, 6.62, 4.25]} center zIndexRange={[12, 0]}>
        <div className="pointer-events-none whitespace-nowrap rounded border border-[#E09338]/55 bg-[#121317]/90 px-2 py-0.5 font-mono-tabular text-[10px] tracking-[0.1em] text-[#F6BA6F] uppercase shadow-lg">
          14.20 m · Cantilever Envelope
        </div>
      </Html>
      <Html position={[7.65, 3.45, 3.65]} center zIndexRange={[12, 0]}>
        <div className="pointer-events-none whitespace-nowrap rounded border border-cyan-300/45 bg-[#121317]/90 px-2 py-0.5 font-mono-tabular text-[10px] tracking-[0.1em] text-cyan-200 uppercase shadow-lg">
          +6.48 m Parapet
        </div>
      </Html>
      {hotspots.slice(0, 3).map((spot) => (
        <Html key={`ar-${spot.id}`} position={spot.position} center zIndexRange={[12, 0]}>
          <button
            type="button"
            onClick={(ev) => {
              ev.stopPropagation();
              onSelectHotspot(spot);
            }}
            className="flex items-center gap-1.5 whitespace-nowrap rounded border border-white/25 bg-[#121317]/88 px-2 py-0.5 font-mono-tabular text-[10px] text-[#F4F0E8] shadow-md backdrop-blur-sm transition-colors hover:border-[#E09338]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#E09338]" />
            <span className="uppercase">{spot.dimensions.split("·")[0].trim()}</span>
          </button>
        </Html>
      ))}
    </group>
  );
}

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
  const upAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame(() => {
    const el = wrapperRef.current;
    if (!el) return;

    let targetOpacity = 1;
    if (!showAllPins && !isActive) {
      worldPos.copy(localPos);
      if (rootGroupRef.current) {
        worldPos.applyAxisAngle(upAxis, rootGroupRef.current.rotation.y);
      }
      const dist = camera.position.distanceTo(worldPos);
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
    <Html position={spot.position} center zIndexRange={[10, 0]}>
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
  villaId,
  villaName,
  modelUrl,
  hotspots,
  cutaway,
  clayMode = false,
  arSpecsMode = false,
  introActive = false,
  replayIntroTriggerId = 0,
  wallFinishId,
  timberFinishId,
  solarHour,
  sunPos,
  sunHex,
  unitAzimuthDeg,
  activeHotspotId,
  showAllPins,
  isMobile,
  isInsideView,
  scanTriggerId = 0,
  onSelectHotspot,
  onIntroStageChange,
  onIntroComplete,
  onSceneReady,
}: VillaModelProps) {
  const gltf = useGLTF(modelUrl, "/draco/");
  const rootGroupRef = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Object3D | null>(null);
  const waterMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const wallMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const teakMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const roofMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const emissiveMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const beamGroupRef = useRef<THREE.Group>(null);
  const planMeshRef = useRef<THREE.Mesh>(null);
  const constructionMountRef = useRef<THREE.Group>(null);
  const constructionAssemblyRef = useRef<ConstructibleAssembly | null>(null);
  const constructionElapsedSecRef = useRef<number>(0);
  const lastReportedPhaseRef = useRef<number>(0);
  const completeReportedRef = useRef<boolean>(false);
  const reducedMotionRef = useRef<boolean>(false);
  const initialBuildPendingRef = useRef<boolean>(introActive);
  const onIntroStageChangeRef = useRef(onIntroStageChange);
  const onIntroCompleteRef = useRef(onIntroComplete);
  const onSceneReadyRef = useRef(onSceneReady);
  onIntroStageChangeRef.current = onIntroStageChange;
  onIntroCompleteRef.current = onIntroComplete;
  onSceneReadyRef.current = onSceneReady;
  const scanEdgesRef = useRef<THREE.LineSegments[]>([]);
  const clayEdgesRef = useRef<THREE.LineSegments[]>([]);
  const scanActiveRef = useRef(false);
  const scanElapsedRef = useRef(0);
  const prevScanTriggerRef = useRef(scanTriggerId);
  const [hoveredMesh, setHoveredMesh] = useState<string | null>(null);

  const highResMaps = !isMobile;
  const anisotropy = isMobile ? 2 : 8;

  const introUniforms = useMemo(
    () => ({
      uIntroClayMix: { value: clayMode ? 1.0 : 0.0 },
      uIntroWaveRadius: { value: clayMode ? -5.0 : 28.0 },
      uIntroWaveOrigin: { value: new THREE.Vector3(0, 0.4, 3.2) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const planUniforms = useMemo(
    () => ({
      uPlanMap: { value: null as THREE.Texture | null },
      uPlanDraw: { value: introActive ? 0.0 : 1.0 },
      uPlanOpacity: { value: introActive ? 1.0 : 0.0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Sync reduced-motion media query with full listener cleanup
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedMotionRef.current = mq.matches;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const clayEdgeMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: "#1B1815",
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    [],
  );

  const planShaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: planUniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uPlanMap;
          uniform float uPlanDraw;
          uniform float uPlanOpacity;
          varying vec2 vUv;
          void main() {
            if (uPlanOpacity <= 0.004) discard;
            vec4 texel = texture2D(uPlanMap, vUv);
            // Wet-ink diagonal sweep across architectural sheet with organic bristle noise
            float diag = (vUv.x * 0.62 + (1.0 - vUv.y) * 0.38);
            float grain = sin(vUv.x * 92.0) * cos(vUv.y * 86.0) * 0.025;
            float wipe = 1.0 - smoothstep(uPlanDraw - 0.14, uPlanDraw + 0.02, diag + grain);
            float edgeFeather =
              smoothstep(0.0, 0.06, vUv.x) *
              smoothstep(0.0, 0.06, 1.0 - vUv.x) *
              smoothstep(0.0, 0.06, vUv.y) *
              smoothstep(0.0, 0.06, 1.0 - vUv.y);
            float alpha = uPlanOpacity * edgeFeather * (0.28 + 0.72 * wipe);
            if (alpha <= 0.004) discard;
            // Warm cream sheet fades toward ink markings along active reveal crest
            float crest = exp(-pow((diag + grain - uPlanDraw) / 0.045, 2.0));
            vec3 col = mix(vec3(0.91, 0.88, 0.81), texel.rgb, wipe);
            col = mix(col, vec3(0.74, 0.48, 0.18), crest * 0.25);
            gl_FragColor = vec4(col, alpha);
          }
        `,
      }),
    [planUniforms],
  );

  const waterUniforms = useMemo(
    () => ({
      uWaterTime: { value: 0 },
      uWaterSunDir: { value: new THREE.Vector3(0.4, 0.35, 0.8).normalize() },
      uWaterSunCol: { value: new THREE.Color("#FFD59B") },
      uWaterDeep: { value: new THREE.Color("#0B2635") },
      uWaterShallow: { value: new THREE.Color("#1E5D73") },
    }),
    [],
  );

  const scanUniforms = useMemo(
    () => ({
      uScanOrigin: { value: new THREE.Vector3(0, 0.5, 4) },
      uScanRadius: { value: -5 },
      uScanWidth: { value: 2.2 },
      uScanOpacity: { value: 0 },
      uScanCrestColor: { value: new THREE.Color("#7CE8FF") },
      uScanTrailColor: { value: new THREE.Color("#E09338") },
    }),
    [],
  );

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

  const proceduralAssets = useMemo(
    () => ({
      waterNormal: createWaterRippleTexture(highResMaps),
      brushedMetalRough: createBrushedMetalRoughnessTexture(highResMaps),
      teakGrainBump: createTeakGrainTexture(highResMaps),
      sunbeamAlpha: createSunbeamAlphaTexture(),
      linenWeave: createLinenWeaveTexture(highResMaps),
      dustSprite: createDustSpriteTexture(),
      blueprintPlan: createArchitecturalPlanTexture(villaId, villaName),
    }),
    [highResMaps, villaId, villaName],
  );

  useEffect(() => {
    planUniforms.uPlanMap.value = proceduralAssets.blueprintPlan;
  }, [proceduralAssets.blueprintPlan, planUniforms]);

  // Sync live sun direction and color to coastal water shader uniforms
  useEffect(() => {
    waterUniforms.uWaterSunDir.value.set(...sunPos).normalize();
    waterUniforms.uWaterSunCol.value.set(sunHex);
  }, [sunPos, sunHex, waterUniforms]);

  // Trigger architectural wireframe survey scan when requested
  useEffect(() => {
    if (scanTriggerId === prevScanTriggerRef.current) return;
    prevScanTriggerRef.current = scanTriggerId;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    scanActiveRef.current = true;
    scanElapsedRef.current = 0;
    for (const seg of scanEdgesRef.current) {
      seg.visible = true;
    }
  }, [scanTriggerId]);

  // Warm-cache remaining residences gently after active model mounts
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

  const villaScene = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    // Synchronously hide authored meshes before first paint when construction starts unbuilt
    if (initialBuildPendingRef.current) {
      cloned.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.name !== "DistantHeadland") {
          obj.visible = false;
        }
      });
    }
    return cloned;
  }, [gltf.scene]);

  useEffect(() => {
    roofRef.current = null;
    waterMatRef.current = null;
    wallMatRef.current = null;
    teakMatRef.current = null;
    roofMatRef.current = null;
    emissiveMatRef.current = null;
    scanEdgesRef.current = [];
    clayEdgesRef.current = [];

    const scanEdgeMat = new THREE.ShaderMaterial({
      uniforms: scanUniforms,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vScanWorldPos;
        void main() {
          vec4 wPos = modelMatrix * vec4(position, 1.0);
          vScanWorldPos = wPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * wPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uScanOrigin;
        uniform float uScanRadius;
        uniform float uScanWidth;
        uniform float uScanOpacity;
        uniform vec3 uScanCrestColor;
        uniform vec3 uScanTrailColor;
        varying vec3 vScanWorldPos;
        void main() {
          float dist = length(vScanWorldPos - uScanOrigin);
          float d = (dist - uScanRadius) / max(uScanWidth, 0.1);
          float rim = exp(-d * d * 2.8);
          float trail = smoothstep(-4.2, -0.8, d) * (1.0 - smoothstep(-0.15, 0.55, d));
          float alpha = clamp(0.95 * rim + 0.42 * trail, 0.0, 1.0) * uScanOpacity;
          if (alpha < 0.01) discard;
          vec3 col = mix(uScanTrailColor, uScanCrestColor, clamp(rim * 1.25, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const createdEdges: Array<{ seg: THREE.LineSegments; parent: THREE.Object3D }> = [];
    const createdMaterials: THREE.Material[] = [];

    villaScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow =
        obj.name !== "LagoonPool" &&
        obj.name !== "SiteGround" &&
        obj.name !== "InteriorRugs" &&
        obj.name !== "WarmEmissive";
      obj.receiveShadow = obj.name !== "WarmEmissive";

      // Attach cached architectural wireframe survey edges & 42° ink creases for Clay Study
      if (SCAN_TARGET_MESHES.has(obj.name)) {
        const edgeGeo = new THREE.EdgesGeometry(obj.geometry, 32);
        const edgeLines = new THREE.LineSegments(edgeGeo, scanEdgeMat);
        edgeLines.visible = false;
        edgeLines.frustumCulled = false;
        edgeLines.raycast = () => {};
        obj.add(edgeLines);
        scanEdgesRef.current.push(edgeLines);
        createdEdges.push({ seg: edgeLines, parent: obj });

        const clayGeo = new THREE.EdgesGeometry(obj.geometry, 42);
        const clayLines = new THREE.LineSegments(clayGeo, clayEdgeMat);
        clayLines.visible = false;
        clayLines.frustumCulled = false;
        clayLines.raycast = () => {};
        obj.add(clayLines);
        clayEdgesRef.current.push(clayLines);
        createdEdges.push({ seg: clayLines, parent: obj });
      }

      const hasVertexColors = Boolean(obj.geometry.getAttribute("color"));

      if (obj.material instanceof THREE.MeshStandardMaterial) {
        if (obj.name === "LagoonPool") {
          const waterMat = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#144257"),
            roughness: 0.045,
            metalness: 0.12,
            reflectivity: 0.98,
            ior: 1.333,
            clearcoat: 1.0,
            clearcoatRoughness: 0.04,
            envMapIntensity: isMobile ? 1.2 : 1.85,
            transparent: true,
            opacity: 0.92,
          });
          if (proceduralAssets.waterNormal) {
            waterMat.normalMap = proceduralAssets.waterNormal;
            waterMat.normalScale = new THREE.Vector2(0.24, 0.24);
          }
          waterMat.customProgramCacheKey = () => "maren-coastal-water-v1";
          waterMat.onBeforeCompile = (shader) => {
            shader.uniforms.uWaterTime = waterUniforms.uWaterTime;
            shader.uniforms.uWaterSunDir = waterUniforms.uWaterSunDir;
            shader.uniforms.uWaterSunCol = waterUniforms.uWaterSunCol;
            shader.uniforms.uWaterDeep = waterUniforms.uWaterDeep;
            shader.uniforms.uWaterShallow = waterUniforms.uWaterShallow;

            shader.vertexShader = shader.vertexShader
              .replace(
                "#include <common>",
                `#include <common>
                varying vec3 vWaterWorldPos;`,
              )
              .replace(
                "#include <project_vertex>",
                `#include <project_vertex>
                vWaterWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
              );

            shader.fragmentShader = shader.fragmentShader
              .replace(
                "#include <common>",
                `#include <common>
                uniform float uWaterTime;
                uniform vec3 uWaterSunDir;
                uniform vec3 uWaterSunCol;
                uniform vec3 uWaterDeep;
                uniform vec3 uWaterShallow;
                varying vec3 vWaterWorldPos;`,
              )
              .replace(
                "#include <map_fragment>",
                `#include <map_fragment>
                float shoreDist = length(vWaterWorldPos.xz);
                float shallowBlend = 1.0 - smoothstep(4.0, 17.5, shoreDist);
                diffuseColor.rgb = mix(uWaterDeep, uWaterShallow, shallowBlend);`,
              )
              .replace(
                "#include <normal_fragment_maps>",
                `#include <normal_fragment_maps>
                vec2 wp = vWaterWorldPos.xz;
                vec2 fwXZ = fwidth(wp);
                float fp = clamp(fwXZ.x + fwXZ.y, 0.0, 1.0);
                float wFade = 1.0 - smoothstep(0.06, 0.42, fp);
                float t = uWaterTime;
                float g1 = cos(wp.x * 1.45 + wp.y * 0.65 - t * 1.15);
                float g2 = sin(wp.x * 0.9 - wp.y * 1.85 + t * 0.92);
                float g3 = cos(wp.x * 3.1 + wp.y * 2.4 - t * 1.65) * 0.45;
                vec3 waveWorldN = vec3((g1 + g3) * 0.055 * wFade, 0.0, (g2 - g3) * 0.055 * wFade);
                vec3 waveViewN = (viewMatrix * vec4(waveWorldN, 0.0)).xyz;
                vec3 combinedWaterN = normal + waveViewN;
                normal = length(combinedWaterN) > 0.0001 ? normalize(combinedWaterN) : normal;`,
              )
              .replace(
                "#include <emissivemap_fragment>",
                `#include <emissivemap_fragment>
                vec3 vDir = length(vViewPosition) > 0.0001 ? normalize(vViewPosition) : vec3(0.0, 0.0, 1.0);
                float fresnelBase = max(1.0 - clamp(dot(normal, vDir), 0.0, 1.0), 0.0001);
                float fresnel = pow(fresnelBase, 4.6);
                vec3 sunViewRaw = (viewMatrix * vec4(uWaterSunDir, 0.0)).xyz;
                vec3 sunView = length(sunViewRaw) > 0.0001 ? normalize(sunViewRaw) : vec3(0.0, 1.0, 0.0);
                vec3 reflV = reflect(-vDir, normal);
                float reflSunDot = max(dot(reflV, sunView), 0.0001);
                float glitterTight = pow(reflSunDot, 180.0);
                float glitterBroad = pow(reflSunDot, 22.0);
                totalEmissiveRadiance += uWaterSunCol * (glitterTight * 1.45 + glitterBroad * 0.14 + fresnel * 0.11);`,
              );
          };

          waterMatRef.current = waterMat;
          createdMaterials.push(waterMat);
          obj.material = waterMat;
          return;
        }

        if (obj.name === "GlassWindows" || obj.name === "UpperWindow") {
          const glassMat = new THREE.MeshPhysicalMaterial({
            name: obj.name,
            color: new THREE.Color("#DCEAF0"),
            roughness: 0.035,
            metalness: 0.1,
            reflectivity: 1.0,
            ior: 1.52,
            clearcoat: 1.0,
            clearcoatRoughness: 0.03,
            envMapIntensity: isMobile ? 1.4 : 2.15,
            transparent: true,
            opacity: 0.16,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          createdMaterials.push(glassMat);
          obj.material = glassMat;
          return;
        }

        // True conductor brushed bronze for window mullions, stair rails & structural trim
        if (obj.name === "StructuralFrames" || obj.name === "UpperWindowFrame") {
          const bronzeMat = new THREE.MeshPhysicalMaterial({
            name: obj.name,
            color: new THREE.Color().setRGB(0.36, 0.25, 0.16, THREE.LinearSRGBColorSpace),
            metalness: 0.94,
            roughness: 0.29,
            roughnessMap: proceduralAssets.brushedMetalRough ?? undefined,
            clearcoat: 0.14,
            clearcoatRoughness: 0.3,
            envMapIntensity: isMobile ? 1.15 : 1.65,
            vertexColors: hasVertexColors,
          });
          bronzeMat.needsUpdate = true;
          patchArchitecturalIntroShader(bronzeMat, introUniforms, `maren-intro-${obj.name}`);
          createdMaterials.push(bronzeMat);
          obj.material = bronzeMat;
          return;
        }

        // Rich physical timber with oil clearcoat + multi-scale grain
        if (obj.name === "TeakCladding") {
          const woodMat = new THREE.MeshPhysicalMaterial({
            name: obj.name,
            map: pbrMaps.teakDiff,
            normalMap: pbrMaps.teakNor,
            roughnessMap: pbrMaps.teakRough,
            bumpMap: proceduralAssets.teakGrainBump ?? undefined,
            bumpScale: 0.012,
            normalScale: new THREE.Vector2(0.52, 0.52),
            ior: 1.44,
            specularIntensity: 0.74,
            clearcoat: 0.16,
            clearcoatRoughness: 0.45,
            envMapIntensity: isMobile ? 0.85 : 1.15,
            vertexColors: hasVertexColors,
          });
          teakMatRef.current = woodMat;
          patchArchitecturalIntroShader(woodMat, introUniforms, "maren-intro-teak");
          createdMaterials.push(woodMat);
          obj.material = woodMat;
          return;
        }

        const cloned = obj.material.clone();
        cloned.vertexColors = hasVertexColors;
        cloned.envMapIntensity = isMobile ? 0.78 : 1.05;

        if (obj.name === "ExteriorWalls") {
          cloned.normalMap = pbrMaps.plasterNor;
          cloned.normalScale.set(0.32, 0.32);
          cloned.envMapIntensity = isMobile ? 0.44 : 0.54;
          wallMatRef.current = cloned;
        } else if (obj.name === "InteriorRooms" || obj.name === "TravertineStairs") {
          cloned.map = pbrMaps.travertineDiff;
          cloned.normalMap = pbrMaps.travertineNor;
          cloned.roughnessMap = pbrMaps.travertineRough;
          cloned.normalScale.set(0.44, 0.44);
          cloned.color.set("#F4ECE2");
          cloned.roughness = 0.68;
        } else if (obj.name === "InteriorFurnishings") {
          if (proceduralAssets.linenWeave) {
            cloned.bumpMap = proceduralAssets.linenWeave;
            cloned.bumpScale = 0.018;
          }
          cloned.color.set("#EBE3D5");
          cloned.roughness = 0.88;
          cloned.metalness = 0.0;
          cloned.envMapIntensity = isMobile ? 0.55 : 0.72;
        } else if (obj.name === "InteriorRugs") {
          if (proceduralAssets.linenWeave) {
            cloned.bumpMap = proceduralAssets.linenWeave;
            cloned.bumpScale = 0.026;
          }
          cloned.color.set("#DED4C4");
          cloned.roughness = 0.94;
          cloned.metalness = 0.0;
          cloned.envMapIntensity = 0.42;
        } else if (obj.name === "Roof") {
          cloned.normalMap = pbrMaps.plasterNor;
          cloned.normalScale.set(0.28, 0.28);
          cloned.envMapIntensity = isMobile ? 0.44 : 0.54;
          cloned.transparent = true;
          roofMatRef.current = cloned;
          roofRef.current = obj;
        } else if (obj.name === "InteriorCabinetry") {
          cloned.map = pbrMaps.teakDiff;
          cloned.normalMap = pbrMaps.teakNor;
          cloned.roughnessMap = pbrMaps.teakRough;
          cloned.normalScale.set(0.42, 0.42);
          cloned.color.set("#D8AF84");
        } else if (obj.name === "PalmTrunks") {
          cloned.map = null;
          cloned.normalMap = pbrMaps.teakNor;
          cloned.normalScale.set(0.32, 0.32);
          cloned.color.set("#6B5A4C");
          cloned.roughness = 0.94;
          cloned.metalness = 0.0;
          cloned.envMapIntensity = 0.35;
        } else if (obj.name === "CoastalLandscape") {
          cloned.color.set("#2E4623");
          cloned.roughness = 0.68;
          cloned.metalness = 0.0;
          cloned.side = THREE.DoubleSide;
          cloned.envMapIntensity = 0.62;
        } else if (obj.name === "BasaltTrim") {
          cloned.normalMap = pbrMaps.plasterNor;
          cloned.normalScale.set(0.28, 0.28);
          cloned.color.set("#1F2124");
          cloned.roughness = 0.56;
          cloned.metalness = 0.14;
        } else if (obj.name === "WarmEmissive") {
          cloned.emissive = new THREE.Color("#FFCB87");
          cloned.emissiveIntensity = 1.65;
          emissiveMatRef.current = cloned;
        }

        if (obj.name !== "WarmEmissive" && obj.name !== "DistantHeadland") {
          patchArchitecturalIntroShader(cloned, introUniforms, `maren-intro-${obj.name}`);
        }
        cloned.needsUpdate = true;
        createdMaterials.push(cloned);
        obj.material = cloned;
      }
    });

    // Build phase-ordered sub-parts AFTER Blender PBR materials & shadows are configured
    const assembly = buildConstructibleAssembly(villaScene);
    constructionAssemblyRef.current = assembly;
    const mount = constructionMountRef.current;
    if (mount) {
      mount.clear();
      mount.add(assembly.group);
    }

    onSceneReadyRef.current?.();

    return () => {
      if (mount) mount.clear();
      disposeConstructibleAssembly(assembly);
      constructionAssemblyRef.current = null;

      for (const { seg, parent } of createdEdges) {
        parent.remove(seg);
        seg.geometry.dispose();
      }
      for (const mat of createdMaterials) {
        mat.dispose();
      }
      scanEdgeMat.dispose();
      proceduralAssets.waterNormal?.dispose();
      proceduralAssets.brushedMetalRough?.dispose();
      proceduralAssets.teakGrainBump?.dispose();
      proceduralAssets.sunbeamAlpha?.dispose();
      proceduralAssets.linenWeave?.dispose();
      proceduralAssets.dustSprite?.dispose();
      proceduralAssets.blueprintPlan?.dispose();
    };
  }, [
    villaScene,
    pbrMaps,
    proceduralAssets,
    waterUniforms,
    scanUniforms,
    introUniforms,
    clayEdgeMat,
    isMobile,
  ]);

  // Reset and start staged rebuild timer strictly when villa mounts, switches, or replay is triggered
  useEffect(() => {
    const assembly = constructionAssemblyRef.current;
    if (!assembly) return;

    if (introActive) {
      setConstructionUnbuiltInitialState(assembly);
      constructionElapsedSecRef.current = 0;
      lastReportedPhaseRef.current = 1;
      completeReportedRef.current = false;
      onIntroStageChangeRef.current?.(1);
    } else {
      updateConstructibleAssembly(assembly, CONSTRUCTION_CONFIG.totalDurationSec + 1, false);
      constructionElapsedSecRef.current = CONSTRUCTION_CONFIG.totalDurationSec + 1;
      completeReportedRef.current = true;
    }
  }, [villaScene, introActive, replayIntroTriggerId]);

  useEffect(() => {
    return () => {
      clayEdgeMat.dispose();
      planShaderMat.dispose();
    };
  }, [clayEdgeMat, planShaderMat]);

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
        mat.envMapIntensity = isMobile ? 0.48 : 0.58;
      } else {
        mat.map = null;
        mat.normalMap = pbrMaps.plasterNor;
        mat.roughnessMap = null;
        mat.normalScale.set(0.32, 0.32);
        mat.color.set(wallFinish.swatchHex);
        mat.roughness = wallFinishId === "limewash" ? 0.94 : 0.88;
        mat.envMapIntensity = isMobile ? 0.44 : 0.54;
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
      teakMatRef.current.clearcoat = timberFinishId === "charred-cedar" ? 0.04 : 0.18;
      teakMatRef.current.clearcoatRoughness =
        timberFinishId === "charred-cedar" ? 0.72 : 0.42;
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
        obj.material.emissiveIntensity = 0.24;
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
        ? THREE.MathUtils.clamp((solarHour - 16.5) * 0.95 + 0.9, 0.9, 2.45)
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
    const assembly = constructionAssemblyRef.current;

    if (introActive && assembly) {
      const reduced = reducedMotionRef.current;
      // Clamp normal build spikes (e.g. shader compile stalls) so phases never skip; let reduced motion complete swiftly
      constructionElapsedSecRef.current += reduced
        ? Math.min(delta, 0.5)
        : Math.min(delta, 0.085);
      const elapsedSec = constructionElapsedSecRef.current;

      // Ground blueprint sheet gently illuminates Phase 1 foundation & dissolves away cleanly
      if (!reduced) {
        planUniforms.uPlanDraw.value = THREE.MathUtils.clamp(0.35 + elapsedSec / 0.65, 0.35, 1.15);
        const fadeOut = 1 - THREE.MathUtils.smoothstep(elapsedSec, 1.45, 2.35);
        planUniforms.uPlanOpacity.value = fadeOut * 0.92;
        if (planMeshRef.current) {
          planMeshRef.current.visible = fadeOut > 0.005;
        }
      } else if (planMeshRef.current) {
        planMeshRef.current.visible = false;
        planUniforms.uPlanOpacity.value = 0;
      }

      const buildState = updateConstructibleAssembly(assembly, elapsedSec, reduced);
      if (buildState.activePhaseId !== lastReportedPhaseRef.current) {
        lastReportedPhaseRef.current = buildState.activePhaseId;
        onIntroStageChangeRef.current?.(buildState.activePhaseId);
      }

      if (buildState.complete && !completeReportedRef.current) {
        completeReportedRef.current = true;
        onIntroCompleteRef.current?.();
      }
    } else {
      if (planMeshRef.current && planMeshRef.current.visible) {
        planMeshRef.current.visible = false;
        planUniforms.uPlanOpacity.value = 0;
      }
      if (assembly && !completeReportedRef.current) {
        updateConstructibleAssembly(assembly, CONSTRUCTION_CONFIG.totalDurationSec + 1, false);
        completeReportedRef.current = true;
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
    }

    // Optional studio Clay Study overlay works smoothly anytime without blocking construction
    const targetClay = clayMode ? 1.0 : 0.0;
    introUniforms.uIntroClayMix.value = THREE.MathUtils.damp(
      introUniforms.uIntroClayMix.value,
      targetClay,
      6.5,
      dt,
    );
    introUniforms.uIntroWaveRadius.value = clayMode ? -5.0 : 28.0;

    // Modulate 42° crisp pen crease lines alongside Clay Study mode
    const clayEdgeVis = introUniforms.uIntroClayMix.value;
    const showClayEdges = clayEdgeVis > 0.015;
    clayEdgeMat.opacity = clayEdgeVis * 0.34;
    for (const seg of clayEdgesRef.current) {
      seg.visible = showClayEdges;
    }

    if (rootGroupRef.current) {
      rootGroupRef.current.rotation.y = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.y,
        targetYaw,
        4.2,
        dt,
      );
    }

    // Advance animated water shaders and subtle two-axis normal drift
    const elapsed = state.clock.elapsedTime;
    waterUniforms.uWaterTime.value = elapsed;
    if (proceduralAssets.waterNormal && waterMatRef.current) {
      proceduralAssets.waterNormal.offset.x = (elapsed * 0.015) % 1;
      proceduralAssets.waterNormal.offset.y = (elapsed * 0.01) % 1;
      waterMatRef.current.normalScale.set(
        0.22 + Math.sin(elapsed * 0.85) * 0.04,
        0.22 + Math.cos(elapsed * 0.72) * 0.04,
      );
    }

    // Angle feathered volumetric sunbeams dynamically with solar position
    if (beamGroupRef.current) {
      const t = THREE.MathUtils.clamp((solarHour - 9) / 10, 0, 1);
      beamGroupRef.current.position.x = THREE.MathUtils.lerp(2.4, -2.0, t);
      beamGroupRef.current.rotation.z = THREE.MathUtils.lerp(0.32, -0.54, t);
    }

    // Step architectural wireframe survey wave
    if (scanActiveRef.current) {
      const duration = 2.6;
      scanElapsedRef.current += dt;
      const p = scanElapsedRef.current / duration;
      if (p >= 1) {
        scanActiveRef.current = false;
        scanUniforms.uScanOpacity.value = 0;
        for (const seg of scanEdgesRef.current) {
          seg.visible = false;
        }
      } else {
        scanUniforms.uScanRadius.value = THREE.MathUtils.lerp(-2, 24, p);
        const fadeIn = Math.min(p / 0.1, 1);
        const fadeOut = 1 - THREE.MathUtils.smoothstep(p, 0.78, 1.0);
        scanUniforms.uScanOpacity.value = fadeIn * fadeOut * 0.92;
      }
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
    if (clayMode || solarHour > 18.6 || solarHour < 9.0) return 0;
    // Soft sun shafts visible outdoors AND inside living rooms
    if (isInsideView) {
      return solarHour >= 15.8 && solarHour <= 18.2 ? 0.16 : 0.09;
    }
    if (solarHour >= 15.8 && solarHour <= 18.2) return 0.24;
    return 0.14;
  }, [clayMode, isInsideView, solarHour]);

  useEffect(() => {
    if (rootGroupRef.current) {
      rootGroupRef.current.rotation.y = targetYaw;
    }
  }, [villaScene, targetYaw]);

  return (
    <group ref={rootGroupRef} rotation={[0, targetYaw, 0]}>
      {/* 1:1 Archival Vellum Blueprint Sheet for Act 1 Overhead Reveal */}
      <mesh
        ref={planMeshRef}
        position={[0, 0.255, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={introActive}
        material={planShaderMat}
      >
        <planeGeometry args={[21, 21]} />
      </mesh>

      <primitive
        object={villaScene}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      />

      {/* Staged 6-Phase Construction Sub-Assembly */}
      <group ref={constructionMountRef} />

      {/* Ambient Floating Sunlit Dust Motes */}
      {!isMobile && !clayMode && proceduralAssets.dustSprite && (
        <SunlitDustMotes
          sprite={proceduralAssets.dustSprite}
          intensity={solarHour >= 9 && solarHour <= 18.8 ? 1 : 0.4}
        />
      )}

      {/* Spatial AR Measurement Calipers & Dimension Brackets */}
      {arSpecsMode && !introActive && (
        <ArcCaliperOverlay hotspots={hotspots} onSelectHotspot={onSelectHotspot} />
      )}

      {/* Feathered multi-shaft crepuscular sunbeams slicing beneath cantilevered roof */}
      {sunbeamOpacity > 0 && proceduralAssets.sunbeamAlpha && (
        <group ref={beamGroupRef} position={[0.1, 2.55, 0.35]} rotation={[0.36, 0, -0.3]}>
          <mesh position={[-1.4, 0, 0.2]} rotation={[0, 0.12, 0]}>
            <planeGeometry args={[2.6, 6.2]} />
            <meshBasicMaterial
              map={proceduralAssets.sunbeamAlpha}
              color="#FFE2B3"
              transparent
              opacity={sunbeamOpacity}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh position={[0.6, 0.15, -0.3]} rotation={[0, -0.25, 0]}>
            <planeGeometry args={[3.2, 6.8]} />
            <meshBasicMaterial
              map={proceduralAssets.sunbeamAlpha}
              color="#F5B864"
              transparent
              opacity={sunbeamOpacity * 0.88}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh position={[2.2, -0.1, 0.4]} rotation={[0, 0.35, 0]}>
            <planeGeometry args={[2.1, 5.4]} />
            <meshBasicMaterial
              map={proceduralAssets.sunbeamAlpha}
              color="#FFE6BF"
              transparent
              opacity={sunbeamOpacity * 0.72}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      )}

      {/* Warm interior practicals spanning ground wings, stairs & upper suites */}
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
