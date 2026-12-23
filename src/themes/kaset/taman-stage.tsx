'use client';

import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { useT } from '@/components/site/ui';
import {
  buildBogorOutdoorWorld,
  buildThinkPadKeyboard,
  type CameraMode,
  type InteractTarget,
} from './terrace-world';
import {
  makeDeskMatTexture,
  makeLaptopScreenController,
  makeMugLabelTexture,
  makeNametagBackTexture,
  makeNametagFrontTexture,
  makeNotebookCoverTexture,
  makeNotebookLeftPageTexture,
  makeNotebookRightPageTexture,
  makeRulerTexture,
  makeSketchBackTexture,
  makeSketchTexture,
  makeSoftDotTexture,
  makeStickyTexture,
  makeWoodTexture,
  resolveTimeMode,
  type InspectableId,
  type ResolvedTime,
  type TerraceData,
  type TimeMode,
} from './terrace-textures';

export type WorkspaceTabId = 'portfolio' | 'journey' | 'certificates' | 'contact';
export type HoverTargetId = InspectableId | 'laptop';

export interface TamanStageProps {
  data: TerraceData;
  timeMode: TimeMode;
  inspectedId: InspectableId | null;
  flipped: boolean;
  workspaceOpen?: boolean;
  cameraMode?: CameraMode;
  moveInputRef?: MutableRefObject<{ x: number; y: number }>;
  soundPlay?: (kind: 'click' | 'hover' | 'toggle' | 'modal') => void;
  onInspectChange: (id: InspectableId | null) => void;
  onInspectedSetChange?: (inspected: Record<InspectableId, boolean>) => void;
  onHoverChange?: (id: HoverTargetId | null) => void;
  onResolvedTimeChange?: (resolved: ResolvedTime) => void;
  onOpenWorkspace?: (tab?: WorkspaceTabId) => void;
  onCameraModeChange?: (mode: CameraMode) => void;
  onNearbyTargetChange?: (target: InteractTarget | null) => void;
  onPointerLockChange?: (locked: boolean) => void;
  onEasterEgg?: () => void;
}

type MoodPalette = {
  zenith: THREE.Color;
  mid: THREE.Color;
  horizon: THREE.Color;
  fog: THREE.Color;
  fogDensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  sunPos: THREE.Vector3;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  ridgeNear: THREE.Color;
  ridgeFar: THREE.Color;
  mistColor: THREE.Color;
  mistOpacity: number;
  lampIntensity: number;
  lampEmissive: number;
  laptopGlow: number;
  starOpacity: number;
  fireflyMix: number;
  dustOpacity: number;
  exposure: number;
};

type InspectableRig = {
  id: InspectableId;
  group: THREE.Group;
  restPos: THREE.Vector3;
  restRot: THREE.Euler;
  hoverLift: number;
  inspectDist: number;
  inspectScale: number;
  inspectBaseRot: THREE.Euler;
  hinge?: THREE.Group;
  hingeClosed?: number;
  hingeOpen?: number;
  userYaw: number;
  userPitch: number;
  currentFlip: number;
  currentHover: number;
  currentLift: number;
};

type SteamPuff = {
  sprite: THREE.Sprite;
  phase: number;
  speed: number;
  driftX: number;
  driftZ: number;
};

const INSPECT_ORDER: InspectableId[] = ['nametag', 'notebook', 'sketch', 'mug'];

const MOODS: Record<ResolvedTime, MoodPalette> = {
  pagi: {
    zenith: new THREE.Color('#356aa8'),
    mid: new THREE.Color('#8ebcd4'),
    horizon: new THREE.Color('#f7cea1'),
    fog: new THREE.Color('#dfe6de'),
    fogDensity: 0.0115,
    sunColor: new THREE.Color('#ffe0ad'),
    sunIntensity: 2.35,
    sunPos: new THREE.Vector3(-9.8, 5.2, -16.0),
    hemiSky: new THREE.Color('#e2eef8'),
    hemiGround: new THREE.Color('#6f5a44'),
    hemiIntensity: 1.15,
    ridgeNear: new THREE.Color('#27473d'),
    ridgeFar: new THREE.Color('#5a7e96'),
    mistColor: new THREE.Color('#eef2ee'),
    mistOpacity: 0.28,
    lampIntensity: 0.35,
    lampEmissive: 0.25,
    laptopGlow: 0.35,
    starOpacity: 0,
    fireflyMix: 0,
    dustOpacity: 0.35,
    exposure: 1.04,
  },
  siang: {
    zenith: new THREE.Color('#2b74c9'),
    mid: new THREE.Color('#82bfe9'),
    horizon: new THREE.Color('#e2f0f6'),
    fog: new THREE.Color('#d6e7ee'),
    fogDensity: 0.0105,
    sunColor: new THREE.Color('#fff9ec'),
    sunIntensity: 2.35,
    sunPos: new THREE.Vector3(-3.8, 11.4, -5.0),
    hemiSky: new THREE.Color('#e9f4ff'),
    hemiGround: new THREE.Color('#7c6750'),
    hemiIntensity: 1.28,
    ridgeNear: new THREE.Color('#275043'),
    ridgeFar: new THREE.Color('#5a86a3'),
    mistColor: new THREE.Color('#eaf4f8'),
    mistOpacity: 0.18,
    lampIntensity: 0,
    lampEmissive: 0.06,
    laptopGlow: 0.22,
    starOpacity: 0,
    fireflyMix: 0,
    dustOpacity: 0.14,
    exposure: 1.02,
  },
  sore: {
    zenith: new THREE.Color('#2a3b68'),
    mid: new THREE.Color('#c2724d'),
    horizon: new THREE.Color('#f6b974'),
    fog: new THREE.Color('#d29e79'),
    fogDensity: 0.0125,
    sunColor: new THREE.Color('#ffba6e'),
    sunIntensity: 2.45,
    sunPos: new THREE.Vector3(11.0, 3.8, -12.0),
    hemiSky: new THREE.Color('#f5c9a8'),
    hemiGround: new THREE.Color('#5b4536'),
    hemiIntensity: 0.92,
    ridgeNear: new THREE.Color('#2f3548'),
    ridgeFar: new THREE.Color('#5c5870'),
    mistColor: new THREE.Color('#f0c299'),
    mistOpacity: 0.28,
    lampIntensity: 1.65,
    lampEmissive: 0.82,
    laptopGlow: 0.65,
    starOpacity: 0.14,
    fireflyMix: 0.38,
    dustOpacity: 0.38,
    exposure: 1.04,
  },
  malam: {
    zenith: new THREE.Color('#070d1b'),
    mid: new THREE.Color('#13223a'),
    horizon: new THREE.Color('#243852'),
    fog: new THREE.Color('#122033'),
    fogDensity: 0.0185,
    sunColor: new THREE.Color('#9ec0ee'),
    sunIntensity: 0.92,
    sunPos: new THREE.Vector3(-6.5, 7.6, -10.5),
    hemiSky: new THREE.Color('#4a6999'),
    hemiGround: new THREE.Color('#2c241d'),
    hemiIntensity: 0.72,
    ridgeNear: new THREE.Color('#152230'),
    ridgeFar: new THREE.Color('#23374d'),
    mistColor: new THREE.Color('#324861'),
    mistOpacity: 0.24,
    lampIntensity: 6.8,
    lampEmissive: 2.2,
    laptopGlow: 1.45,
    starOpacity: 0.92,
    fireflyMix: 1.0,
    dustOpacity: 0.85,
    exposure: 1.08,
  },
};

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function makeRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel: number,
): THREE.ExtrudeGeometry {
  const r = Math.min(radius, width * 0.45, depth * 0.45);
  const hw = width / 2;
  const hd = depth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  const innerDepth = Math.max(0.002, height - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -innerDepth / 2, 0);
  geo.computeVertexNormals();
  return geo;
}

function tagInspectable(root: THREE.Object3D, id: InspectableId) {
  root.traverse((obj) => {
    obj.userData.inspectId = id;
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function makeSkyDome(initial: MoodPalette) {
  const uniforms = {
    uZenith: { value: initial.zenith.clone() },
    uMid: { value: initial.mid.clone() },
    uHorizon: { value: initial.horizon.clone() },
    uSunDir: { value: initial.sunPos.clone().normalize() },
    uSunColor: { value: initial.sunColor.clone() },
    uNightMix: { value: initial.starOpacity },
    uTime: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uNightMix;
      uniform float uTime;
      varying vec3 vDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.03;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.30, h));
        col = mix(col, uZenith, smoothstep(0.22, 0.90, h));

        // Atmospheric golden scattering bloom around sun direction
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        float broadGlow = pow(sunDot, 4.0) * (1.0 - smoothstep(0.0, 0.55, h)) * (1.0 - uNightMix * 0.85);
        float halo = pow(sunDot, 16.0) * (1.0 - uNightMix * 0.78);
        float disc = smoothstep(0.9968, 0.9993, sunDot) * (1.0 - uNightMix * 0.55);
        col += uSunColor * broadGlow * 0.26;
        col += uSunColor * halo * 0.42;
        col += mix(uSunColor, vec3(1.0), 0.55) * disc * 0.95;

        // Stratified highland stratocumulus bands with warm sunlit undersides & slate tops
        if (d.y > 0.015) {
          vec2 uvHigh = d.xz / (d.y + 0.19) * vec2(0.75, 1.65);
          float c1 = fbm(uvHigh + vec2(uTime * 0.010, uTime * 0.002));
          float band1 = smoothstep(0.47, 0.74, c1) * smoothstep(0.02, 0.18, d.y) * (1.0 - smoothstep(0.46, 0.82, d.y));
          float shadeGrad = clamp(fbm(uvHigh + vec2(0.0, 0.18)) - c1 + 0.5, 0.0, 1.0);
          vec3 cloudLight = mix(uHorizon, vec3(1.0, 0.96, 0.90), 0.52);
          vec3 cloudShade = mix(uMid * 0.78, vec3(0.42, 0.49, 0.60), 0.45);
          vec3 cloudCol = mix(cloudLight, cloudShade, shadeGrad * 0.68);
          cloudCol += uSunColor * pow(sunDot, 6.0) * 0.34 * (1.0 - uNightMix);
          cloudCol = mix(cloudCol, vec3(0.14, 0.21, 0.33), uNightMix);
          col = mix(col, cloudCol, band1 * (0.58 - uNightMix * 0.32));

          // Low horizon wisps receding behind mountain peaks
          vec2 uvLow = d.xz / (d.y + 0.09) * vec2(0.42, 2.2);
          float c2 = fbm(uvLow * 1.15 - vec2(uTime * 0.007, 0.0));
          float band2 = smoothstep(0.46, 0.72, c2) * smoothstep(0.015, 0.09, d.y) * (1.0 - smoothstep(0.14, 0.34, d.y));
          vec3 wispCol = mix(mix(uHorizon, uSunColor, 0.35), vec3(0.20, 0.28, 0.40), uNightMix);
          col = mix(col, wispCol, band2 * (0.44 - uNightMix * 0.22));
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(420, 36, 22), mat);
  mesh.renderOrder = -20;
  return { mesh, uniforms };
}

function mountainHash(ix: number, iy: number, seed: number): number {
  const s = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
  return s - Math.floor(s);
}

function mountainNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = mountainHash(ix, iy, seed);
  const b = mountainHash(ix + 1, iy, seed);
  const c = mountainHash(ix, iy + 1, seed);
  const d = mountainHash(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function ridgedFbm(x: number, y: number, seed: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = mountainNoise(x * freq, y * freq, seed + i * 19.3);
    const r = 1 - Math.abs(n * 2 - 1);
    sum += r * r * amp;
    norm += amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return norm > 0 ? sum / norm : 0;
}

type VolcanoPeakSpec = {
  x: number;
  z: number;
  radius: number;
  height: number;
  ridgeFreq?: number;
  crater?: number;
  asymmetry?: number;
};

/**
 * True horizontal 3D heightfield volcanic mountain range (NOT an upright plane wall).
 * Each summit grows organically from radial polar coordinates (distance + angle around peak)
 * with domain-warped FBM erosion ribs, sweeping concave aprons, and genuine 3D parallax.
 */
function makeVolcanoRange(
  width: number,
  depth: number,
  centerZ: number,
  baseY: number,
  segsX: number,
  segsZ: number,
  peaks: VolcanoPeakSpec[],
  baseColor: THREE.Color,
  horizonColor: THREE.Color,
  sunColor: THREE.Color,
  sunDir: THREE.Vector3,
  seed: number,
  hazeStrength: number,
  fogHeight: number,
  detailScale = 1.0,
) {
  const geo = new THREE.PlaneGeometry(width, depth, segsX, segsZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const relHeightAttr = new Float32Array(pos.count);
  const ridgeAttr = new Float32Array(pos.count);
  let maxPeakH = 1;
  for (const p of peaks) {
    if (p.height > maxPeakH) maxPeakH = p.height;
  }

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const zLocal = pos.getZ(i);
    const z = zLocal + centerZ;

    // Gentle rolling valley floor undulation so feet blend organically
    const floorNoise =
      (mountainNoise(x * 0.018, z * 0.018, seed + 1.1) - 0.5) * 4.5 +
      (ridgedFbm(x * 0.032, z * 0.032, seed + 4.7, 3) - 0.35) * 3.2;

    let h = floorNoise;
    let bestNorm = 0;
    let bestRib = 0.5;

    for (let pi = 0; pi < peaks.length; pi++) {
      const p = peaks[pi];
      const dx = x - p.x;
      const dz = z - p.z;
      const r = Math.hypot(dx * (p.asymmetry ?? 1.0), dz);
      const t = r / p.radius;
      if (t >= 1.75) continue;

      const angle = Math.atan2(dz, dx);
      // Domain-warped radial volcanic spurs (lava ribs / parasitical ridges radiating from summit)
      const warp = (mountainNoise(x * 0.022, z * 0.022, seed + 17.3 + pi * 5.1) - 0.5) * 0.45;
      const rFreq = p.ridgeFreq ?? 7.0;
      const radialWave = ridgedFbm(
        Math.cos(angle + warp) * 1.35 + pi * 2.1,
        Math.sin(angle + warp) * 1.35 + t * 0.85,
        seed + 9.2 + pi * 7.3,
        4,
      );
      const fineSpurs = ridgedFbm(
        (angle + warp) * rFreq * 0.24,
        t * 2.1,
        seed + 31.4 + pi * 3.7,
        3,
      );

      // Authentic concave stratovolcano curve: sweeping gentle lower foot rising cleanly to a volcanic crown
      const cone = Math.pow(Math.max(0, 1 - t / 1.55), 2.15) * 1.12;
      const apron = Math.exp(-t * t * 1.45) * 0.38;
      let profile = Math.max(0, cone * 0.72 + apron);
      // Smoothly clamp skirt at outer edge so no hard rectangular step appears
      const edgeFade = 1 - THREE.MathUtils.smoothstep(t, 1.05, 1.65);
      profile *= edgeFade;

      // Subtle crater rim depression characteristic of Mount Salak / Gede / Merbabu
      if (p.crater && t < 0.22) {
        const c = 1 - t / 0.22;
        profile -= c * c * p.crater * 0.72;
      }

      // Carve gullies deepest along mid-flanks, softer at summit & far valley foot
      const flankMask = THREE.MathUtils.smoothstep(t, 0.08, 0.32) * (1 - THREE.MathUtils.smoothstep(t, 0.82, 1.5));
      const ribMod = 0.84 + radialWave * 0.24 + (fineSpurs - 0.45) * 0.14 * flankMask;
      const peakY = Math.max(0, profile) * p.height * ribMod;

      // Smooth max-union so overlapping mountains merge like real geological massifs
      const k = 4.5;
      if (peakY > h - k) {
        const m = Math.max(h, peakY);
        const d = Math.abs(h - peakY);
        h = m + (d < k ? Math.pow(1 - d / k, 2) * (k * 0.22) : 0);
      }
      const normHere = THREE.MathUtils.clamp(peakY / p.height, 0, 1);
      if (normHere > bestNorm) {
        bestNorm = normHere;
        bestRib = radialWave * 0.65 + fineSpurs * 0.35;
      }
    }

    // Smoothly taper front & back edges of the terrain patch beneath the valley floor
    const uEdge = THREE.MathUtils.smoothstep(Math.abs(x) / (width * 0.5), 0.84, 1.0);
    const vEdge = THREE.MathUtils.smoothstep(Math.abs(zLocal) / (depth * 0.5), 0.82, 1.0);
    const finalY = baseY + h - (uEdge + vEdge) * 6.0;

    pos.setY(i, finalY);
    relHeightAttr[i] = THREE.MathUtils.clamp(h / maxPeakH, 0, 1);
    ridgeAttr[i] = bestRib;
  }

  geo.translate(0, 0, centerZ);
  geo.setAttribute('aRelH', new THREE.BufferAttribute(relHeightAttr, 1));
  geo.setAttribute('aRidge', new THREE.BufferAttribute(ridgeAttr, 1));
  geo.computeVertexNormals();

  const uniforms = {
    uBaseColor: { value: baseColor.clone() },
    uHorizon: { value: horizonColor.clone() },
    uSunColor: { value: sunColor.clone() },
    uSunDir: { value: sunDir.clone().normalize() },
    uHaze: { value: hazeStrength },
    uFogHeight: { value: fogHeight },
    uBaseY: { value: baseY },
    uSeed: { value: seed },
    uDetailScale: { value: detailScale },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    fog: false,
    vertexShader: `
      attribute float aRelH;
      attribute float aRidge;
      varying float vRelH;
      varying float vRidge;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      void main() {
        vRelH = aRelH;
        vRidge = aRidge;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uBaseColor;
      uniform vec3 uHorizon;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uHaze;
      uniform float uFogHeight;
      uniform float uBaseY;
      uniform float uSeed;
      uniform float uDetailScale;
      varying float vRelH;
      varying float vRidge;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;

      float h2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed * 13.3) * 43758.5453123);
      }

      float n2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(h2(i), h2(i + vec2(1.0, 0.0)), u.x),
          mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm2(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * n2(p);
          p *= 2.07;
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 sD = normalize(uSunDir);
        vec3 vD = normalize(cameraPosition - vWorldPos);
        float dayLum = clamp(dot(uHorizon, vec3(0.299, 0.587, 0.114)) * 1.15, 0.12, 1.0);

        // Micro-normal bump perturbation so slopes read as textured tropical forest & rock, never smooth plastic
        vec2 pXZ = vWorldPos.xz * (0.095 * uDetailScale) + vec2(uSeed * 0.6, uSeed * 0.3);
        float hC = fbm2(pXZ);
        float hX = fbm2(pXZ + vec2(0.18, 0.0));
        float hZ = fbm2(pXZ + vec2(0.0, 0.18));
        float bumpAmt = mix(0.68, 0.32, uHaze);
        vec3 nW = normalize(vNormalW + vec3((hC - hX) * bumpAmt, 0.0, (hC - hZ) * bumpAmt));

        float slope = 1.0 - clamp(nW.y, 0.0, 1.0);
        float canopyFine = n2(vWorldPos.xz * 0.38 * uDetailScale + vec2(vWorldPos.y * 0.18, uSeed));
        float canopyMacro = fbm2(vWorldPos.xz * 0.045 + vec2(uSeed, 0.0));
        float forestVar = mix(0.70, 1.24, canopyFine * 0.42 + hC * 0.36 + canopyMacro * 0.22);

        // Authentic Javanese stratovolcano vegetation bands (emerald jungle -> mossy cloud forest -> dark andesite rock)
        vec3 lowlandJungle = uBaseColor * vec3(0.74, 1.08, 0.78) * forestVar;
        vec3 montaneForest = uBaseColor * vec3(0.72, 0.94, 0.88) * mix(0.76, 1.14, hC);
        vec3 rockColor = mix(vec3(0.28, 0.33, 0.40) * dayLum, uBaseColor * vec3(0.78, 0.84, 0.94), 0.38) * mix(0.74, 1.20, canopyFine);

        vec3 albedo = mix(lowlandJungle, montaneForest, smoothstep(0.16, 0.56, vRelH));
        float cliffMask = clamp(smoothstep(0.62, 0.94, vRelH) * 0.42 + smoothstep(0.18, 0.44, slope) * (0.55 + 0.45 * hC), 0.0, 1.0);
        albedo = mix(albedo, rockColor, cliffMask * mix(0.88, 0.42, uHaze));

        // Physically motivated 3D cone shading: warm sunlit flank vs rich cool blue-slate shadow flank
        float ndl = dot(nW, sD);
        float lit = smoothstep(-0.18, 0.72, ndl);
        float ravineAo = mix(0.68, 1.08, clamp(vRidge * 0.85 + vRelH * 0.22, 0.0, 1.0));
        vec3 coolShadow = mix(uBaseColor * vec3(0.46, 0.60, 0.80), uHorizon * 0.62, 0.32 + uHaze * 0.35);
        vec3 sunLit = albedo * (vec3(0.86, 0.90, 0.95) + uSunColor * 0.34);
        vec3 col = mix(coolShadow, sunLit, mix(0.18 + uHaze * 0.24, 1.0, lit)) * mix(1.0, ravineAo, 0.62);

        // Subtle atmospheric backscatter / golden ridge rim
        float scatter = pow(max(dot(-vD, sD) * 0.5 + 0.5, 0.0), 2.4) * smoothstep(0.35, 0.95, vRelH);
        col += mix(uHorizon, uSunColor, 0.45) * scatter * 0.16 * dayLum;

        // Luminous aerial perspective based on true 3D distance from camera (not a flat sheet!)
        float camDist = length(vWorldPos - cameraPosition);
        float distFog = smoothstep(55.0, 340.0, camDist);
        vec3 airTint = mix(uHorizon, vec3(0.56, 0.71, 0.86) * dayLum, 0.48);
        col = mix(col, airTint, clamp(distFog * (0.48 + uHaze * 0.46), 0.0, 0.84));

        // Height-based sea-of-clouds mist pooled inside the valley basin between mountain ranges
        float mistWave = (fbm2(vWorldPos.xz * 0.018 + vec2(uSeed * 1.9, 0.0)) - 0.5) * 4.5;
        float valleyPool = 1.0 - smoothstep(uFogHeight - 4.0 + mistWave, uFogHeight + 11.5 + mistWave, vWorldPos.y);
        vec3 poolCol = mix(uHorizon, vec3(0.90, 0.94, 0.98) * dayLum, 0.42);
        col = mix(col, poolCol, clamp(valleyPool * (0.58 + uHaze * 0.38), 0.0, 0.92));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

function makeMistBand(
  z: number,
  y: number,
  width: number,
  height: number,
  color: THREE.Color,
  sunColor: THREE.Color,
  opacity: number,
  seed: number,
) {
  const uniforms = {
    uColor: { value: color.clone() },
    uSunColor: { value: sunColor.clone() },
    uOpacity: { value: opacity },
    uTime: { value: 0 },
    uSeed: { value: seed },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    fog: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform vec3 uSunColor;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uSeed;
      varying vec2 vUv;

      float mh(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed * 17.1) * 43758.5453123);
      }

      float mn(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mh(i), mh(i + vec2(1.0, 0.0)), u.x),
          mix(mh(i + vec2(0.0, 1.0)), mh(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float mfbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * mn(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv1 = vec2(vUv.x * 5.2 + uTime * 0.018 + uSeed, vUv.y * 2.4);
        vec2 uv2 = vec2(vUv.x * 9.6 - uTime * 0.011, vUv.y * 3.8 + uSeed);
        float wisp = mfbm(uv1) * 0.65 + mfbm(uv2) * 0.35;
        float cloud = smoothstep(0.32, 0.78, wisp);

        // Soft feather to zero alpha at top, bottom, and side edges — zero hard seams
        float maskX = smoothstep(0.0, 0.22, vUv.x) * (1.0 - smoothstep(0.78, 1.0, vUv.x));
        float maskY = smoothstep(0.0, 0.36, vUv.y) * (1.0 - smoothstep(0.62, 1.0, vUv.y));
        float alpha = cloud * maskX * maskY * uOpacity;
        if (alpha < 0.005) discard;

        vec3 col = mix(uColor, uSunColor, smoothstep(0.45, 0.92, vUv.y) * 0.28);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.position.set(0, y, z);
  mesh.renderOrder = -5;
  return { mesh, uniforms };
}

function makeTropicalPlant() {
  const group = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: '#b56343', roughness: 0.88, metalness: 0.02 });
  const soilMat = new THREE.MeshStandardMaterial({ color: '#3b2b20', roughness: 0.96, metalness: 0 });
  const leafDark = new THREE.MeshStandardMaterial({ color: '#2b5f41', roughness: 0.72, metalness: 0.02, side: THREE.DoubleSide });
  const leafLight = new THREE.MeshStandardMaterial({ color: '#458357', roughness: 0.68, metalness: 0.02, side: THREE.DoubleSide });
  const stemMat = new THREE.MeshStandardMaterial({ color: '#2e573a', roughness: 0.82 });

  const potProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.24, 0),
    new THREE.Vector2(0.32, 0.36),
    new THREE.Vector2(0.35, 0.38),
    new THREE.Vector2(0.35, 0.46),
    new THREE.Vector2(0.29, 0.46),
    new THREE.Vector2(0.27, 0.37),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potProfile, 22), potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.28, 18), soilMat);
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.39;
  group.add(soil);

  // Curved leaf blade built once & shared across all leaves
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.18, 0.14, 0.21, 0.42, 0.0, 0.62);
  leafShape.bezierCurveTo(-0.21, 0.42, -0.18, 0.14, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 12);
  const lPos = leafGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < lPos.count; i++) {
    const x = lPos.getX(i);
    const y = lPos.getY(i);
    const arch = Math.sin((y / 0.62) * Math.PI) * 0.11 - Math.abs(x) * 0.16;
    lPos.setZ(i, arch);
  }
  leafGeo.computeVertexNormals();

  const swayNodes: Array<{ pivot: THREE.Group; baseX: number; baseZ: number; phase: number }> = [];
  const specs = [
    { a: 0.2, tilt: 0.56, len: 0.56, scale: 1.0, light: true },
    { a: 1.15, tilt: 0.72, len: 0.48, scale: 0.9, light: false },
    { a: 2.05, tilt: 0.48, len: 0.62, scale: 1.08, light: true },
    { a: 3.1, tilt: 0.78, len: 0.45, scale: 0.85, light: false },
    { a: 4.05, tilt: 0.52, len: 0.58, scale: 0.98, light: true },
    { a: 4.95, tilt: 0.68, len: 0.44, scale: 0.82, light: false },
    { a: 5.7, tilt: 0.34, len: 0.64, scale: 0.94, light: true },
  ];

  specs.forEach((s, idx) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.37, 0);
    pivot.rotation.y = s.a;
    pivot.rotation.x = s.tilt;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.019, s.len, 6), stemMat);
    stem.position.y = s.len / 2;
    stem.castShadow = true;
    pivot.add(stem);

    const blade = new THREE.Mesh(leafGeo, s.light ? leafLight : leafDark);
    blade.position.y = s.len - 0.04;
    blade.rotation.x = 0.55;
    blade.scale.setScalar(s.scale);
    blade.castShadow = true;
    pivot.add(blade);

    group.add(pivot);
    swayNodes.push({ pivot, baseX: s.tilt, baseZ: 0, phase: idx * 0.95 });
  });

  return { group, swayNodes };
}

function makeDeskLamp() {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: '#69462b', roughness: 0.78, metalness: 0.04 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#c49b4e', roughness: 0.4, metalness: 0.68 });
  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#c96d42',
    roughness: 0.76,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff4d8',
    emissive: new THREE.Color('#ffbe66'),
    emissiveIntensity: 0.12,
    roughness: 0.25,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 24), baseMat);
  base.position.y = 0.04;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const jointBottom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), brassMat);
  jointBottom.position.set(0.08, 0.1, 0);
  group.add(jointBottom);

  const lowerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.88, 12), brassMat);
  lowerArm.position.set(0.24, 0.49, 0);
  lowerArm.rotation.z = -0.34;
  lowerArm.castShadow = true;
  group.add(lowerArm);

  const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), brassMat);
  elbow.position.set(0.39, 0.88, 0);
  group.add(elbow);

  const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.84, 12), brassMat);
  upperArm.position.set(0.06, 1.12, 0.04);
  upperArm.rotation.z = 0.94;
  upperArm.rotation.y = 0.12;
  upperArm.castShadow = true;
  group.add(upperArm);

  const head = new THREE.Group();
  head.position.set(-0.28, 1.33, 0.08);
  head.rotation.z = 0.56;
  head.rotation.x = 0.16;

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.12, 18), brassMat);
  cap.position.y = 0.11;
  head.add(cap);

  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.34, 0.34, 24, 1, true), shadeMat);
  shade.position.y = -0.1;
  shade.castShadow = true;
  head.add(shade);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), bulbMat);
  bulb.position.y = -0.14;
  head.add(bulb);

  const lampLight = new THREE.PointLight('#ffbd69', 0, 11.5, 1.55);
  lampLight.position.set(0, -0.28, 0);
  head.add(lampLight);

  group.add(head);
  return { group, bulbMat, lampLight, shadeMat };
}

function makeLaptop(screenTexture: THREE.CanvasTexture, stickies: THREE.CanvasTexture[]) {
  const group = new THREE.Group();
  // ThinkPad E14: matte graphite-black chassis with subtle metallic sheen.
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#1e2126', roughness: 0.62, metalness: 0.22 });
  const keyDeckMat = new THREE.MeshStandardMaterial({ color: '#16181c', roughness: 0.78, metalness: 0.08 });
  const ledRedMat = new THREE.MeshStandardMaterial({
    color: '#ff2b38',
    emissive: new THREE.Color('#ff2233'),
    emissiveIntensity: 1.15,
    roughness: 0.3,
  });

  // Base chassis
  const baseGeo = makeRoundedBoxGeometry(2.18, 0.082, 1.48, 0.06, 0.014);
  const base = new THREE.Mesh(baseGeo, bodyMat);
  base.position.y = 0.041;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Full 6-row ANSI ThinkPad keyboard, TrackPoint between G/H/B, 3-button bar & trackpad
  group.add(buildThinkPadKeyboard());

  // Hinged lid with thin matte bezel + signature ThinkPad LED dot
  const lid = new THREE.Group();
  lid.position.set(0, 0.078, -0.72);
  lid.rotation.x = -0.3;

  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.66, 12), keyDeckMat);
  hinge.rotation.z = Math.PI / 2;
  lid.add(hinge);

  const lidGeo = makeRoundedBoxGeometry(2.18, 0.052, 1.44, 0.055, 0.012);
  const lidBody = new THREE.Mesh(lidGeo, bodyMat);
  lidBody.rotation.x = Math.PI / 2;
  lidBody.position.set(0, 0.72, -0.024);
  lidBody.castShadow = true;
  lidBody.receiveShadow = true;
  lid.add(lidBody);

  // Back lid red status LED dot (classic ThinkPad "i" dot)
  const lidLed = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), ledRedMat);
  lidLed.position.set(-0.78, 1.18, -0.052);
  lid.add(lidLed);

  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.3), keyDeckMat);
  bezel.position.set(0, 0.72, 0.006);
  lid.add(bezel);

  // Power/webcam LED tiny accents on bezel
  const powerLed = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.012, 0.006), ledRedMat);
  powerLed.position.set(0.86, 0.095, 0.012);
  lid.add(powerLed);

  // Matte anti-glare IPS panel so PointLight/fill never creates a white glare hotspot
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: screenTexture,
    emissiveIntensity: 0.48,
    roughness: 0.96,
    metalness: 0.0,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.1875), screenMat);
  screen.position.set(0, 0.73, 0.011);
  lid.add(screen);

  // Stickies mounted cleanly along the outer lid ears — zero overlap on screen text/badge
  if (stickies[0]) {
    const s1 = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.24),
      new THREE.MeshStandardMaterial({ map: stickies[0], roughness: 0.9 }),
    );
    s1.position.set(1.13, 1.14, 0.004);
    s1.rotation.z = -0.14;
    lid.add(s1);
  }
  if (stickies[1]) {
    const s2 = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.22),
      new THREE.MeshStandardMaterial({ map: stickies[1], roughness: 0.9 }),
    );
    s2.position.set(-1.12, 1.06, 0.004);
    s2.rotation.z = 0.16;
    lid.add(s2);
  }

  const screenGlow = new THREE.PointLight('#8ee0cc', 0.35, 4.4, 1.8);
  screenGlow.position.set(0, 0.62, 0.55);
  lid.add(screenGlow);

  group.add(lid);
  group.traverse((obj) => {
    obj.userData.hotspotKind = 'laptop';
  });
  return { group, lid, screenMat, screenGlow };
}

function makePencilCup() {
  const group = new THREE.Group();
  const cupMat = new THREE.MeshStandardMaterial({ color: '#7a5233', roughness: 0.8 });
  const innerMat = new THREE.MeshStandardMaterial({ color: '#382417', roughness: 0.95 });
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.2, 0.44),
    new THREE.Vector2(0.165, 0.44),
    new THREE.Vector2(0.155, 0.05),
    new THREE.Vector2(0, 0.05),
  ];
  const cup = new THREE.Mesh(new THREE.LatheGeometry(profile, 20), cupMat);
  cup.castShadow = true;
  cup.receiveShadow = true;
  group.add(cup);

  const cavity = new THREE.Mesh(new THREE.CircleGeometry(0.155, 16), innerMat);
  cavity.rotation.x = -Math.PI / 2;
  cavity.position.y = 0.06;
  group.add(cavity);

  const pencils = [
    { color: '#eebe54', x: -0.06, z: 0.02, rx: 0.14, rz: 0.18, h: 0.72 },
    { color: '#c96d42', x: 0.05, z: -0.03, rx: -0.16, rz: -0.14, h: 0.66 },
    { color: '#3c6e5c', x: 0.0, z: 0.06, rx: 0.22, rz: -0.08, h: 0.75 },
  ];
  pencils.forEach((p) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(p.x, 0.06, p.z);
    pGroup.rotation.set(p.rx, 0, p.rz);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, p.h, 8),
      new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.65 }),
    );
    body.position.y = p.h / 2;
    body.castShadow = true;
    pGroup.add(body);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.022, 0.085, 8),
      new THREE.MeshStandardMaterial({ color: '#e6c59a', roughness: 0.78 }),
    );
    cone.position.y = p.h + 0.042;
    pGroup.add(cone);
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.008, 0.028, 6),
      new THREE.MeshStandardMaterial({ color: '#24272b', roughness: 0.5 }),
    );
    tip.position.y = p.h + 0.072;
    pGroup.add(tip);
    group.add(pGroup);
  });
  return group;
}

function makeInspectableNametag(frontTex: THREE.CanvasTexture, backTex: THREE.CanvasTexture) {
  const group = new THREE.Group();

  const trayMat = new THREE.MeshStandardMaterial({ color: '#7a5233', roughness: 0.82 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#284c3d', roughness: 0.58 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d4aa57', roughness: 0.35, metalness: 0.72 });

  const cardW = 0.66;
  const cardH = 1.0;
  const cardGeo = makeRoundedBoxGeometry(cardW, 0.036, cardH, 0.05, 0.008);
  const cardBody = new THREE.Mesh(cardGeo, frameMat);
  cardBody.rotation.x = Math.PI / 2;
  cardBody.position.y = 0.02;
  group.add(cardBody);

  // Use vertical orientation resting gently flat in desk frame (rotateX -PI/2 when resting)
  const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.42, metalness: 0.04 });
  const frontPlane = new THREE.Mesh(new THREE.PlaneGeometry(cardW - 0.04, cardH - 0.04), frontMat);
  frontPlane.position.set(0, 0.02, 0.022);
  group.add(frontPlane);

  const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.44, metalness: 0.04 });
  const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(cardW - 0.04, cardH - 0.04), backMat);
  backPlane.rotation.y = Math.PI;
  backPlane.position.set(0, 0.02, -0.022);
  group.add(backPlane);

  // Brass clip at top edge
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.052), brassMat);
  clip.position.set(0, 0.52, 0);
  group.add(clip);

  // Subtle easter-egg corner badge on back (bottom-right of flipped back face)
  const eggBadge = new THREE.Mesh(
    new THREE.CircleGeometry(0.075, 16),
    new THREE.MeshStandardMaterial({ color: '#eebe54', roughness: 0.5 }),
  );
  eggBadge.rotation.y = Math.PI;
  eggBadge.position.set(-0.22, -0.37, -0.025);
  group.add(eggBadge);

  tagInspectable(group, 'nametag');
  eggBadge.userData.easterEgg = true;

  // Separate tiny wooden display tray left stationary on desk
  const tray = new THREE.Mesh(makeRoundedBoxGeometry(0.84, 0.042, 1.18, 0.06, 0.01), trayMat);
  tray.receiveShadow = true;
  tray.castShadow = true;

  return { group, frontMat, backMat, tray };
}

function makeInspectableNotebook(
  coverTex: THREE.CanvasTexture,
  leftTex: THREE.CanvasTexture,
  rightTex: THREE.CanvasTexture,
) {
  const group = new THREE.Group();
  const clothMat = new THREE.MeshStandardMaterial({ color: '#2b4f3f', roughness: 0.86 });
  const pageEdgeMat = new THREE.MeshStandardMaterial({ color: '#ece3cd', roughness: 0.92 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: '#c96d42', roughness: 0.72 });

  const w = 0.86;
  const h = 1.14;
  const thick = 0.11;

  // Back cover
  const backCover = new THREE.Mesh(new THREE.BoxGeometry(w, 0.026, h), clothMat);
  backCover.position.set(0, 0.013, 0);
  group.add(backCover);

  // Paper block
  const pages = new THREE.Mesh(new THREE.BoxGeometry(w - 0.05, thick - 0.04, h - 0.05), pageEdgeMat);
  pages.position.set(0.015, 0.026 + (thick - 0.04) / 2, 0);
  group.add(pages);

  // Right page (dynamic checklist)
  const rightMat = new THREE.MeshStandardMaterial({ map: rightTex, roughness: 0.88 });
  const rightPage = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.07, h - 0.07), rightMat);
  rightPage.rotation.x = -Math.PI / 2;
  rightPage.position.set(0.015, thick - 0.012, 0);
  rightPage.userData.notebookCalloutTarget = true;
  group.add(rightPage);

  // Bookmark ribbon sticking out bottom edge
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.008, 0.24), ribbonMat);
  ribbon.position.set(0.14, 0.028, h / 2 + 0.08);
  group.add(ribbon);

  // Spine
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(thick / 2, thick / 2, h, 14, 1, false, Math.PI, Math.PI), clothMat);
  spine.rotation.x = Math.PI / 2;
  spine.position.set(-w / 2, thick / 2, 0);
  group.add(spine);

  // Hinged front cover pivots around left spine (-w/2, thick, 0)
  const hinge = new THREE.Group();
  hinge.position.set(-w / 2, thick - 0.008, 0);

  const frontCover = new THREE.Mesh(new THREE.BoxGeometry(w, 0.024, h), clothMat);
  frontCover.position.set(w / 2, 0.012, 0);
  hinge.add(frontCover);

  const coverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.82 });
  const coverPrint = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.01, h - 0.01), coverMat);
  coverPrint.rotation.x = -Math.PI / 2;
  coverPrint.position.set(w / 2, 0.026, 0);
  hinge.add(coverPrint);

  // Inner left page (shows when cover swings open!)
  const leftMat = new THREE.MeshStandardMaterial({ map: leftTex, roughness: 0.88 });
  const leftPage = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.07, h - 0.07), leftMat);
  leftPage.rotation.x = Math.PI / 2;
  leftPage.rotation.z = Math.PI;
  leftPage.position.set(w / 2, -0.003, 0);
  hinge.add(leftPage);

  group.add(hinge);
  tagInspectable(group, 'notebook');
  return { group, hinge, coverMat, leftMat, rightMat };
}

function makeInspectableSketch(frontTex: THREE.CanvasTexture, backTex: THREE.CanvasTexture) {
  const group = new THREE.Group();
  const baseSheetMat = new THREE.MeshStandardMaterial({ color: '#ece3cd', roughness: 0.92 });
  const underSheet = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.012, 0.78), baseSheetMat);
  underSheet.position.set(-0.04, 0.006, 0.03);
  underSheet.rotation.y = 0.09;
  group.add(underSheet);

  const sheetCore = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.014, 0.76), baseSheetMat);
  sheetCore.position.set(0, 0.02, 0);
  group.add(sheetCore);

  const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.86 });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.74), frontMat);
  front.rotation.x = -Math.PI / 2;
  front.position.y = 0.028;
  group.add(front);

  const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.88 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.74), backMat);
  back.rotation.x = Math.PI / 2;
  back.rotation.z = Math.PI;
  back.position.y = 0.012;
  group.add(back);

  tagInspectable(group, 'sketch');
  return { group, frontMat, backMat };
}

function makeInspectableMug(labelTex: THREE.CanvasTexture, softDotTex: THREE.CanvasTexture) {
  const group = new THREE.Group();
  const ceramicMat = new THREE.MeshStandardMaterial({ color: '#f3ede0', roughness: 0.34, metalness: 0.04 });
  const coffeeMat = new THREE.MeshStandardMaterial({ color: '#2b1b12', roughness: 0.16, metalness: 0.08 });
  const labelMat = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.36, metalness: 0.02 });

  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.24, 0),
    new THREE.Vector2(0.26, 0.05),
    new THREE.Vector2(0.26, 0.56),
    new THREE.Vector2(0.23, 0.58),
    new THREE.Vector2(0.215, 0.55),
    new THREE.Vector2(0.21, 0.08),
    new THREE.Vector2(0, 0.08),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 28), ceramicMat);
  group.add(body);

  // Printed wrap around outside of mug
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.263, 0.263, 0.38, 28, 1, true), labelMat);
  wrap.position.y = 0.31;
  wrap.rotation.y = -Math.PI * 0.48;
  group.add(wrap);

  // Handle
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.032, 12, 22, Math.PI * 1.15), ceramicMat);
  handle.position.set(0.25, 0.31, 0);
  handle.rotation.z = -Math.PI * 0.58;
  group.add(handle);

  // Coffee liquid
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.214, 24), coffeeMat);
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.48;
  group.add(coffee);

  tagInspectable(group, 'mug');

  // Steam puffs anchored to top of mug
  const steam: SteamPuff[] = [];
  for (let i = 0; i < 6; i++) {
    const sMat = new THREE.SpriteMaterial({
      map: softDotTex,
      color: '#ffffff',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(sMat);
    sprite.position.set(0, 0.65, 0);
    sprite.scale.setScalar(0.18);
    group.add(sprite);
    steam.push({
      sprite,
      phase: i / 6,
      speed: 0.26 + (i % 3) * 0.05,
      driftX: ((i % 2 === 0 ? 1 : -1) * 0.04) + (i - 2.5) * 0.012,
      driftZ: ((i % 3) - 1) * 0.025,
    });
  }

  // Stationary cork coaster left on desk
  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.36, 0.028, 24),
    new THREE.MeshStandardMaterial({ color: '#a87d52', roughness: 0.94 }),
  );
  coaster.receiveShadow = true;
  coaster.castShadow = true;

  return { group, labelMat, steam, coaster };
}

function makeStars() {
  const count = 180;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 68;
    positions[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    positions[i * 3 + 1] = Math.cos(phi) * r + 4;
    positions[i * 3 + 2] = -Math.abs(Math.sin(phi) * Math.sin(theta) * r) - 4;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: '#fff6de',
    size: 0.42,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const points = new THREE.Points(geo, mat);
  return { points, mat };
}

function makeDustOrFireflies(dotTex: THREE.CanvasTexture) {
  const count = 48;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const outdoors = i >= 26;
    positions[i * 3] = (Math.random() - 0.5) * (outdoors ? 11.5 : 5.4);
    positions[i * 3 + 1] = outdoors ? 0.35 + Math.random() * 2.8 : 0.3 + Math.random() * 2.1;
    positions[i * 3 + 2] = outdoors ? -3.1 - Math.random() * 4.5 : -1.2 + Math.random() * 2.6;
    seeds[i * 3] = Math.random() * Math.PI * 2;
    seeds[i * 3 + 1] = 0.25 + Math.random() * 0.55;
    seeds[i * 3 + 2] = outdoors ? 1 : 0;
  }
  const basePositions = new Float32Array(positions);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    map: dotTex,
    color: '#ffefc2',
    size: 0.14,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  return { points, mat, basePositions, seeds, count };
}

function getTimeLabel(resolved: ResolvedTime): string {
  switch (resolved) {
    case 'pagi': return 'PAGI · BOGOR';
    case 'siang': return 'SIANG · BOGOR';
    case 'sore': return 'SORE · BOGOR';
    case 'malam': return 'MALAM · BOGOR';
  }
}

export function TamanStage({
  data,
  timeMode,
  inspectedId,
  flipped,
  workspaceOpen = false,
  cameraMode = 'seated',
  moveInputRef,
  soundPlay,
  onInspectChange,
  onInspectedSetChange,
  onHoverChange,
  onResolvedTimeChange,
  onOpenWorkspace,
  onCameraModeChange,
  onNearbyTargetChange,
  onPointerLockChange,
  onEasterEgg,
}: TamanStageProps) {
  const t = useT();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  // Latest props & callbacks held in refs so WebGL mount stays persistent across updates
  const propsRef = useRef({
    data,
    timeMode,
    inspectedId,
    flipped,
    workspaceOpen,
    cameraMode,
    moveInputRef,
    soundPlay,
    onInspectChange,
    onInspectedSetChange,
    onHoverChange,
    onResolvedTimeChange,
    onOpenWorkspace,
    onCameraModeChange,
    onNearbyTargetChange,
    onPointerLockChange,
    onEasterEgg,
  });
  propsRef.current = {
    data,
    timeMode,
    inspectedId,
    flipped,
    workspaceOpen,
    cameraMode,
    moveInputRef,
    soundPlay,
    onInspectChange,
    onInspectedSetChange,
    onHoverChange,
    onResolvedTimeChange,
    onOpenWorkspace,
    onCameraModeChange,
    onNearbyTargetChange,
    onPointerLockChange,
    onEasterEgg,
  };

  const inspectedSetRef = useRef<Record<InspectableId, boolean>>({
    nametag: false,
    notebook: false,
    sketch: false,
    mug: false,
  });

  const hooksRef = useRef<{
    requestRender?: () => void;
    refreshTextures?: (nextData: TerraceData) => void;
    refreshChecklist?: () => void;
    onInspectPropChange?: (id: InspectableId | null) => void;
    onWorkspaceToggle?: (open: boolean) => void;
    onCameraModeSwitch?: (mode: CameraMode) => void;
    setResolvedTime?: (rt: ResolvedTime) => void;
  }>({});

  // Sync resolved time mode
  useEffect(() => {
    const resolved = resolveTimeMode(timeMode);
    hooksRef.current.setResolvedTime?.(resolved);
    onResolvedTimeChange?.(resolved);
    hooksRef.current.requestRender?.();
  }, [timeMode, onResolvedTimeChange]);

  // Update inspected checklist & reset drag rotation whenever inspectedId changes
  useEffect(() => {
    hooksRef.current.onInspectPropChange?.(inspectedId);
    if (inspectedId && !inspectedSetRef.current[inspectedId]) {
      inspectedSetRef.current = { ...inspectedSetRef.current, [inspectedId]: true };
      onInspectedSetChange?.(inspectedSetRef.current);
      hooksRef.current.refreshChecklist?.();
    }
    hooksRef.current.requestRender?.();
  }, [inspectedId, onInspectedSetChange]);

  // Trigger smooth flip / render on flip state change
  useEffect(() => {
    hooksRef.current.requestRender?.();
  }, [flipped]);

  // Freeze hover/interactions cleanly while WorkspaceModal is open
  useEffect(() => {
    hooksRef.current.onWorkspaceToggle?.(workspaceOpen);
    hooksRef.current.requestRender?.();
  }, [workspaceOpen]);

  // Handle seated <-> explore camera mode switch
  useEffect(() => {
    hooksRef.current.onCameraModeSwitch?.(cameraMode);
    hooksRef.current.requestRender?.();
  }, [cameraMode]);

  // Refresh dynamic stationery textures when portfolio data updates
  useEffect(() => {
    hooksRef.current.refreshTextures?.(data);
    hooksRef.current.requestRender?.();
  }, [data]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const initialResolved = resolveTimeMode(propsRef.current.timeMode);
    const initialMood = MOODS[initialResolved];
    let targetResolved: ResolvedTime = initialResolved;

    const isMobile = () => window.innerWidth < 640;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1 : 1.35));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = initialMood.exposure;

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(initialMood.fog.clone(), initialMood.fogDensity);
    scene.fog = fog;
    scene.background = initialMood.horizon.clone();

    const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 680);
    const baseCamPos = new THREE.Vector3(0.18, 2.75, 4.95);
    const baseTarget = new THREE.Vector3(0, 0.48, -0.35);
    const currentCamPos = baseCamPos.clone();
    const currentTarget = baseTarget.clone();
    camera.position.copy(baseCamPos);
    camera.lookAt(baseTarget);

    // Track procedural textures for strict disposal on unmount/refresh
    const ownedTextures = new Set<THREE.Texture>();
    const trackTex = <T extends THREE.Texture>(tex: T): T => {
      ownedTextures.add(tex);
      return tex;
    };
    const swapTex = (mat: THREE.MeshStandardMaterial, nextTex: THREE.CanvasTexture) => {
      const prev = mat.map;
      if (prev && prev !== nextTex) {
        ownedTextures.delete(prev);
        prev.dispose();
      }
      mat.map = trackTex(nextTex);
      mat.needsUpdate = true;
    };

    const wood = makeWoodTexture();
    trackTex(wood.map);
    trackTex(wood.bumpMap);
    const matTex = trackTex(makeDeskMatTexture());
    const rulerTex = trackTex(makeRulerTexture());
    const dotTex = trackTex(makeSoftDotTexture());
    const stickyBogor = trackTex(makeStickyTexture('BOGOR', ['Cerita & kode', 'dari kaki Salak'], '#f8e69a', '#262317'));
    const stickyPplg = trackTex(makeStickyTexture('PPLG', ['Next.js · 3D', 'TypeScript'], '#f4c6a8', '#2c1e16'));
    const stickyNote = trackTex(makeStickyTexture('CEK MEJA', ['ID · Jurnal', 'Sketsa · Kopi'], '#cfe5d8', '#182921'));

    let requestRenderBridge = () => {
      dirty = true;
    };
    const onImageReady = () => {
      dirty = true;
      requestRenderBridge();
    };

    const nametagFrontTex = trackTex(makeNametagFrontTexture(propsRef.current.data, onImageReady));
    const nametagBackTex = trackTex(makeNametagBackTexture(propsRef.current.data));
    const notebookCoverTex = trackTex(makeNotebookCoverTexture(propsRef.current.data));
    const notebookLeftTex = trackTex(makeNotebookLeftPageTexture(propsRef.current.data));
    const notebookRightTex = trackTex(makeNotebookRightPageTexture(propsRef.current.data, inspectedSetRef.current));
    const sketchFrontTex = trackTex(makeSketchTexture(propsRef.current.data));
    const sketchBackTex = trackTex(makeSketchBackTexture(propsRef.current.data));
    const mugLabelTex = trackTex(makeMugLabelTexture(propsRef.current.data.ownerName));

    let laptopCtrl = makeLaptopScreenController(propsRef.current.data, getTimeLabel(initialResolved));
    ownedTextures.add(laptopCtrl.texture);

    // Sky, ridges, valley mist, stars, outdoor world
    const sky = makeSkyDome(initialMood);
    scene.add(sky.mesh);

    // True horizontal 3D heightfield stratovolcanoes (real depth, radial slopes & parallax — zero wall planes!)
    const ridgeDistant = makeVolcanoRange(
      620,
      260,
      -235,
      -10.5,
      192,
      96,
      [
        // Towering Gunung Salak-inspired central stratovolcano (wide sweeping slopes + soft cratered summit)
        { x: -16, z: -225, radius: 108, height: 52, ridgeFreq: 9, crater: 0.14, asymmetry: 0.92 },
        // Secondary shoulder cone (Salak II / Sumbul)
        { x: -64, z: -206, radius: 74, height: 34, ridgeFreq: 8, crater: 0.05, asymmetry: 1.05 },
        // Distant eastern massif (Pangrango / Gede silhouette)
        { x: 122, z: -248, radius: 112, height: 48, ridgeFreq: 8, crater: 0.10, asymmetry: 0.96 },
        // Far western range framing the horizon
        { x: -168, z: -232, radius: 96, height: 36, ridgeFreq: 7, asymmetry: 1.0 },
      ],
      initialMood.ridgeFar,
      initialMood.horizon,
      initialMood.sunColor,
      initialMood.sunPos,
      7.4,
      0.56,
      -1.5,
      0.85,
    );
    scene.add(ridgeDistant.mesh);

    // Mid-distance volcanic ridges separating the distant massif across a sea of clouds
    const ridgeFar = makeVolcanoRange(
      420,
      160,
      -135,
      -10.0,
      152,
      68,
      [
        { x: -96, z: -136, radius: 64, height: 24, ridgeFreq: 7, asymmetry: 0.95 },
        { x: -28, z: -144, radius: 52, height: 17, ridgeFreq: 6, crater: 0.06, asymmetry: 1.08 },
        { x: 52, z: -138, radius: 60, height: 22, ridgeFreq: 7, asymmetry: 0.94 },
        { x: 132, z: -132, radius: 68, height: 25, ridgeFreq: 6, asymmetry: 1.0 },
      ],
      initialMood.ridgeFar,
      initialMood.horizon,
      initialMood.sunColor,
      initialMood.sunPos,
      2.1,
      0.34,
      -2.6,
      1.15,
    );
    scene.add(ridgeFar.mesh);

    // Closer forested foothills flanking left & right while keeping the central valley open to Salak
    const ridgeNear = makeVolcanoRange(
      290,
      105,
      -76,
      -8.8,
      120,
      48,
      [
        { x: -78, z: -72, radius: 46, height: 15, ridgeFreq: 6, asymmetry: 0.9 },
        { x: -34, z: -78, radius: 30, height: 8.5, ridgeFreq: 5, asymmetry: 1.1 },
        { x: 42, z: -76, radius: 36, height: 10.5, ridgeFreq: 6, asymmetry: 1.05 },
        { x: 92, z: -70, radius: 48, height: 16, ridgeFreq: 6, asymmetry: 0.9 },
      ],
      initialMood.ridgeNear,
      initialMood.horizon,
      initialMood.sunColor,
      initialMood.sunPos,
      4.1,
      0.16,
      -3.8,
      1.45,
    );
    scene.add(ridgeNear.mesh);

    const mistC = makeMistBand(-165, 2.5, 420, 18.0, initialMood.mistColor, initialMood.sunColor, initialMood.mistOpacity * 1.1, 2.3);
    const mistA = makeMistBand(-98, -1.2, 290, 12.0, initialMood.mistColor, initialMood.sunColor, initialMood.mistOpacity * 1.0, 5.7);
    const mistB = makeMistBand(-54, -3.2, 200, 8.5, initialMood.mistColor, initialMood.sunColor, initialMood.mistOpacity * 0.78, 9.1);
    scene.add(mistC.mesh, mistA.mesh, mistB.mesh);

    const stars = makeStars();
    scene.add(stars.points);

    const worldHandle = buildBogorOutdoorWorld(wood.map, dotTex, {
      mistColor: initialMood.mistColor,
      mistOpacity: initialMood.mistOpacity,
      lampEmissive: initialMood.lampEmissive,
      sunColor: initialMood.sunColor,
      horizon: initialMood.horizon,
    });
    scene.add(worldHandle.group);

    // Lights
    const hemi = new THREE.HemisphereLight(initialMood.hemiSky.clone(), initialMood.hemiGround.clone(), initialMood.hemiIntensity);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(initialMood.sunColor.clone(), initialMood.sunIntensity);
    sun.position.copy(initialMood.sunPos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 32;
    const d = 5.4;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const fill = new THREE.DirectionalLight('#d7ebe5', 0.28);
    fill.position.set(4, 3.5, 6);
    scene.add(fill);

    // Wooden terrace desk surface (top y = 0)
    const deskMat = new THREE.MeshStandardMaterial({
      map: wood.map,
      bumpMap: wood.bumpMap,
      bumpScale: 0.015,
      roughness: 0.72,
      metalness: 0.03,
    });
    const desk = new THREE.Mesh(makeRoundedBoxGeometry(8.6, 0.24, 4.6, 0.14, 0.025), deskMat);
    desk.position.set(0, -0.12, 0.05);
    desk.receiveShadow = true;
    desk.castShadow = true;
    scene.add(desk);

    // Forest-green stitched desk mat
    const deskPad = new THREE.Mesh(
      makeRoundedBoxGeometry(4.4, 0.018, 2.38, 0.12, 0.004),
      new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.92, metalness: 0 }),
    );
    deskPad.position.set(0, 0.009, 0.16);
    deskPad.receiveShadow = true;
    scene.add(deskPad);

    // Static desk props
    const laptop = makeLaptop(laptopCtrl.texture, [stickyBogor, stickyPplg]);
    laptop.group.position.set(0, 0.016, -0.58);
    scene.add(laptop.group);

    const lamp = makeDeskLamp();
    lamp.group.position.set(2.58, 0, -0.78);
    lamp.group.rotation.y = -0.35;
    scene.add(lamp.group);

    const plant = makeTropicalPlant();
    plant.group.position.set(-2.55, 0, -0.74);
    scene.add(plant.group);

    const pencilCup = makePencilCup();
    pencilCup.position.set(-1.58, 0, -0.82);
    scene.add(pencilCup);

    const ruler = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.022, 0.19),
      new THREE.MeshStandardMaterial({ map: rulerTex, roughness: 0.65 }),
    );
    ruler.position.set(0.08, 0.029, 0.98);
    ruler.rotation.y = -0.05;
    ruler.castShadow = true;
    ruler.receiveShadow = true;
    scene.add(ruler);

    // 2-tone clay eraser
    const eraser = new THREE.Group();
    eraser.position.set(-0.38, 0.044, 0.66);
    eraser.rotation.y = 0.34;
    const erPink = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.048, 0.11),
      new THREE.MeshStandardMaterial({ color: '#d98878', roughness: 0.85 }),
    );
    erPink.position.x = -0.045;
    erPink.castShadow = true;
    const erCream = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.048, 0.11),
      new THREE.MeshStandardMaterial({ color: '#efe6cf', roughness: 0.88 }),
    );
    erCream.position.x = 0.08;
    erCream.castShadow = true;
    eraser.add(erPink, erCream);
    scene.add(eraser);

    // Wireless clay mouse (clear of ID card tray & mug)
    const mouse = new THREE.Group();
    mouse.position.set(1.78, 0.018, 0.02);
    mouse.rotation.y = -0.14;
    const mouseBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 20, 14),
      new THREE.MeshStandardMaterial({ color: '#f0e7d6', roughness: 0.45 }),
    );
    mouseBody.scale.set(0.76, 0.46, 1.18);
    mouseBody.position.y = 0.06;
    mouseBody.castShadow = true;
    mouseBody.receiveShadow = true;
    mouse.add(mouseBody);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.036, 12),
      new THREE.MeshStandardMaterial({ color: '#2b3238', roughness: 0.55 }),
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 0.125, -0.09);
    mouse.add(wheel);
    scene.add(mouse);

    // Extra sticky note flat on desk corner
    const deskSticky = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.36),
      new THREE.MeshStandardMaterial({ map: stickyNote, roughness: 0.92 }),
    );
    deskSticky.rotation.x = -Math.PI / 2;
    deskSticky.rotation.z = -0.22;
    deskSticky.position.set(-2.44, 0.006, 0.82);
    deskSticky.receiveShadow = true;
    scene.add(deskSticky);

    // 4 Inspectable Props
    const nametag = makeInspectableNametag(nametagFrontTex, nametagBackTex);
    nametag.tray.position.set(1.26, 0.021, 0.86);
    nametag.tray.rotation.y = -0.16;
    scene.add(nametag.tray);

    nametag.group.position.set(1.26, 0.064, 0.86);
    nametag.group.rotation.set(-Math.PI / 2, 0, -0.16);
    scene.add(nametag.group);

    const notebook = makeInspectableNotebook(notebookCoverTex, notebookLeftTex, notebookRightTex);
    notebook.group.position.set(-1.32, 0.018, 0.62);
    notebook.group.rotation.y = 0.24;
    scene.add(notebook.group);

    const sketch = makeInspectableSketch(sketchFrontTex, sketchBackTex);
    sketch.group.position.set(-2.06, 0.005, -0.06);
    sketch.group.rotation.y = 0.36;
    scene.add(sketch.group);

    const mug = makeInspectableMug(mugLabelTex, dotTex);
    mug.coaster.position.set(2.38, 0.014, 0.56);
    scene.add(mug.coaster);
    mug.group.position.set(2.38, 0.028, 0.56);
    mug.group.rotation.y = -0.28;
    scene.add(mug.group);

    const rigs: Record<InspectableId, InspectableRig> = {
      nametag: {
        id: 'nametag',
        group: nametag.group,
        restPos: nametag.group.position.clone(),
        restRot: nametag.group.rotation.clone(),
        hoverLift: 0.055,
        inspectDist: 2.68,
        inspectScale: 0.9,
        inspectBaseRot: new THREE.Euler(0, 0, 0),
        userYaw: 0,
        userPitch: 0,
        currentFlip: 0,
        currentHover: 0,
        currentLift: 0,
      },
      notebook: {
        id: 'notebook',
        group: notebook.group,
        restPos: notebook.group.position.clone(),
        restRot: notebook.group.rotation.clone(),
        hoverLift: 0.055,
        inspectDist: 2.75,
        inspectScale: 0.9,
        inspectBaseRot: new THREE.Euler(Math.PI / 2, 0, 0),
        hinge: notebook.hinge,
        hingeClosed: 0,
        hingeOpen: Math.PI * 0.88,
        userYaw: 0,
        userPitch: 0,
        currentFlip: 0,
        currentHover: 0,
        currentLift: 0,
      },
      sketch: {
        id: 'sketch',
        group: sketch.group,
        restPos: sketch.group.position.clone(),
        restRot: sketch.group.rotation.clone(),
        hoverLift: 0.055,
        inspectDist: 2.38,
        inspectScale: 0.96,
        inspectBaseRot: new THREE.Euler(Math.PI / 2, 0, 0),
        userYaw: 0,
        userPitch: 0,
        currentFlip: 0,
        currentHover: 0,
        currentLift: 0,
      },
      mug: {
        id: 'mug',
        group: mug.group,
        restPos: mug.group.position.clone(),
        restRot: mug.group.rotation.clone(),
        hoverLift: 0.055,
        inspectDist: 1.85,
        inspectScale: 1.05,
        inspectBaseRot: new THREE.Euler(0.18, 0.45, 0),
        userYaw: 0,
        userPitch: 0,
        currentFlip: 0,
        currentHover: 0,
        currentLift: 0,
      },
    };

    const dust = makeDustOrFireflies(dotTex);
    scene.add(dust.points);

    const pickables: THREE.Object3D[] = [nametag.group, notebook.group, sketch.group, mug.group, laptop.group];

    // Smoothly lerped runtime mood values
    const curZenith = initialMood.zenith.clone();
    const curMid = initialMood.mid.clone();
    const curHorizon = initialMood.horizon.clone();
    const curSunPos = initialMood.sunPos.clone();
    const curSunCol = initialMood.sunColor.clone();
    const curMistCol = initialMood.mistColor.clone();
    let curMistOp = initialMood.mistOpacity;
    let curLampInt = initialMood.lampIntensity;
    let curLampEm = initialMood.lampEmissive;
    let curLaptopGlow = initialMood.laptopGlow;
    let curStarOp = initialMood.starOpacity;
    let curFireflyMix = initialMood.fireflyMix;
    let curDustOp = initialMood.dustOpacity;

    // Input & animation state
    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedMedia.matches;
    let visible = true;
    let docHidden = document.hidden;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let dirty = true;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pointerParallax = new THREE.Vector2(0, 0);
    let hoveredId: HoverTargetId | null = null;
    let curLaptopHover = 0;
    let pointerDown = false;
    let rightDrag = false;
    let dragMoved = false;
    let lastPointer = { x: 0, y: 0 };
    let downPointer = { x: 0, y: 0 };
    let zoomOffset = 0;
    // Right-click drag look/orbit offset while seated (reset with R or switching mode)
    let seatedYawTarget = 0;
    let seatedPitchTarget = 0;
    let seatedYaw = 0;
    let seatedPitch = 0;
    const tmpOrbitOffset = new THREE.Vector3();
    const tmpOrbitSpherical = new THREE.Spherical();

    const tmpForward = new THREE.Vector3();
    const tmpRight = new THREE.Vector3();
    const tmpPos = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler();
    const tmpDustColorA = new THREE.Color('#ffefc2');
    const tmpDustColorB = new THREE.Color('#ffd36b');

    // First-person exploration state (human standing eye height above cafe floor, aimed toward desk + open stairs/sawah/Salak)
    const EYE_HEIGHT = 2.65;
    const keysDown = new Set<string>();
    const playerPos = new THREE.Vector3(5.4, worldHandle.getGroundHeight(5.4, 3.3), 3.3);
    let fpsYaw = 0.44;
    let fpsPitch = -0.10;
    let exploreBlend = propsRef.current.cameraMode === 'explore' ? 1 : 0;
    let walkPhase = 0;
    let isPointerLocked = false;
    let activeNearbyId: string | null = null;
    let activeNearbyTarget: InteractTarget | null = null;
    const tmpMoveVec = new THREE.Vector3();
    const tmpFpsEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    const tmpSeatedQuat = new THREE.Quaternion();
    const tmpFpsQuat = new THREE.Quaternion();
    const tmpWorldMood = {
      mistColor: initialMood.mistColor.clone(),
      mistOpacity: initialMood.mistOpacity,
      lampEmissive: initialMood.lampEmissive,
      sunColor: initialMood.sunColor.clone(),
      horizon: initialMood.horizon.clone(),
    };

    const releasePointerLock = () => {
      if (document.pointerLockElement === canvas) {
        try {
          document.exitPointerLock?.();
        } catch {
          // ignore browser exit errors
        }
      }
    };

    const setNearby = (id: string | null, target: InteractTarget | null) => {
      if (id === activeNearbyId) return;
      activeNearbyId = id;
      activeNearbyTarget = target;
      propsRef.current.onNearbyTargetChange?.(target);
    };

    const resetPlayerToChair = () => {
      playerPos.set(5.4, worldHandle.getGroundHeight(5.4, 3.3), 3.3);
      fpsYaw = 0.44;
      fpsPitch = -0.10;
      walkPhase = 0;
    };

    const updateResponsiveCamera = () => {
      const w = root.clientWidth || 1;
      const h = root.clientHeight || 1;
      const aspect = w / h;
      camera.aspect = aspect;
      if (aspect < 0.72) {
        camera.fov = 44;
        baseCamPos.set(0.05, 3.2, 6.75);
        baseTarget.set(0, 0.35, -0.2);
      } else if (aspect < 1.05) {
        camera.fov = 39;
        baseCamPos.set(0.1, 2.95, 5.85);
        baseTarget.set(0, 0.42, -0.28);
      } else {
        camera.fov = 34;
        baseCamPos.set(0.18, 2.75, 4.95);
        baseTarget.set(0, 0.48, -0.35);
      }
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 640 ? 1 : 1.35));
      renderer.setSize(w, h, false);
      dirty = true;
    };

    const setCursor = () => {
      if (propsRef.current.workspaceOpen) {
        canvas.style.cursor = 'default';
      } else if (rightDrag) {
        canvas.style.cursor = 'grabbing';
      } else if (propsRef.current.cameraMode === 'explore') {
        canvas.style.cursor = isPointerLocked ? 'none' : pointerDown ? 'grabbing' : 'grab';
      } else if (propsRef.current.inspectedId) {
        canvas.style.cursor = pointerDown ? 'grabbing' : hoveredId && hoveredId !== 'laptop' ? 'grab' : 'default';
      } else {
        canvas.style.cursor = hoveredId ? 'pointer' : 'default';
      }
    };

    const getHit = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(pickables, true);
      if (!hits.length) {
        return {
          id: null as HoverTargetId | null,
          easterEgg: false,
          notebookCallout: false,
        };
      }
      const hit = hits[0];
      const first = hit.object;
      const inspectId = first.userData.inspectId as InspectableId | undefined;
      const hotspotKind = first.userData.hotspotKind as HoverTargetId | undefined;
      const notebookCallout = Boolean(first.userData.notebookCalloutTarget && hit.uv && hit.uv.y < 0.28);
      return {
        id: inspectId ?? hotspotKind ?? null,
        easterEgg: Boolean(first.userData.easterEgg),
        notebookCallout,
      };
    };

    const startLoop = () => {
      if (rafId || docHidden || !visible) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const requestRender = () => {
      dirty = true;
      startLoop();
    };
    requestRenderBridge = requestRender;

    const tick = (now: number) => {
      rafId = 0;
      if (docHidden || !visible) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      if (!reduced) elapsed += dt;

      const mood = MOODS[targetResolved];
      const mLambda = reduced ? 100 : 3.2;

      curZenith.lerp(mood.zenith, 1 - Math.exp(-mLambda * dt));
      curMid.lerp(mood.mid, 1 - Math.exp(-mLambda * dt));
      curHorizon.lerp(mood.horizon, 1 - Math.exp(-mLambda * dt));
      curSunPos.lerp(mood.sunPos, 1 - Math.exp(-mLambda * dt));
      curSunCol.lerp(mood.sunColor, 1 - Math.exp(-mLambda * dt));
      curMistCol.lerp(mood.mistColor, 1 - Math.exp(-mLambda * dt));
      curMistOp = damp(curMistOp, mood.mistOpacity, mLambda, dt);
      curLampInt = damp(curLampInt, mood.lampIntensity, mLambda, dt);
      curLampEm = damp(curLampEm, mood.lampEmissive, mLambda, dt);
      curLaptopGlow = damp(curLaptopGlow, mood.laptopGlow, mLambda, dt);
      curStarOp = damp(curStarOp, mood.starOpacity, mLambda, dt);
      curFireflyMix = damp(curFireflyMix, mood.fireflyMix, mLambda, dt);
      curDustOp = damp(curDustOp, mood.dustOpacity, mLambda, dt);

      sky.uniforms.uZenith.value.copy(curZenith);
      sky.uniforms.uMid.value.copy(curMid);
      sky.uniforms.uHorizon.value.copy(curHorizon);
      sky.uniforms.uSunDir.value.copy(curSunPos).normalize();
      sky.uniforms.uSunColor.value.copy(curSunCol);
      sky.uniforms.uNightMix.value = curStarOp;
      sky.uniforms.uTime.value = reduced ? 0 : elapsed;

      fog.color.lerp(mood.fog, 1 - Math.exp(-mLambda * dt));
      fog.density = damp(fog.density, mood.fogDensity, mLambda, dt);
      (scene.background as THREE.Color).copy(curHorizon);

      hemi.color.lerp(mood.hemiSky, 1 - Math.exp(-mLambda * dt));
      hemi.groundColor.lerp(mood.hemiGround, 1 - Math.exp(-mLambda * dt));
      hemi.intensity = damp(hemi.intensity, mood.hemiIntensity, mLambda, dt);

      sun.color.copy(curSunCol);
      sun.position.copy(curSunPos);
      sun.intensity = damp(sun.intensity, mood.sunIntensity, mLambda, dt);

      const curRidgeNear = ridgeNear.uniforms.uBaseColor.value;
      const curRidgeFar = ridgeFar.uniforms.uBaseColor.value;
      const curRidgeDist = ridgeDistant.uniforms.uBaseColor.value;
      curRidgeNear.lerp(mood.ridgeNear, 1 - Math.exp(-mLambda * dt));
      curRidgeFar.lerp(mood.ridgeFar, 1 - Math.exp(-mLambda * dt));
      curRidgeDist.lerp(mood.ridgeFar, 1 - Math.exp(-mLambda * dt));

      ridgeNear.uniforms.uHorizon.value.copy(curHorizon);
      ridgeNear.uniforms.uSunColor.value.copy(curSunCol);
      ridgeNear.uniforms.uSunDir.value.copy(curSunPos).normalize();
      ridgeFar.uniforms.uHorizon.value.copy(curHorizon);
      ridgeFar.uniforms.uSunColor.value.copy(curSunCol);
      ridgeFar.uniforms.uSunDir.value.copy(curSunPos).normalize();
      ridgeDistant.uniforms.uHorizon.value.copy(curHorizon);
      ridgeDistant.uniforms.uSunColor.value.copy(curSunCol);
      ridgeDistant.uniforms.uSunDir.value.copy(curSunPos).normalize();

      const mistTime = reduced ? 0 : elapsed;
      mistC.uniforms.uColor.value.copy(curMistCol);
      mistC.uniforms.uSunColor.value.copy(curSunCol);
      mistC.uniforms.uOpacity.value = curMistOp * 0.9;
      mistC.uniforms.uTime.value = mistTime;
      mistA.uniforms.uColor.value.copy(curMistCol);
      mistA.uniforms.uSunColor.value.copy(curSunCol);
      mistA.uniforms.uOpacity.value = curMistOp;
      mistA.uniforms.uTime.value = mistTime;
      mistB.uniforms.uColor.value.copy(curMistCol);
      mistB.uniforms.uSunColor.value.copy(curSunCol);
      mistB.uniforms.uOpacity.value = curMistOp * 0.82;
      mistB.uniforms.uTime.value = mistTime;

      const isModalOpen = propsRef.current.workspaceOpen;
      const isExplore = propsRef.current.cameraMode === 'explore';
      const activeId = isExplore ? null : propsRef.current.inspectedId;
      const laptopHoverTarget = !isModalOpen && !isExplore && !activeId && hoveredId === 'laptop' ? 1 : 0;
      curLaptopHover = damp(curLaptopHover, laptopHoverTarget, reduced ? 100 : 8.5, dt);

      lamp.lampLight.intensity = curLampInt;
      lamp.bulbMat.emissiveIntensity = curLampEm;
      laptop.screenGlow.intensity = curLaptopGlow + curLaptopHover * 0.48;
      laptop.screenMat.emissiveIntensity = damp(
        laptop.screenMat.emissiveIntensity,
        0.36 + curStarOp * 0.45 + curLaptopHover * 0.14,
        mLambda,
        dt,
      );
      laptop.lid.rotation.x = -0.32 + curLaptopHover * 0.045;
      renderer.toneMappingExposure = damp(renderer.toneMappingExposure, mood.exposure, mLambda, dt);

      // First-person movement & collision in explore mode
      let fpsMoving = false;
      let groundSettling = false;
      if (isExplore && !isModalOpen) {
        const inputX =
          (keysDown.has('KeyD') || keysDown.has('ArrowRight') ? 1 : 0) -
          (keysDown.has('KeyA') || keysDown.has('ArrowLeft') ? 1 : 0) +
          (propsRef.current.moveInputRef?.current.x ?? 0);
        const inputZ =
          (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
          (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0) +
          (propsRef.current.moveInputRef?.current.y ?? 0);
        const mag = Math.hypot(inputX, inputZ);
        if (mag > 0.05) {
          fpsMoving = true;
          const clampedMag = Math.min(1, mag);
          const nx = inputX / mag;
          const nz = inputZ / mag;
          const sprinting = keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');
          const speed = (sprinting ? 5.8 : 3.6) * clampedMag;
          const sinY = Math.sin(fpsYaw);
          const cosY = Math.cos(fpsYaw);
          tmpMoveVec.set(-sinY * nz + cosY * nx, 0, -cosY * nz - sinY * nx);
          playerPos.x += tmpMoveVec.x * speed * dt;
          playerPos.z += tmpMoveVec.z * speed * dt;
          worldHandle.clampPlayerPosition(playerPos);
          if (!reduced) walkPhase += dt * (sprinting ? 12.5 : 8.5);
        }
        const targetGroundY = worldHandle.getGroundHeight(playerPos.x, playerPos.z);
        playerPos.y = reduced ? targetGroundY : damp(playerPos.y, targetGroundY, 12.0, dt);
        groundSettling = !reduced && Math.abs(playerPos.y - targetGroundY) > 0.002;

        // Proximity interactable check (workspace signposts & desk chair)
        let bestId: string | null = null;
        let bestTarget: InteractTarget | null = null;
        let bestDist = Infinity;
        for (const item of worldHandle.interactables) {
          const dist = Math.hypot(playerPos.x - item.position.x, playerPos.z - item.position.z);
          if (dist <= item.radius && dist < bestDist) {
            bestDist = dist;
            bestId = item.id;
            bestTarget = item.target;
          }
        }
        setNearby(bestId, bestTarget);
      } else {
        setNearby(null, null);
      }

      // Seated camera vs First-Person explore camera (smooth blend when standing up / sitting down)
      const exploreTarget = isExplore ? 1 : 0;
      exploreBlend = damp(exploreBlend, exploreTarget, reduced ? 100 : 6.0, dt);
      const px = reduced || activeId || isModalOpen || isExplore ? 0 : pointerParallax.x;
      const py = reduced || activeId || isModalOpen || isExplore ? 0 : pointerParallax.y;
      seatedYaw = damp(seatedYaw, seatedYawTarget, reduced ? 100 : 8.5, dt);
      seatedPitch = damp(seatedPitch, seatedPitchTarget, reduced ? 100 : 8.5, dt);
      tmpOrbitOffset.set(baseCamPos.x - baseTarget.x, baseCamPos.y - baseTarget.y, baseCamPos.z - baseTarget.z);
      tmpOrbitSpherical.setFromVector3(tmpOrbitOffset);
      tmpOrbitSpherical.theta = THREE.MathUtils.clamp(tmpOrbitSpherical.theta + seatedYaw, -1.25, 1.25);
      tmpOrbitSpherical.phi = THREE.MathUtils.clamp(tmpOrbitSpherical.phi + seatedPitch, 0.42, 1.48);
      tmpOrbitOffset.setFromSpherical(tmpOrbitSpherical);
      const targetCamX = baseTarget.x + tmpOrbitOffset.x + px * 0.28;
      const targetCamY = baseTarget.y + tmpOrbitOffset.y + py * 0.14;
      const targetCamZ = baseTarget.z + tmpOrbitOffset.z;
      currentCamPos.x = damp(currentCamPos.x, targetCamX, reduced ? 100 : 6.5, dt);
      currentCamPos.y = damp(currentCamPos.y, targetCamY, reduced ? 100 : 6.5, dt);
      currentCamPos.z = damp(currentCamPos.z, targetCamZ, reduced ? 100 : 6.5, dt);
      currentTarget.lerp(baseTarget, 1 - Math.exp(-(reduced ? 100 : 6.5) * dt));

      camera.position.copy(currentCamPos);
      camera.lookAt(currentTarget);
      tmpSeatedQuat.copy(camera.quaternion);

      if (exploreBlend > 0.002) {
        const bobY = !reduced && fpsMoving ? Math.sin(walkPhase) * 0.045 : 0;
        const fpsPosX = playerPos.x;
        const fpsPosY = playerPos.y + EYE_HEIGHT + bobY;
        const fpsPosZ = playerPos.z;
        camera.position.set(
          THREE.MathUtils.lerp(currentCamPos.x, fpsPosX, exploreBlend),
          THREE.MathUtils.lerp(currentCamPos.y, fpsPosY, exploreBlend),
          THREE.MathUtils.lerp(currentCamPos.z, fpsPosZ, exploreBlend),
        );
        tmpFpsEuler.set(fpsPitch, fpsYaw, 0, 'YXZ');
        tmpFpsQuat.setFromEuler(tmpFpsEuler);
        camera.quaternion.slerpQuaternions(tmpSeatedQuat, tmpFpsQuat, exploreBlend);
      }
      sky.mesh.position.copy(camera.position);

      camera.getWorldDirection(tmpForward);
      tmpRight.crossVectors(tmpForward, camera.up).normalize();

      // Update inspectable props
      const isFlipped = propsRef.current.flipped;
      let moving =
        Math.abs(curLaptopHover - laptopHoverTarget) > 0.002 ||
        Math.abs(exploreBlend - exploreTarget) > 0.002 ||
        Math.abs(seatedYaw - seatedYawTarget) > 0.001 ||
        Math.abs(seatedPitch - seatedPitchTarget) > 0.001 ||
        groundSettling ||
        fpsMoving;

      INSPECT_ORDER.forEach((id) => {
        const rig = rigs[id];
        const isActive = activeId === id;
        const isHover = !isActive && hoveredId === id && !activeId;

        const targetLift = isActive ? 1 : 0;
        const targetHover = isHover ? 1 : 0;
        const targetFlip = isActive && isFlipped ? Math.PI : 0;
        const lLambda = reduced ? 100 : 9.0;

        const prevLift = rig.currentLift;
        rig.currentLift = damp(rig.currentLift, targetLift, lLambda, dt);
        rig.currentHover = damp(rig.currentHover, targetHover, lLambda, dt);
        rig.currentFlip = damp(rig.currentFlip, targetFlip, reduced ? 100 : 8.5, dt);

        if (Math.abs(rig.currentLift - targetLift) > 0.002 || Math.abs(rig.currentFlip - targetFlip) > 0.002) {
          moving = true;
        }

        if (isActive || rig.currentLift > 0.002 || prevLift > 0.002) {
          const dist = THREE.MathUtils.clamp(rig.inspectDist + (isActive ? zoomOffset : 0), 1.32, 3.0);
          tmpPos.copy(camera.position).addScaledVector(tmpForward, dist);
          // Shift slightly up on desktop to stay cleanly above the bottom inspection pill bar
          tmpPos.y += 0.08;
          // Slight centering offset when hinged notebook cover swings left
          if (id === 'notebook' && rig.currentLift > 0.2) {
            tmpPos.addScaledVector(tmpRight, 0.42 * rig.currentLift);
          }
          rig.group.position.lerpVectors(rig.restPos, tmpPos, rig.currentLift);
          rig.group.position.y += rig.currentHover * rig.hoverLift * (1 - rig.currentLift);

          const scale = THREE.MathUtils.lerp(1, rig.inspectScale, rig.currentLift);
          rig.group.scale.setScalar(scale);

          const restQ = tmpQuat.setFromEuler(rig.restRot).clone();
          tmpEuler.set(
            rig.inspectBaseRot.x + rig.userPitch,
            rig.inspectBaseRot.y + rig.currentFlip + rig.userYaw,
            rig.inspectBaseRot.z,
          );
          const inspQ = new THREE.Quaternion().setFromEuler(tmpEuler);
          rig.group.quaternion.slerpQuaternions(restQ, inspQ, rig.currentLift);
        } else {
          rig.group.position.copy(rig.restPos);
          rig.group.position.y += rig.currentHover * rig.hoverLift;
          rig.group.scale.setScalar(1);
          rig.group.rotation.copy(rig.restRot);
          rig.userYaw = damp(rig.userYaw, 0, reduced ? 100 : 10, dt);
          rig.userPitch = damp(rig.userPitch, 0, reduced ? 100 : 10, dt);
        }

        if (rig.hinge && rig.hingeClosed !== undefined && rig.hingeOpen !== undefined) {
          const openTarget = rig.currentLift > 0.35 ? rig.hingeOpen : rig.hingeClosed;
          const nextZ = damp(rig.hinge.rotation.z, openTarget, reduced ? 100 : 7.0, dt);
          if (Math.abs(nextZ - openTarget) > 0.002) moving = true;
          rig.hinge.rotation.z = nextZ;
        }
      });

      // Plant leaf breeze sway
      plant.swayNodes.forEach((node) => {
        node.pivot.rotation.x = reduced ? node.baseX : node.baseX + Math.sin(elapsed * 1.15 + node.phase) * 0.032;
        node.pivot.rotation.z = reduced ? node.baseZ : Math.cos(elapsed * 0.85 + node.phase) * 0.024;
      });

      // Mug steam puffs
      mug.steam.forEach((s) => {
        s.sprite.visible = !reduced;
        if (reduced) return;
        const p = (s.phase + elapsed * s.speed) % 1;
        s.sprite.position.set(
          Math.sin(p * Math.PI * 2 + s.phase * 9) * 0.035 + s.driftX * p * 2.2,
          0.54 + p * 0.72,
          s.driftZ * p * 2.2,
        );
        const fade = Math.sin(p * Math.PI);
        s.sprite.material.opacity = fade * (0.16 + curStarOp * 0.1);
        const sc = 0.16 + p * 0.34;
        s.sprite.scale.setScalar(sc);
      });

      // Stars & dust/fireflies
      stars.mat.opacity = curStarOp * (reduced ? 1 : 0.86 + Math.sin(elapsed * 1.8) * 0.14);
      dust.mat.color.copy(tmpDustColorA).lerp(tmpDustColorB, curFireflyMix);
      dust.mat.size = THREE.MathUtils.lerp(0.11, 0.21, curFireflyMix);
      dust.mat.opacity = reduced ? 0 : curDustOp * (0.72 + Math.sin(elapsed * 1.3) * 0.18);
      if (!reduced) {
        const dPos = dust.points.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < dust.count; i++) {
          const ph = dust.seeds[i * 3];
          const spd = dust.seeds[i * 3 + 1];
          const outdoors = dust.seeds[i * 3 + 2] > 0.5;
          const bx = dust.basePositions[i * 3];
          const by = dust.basePositions[i * 3 + 1];
          const bz = dust.basePositions[i * 3 + 2];
          const amp = outdoors ? 0.38 : 0.16;
          dPos.setXYZ(
            i,
            bx + Math.sin(elapsed * spd + ph) * amp,
            by + Math.cos(elapsed * spd * 0.8 + ph * 1.3) * (amp * 0.65),
            bz + Math.sin(elapsed * spd * 0.6 + ph * 0.7) * (amp * 0.5),
          );
        }
        dPos.needsUpdate = true;
      }

      // Outdoor terrace, sawah rice stalks, water shimmer, string lights & signposts
      tmpWorldMood.mistColor.copy(curMistCol);
      tmpWorldMood.mistOpacity = curMistOp;
      tmpWorldMood.lampEmissive = curLampEm;
      tmpWorldMood.sunColor.copy(curSunCol);
      tmpWorldMood.horizon.copy(curHorizon);
      worldHandle.update(reduced ? 0 : elapsed, dt, tmpWorldMood, reduced);

      // Live typing laptop terminal
      laptopCtrl.update(
        reduced ? 0 : elapsed,
        isModalOpen || isExplore ? null : hoveredId,
        activeId,
        getTimeLabel(targetResolved),
      );

      renderer.render(scene, camera);
      dirty = false;

      if (!reduced || moving) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (propsRef.current.workspaceOpen) return;

      if (propsRef.current.cameraMode === 'explore') {
        if (isPointerLocked) {
          fpsYaw -= e.movementX * 0.0026;
          fpsPitch = THREE.MathUtils.clamp(fpsPitch - e.movementY * 0.0022, -1.15, 1.15);
          requestRender();
        } else if (pointerDown) {
          const dx = e.clientX - lastPointer.x;
          const dy = e.clientY - lastPointer.y;
          lastPointer = { x: e.clientX, y: e.clientY };
          if (Math.hypot(e.clientX - downPointer.x, e.clientY - downPointer.y) > 4) {
            dragMoved = true;
          }
          fpsYaw -= dx * 0.0055;
          fpsPitch = THREE.MathUtils.clamp(fpsPitch - dy * 0.0045, -1.15, 1.15);
          requestRender();
        }
        return;
      }

      const rect = canvas.getBoundingClientRect();
      pointerParallax.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerParallax.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      // Right-click drag orbits/pans around the desk while seated
      if (rightDrag) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        lastPointer = { x: e.clientX, y: e.clientY };
        if (Math.hypot(e.clientX - downPointer.x, e.clientY - downPointer.y) > 4) {
          dragMoved = true;
        }
        seatedYawTarget = THREE.MathUtils.clamp(seatedYawTarget - dx * 0.0055, -1.05, 1.05);
        seatedPitchTarget = THREE.MathUtils.clamp(seatedPitchTarget - dy * 0.004, -0.52, 0.36);
        requestRender();
        return;
      }

      const activeId = propsRef.current.inspectedId;
      if (pointerDown && activeId) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        lastPointer = { x: e.clientX, y: e.clientY };
        if (Math.hypot(e.clientX - downPointer.x, e.clientY - downPointer.y) > 4) {
          dragMoved = true;
        }
        const rig = rigs[activeId];
        rig.userYaw += dx * 0.011;
        rig.userPitch = THREE.MathUtils.clamp(rig.userPitch + dy * 0.009, -Math.PI, Math.PI);
        requestRender();
        return;
      }

      if (e.target !== canvas) return;
      const hit = getHit(e.clientX, e.clientY);
      const nextHover = activeId && hit.id === 'laptop' ? null : hit.id;
      if (nextHover !== hoveredId) {
        hoveredId = nextHover;
        if (hoveredId && !activeId) {
          propsRef.current.soundPlay?.('hover');
        }
        propsRef.current.onHoverChange?.(hoveredId);
        setCursor();
      }
      requestRender();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (propsRef.current.workspaceOpen) return;
      if (e.button === 2 && propsRef.current.cameraMode !== 'explore') {
        rightDrag = true;
        pointerDown = false;
        dragMoved = false;
        downPointer = { x: e.clientX, y: e.clientY };
        lastPointer = { x: e.clientX, y: e.clientY };
        setCursor();
        return;
      }
      if (e.button !== 0) return;
      pointerDown = true;
      dragMoved = false;
      downPointer = { x: e.clientX, y: e.clientY };
      lastPointer = { x: e.clientX, y: e.clientY };
      setCursor();
    };

    const onContextMenu = (e: MouseEvent) => {
      if (!propsRef.current.workspaceOpen) {
        e.preventDefault();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (rightDrag && (e.button === 2 || e.buttons === 0)) {
        rightDrag = false;
        dragMoved = false;
        setCursor();
        return;
      }
      const wasDrag = dragMoved;
      pointerDown = false;
      dragMoved = false;
      setCursor();
      if (wasDrag || propsRef.current.workspaceOpen) return;

      if (propsRef.current.cameraMode === 'explore') {
        if (!isPointerLocked && e.target === canvas) {
          try {
            const req = canvas.requestPointerLock?.() as Promise<void> | undefined;
            req?.catch?.(() => {});
          } catch {
            // fallback drag-to-look remains active
          }
        }
        return;
      }

      if (e.target !== canvas) return;
      const hit = getHit(e.clientX, e.clientY);
      const activeId = propsRef.current.inspectedId;

      if (hit.easterEgg && activeId === 'nametag' && propsRef.current.flipped) {
        propsRef.current.soundPlay?.('modal');
        propsRef.current.onEasterEgg?.();
        return;
      }

      if (hit.notebookCallout && activeId === 'notebook') {
        propsRef.current.soundPlay?.('modal');
        propsRef.current.onOpenWorkspace?.('portfolio');
        return;
      }

      if (hit.id === 'laptop') {
        if (!activeId) {
          propsRef.current.soundPlay?.('modal');
          propsRef.current.onOpenWorkspace?.('portfolio');
        } else {
          propsRef.current.soundPlay?.('toggle');
          propsRef.current.onInspectChange(null);
        }
        return;
      }

      if (hit.id) {
        if (activeId !== hit.id) {
          propsRef.current.soundPlay?.('click');
          propsRef.current.onInspectChange(hit.id);
        }
      } else if (activeId) {
        propsRef.current.soundPlay?.('toggle');
        propsRef.current.onInspectChange(null);
      }
    };

    const onDoubleClick = (e: MouseEvent) => {
      if (propsRef.current.workspaceOpen || propsRef.current.cameraMode === 'explore') return;
      const activeId = propsRef.current.inspectedId;
      if (activeId === 'nametag' && propsRef.current.flipped) {
        const hit = getHit(e.clientX, e.clientY);
        if (hit.id === 'nametag') {
          propsRef.current.soundPlay?.('modal');
          propsRef.current.onEasterEgg?.();
        }
      } else if (activeId === 'notebook') {
        const hit = getHit(e.clientX, e.clientY);
        if (hit.id === 'notebook') {
          propsRef.current.soundPlay?.('modal');
          propsRef.current.onOpenWorkspace?.('portfolio');
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (propsRef.current.workspaceOpen || propsRef.current.cameraMode === 'explore' || !propsRef.current.inspectedId) return;
      e.preventDefault();
      zoomOffset = THREE.MathUtils.clamp(zoomOffset + e.deltaY * 0.0018, -0.55, 0.75);
      requestRender();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (propsRef.current.workspaceOpen) return;

      if (propsRef.current.cameraMode === 'explore') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (
          e.code === 'KeyW' || e.code === 'KeyA' || e.code === 'KeyS' || e.code === 'KeyD' ||
          e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight' ||
          e.code === 'ShiftLeft' || e.code === 'ShiftRight'
        ) {
          if (e.code.startsWith('Arrow')) e.preventDefault();
          keysDown.add(e.code);
          requestRender();
          return;
        }
        if (e.code === 'KeyE' && activeNearbyTarget) {
          if (activeNearbyTarget.kind === 'workspace') {
            releasePointerLock();
            keysDown.clear();
            propsRef.current.soundPlay?.('modal');
            propsRef.current.onOpenWorkspace?.(activeNearbyTarget.tab);
          } else if (activeNearbyTarget.kind === 'seat') {
            releasePointerLock();
            keysDown.clear();
            propsRef.current.soundPlay?.('toggle');
            propsRef.current.onCameraModeChange?.('seated');
          }
          return;
        }
        if (e.code === 'KeyR') {
          releasePointerLock();
          keysDown.clear();
          propsRef.current.soundPlay?.('toggle');
          propsRef.current.onCameraModeChange?.('seated');
          return;
        }
        return;
      }

      if (e.key === 'Escape' && propsRef.current.inspectedId) {
        propsRef.current.onInspectChange(null);
      } else if (e.code === 'KeyR' && !propsRef.current.inspectedId) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        seatedYawTarget = 0;
        seatedPitchTarget = 0;
        requestRender();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };

    const onWindowBlur = () => {
      keysDown.clear();
      rightDrag = false;
      pointerDown = false;
      setCursor();
    };

    const onPointerLockChange = () => {
      isPointerLocked = document.pointerLockElement === canvas;
      propsRef.current.onPointerLockChange?.(isPointerLocked);
      setCursor();
      requestRender();
    };

    const onVisibility = () => {
      docHidden = document.hidden;
      if (docHidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!docHidden && visible) {
        requestRender();
      }
    };

    const onReducedChange = () => {
      reduced = reducedMedia.matches;
      requestRender();
    };

    const resizeObserver = new ResizeObserver(updateResponsiveCamera);
    resizeObserver.observe(root);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (!visible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        } else if (visible && !docHidden) {
          requestRender();
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(root);

    hooksRef.current = {
      requestRender,
      setResolvedTime: (rt) => {
        targetResolved = rt;
        requestRender();
      },
      onInspectPropChange: (id) => {
        zoomOffset = 0;
        if (id) {
          rigs[id].userYaw = 0;
          rigs[id].userPitch = 0;
        }
        setCursor();
        requestRender();
      },
      onWorkspaceToggle: (open) => {
        if (open) {
          releasePointerLock();
          keysDown.clear();
          pointerDown = false;
          rightDrag = false;
          dragMoved = false;
          if (hoveredId !== null) {
            hoveredId = null;
            propsRef.current.onHoverChange?.(null);
          }
          setNearby(null, null);
        }
        setCursor();
        requestRender();
      },
      onCameraModeSwitch: (mode) => {
        keysDown.clear();
        pointerDown = false;
        rightDrag = false;
        dragMoved = false;
        seatedYawTarget = 0;
        seatedPitchTarget = 0;
        if (mode === 'explore') {
          resetPlayerToChair();
          if (hoveredId !== null) {
            hoveredId = null;
            propsRef.current.onHoverChange?.(null);
          }
        } else {
          releasePointerLock();
          setNearby(null, null);
        }
        setCursor();
        requestRender();
      },
      refreshChecklist: () => {
        swapTex(notebook.rightMat, makeNotebookRightPageTexture(propsRef.current.data, inspectedSetRef.current));
        requestRender();
      },
      refreshTextures: (nextData) => {
        swapTex(nametag.frontMat, makeNametagFrontTexture(nextData, onImageReady));
        swapTex(nametag.backMat, makeNametagBackTexture(nextData));
        swapTex(notebook.coverMat, makeNotebookCoverTexture(nextData));
        swapTex(notebook.leftMat, makeNotebookLeftPageTexture(nextData));
        swapTex(notebook.rightMat, makeNotebookRightPageTexture(nextData, inspectedSetRef.current));
        swapTex(sketch.frontMat, makeSketchTexture(nextData));
        swapTex(sketch.backMat, makeSketchBackTexture(nextData));
        swapTex(mug.labelMat, makeMugLabelTexture(nextData.ownerName));

        const prevLaptopTex = laptopCtrl.texture;
        ownedTextures.delete(prevLaptopTex);
        laptopCtrl.dispose();
        laptopCtrl = makeLaptopScreenController(nextData, getTimeLabel(targetResolved));
        ownedTextures.add(laptopCtrl.texture);
        laptop.screenMat.map = laptopCtrl.texture;
        laptop.screenMat.emissiveMap = laptopCtrl.texture;
        laptop.screenMat.needsUpdate = true;
      },
    };

    window.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('dblclick', onDoubleClick);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('visibilitychange', onVisibility);
    reducedMedia.addEventListener('change', onReducedChange);

    updateResponsiveCamera();
    if (dirty) requestRender();
    setReady(true);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      releasePointerLock();
      hooksRef.current = {};
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('dblclick', onDoubleClick);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMedia.removeEventListener('change', onReducedChange);

      scene.remove(worldHandle.group);
      worldHandle.dispose();

      const disposeMaterial = (mat: THREE.Material) => {
        if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshBasicMaterial || mat instanceof THREE.PointsMaterial || mat instanceof THREE.SpriteMaterial) {
          mat.map?.dispose();
          if (mat instanceof THREE.MeshStandardMaterial) {
            mat.bumpMap?.dispose();
            mat.emissiveMap?.dispose();
          }
        }
        mat.dispose();
      };

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach(disposeMaterial);
          else disposeMaterial(obj.material);
        } else if (obj instanceof THREE.Sprite) {
          obj.geometry.dispose();
          disposeMaterial(obj.material);
        }
      });

      if (scene.background instanceof THREE.Texture) scene.background.dispose();
      if (scene.environment instanceof THREE.Texture) scene.environment.dispose();

      laptopCtrl.dispose();
      ownedTextures.forEach((tex) => tex.dispose());
      ownedTextures.clear();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={cameraMode === 'explore'
        ? t(
            'Mode jelajah orang pertama di teras dan sawah Bogor. Klik untuk mengunci kursor, gunakan WASD atau panah untuk berjalan, Shift untuk berlari, E untuk interaksi, dan R untuk duduk kembali.',
            'First-person exploration of the Bogor terrace and rice paddies. Click to lock cursor, use WASD or arrows to walk, Shift to sprint, E to interact, and R to sit back down.',
          )
        : t(
            'Meja Teras Taman Nara 3D menghadap Gunung Salak. Klik ID Card, Laptop, Jurnal, Sketsa, atau Kopi di meja.',
            'Interactive 3D Nara Terrace Desk overlooking Gunung Salak. Click the ID Card, Laptop, Notebook, Sketch, or Coffee Mug.',
          )}
      className="relative h-full min-h-svh w-full overflow-hidden bg-brand-deep outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-pop"
    >
      {/* Static vector backdrop shown while WebGL initializes or if WebGL is unavailable */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 760"
        preserveAspectRatio="xMidYMid slice"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${ready ? 'opacity-0' : 'opacity-100'}`}
      >
        <path d="M0 0h1200v760H0z" fill="rgb(var(--brand-deep))" />
        <path d="M0 300 180 180 370 250 560 115 760 228 960 138 1200 265V760H0Z" fill="rgb(var(--brand-soft))" opacity="0.55" />
        <path d="M0 400 210 300 410 345 640 265 890 355 1200 290V760H0Z" fill="rgb(var(--brand))" />
        <path d="M0 490h1200v270H0z" fill="#8f623d" />
        <rect x="260" y="510" width="680" height="210" rx="18" fill="#284c3d" stroke="rgb(var(--sheet))" strokeDasharray="10 8" strokeWidth="4" />
        <rect x="460" y="390" width="280" height="175" rx="14" fill="#394048" stroke="rgb(var(--ink))" strokeWidth="6" />
        <rect x="478" y="408" width="244" height="132" rx="6" fill="rgb(var(--sheet))" />
      </svg>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${inspectedId || cameraMode === 'explore' ? 'touch-none' : 'touch-pan-y'} ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
