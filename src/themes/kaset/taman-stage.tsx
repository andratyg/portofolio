'use client';

import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { useT } from '@/components/site/ui';
import { heldRotation } from './held-pose';
import { QUALITY, makeResolutionGovernor, pickPixelRatio, pickQuality } from './quality';
import { makeLampPool, mergeStaticMeshes, sliceAcross } from './scene-optimize';
import {
  resolveTimeMode,
  type CameraMode,
  type HoverTargetId,
  type InspectableId,
  type InteractTarget,
  type PlaceId,
  type ResolvedTime,
  type StageApi,
  type StageStatus,
  type TerraceData,
  type TimeMode,
  type WorkspaceTab,
} from './scene-types';
import { ABOVE_SCENE, isLookingAround, makeMouseLook } from './mouse-look';
import { buildCanal, buildFeederCanal } from './canal';
import { CURUG_ARRIVAL } from './curug-map';
import { buildRiceValley } from './rice-valley';
import { buildWaterfall } from './waterfall';
import { SIGN_POSTS, buildBogorOutdoorWorld, buildThinkPadKeyboard } from './terrace-world';
import { createWaterAudio } from './water-audio';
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
} from './terrace-textures';

export interface TamanStageProps {
  data: TerraceData;
  timeMode: TimeMode;
  inspectedId: InspectableId | null;
  flipped: boolean;
  workspaceOpen?: boolean;
  cameraMode?: CameraMode;
  hasFlashlight?: boolean;
  flashlightOn?: boolean;
  moveInputRef?: MutableRefObject<{ x: number; y: number }>;
  /** Filled in while the scene is running. */
  apiRef?: MutableRefObject<StageApi | null>;
  soundPlay?: (kind: 'click' | 'hover' | 'toggle' | 'modal') => void;
  soundEnabled?: boolean;
  onInspectChange: (id: InspectableId | null) => void;
  onInspectedSetChange?: (inspected: Record<InspectableId, boolean>) => void;
  onHoverChange?: (id: HoverTargetId | null) => void;
  onResolvedTimeChange?: (resolved: ResolvedTime) => void;
  onOpenWorkspace?: (tab?: WorkspaceTab) => void;
  onCameraModeChange?: (mode: CameraMode) => void;
  onNearbyTargetChange?: (target: InteractTarget | null) => void;
  onPointerLockChange?: (locked: boolean) => void;
  onPickupFlashlight?: () => void;
  onToggleFlashlight?: () => void;
  onEasterEgg?: () => void;
  onStatusChange?: (status: StageStatus) => void;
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
  /** Half its width when held, to keep all of it on a narrow screen. */
  halfWidth: number;
  inspectScale: number;
  inspectBaseRot: THREE.Euler;
  /** It lies on the desk, so it has to be stood up to be read. */
  liesFlat: boolean;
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

/** Nothing to follow for this long: the rice, mist and steam look the same at half the frames. */
const IDLE_AFTER_MS = 1500;
const IDLE_FRAME_MS = 29;
/** Keeps 120 and 144 Hz screens from drawing twice as often as anyone needs. */
const MIN_FRAME_MS = 10.5;

const MOODS: Record<ResolvedTime, MoodPalette> = {
  pagi: {
    zenith: new THREE.Color('#356aa8'),
    mid: new THREE.Color('#8ebcd4'),
    horizon: new THREE.Color('#f7cea1'),
    fog: new THREE.Color('#e4ebe7'),
    fogDensity: 0.0225,
    sunColor: new THREE.Color('#ffe0ad'),
    sunIntensity: 2.35,
    sunPos: new THREE.Vector3(-9.8, 5.2, -16.0),
    hemiSky: new THREE.Color('#e2eef8'),
    hemiGround: new THREE.Color('#6f5a44'),
    hemiIntensity: 1.15,
    ridgeNear: new THREE.Color('#1e4637'),
    ridgeFar: new THREE.Color('#497494'),
    mistColor: new THREE.Color('#eef4f6'),
    mistOpacity: 0.62,
    lampIntensity: 0.35,
    lampEmissive: 0.25,
    laptopGlow: 0.35,
    starOpacity: 0,
    fireflyMix: 0,
    dustOpacity: 0.35,
    exposure: 1.02,
  },
  siang: {
    zenith: new THREE.Color('#0f4ea6'),
    mid: new THREE.Color('#2c7cd1'),
    horizon: new THREE.Color('#8bc4ed'),
    fog: new THREE.Color('#c2def0'),
    fogDensity: 0.0036,
    sunColor: new THREE.Color('#fff9ec'),
    sunIntensity: 2.5,
    sunPos: new THREE.Vector3(-3.8, 11.4, -5.0),
    hemiSky: new THREE.Color('#e2f1ff'),
    hemiGround: new THREE.Color('#7c6750'),
    hemiIntensity: 1.32,
    ridgeNear: new THREE.Color('#1f4e3c'),
    ridgeFar: new THREE.Color('#3b6e98'),
    mistColor: new THREE.Color('#eef6fa'),
    mistOpacity: 0.02,
    lampIntensity: 0,
    lampEmissive: 0.06,
    laptopGlow: 0.22,
    starOpacity: 0,
    fireflyMix: 0,
    dustOpacity: 0.12,
    exposure: 0.99,
  },
  sore: {
    zenith: new THREE.Color('#2d396e'),
    mid: new THREE.Color('#d4735a'),
    horizon: new THREE.Color('#ffaa62'),
    fog: new THREE.Color('#cf967b'),
    fogDensity: 0.0115,
    sunColor: new THREE.Color('#ffae64'),
    sunIntensity: 2.5,
    sunPos: new THREE.Vector3(11.0, 3.8, -12.0),
    hemiSky: new THREE.Color('#f7c3a8'),
    hemiGround: new THREE.Color('#5b4536'),
    hemiIntensity: 0.94,
    ridgeNear: new THREE.Color('#1f3938'),
    ridgeFar: new THREE.Color('#5a587e'),
    mistColor: new THREE.Color('#ecd2d4'),
    mistOpacity: 0.26,
    lampIntensity: 1.65,
    lampEmissive: 0.82,
    laptopGlow: 0.65,
    starOpacity: 0.14,
    fireflyMix: 0.38,
    dustOpacity: 0.36,
    exposure: 1.03,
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
    ridgeNear: new THREE.Color('#12232c'),
    ridgeFar: new THREE.Color('#1f3652'),
    mistColor: new THREE.Color('#2c4666'),
    mistOpacity: 0.24,
    lampIntensity: 6.8,
    lampEmissive: 2.2,
    laptopGlow: 1.45,
    starOpacity: 0.92,
    fireflyMix: 1.0,
    dustOpacity: 0.85,
    exposure: 1.06,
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
    uDayMix: { value: 0 },
    uDuskMix: { value: 0 },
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
      uniform float uDayMix;
      uniform float uDuskMix;
      uniform float uTime;
      varying vec3 vDir;

      float hash(vec2 p) {
        // Whole numbers only: some GPUs round the same corner differently from two cells, which cuts the clouds
        p = floor(p + 0.5);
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
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.04 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      float fbmCloud(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 6; i++) {
          v += a * noise(p);
          p = rot * p * 2.08 + vec2(3.1, 7.4);
          a *= 0.5;
        }
        return v;
      }

      // Billowy ridge value for crisp cauliflower cumulus lobes
      float fbmBillow(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * (1.0 - abs(noise(p) * 2.0 - 1.0));
          p = rot * p * 2.12 + vec2(4.3, -2.7);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        // Bring deep tropical cobalt blue down right behind the peaks at noon (photos 3 & 4)
        float midTop = mix(0.30, 0.09, uDayMix);
        float zenBot = mix(0.22, 0.05, uDayMix);
        float zenTop = mix(0.90, 0.28, uDayMix);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, midTop, h));
        col = mix(col, uZenith, smoothstep(zenBot, zenTop, h));

        // Atmospheric golden scattering bloom around sun direction
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        float broadGlow = pow(sunDot, 4.0) * (1.0 - smoothstep(0.0, 0.55, h)) * (1.0 - uNightMix * 0.85) * (1.0 - uDayMix * 0.78);
        float halo = pow(sunDot, 16.0) * (1.0 - uNightMix * 0.78) * (1.0 - uDayMix * 0.55);
        float disc = smoothstep(0.9968, 0.9993, sunDot) * (1.0 - uNightMix * 0.55);
        col += uSunColor * broadGlow * 0.26;
        col += uSunColor * halo * 0.42;
        col += mix(uSunColor, vec3(1.0), 0.55) * disc * 0.95;

        // Subtle horizon atmospheric haze softening distant mountain bases (minimal at noon)
        float horizHaze = (1.0 - smoothstep(0.0, 0.14, h)) * (1.0 - uNightMix * 0.65);
        col = mix(col, mix(uHorizon, uMid, 0.25), horizHaze * max(0.0, 0.32 - uDayMix * 0.30));

        // Distinct fluffy white cumulus clouds with layered billowing texture (linear colors, photos 3 & 4)
        if (uDayMix > 0.01 && d.y > 0.01) {
          vec2 uvCum = vec2(d.x * 2.8, (d.y - 0.04) * 5.2) / (abs(d.z) + 0.55);
          vec2 cumDrift = vec2(uTime * 0.008 + 1.9, -uTime * 0.002);
          vec2 cumWarp = vec2(
            fbm(uvCum * 1.15 + cumDrift * 0.7),
            fbm(uvCum * 1.15 + vec2(5.2, 1.3) - cumDrift * 0.5)
          ) - 0.5;
          vec2 cw = uvCum + cumWarp * 0.52;
          float cumBase = fbmCloud(cw * 0.92 + cumDrift);
          float cumBillow = fbmBillow(cw * 1.95 + vec2(uTime * 0.011 + 3.6, 1.4));
          float cumMicro = fbm(cw * 4.8 + vec2(-uTime * 0.006, 2.7));
          float cumField = cumBase * 0.52 + cumBillow * 0.34 + cumMicro * 0.14;
          float cumShape = smoothstep(0.51, 0.65, cumField);
          float cumEdgeWisp = smoothstep(0.45, 0.62, cumField + (cumMicro - 0.5) * 0.24) * (1.0 - cumShape);
          float cumBand = smoothstep(0.025, 0.075, d.y) * (1.0 - smoothstep(0.55, 0.88, d.y));
          // Directional self-shadowing across cloud lobes for 3D puffiness
          vec2 sunOff = normalize(vec2(uSunDir.x, max(uSunDir.y, 0.25))) * 0.22;
          float litProbe = fbmCloud((cw + sunOff) * 0.92 + cumDrift) * 0.56 + fbmBillow((cw + sunOff * 0.6) * 1.95 + vec2(uTime * 0.011 + 3.6, 1.4)) * 0.44;
          float shadeGrad = clamp((cumField - litProbe) * 2.8 + 0.52 + (d.y - 0.10) * 1.15, 0.0, 1.0);
          float innerCrease = smoothstep(0.28, 0.72, cumBillow);
          float rimLight = pow(1.0 - cumShape * 0.65, 2.0) * smoothstep(0.48, 0.78, cumMicro) * (0.45 + 0.55 * pow(sunDot, 3.0));
          vec3 cumLit = vec3(0.95, 0.96, 0.99);
          vec3 cumMid = vec3(0.62, 0.69, 0.79);
          vec3 cumUnder = vec3(0.20, 0.28, 0.42);
          vec3 cumCol = mix(cumUnder, cumMid, smoothstep(0.12, 0.52, shadeGrad));
          cumCol = mix(cumCol, cumLit, smoothstep(0.48, 0.86, shadeGrad * 0.78 + innerCrease * 0.28));
          cumCol += vec3(0.16, 0.16, 0.14) * rimLight;
          col = mix(col, cumCol, clamp(cumShape * 0.96 + cumEdgeWisp * 0.42, 0.0, 1.0) * cumBand * uDayMix);

          // Low cumulus bank hugging the distant horizon behind the peaks (photo 4)
          vec2 uvBank = vec2(d.x * 4.5, d.y * 8.0) / (abs(d.z) + 0.55);
          vec2 bankWarp = vec2(fbm(uvBank * 0.9 + vec2(1.1, 2.8)), fbm(uvBank * 0.9 - vec2(2.4, 0.6))) - 0.5;
          float bankBase = fbmCloud(uvBank + bankWarp * 0.35 + vec2(uTime * 0.005 - 2.3, 0.4));
          float bankPuff = fbmBillow(uvBank * 2.2 + vec2(0.7, -1.5));
          float bankField = bankBase * 0.62 + bankPuff * 0.38;
          float bankShape = smoothstep(0.47, 0.61, bankField) * smoothstep(0.0, 0.02, d.y) * (1.0 - smoothstep(0.055, 0.11, d.y));
          float bankLit = smoothstep(0.25, 0.78, bankPuff * 0.6 + smoothstep(0.015, 0.075, d.y) * 0.4);
          vec3 bankCol = mix(vec3(0.36, 0.46, 0.62), vec3(0.92, 0.94, 0.98), bankLit);
          col = mix(col, bankCol, bankShape * uDayMix * 0.92);
        }

        // Rare iridescent pileus cloud arc behind the café (south sky, +z) during noon only (photo 2)
        if (uDayMix > 0.01 && d.z > 0.25 && d.y > 0.02) {
          vec3 irisDir = normalize(vec3(-0.18, 0.25, 0.95));
          float aDist = length((d - irisDir) * vec3(1.08, 1.32, 1.0));
          float upperArc = smoothstep(irisDir.y - 0.09, irisDir.y + 0.05, d.y);
          float wispNoise = fbmCloud(d.xy * 7.8 + vec2(1.8, -0.7));
          float bandArc = smoothstep(0.27, 0.185, aDist) * smoothstep(0.115, 0.17, aDist) * upperArc;
          vec2 capWarp = vec2(fbm(d.xy * 4.2 + vec2(0.6, 1.9)), fbm(d.xy * 4.2 - vec2(1.3, 0.4))) - 0.5;
          float capBillow = fbmBillow((d.xy + capWarp * 0.12) * 8.4 + vec2(2.1, -0.4));
          float cloudWall = smoothstep(0.36, 0.62, wispNoise * 0.58 + capBillow * 0.42);
          float hue = clamp((aDist - 0.115) / 0.155 + (wispNoise - 0.5) * 0.08, 0.0, 1.0);
          vec3 rainbow = 0.5 + 0.48 * cos(6.28318 * (hue * 0.88 + vec3(0.0, 0.33, 0.67)));
          rainbow = pow(clamp(rainbow, 0.0, 1.0), vec3(1.8));
          float rimGlow = smoothstep(0.22, 0.13, aDist) * upperArc * (0.65 + 0.35 * capBillow);
          float innerCloud = cloudWall * smoothstep(0.24, 0.03, aDist) * smoothstep(irisDir.y + 0.085, irisDir.y - 0.11, d.y);
          float capShade = smoothstep(0.22, 0.78, capBillow * 0.62 + smoothstep(irisDir.y - 0.09, irisDir.y + 0.05, d.y) * 0.38);
          vec3 capCol = mix(vec3(0.14, 0.21, 0.32), vec3(0.92, 0.94, 0.98), capShade);
          col = mix(col, capCol, innerCloud * uDayMix * 0.95);
          col += rainbow * bandArc * (0.60 + 0.55 * rimGlow) * (0.72 + 0.28 * wispNoise) * uDayMix * 0.88;
        }

        // Delicate highland cirrus & vivid peach-coral evening bands with fine wispy texture (photo 5)
        if (d.y > 0.015) {
          vec2 uvCirrus = d.xz / (d.y + 0.36) * vec2(1.55, 0.48);
          vec2 cirWarp = vec2(fbm(uvCirrus * 1.1 + vec2(2.3, 0.8)), fbm(uvCirrus * 1.1 - vec2(1.2, 3.1))) - 0.5;
          float cHigh = fbmCloud(uvCirrus + cirWarp * 0.36 + vec2(uTime * 0.006, -uTime * 0.002));
          float cFine = fbm(uvCirrus * 3.8 + vec2(uTime * 0.004, 1.7));
          float cirrus = smoothstep(0.54, 0.84, cHigh * 0.72 + cFine * 0.28) * smoothstep(0.14, 0.38, d.y) * (1.0 - smoothstep(0.60, 0.92, d.y));
          vec3 cirrusCol = mix(mix(uHorizon, vec3(0.97, 0.98, 1.0), 0.72), vec3(0.18, 0.25, 0.38), uNightMix);
          cirrusCol = mix(cirrusCol, mix(vec3(0.94, 0.48, 0.42), vec3(1.0, 0.74, 0.54), cFine), uDuskMix * 0.78);
          col = mix(col, cirrusCol, cirrus * max(0.0, 0.28 + uDuskMix * 0.30 - uDayMix * 0.24 - uNightMix * 0.16));

          vec2 uvHigh = d.xz / (d.y + 0.22) * vec2(0.75, 2.25);
          vec2 highWarp = vec2(fbm(uvHigh * 0.8 + vec2(0.4, 2.2)), fbm(uvHigh * 0.8 - vec2(1.9, 0.5))) - 0.5;
          vec2 hw = uvHigh + highWarp * 0.42;
          float c1 = fbmCloud(hw + vec2(uTime * 0.009, uTime * 0.002));
          float c1Billow = fbmBillow(hw * 2.1 + vec2(uTime * 0.007, -0.9));
          float c1Field = c1 * 0.64 + c1Billow * 0.36;
          float band1 = smoothstep(mix(0.49, 0.39, uDuskMix), mix(0.78, 0.67, uDuskMix), c1Field) * smoothstep(0.02, 0.12, d.y) * (1.0 - smoothstep(0.38, 0.68, d.y));
          float shadeGrad = clamp(fbmCloud(hw + vec2(0.0, 0.18)) - c1 + 0.52, 0.0, 1.0);
          vec3 cloudLight = mix(uHorizon, vec3(0.99, 0.98, 0.95), 0.64 - uDuskMix * 0.42);
          vec3 cloudShade = mix(uMid * 0.82, vec3(0.44, 0.52, 0.66), 0.46);
          vec3 duskLit = mix(vec3(1.0, 0.54, 0.26), vec3(0.98, 0.62, 0.64), smoothstep(0.09, 0.28, d.y));
          vec3 duskShade = mix(vec3(0.46, 0.26, 0.42), vec3(0.68, 0.34, 0.38), c1Billow);
          vec3 duskStreak = mix(duskShade, duskLit, clamp(shadeGrad * 0.85 + c1Billow * 0.3, 0.0, 1.0));
          vec3 cloudCol = mix(cloudLight, cloudShade, shadeGrad * 0.55);
          cloudCol = mix(cloudCol, duskStreak, uDuskMix * 0.88);
          cloudCol += uSunColor * pow(sunDot, 6.0) * 0.28 * (1.0 - uNightMix);
          cloudCol = mix(cloudCol, vec3(0.14, 0.21, 0.33), uNightMix);
          col = mix(col, cloudCol, band1 * max(0.0, 0.42 + uDuskMix * 0.44 - uDayMix * 0.36 - uNightMix * 0.20));

          // Delicate wispy horizon streaks behind mountain silhouettes
          vec2 uvLow = d.xz / (d.y + 0.11) * vec2(0.38, 2.8);
          float c2 = fbmCloud(uvLow * 1.15 + highWarp * 0.22 - vec2(uTime * 0.006, 0.0));
          float band2 = smoothstep(0.48, 0.77, c2) * smoothstep(0.015, 0.075, d.y) * (1.0 - smoothstep(0.11, 0.26, d.y));
          vec3 wispCol = mix(mix(uHorizon, uSunColor, 0.35), vec3(0.20, 0.28, 0.40), uNightMix);
          wispCol = mix(wispCol, mix(vec3(0.84, 0.38, 0.26), vec3(1.0, 0.66, 0.32), smoothstep(0.45, 0.8, c2)), uDuskMix * 0.76);
          col = mix(col, wispCol, band2 * max(0.0, 0.36 + uDuskMix * 0.32 - uDayMix * 0.32 - uNightMix * 0.16));
        }

        // Subtle Milky Way dust band & faint highland cosmic glow on clear nights
        if (uNightMix > 0.01 && d.y > 0.02) {
          float horizonFade = smoothstep(0.03, 0.16, d.y);
          vec3 mwNormal = normalize(vec3(0.42, 0.72, -0.55));
          float bandDist = abs(dot(d, mwNormal));
          float mwBand = exp(-bandDist * bandDist * 14.0);
          float mwNoise = fbm(d.xz / (d.y + 0.45) * vec2(2.6, 2.2) + vec2(3.1, -1.7));
          float mwDetail = fbm(d.xz / (d.y + 0.35) * vec2(5.4, 4.8) + vec2(-2.3, 4.1));
          float mwStrength = mwBand * smoothstep(0.32, 0.80, mwNoise * 0.72 + mwDetail * 0.28) * horizonFade * uNightMix;
          vec3 mwCol = mix(vec3(0.24, 0.36, 0.58), vec3(0.46, 0.54, 0.70), mwDetail);
          col += mwCol * mwStrength * 0.38;
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(480, 40, 24), mat);
  // Drawn after everything solid, so only the sky that is really visible gets shaded
  mesh.renderOrder = 20;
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

function smoothFbm(x: number, y: number, seed: number, octaves = 3): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += mountainNoise(x * freq, y * freq, seed + i * 17.9) * amp;
    norm += amp;
    freq *= 2.02;
    amp *= 0.46;
  }
  return norm > 0 ? sum / norm : 0.5;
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

const RIDGE_NOISE = `
      uniform float uSeed;
      uniform float uDetailScale;

      float h2(vec2 p) {
        p = floor(p + 0.5);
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
`;

/** Draws a mountain's relief into a texture: slope along x and z, height, and gullies. */
const RELIEF_VERTEX = `
      attribute float aRelH;
      varying float vRelH;
      varying vec2 vGround;
      void main() {
        vRelH = aRelH;
        vGround = position.xz;
        gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
      }
`;
const RELIEF_FRAGMENT = `
      varying float vRelH;
      varying vec2 vGround;
      ${RIDGE_NOISE}
      float ridged2(vec2 p) {
        float v = 0.0;
        float a = 0.55;
        for (int i = 0; i < 3; i++) {
          float r = 1.0 - abs(n2(p) * 2.0 - 1.0);
          v += r * r * a;
          p *= 2.12;
          a *= 0.48;
        }
        return v;
      }

      float reliefField(vec2 p, float flankMask) {
        float macroRib = fbm2(p * 0.48 + vec2(uSeed * 0.25, 0.0)) * 0.75;
        float base = fbm2(p);
        float gully = ridged2(p * 1.45 + vec2(uSeed * 0.4, 0.0));
        return macroRib + base * 0.85 + gully * (0.36 + flankMask * 0.68);
      }

      void main() {
        float flankMask = smoothstep(0.10, 0.40, vRelH);
        vec2 p = vGround * (0.095 * uDetailScale) + vec2(uSeed * 0.6, uSeed * 0.3);
        float hC = reliefField(p, flankMask);
        float hX = reliefField(p + vec2(0.14, 0.0), flankMask);
        float hZ = reliefField(p + vec2(0.0, 0.14), flankMask);
        gl_FragColor = vec4(vec2(hC - hX, hC - hZ) / 3.0 + 0.5, hC * 0.41, ridged2(p * 1.9));
      }
`;

/**
 * True horizontal 3D heightfield volcanic mountain range (NOT an upright plane wall).
 * Vertex-level contours stay silky smooth (zero triangle stair-stepping), while sharp
 * lava-rib erosion gullies and micro-cliff facets are shaded per pixel. Their relief never
 * changes, so `bake` draws it once into a texture instead of computing it every frame.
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
  midColor: THREE.Color,
  horizonColor: THREE.Color,
  sunColor: THREE.Color,
  sunDir: THREE.Vector3,
  nightMix: number,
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
      (mountainNoise(x * 0.016, z * 0.016, seed + 1.1) - 0.5) * 4.2 +
      (smoothFbm(x * 0.030, z * 0.030, seed + 4.7, 2) - 0.5) * 2.6;

    let peakH = 0;
    let hasPeak = false;
    let bestNorm = 0;
    let bestRib = 0.5;

    for (let pi = 0; pi < peaks.length; pi++) {
      const p = peaks[pi];
      const dx = x - p.x;
      const dz = z - p.z;
      const r = Math.hypot(dx * (p.asymmetry ?? 1.0), dz);
      const t = r / p.radius;
      if (t >= 1.85) continue;

      const angle = Math.atan2(dz, dx);
      const warp = (mountainNoise(x * 0.018, z * 0.018, seed + 17.3 + pi * 5.1) - 0.5) * 0.42;
      const rFreq = p.ridgeFreq ?? 7.0;

      // Smooth vertex-level shoulder lobes (no harsh Math.abs sub-grid aliasing on silhouettes)
      const radialWave = smoothFbm(
        Math.cos(angle + warp) * 1.25 + pi * 2.1,
        Math.sin(angle + warp) * 1.25 + t * 0.72,
        seed + 9.2 + pi * 7.3,
        3,
      );
      const fineSpurs = smoothFbm(
        Math.cos((angle + warp) * 2.0) * (rFreq * 0.16) + pi * 1.7,
        Math.sin((angle + warp) * 2.0) * (rFreq * 0.16) + t * 1.35,
        seed + 31.4 + pi * 3.7,
        2,
      );

      // Sleek pointed Javanese stratovolcano curve (Sindoro / Merbabu / Salak):
      // crisp sloped upper cone sweeping into a graceful concave lower apron
      const tSmooth = Math.sqrt(t * t + 0.0042) - Math.sqrt(0.0042);
      const cone = Math.pow(Math.max(0, 1 - tSmooth / 1.52), 1.72) * 0.62;
      const spire = Math.exp(-tSmooth * 2.15) * 0.46;
      let profile = Math.max(0, cone + spire);
      const edgeFade = 1 - THREE.MathUtils.smoothstep(t, 0.92, 1.72);
      profile *= edgeFade;

      // Subtle volcanic summit crater notch without flattening the cone into a dome
      if (p.crater && t < 0.14) {
        const c = 1 - t / 0.14;
        profile -= c * c * p.crater * 0.42;
      }

      // Modulate vertex shoulders smoothly so radial ribs catch directional light
      const flankMask = THREE.MathUtils.smoothstep(t, 0.07, 0.28) * (1 - THREE.MathUtils.smoothstep(t, 0.85, 1.55));
      const ribMod = 0.88 + (radialWave - 0.5) * 0.30 + (fineSpurs - 0.5) * 0.16 * flankMask;
      const peakY = Math.max(0, profile) * p.height * ribMod;

      if (peakY > 0.001) {
        if (!hasPeak) {
          peakH = peakY;
          hasPeak = true;
        } else {
          // Bound smooth-max radius by min(peakH, peakY) so zero-height skirt overlaps never pop up +k/4 mesas
          const k = Math.min(9.0, Math.min(peakH, peakY));
          if (k > 0.001) {
            const hDiff = Math.abs(peakH - peakY);
            const blend = Math.max(0, k - hDiff);
            peakH = Math.max(peakH, peakY) + (blend * blend) / (4 * k);
          } else {
            peakH = Math.max(peakH, peakY);
          }
        }
      }

      const normHere = THREE.MathUtils.clamp(peakY / p.height, 0, 1);
      if (normHere > bestNorm) {
        bestNorm = normHere;
        bestRib = radialWave * 0.62 + fineSpurs * 0.38;
      }
    }

    const h = floorNoise * (1 - THREE.MathUtils.clamp(peakH / 12, 0, 0.65)) + peakH;

    // Smoothly taper front, back & side skirts beneath the foreground valley plunge
    const uEdge = THREE.MathUtils.smoothstep(Math.abs(x) / (width * 0.5), 0.82, 1.0);
    const vEdge = THREE.MathUtils.smoothstep(Math.abs(zLocal) / (depth * 0.5), 0.72, 1.0);
    const finalY = baseY + h - (uEdge + vEdge) * 7.5;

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
    uMid: { value: midColor.clone() },
    uHorizon: { value: horizonColor.clone() },
    uSunColor: { value: sunColor.clone() },
    uSunDir: { value: sunDir.clone().normalize() },
    uNightMix: { value: nightMix },
    uHaze: { value: hazeStrength },
    uFogHeight: { value: fogHeight },
    uMorningMist: { value: 0 },
    uDayClear: { value: 0 },
    uBaseY: { value: baseY },
    uSeed: { value: seed },
    uDetailScale: { value: detailScale },
    uRelief: { value: null as THREE.Texture | null },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    fog: false,
    vertexShader: `
      attribute float aRelH;
      attribute float aRidge;
      varying float vRelH;
      varying float vRidge;
      varying float vCanopy;
      varying float vMistWave;
      varying vec2 vReliefUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      ${RIDGE_NOISE}
      void main() {
        vRelH = aRelH;
        vRidge = aRidge;
        vReliefUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vCanopy = fbm2(wp.xz * 0.045 + vec2(uSeed, 0.0));
        vMistWave = (fbm2(wp.xz * 0.016 + vec2(uSeed * 1.9, 0.0)) - 0.5) * 5.0 + (n2(wp.xz * 0.042) - 0.5) * 2.2;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uBaseColor;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uNightMix;
      uniform float uHaze;
      uniform float uFogHeight;
      uniform float uMorningMist;
      uniform float uDayClear;
      uniform float uBaseY;
      uniform sampler2D uRelief;
      varying float vRelH;
      varying float vRidge;
      varying float vCanopy;
      varying float vMistWave;
      varying vec2 vReliefUv;
      varying vec3 vNormalW;
      varying vec3 vWorldPos;
      ${RIDGE_NOISE}
      void main() {
        vec3 sD = normalize(uSunDir);
        // Side-grazing ridge light derived from sun azimuth so front volcano ribs show crisp sunlit vs shadowed flanks
        vec3 ridgeSun = normalize(vec3(
          sD.x * 1.35 + (sD.x >= 0.0 ? 0.24 : -0.24),
          max(sD.y, 0.34),
          sD.z * 0.24 + 0.28
        ));
        vec3 vD = normalize(cameraPosition - vWorldPos);
        float dayLum = clamp(dot(uHorizon, vec3(0.299, 0.587, 0.114)) * 1.15, 0.16, 1.0);

        // Per-pixel jagged lava-rib gullies & micro-cliff facets (sharp detail with silky smooth silhouettes!)
        vec4 relief = texture2D(uRelief, vReliefUv);
        float hC = relief.z / 0.41;
        float gullyFacets = relief.w;
        vec2 bump = (relief.xy - 0.5) * 3.0 * mix(0.98, 0.54, uHaze);
        vec3 nW = normalize(vNormalW + vec3(bump.x, 0.0, bump.y));

        float slope = 1.0 - clamp(nW.y, 0.0, 1.0);
        float canopyFine = n2(vWorldPos.xz * 0.42 * uDetailScale + vec2(vWorldPos.y * 0.18, uSeed));
        float forestVar = mix(0.68, 1.24, canopyFine * 0.42 + clamp(hC * 0.45, 0.0, 1.0) * 0.36 + vCanopy * 0.22);

        // Javanese stratovolcano vegetation zones (lush dark jungle -> cloud forest -> volcanic andesite facets)
        vec3 lowlandJungle = uBaseColor * vec3(0.72, 1.06, 0.78) * forestVar;
        vec3 montaneForest = uBaseColor * vec3(0.68, 0.92, 0.90) * mix(0.76, 1.14, clamp(hC * 0.48, 0.0, 1.0));
        vec3 rockColor = mix(vec3(0.24, 0.30, 0.39) * dayLum, uBaseColor * vec3(0.74, 0.84, 0.96), 0.36) * mix(0.74, 1.22, canopyFine);

        vec3 albedo = mix(lowlandJungle, montaneForest, smoothstep(0.18, 0.58, vRelH));
        float cliffMask = clamp(smoothstep(0.58, 0.94, vRelH) * 0.44 + smoothstep(0.15, 0.40, slope) * (0.50 + 0.50 * gullyFacets), 0.0, 1.0);
        albedo = mix(albedo, rockColor, cliffMask * mix(0.88, 0.50, uHaze));

        // Crisp 3D ridge lighting: sunlit emerald/rock flanks vs cool mountain-slate shadow flanks
        float ndl = dot(nW, ridgeSun);
        float lit = smoothstep(-0.26, 0.44, ndl);
        float ravineAo = mix(0.54, 1.14, clamp(vRidge * 0.58 + gullyFacets * 0.34 + vRelH * 0.14, 0.0, 1.0));
        vec3 coolShadow = mix(uBaseColor * vec3(0.36, 0.50, 0.72), uMid * 0.58, 0.34 + uHaze * 0.24);
        coolShadow = mix(coolShadow, vec3(0.07, 0.12, 0.21), uNightMix * 0.78);
        vec3 sunLit = albedo * (vec3(0.92, 0.96, 1.0) + uSunColor * 0.34);
        vec3 col = mix(coolShadow, sunLit, mix(0.12 + uHaze * 0.14, 1.0, lit)) * mix(1.0, ravineAo, 0.72);

        // Subtle sunlit ridge backscatter
        float scatter = pow(max(dot(-vD, sD) * 0.5 + 0.5, 0.0), 2.6) * smoothstep(0.38, 0.95, vRelH);
        col += mix(uMid, uSunColor, 0.55) * scatter * 0.14 * dayLum * (1.0 - uNightMix * 0.75);

        // Cool atmospheric mountain-blue aerial perspective (upper sunlit ridges punch cleanly through valley haze)
        float camDist = length(vWorldPos - cameraPosition);
        float distFog = smoothstep(58.0, 350.0, camDist);
        vec3 mtnBlue = mix(vec3(0.40, 0.58, 0.80) * max(dayLum, 0.24), uMid * 0.88, 0.46);
        mtnBlue = mix(mtnBlue, vec3(0.09, 0.15, 0.26), uNightMix);
        float sunRim = pow(max(dot(-vD, sD) * 0.5 + 0.5, 0.0), 3.0) * (1.0 - uNightMix);
        vec3 airTint = mix(mtnBlue, uHorizon, 0.12 + sunRim * 0.14);
        float ridgeContrastHold = 1.0 - lit * smoothstep(0.28, 0.85, vRelH) * 0.34;
        col = mix(col, airTint, clamp(distFog * (0.38 + uHaze * 0.44 + uMorningMist * 0.26 - uDayClear * 0.26) * ridgeContrastHold, 0.0, 0.86));

        // Distance-gated, altitude-faded sea-of-clouds valley mist (thick in morning, almost clear at noon)
        float distMistGate = smoothstep(mix(85.0, 46.0, uMorningMist), mix(195.0, 145.0, uMorningMist), camDist);
        float mistTop = uFogHeight + mix(10.5, 19.0, uMorningMist);
        float altMist = 1.0 - smoothstep(uFogHeight - 4.0 + vMistWave, mistTop + vMistWave, vWorldPos.y);
        float valleyMist = distMistGate * altMist;
        vec3 mistTint = mix(vec3(0.84, 0.90, 0.96) * max(dayLum, 0.26), airTint, 0.36);
        mistTint = mix(mistTint, uHorizon, (0.14 + uMorningMist * 0.10) * (1.0 - uNightMix));
        mistTint = mix(mistTint, vec3(0.14, 0.21, 0.33), uNightMix);
        col = mix(col, mistTint, clamp(valleyMist * max(0.0, 0.48 + uHaze * 0.34 + uMorningMist * 0.30 - uDayClear * 0.68), 0.0, 0.90));

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const group = new THREE.Group();
  group.add(...sliceAcross(geo, Math.ceil(width / 180)).map((slice) => new THREE.Mesh(slice, mat)));

  let target: THREE.WebGLRenderTarget | null = null;
  const bake = (renderer: THREE.WebGLRenderer, textureWidth: number) => {
    target ??= new THREE.WebGLRenderTarget(textureWidth, Math.round((textureWidth * depth) / width), {
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      anisotropy: 4,
    });
    const reliefMat = new THREE.ShaderMaterial({
      uniforms: { uSeed: uniforms.uSeed, uDetailScale: uniforms.uDetailScale },
      vertexShader: RELIEF_VERTEX,
      fragmentShader: RELIEF_FRAGMENT,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    const flat = new THREE.Mesh(geo, reliefMat);
    flat.frustumCulled = false;
    const stage = new THREE.Scene();
    stage.add(flat);
    renderer.setRenderTarget(target);
    renderer.render(stage, new THREE.Camera());
    renderer.setRenderTarget(null);
    reliefMat.dispose();
    uniforms.uRelief.value = target.texture;
  };

  const dispose = () => {
    geo.dispose();
    target?.dispose();
  };
  return { group, uniforms, bake, dispose };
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
        p = floor(p + 0.5);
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
        // Soft feather to zero alpha at top, bottom, and side edges — zero hard seams
        float maskX = smoothstep(0.0, 0.24, vUv.x) * (1.0 - smoothstep(0.76, 1.0, vUv.x));
        float maskY = smoothstep(0.0, 0.38, vUv.y) * (1.0 - smoothstep(0.58, 1.0, vUv.y));
        float mask = maskX * maskY * uOpacity;
        if (mask < 0.004) discard;

        vec2 uv1 = vec2(vUv.x * 4.8 + uTime * 0.016 + uSeed, vUv.y * 2.2);
        vec2 uv2 = vec2(vUv.x * 9.2 - uTime * 0.010, vUv.y * 3.6 + uSeed);
        vec2 uv3 = vec2(vUv.x * 16.5 + uTime * 0.006, vUv.y * 5.2 - uSeed * 0.5);
        float wisp = mfbm(uv1) * 0.54 + mfbm(uv2) * 0.30 + mfbm(uv3) * 0.16;
        float cloud = smoothstep(0.35, 0.80, wisp);

        float alpha = cloud * mask;
        if (alpha < 0.004) discard;

        vec3 col = mix(uColor * 0.94, mix(uColor, uSunColor, 0.22), smoothstep(0.38, 0.86, vUv.y));
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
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
  // Two-sided like the leaves, so a stem is drawn together with its leaf
  const stemMat = new THREE.MeshStandardMaterial({ color: '#2e573a', roughness: 0.82, side: THREE.DoubleSide });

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

  return { group, frontMat, backMat, tray, eggBadge };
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
  return { group, hinge, coverMat, leftMat, rightMat, rightPage };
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

  // On the lower sheet, which is the one seen from behind
  const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.88 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.74), backMat);
  back.rotation.x = Math.PI / 2;
  back.rotation.z = Math.PI;
  back.position.y = -0.008;
  underSheet.add(back);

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

function makeStars(pixelRatio = 1) {
  const count = 2400;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const brightness = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const r = 420;

  // Deterministic pseudo-random spread concentrated softly across visible sky above mountain silhouettes
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    const theta = rand() * Math.PI * 2;
    // Skew elevation toward 0.08..0.52 rad so the band right above the volcanoes is richly populated
    const u = rand();
    const elev = u < 0.78 ? 0.075 + Math.pow(rand(), 1.05) * 0.48 : 0.50 + rand() * 1.02;
    const cosE = Math.cos(elev);
    positions[i * 3] = Math.cos(theta) * cosE * r;
    positions[i * 3 + 1] = Math.sin(elev) * r;
    positions[i * 3 + 2] = Math.sin(theta) * cosE * r;

    // Multi-magnitude distribution: fine crisp pinpoints, ~20% medium, ~7% bright accents
    const mag = rand();
    if (mag > 0.93) {
      sizes[i] = 5.4 + rand() * 2.8;
      brightness[i] = 1.0;
    } else if (mag > 0.73) {
      sizes[i] = 3.2 + rand() * 1.8;
      brightness[i] = 0.85 + rand() * 0.15;
    } else {
      sizes[i] = 1.8 + rand() * 1.3;
      brightness[i] = 0.58 + rand() * 0.30;
    }

    // Natural stellar color temperatures (cool blue-white, pure white, warm gold)
    const tint = rand();
    if (tint < 0.30) {
      colors[i * 3] = 0.80;
      colors[i * 3 + 1] = 0.90;
      colors[i * 3 + 2] = 1.0;
    } else if (tint < 0.80) {
      colors[i * 3] = 0.98;
      colors[i * 3 + 1] = 0.99;
      colors[i * 3 + 2] = 1.0;
    } else {
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.90;
      colors[i * 3 + 2] = 0.72;
    }

    phases[i] = rand() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const uniforms = {
    uOpacity: { value: 0 },
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    fog: false,
    vertexShader: `
      attribute float aSize;
      attribute float aBrightness;
      attribute vec3 aColor;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vElev;

      void main() {
        vec3 dir = normalize(position);
        vElev = dir.y;
        vColor = aColor;
        // Individual gentle twinkle; freezes cleanly when uTime == 0 (prefers-reduced-motion)
        float tw = uTime > 0.0
          ? 0.74 + 0.26 * sin(uTime * (0.9 + fract(aPhase) * 1.4) + aPhase)
          : 1.0;
        vAlpha = tw * aBrightness;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPixelRatio;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vElev;

      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float dist = length(c) * 2.0;
        if (dist > 1.0) discard;
        // Crisp bright pinpoint core with soft natural optical halo
        float core = exp(-dist * dist * 3.8);
        float halo = smoothstep(1.0, 0.0, dist) * 0.42;
        // Fade stars smoothly near the horizon so they never bleed into mountain haze
        float horizonFade = smoothstep(0.05, 0.14, vElev);
        float a = clamp((core + halo) * vAlpha * horizonFade * uOpacity * 1.35, 0.0, 1.0);
        if (a < 0.006) discard;
        gl_FragColor = vec4(vColor * (0.95 + core * 0.45), a);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  points.name = 'nightStars';
  points.renderOrder = -15;
  points.frustumCulled = false;
  return { points, uniforms };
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

const TIME_IN_ENGLISH: Record<ResolvedTime, string> = { pagi: 'MORNING', siang: 'NOON', sore: 'DUSK', malam: 'NIGHT' };

function getTimeLabel(resolved: ResolvedTime, language: TerraceData['language']): string {
  return `${language === 'id' ? resolved.toUpperCase() : TIME_IN_ENGLISH[resolved]} · BOGOR`;
}

export function TamanStage({
  data,
  timeMode,
  inspectedId,
  flipped,
  workspaceOpen = false,
  cameraMode = 'seated',
  hasFlashlight = false,
  flashlightOn = false,
  moveInputRef,
  apiRef,
  soundPlay,
  soundEnabled = true,
  onInspectChange,
  onInspectedSetChange,
  onHoverChange,
  onResolvedTimeChange,
  onOpenWorkspace,
  onCameraModeChange,
  onNearbyTargetChange,
  onPointerLockChange,
  onPickupFlashlight,
  onToggleFlashlight,
  onEasterEgg,
  onStatusChange,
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
    hasFlashlight,
    flashlightOn,
    moveInputRef,
    apiRef,
    soundPlay,
    soundEnabled,
    onInspectChange,
    onInspectedSetChange,
    onHoverChange,
    onResolvedTimeChange,
    onOpenWorkspace,
    onCameraModeChange,
    onNearbyTargetChange,
    onPointerLockChange,
    onPickupFlashlight,
    onToggleFlashlight,
    onEasterEgg,
    onStatusChange,
  });
  propsRef.current = {
    data,
    timeMode,
    inspectedId,
    flipped,
    workspaceOpen,
    cameraMode,
    hasFlashlight,
    flashlightOn,
    moveInputRef,
    apiRef,
    soundPlay,
    soundEnabled,
    onInspectChange,
    onInspectedSetChange,
    onHoverChange,
    onResolvedTimeChange,
    onOpenWorkspace,
    onCameraModeChange,
    onNearbyTargetChange,
    onPointerLockChange,
    onPickupFlashlight,
    onToggleFlashlight,
    onEasterEgg,
    onStatusChange,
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
    setFlashlightTaken?: (taken: boolean) => void;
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

  // Let go of keys and pointers, and stop drawing, while WorkspaceModal is open
  useEffect(() => {
    hooksRef.current.onWorkspaceToggle?.(workspaceOpen);
    hooksRef.current.requestRender?.();
  }, [workspaceOpen]);

  // Handle seated <-> explore camera mode switch
  useEffect(() => {
    hooksRef.current.onCameraModeSwitch?.(cameraMode);
    hooksRef.current.requestRender?.();
  }, [cameraMode]);

  // Hide the world pickup once taken, and redraw when toggled
  useEffect(() => {
    hooksRef.current.setFlashlightTaken?.(hasFlashlight);
    hooksRef.current.requestRender?.();
  }, [hasFlashlight, flashlightOn]);

  // Refresh dynamic stationery textures when portfolio data updates
  useEffect(() => {
    hooksRef.current.refreshTextures?.(data);
    hooksRef.current.requestRender?.();
  }, [data]);

  // Mute or resume water ambience right away when the sound switch changes
  useEffect(() => {
    hooksRef.current.requestRender?.();
  }, [soundEnabled]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      propsRef.current.onStatusChange?.('failed');
      return;
    }

    const initialResolved = resolveTimeMode(propsRef.current.timeMode);
    const initialMood = MOODS[initialResolved];
    let targetResolved: ResolvedTime = initialResolved;

    const quality = pickQuality({
      touch: window.matchMedia('(pointer: coarse)').matches,
      memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
      cores: navigator.hardwareConcurrency,
    });
    const preset = QUALITY[quality];
    const governor = makeResolutionGovernor();

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    // Only the desk casts moving shadows; the loop asks for a new map when something on it moves
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = initialMood.exposure;

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(initialMood.fog.clone(), initialMood.fogDensity);
    scene.fog = fog;
    scene.background = initialMood.horizon.clone();

    const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 760);
    // Low enough to see Gunung Salak over the laptop
    const baseCamPos = new THREE.Vector3(0.1, 2.15, 5.6);
    const baseTarget = new THREE.Vector3(0, 1.23, -0.35);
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

    let requestRenderBridge = () => {};
    const onImageReady = () => requestRenderBridge();

    const nametagFrontTex = trackTex(makeNametagFrontTexture(propsRef.current.data, onImageReady));
    const nametagBackTex = trackTex(makeNametagBackTexture(propsRef.current.data));
    const notebookCoverTex = trackTex(makeNotebookCoverTexture(propsRef.current.data));
    const notebookLeftTex = trackTex(makeNotebookLeftPageTexture(propsRef.current.data));
    const notebookRightTex = trackTex(makeNotebookRightPageTexture(propsRef.current.data, inspectedSetRef.current));
    const sketchFrontTex = trackTex(makeSketchTexture(propsRef.current.data));
    const sketchBackTex = trackTex(makeSketchBackTexture(propsRef.current.data));
    const mugLabelTex = trackTex(makeMugLabelTexture(propsRef.current.data.ownerName));

    let laptopCtrl = makeLaptopScreenController(
      propsRef.current.data,
      getTimeLabel(initialResolved, propsRef.current.data.language),
    );
    ownedTextures.add(laptopCtrl.texture);

    // Sky, ridges, valley mist, stars, outdoor world
    const sky = makeSkyDome(initialMood);
    scene.add(sky.mesh);

    // True horizontal 3D heightfield stratovolcanoes (real depth, radial slopes & parallax — zero wall planes!)
    const segments = (full: number) => Math.round(full * preset.ridgeDetail);
    const ridgeDistant = makeVolcanoRange(
      720,
      280,
      -258,
      -14.0,
      segments(280),
      segments(116),
      [
        // Towering Gunung Salak / Sindoro central-left stratovolcano (sleek pointed cone + subtle crater)
        { x: -34, z: -260, radius: 102, height: 55, ridgeFreq: 9, crater: 0.06, asymmetry: 1.05 },
        // Western twin shoulder cone (Salak II / Sumbul)
        { x: -116, z: -246, radius: 86, height: 39, ridgeFreq: 8, crater: 0.04, asymmetry: 1.0 },
        // Far western range framing the horizon
        { x: -205, z: -252, radius: 92, height: 42, ridgeFreq: 7, asymmetry: 1.0 },
        // Eastern massif (Pangrango / Merbabu silhouette across wide scenic valley saddle)
        { x: 112, z: -256, radius: 104, height: 51, ridgeFreq: 8, crater: 0.07, asymmetry: 1.02 },
        // Far eastern shoulder framing the right horizon
        { x: 196, z: -244, radius: 88, height: 37, ridgeFreq: 7, asymmetry: 1.0 },
      ],
      initialMood.ridgeFar,
      initialMood.mid,
      initialMood.horizon,
      initialMood.sunColor,
      initialMood.sunPos,
      initialMood.starOpacity,
      7.4,
      0.56,
      -2.0,
      0.85,
    );
    ridgeDistant.group.name = 'ridgeDistant';
    scene.add(ridgeDistant.group);

    // Mid-distance volcanic ridges separating the distant massif across a sea of clouds
    const ridgeFar = makeVolcanoRange(
      480,
      170,
      -154,
      -12.0,
      segments(216),
      segments(88),
      [
        { x: -118, z: -150, radius: 68, height: 26, ridgeFreq: 7, asymmetry: 0.98 },
        { x: -46, z: -162, radius: 52, height: 15, ridgeFreq: 6, crater: 0.04, asymmetry: 1.06 },
        { x: 56, z: -154, radius: 64, height: 23, ridgeFreq: 7, asymmetry: 0.96 },
        { x: 146, z: -146, radius: 74, height: 28, ridgeFreq: 6, asymmetry: 1.0 },
      ],
      initialMood.ridgeFar,
      initialMood.mid,
      initialMood.horizon,
      initialMood.sunColor,
      initialMood.sunPos,
      initialMood.starOpacity,
      2.1,
      0.34,
      -3.2,
      1.15,
    );
    ridgeFar.group.name = 'ridgeFar';
    scene.add(ridgeFar.group);

    // Closer forested foothills flanking left & right while hiding cleanly beneath the foreground valley plunge
    const ridgeNear = makeVolcanoRange(
      340,
      108,
      -94,
      -11.5,
      segments(168),
      segments(64),
      [
        { x: -92, z: -92, radius: 48, height: 17, ridgeFreq: 6, asymmetry: 0.94 },
        { x: -48, z: -96, radius: 28, height: 8.5, ridgeFreq: 5, asymmetry: 1.1 },
        { x: 52, z: -94, radius: 32, height: 10.5, ridgeFreq: 6, asymmetry: 1.05 },
        { x: 104, z: -90, radius: 50, height: 18, ridgeFreq: 6, asymmetry: 0.92 },
      ],
      initialMood.ridgeNear,
      initialMood.mid,
      initialMood.horizon,
      initialMood.sunColor,
      initialMood.sunPos,
      initialMood.starOpacity,
      4.1,
      0.12,
      -4.8,
      1.45,
    );
    ridgeNear.group.name = 'ridgeNear';
    scene.add(ridgeNear.group);

    // Nearest first and after the café, so slopes hidden behind something are never shaded
    const ridges = [ridgeNear, ridgeFar, ridgeDistant];
    ridges.forEach(({ group }, i) => {
      group.children.forEach((slice) => {
        slice.renderOrder = 10 + i;
      });
    });
    const bakeRidges = () => ridges.forEach((ridge) => ridge.bake(renderer, preset.reliefWidth));
    bakeRidges();

    const mistC = makeMistBand(-175, 1.8, 520, 22.0, initialMood.mistColor, initialMood.sunColor, initialMood.mistOpacity * 1.12, 2.3);
    const mistA = makeMistBand(-116, -2.0, 380, 14.5, initialMood.mistColor, initialMood.sunColor, initialMood.mistOpacity * 0.96, 5.7);
    const mistB = makeMistBand(-74, -4.6, 260, 10.0, initialMood.mistColor, initialMood.sunColor, initialMood.mistOpacity * 0.68, 9.1);
    scene.add(mistC.mesh, mistA.mesh, mistB.mesh);

    const stars = makeStars();
    scene.add(stars.points);

    const worldHandle = buildBogorOutdoorWorld(wood.map, dotTex, {
      mistColor: initialMood.mistColor,
      mistOpacity: initialMood.mistOpacity,
      lampEmissive: initialMood.lampEmissive,
      sunColor: initialMood.sunColor,
      horizon: initialMood.horizon,
    }, preset.plants);
    const waterAudio = createWaterAudio();
    scene.add(worldHandle.group);
    const riceValley = buildRiceValley(worldHandle.hillside, initialMood.horizon, preset.plants);
    const canal = buildCanal(initialMood.horizon);
    const feederCanal = buildFeederCanal(initialMood.horizon);
    const waterfall = buildWaterfall(worldHandle.hillside, initialMood.horizon, preset.plants);
    scene.add(riceValley.group, canal.group, feederCanal.group, waterfall.group);

    // Lights
    const hemi = new THREE.HemisphereLight(initialMood.hemiSky.clone(), initialMood.hemiGround.clone(), initialMood.hemiIntensity);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(initialMood.sunColor.clone(), initialMood.sunIntensity);
    sun.position.copy(initialMood.sunPos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(preset.shadowMap, preset.shadowMap);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 32;
    const d = 5.4;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.00035;
    sun.shadow.normalBias = 0.025;
    sun.shadow.radius = 3.2;
    scene.add(sun);

    const FILL_INTENSITY = 0.28;
    const fill = new THREE.DirectionalLight('#d7ebe5', FILL_INTENSITY);
    fill.position.set(4, 3.5, 6);
    scene.add(fill);

    // Always mounted with intensity 0 so toggling never triggers a shader recompile
    const torch = new THREE.SpotLight('#fff0c8', 0, 36, Math.PI / 6.2, 0.56, 1.2);
    scene.add(torch, torch.target);
    worldHandle.setFlashlightTaken(propsRef.current.hasFlashlight);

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
        halfWidth: 0.3,
        inspectScale: 0.9,
        inspectBaseRot: new THREE.Euler(0, 0, 0),
        liesFlat: false,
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
        halfWidth: 0.81,
        inspectScale: 0.9,
        inspectBaseRot: new THREE.Euler(0, 0, 0),
        liesFlat: true,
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
        halfWidth: 0.58,
        inspectScale: 0.96,
        inspectBaseRot: new THREE.Euler(0, 0, 0),
        liesFlat: true,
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
        inspectDist: 2.2,
        halfWidth: 0.41,
        inspectScale: 1.05,
        inspectBaseRot: new THREE.Euler(0.18, 0.45, 0),
        liesFlat: false,
        userYaw: 0,
        userPitch: 0,
        currentFlip: 0,
        currentHover: 0,
        currentLift: 0,
      },
    };

    // Everything on the desk that never moves becomes a few meshes, drawn first: it hides most of the view behind it
    const stillLife = new THREE.Group();
    stillLife.add(desk, deskPad, lamp.group, pencilCup, ruler, eraser, mouse, deskSticky, nametag.tray, mug.coaster);
    scene.add(stillLife);
    mergeStaticMeshes(stillLife);
    // Parts that only move together are joined too. What answers to a click of its own stays apart.
    const joinParts = (whole: THREE.Object3D, apart: THREE.Object3D[] = []) =>
      mergeStaticMeshes(whole, new Set(apart)).forEach((mesh) => Object.assign(mesh.userData, whole.userData));
    const leaves = plant.swayNodes.map(({ pivot }) => pivot);
    [laptop.lid, notebook.hinge, sketch.group, mug.group, ...leaves].forEach((whole) => joinParts(whole));
    joinParts(laptop.group, [laptop.lid]);
    joinParts(notebook.group, [notebook.hinge, notebook.rightPage]);
    joinParts(nametag.group, [nametag.eggBadge]);
    joinParts(plant.group, leaves);
    [stillLife, laptop.group, plant.group, ...INSPECT_ORDER.map((id) => rigs[id].group)].forEach((group) =>
      group.traverse((object) => {
        object.renderOrder = -1;
      }),
    );

    const dust = makeDustOrFireflies(dotTex);
    scene.add(dust.points);

    const updateLamps = makeLampPool(scene, preset.lamps);

    const pickables: THREE.Object3D[] = [nametag.group, notebook.group, sketch.group, mug.group, laptop.group];

    // Smoothly lerped runtime mood values
    const curZenith = initialMood.zenith.clone();
    const curMid = initialMood.mid.clone();
    const curHorizon = initialMood.horizon.clone();
    const curSunPos = initialMood.sunPos.clone();
    const curSunCol = initialMood.sunColor.clone();
    const curMistCol = initialMood.mistColor.clone();
    let curMistOp = initialMood.mistOpacity;
    let curMorningMist = initialResolved === 'pagi' ? 1 : 0;
    let curDayMix = initialResolved === 'siang' ? 1 : 0;
    let curDuskMix = initialResolved === 'sore' ? 1 : 0;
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
    let lastActive = lastTime;
    let elapsed = 0;
    let started = false;
    let disposed = false;
    let shadowPose = 0;
    /** Seated and exploring fields of view, and how much closer a prop is held to look as big as before. */
    let seatedFov = 44;
    let exploreFov = 45;
    let holdCloser = 1;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pointerParallax = new THREE.Vector2(0, 0);
    let hoveredId: HoverTargetId | null = null;
    let curLaptopHover = 0;
    let pointerDown = false;
    let rightDrag = false;
    let dragMoved = false;
    let pressedAt = 0;
    /** How far the captured mouse went during this press. It has no position to compare. */
    let lookTravel = 0;
    /** The mouse or finger doing the dragging, so a second finger on the walking stick is not mistaken for it. */
    let dragPointer: number | null = null;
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
    const tmpHeldQuat = new THREE.Quaternion();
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

    const mouseLook = makeMouseLook(canvas, (locked) => {
      isPointerLocked = locked;
      propsRef.current.onPointerLockChange?.(locked);
      // The press that took the mouse has done its work
      dropPointer();
      requestRender();
    });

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

    /** Puts the visitor in front of a sign, facing it, or before the waterfall. */
    const arriveAt = (place: PlaceId) => {
      const sign = place === 'curug' ? null : SIGN_POSTS[place];
      const { x, z, lookX, lookZ, pitch } = sign
        ? {
            x: sign.x + Math.sin(sign.approach) * 2.6,
            z: sign.z + Math.cos(sign.approach) * 2.6,
            lookX: sign.x,
            lookZ: sign.z,
            // Looking down a little keeps the sign above the button that opens it
            pitch: -0.16,
          }
        : CURUG_ARRIVAL;
      playerPos.set(x, 0, z);
      worldHandle.clampPlayerPosition(playerPos);
      playerPos.y = worldHandle.getGroundHeight(playerPos.x, playerPos.z);
      fpsYaw = Math.atan2(playerPos.x - lookX, playerPos.z - lookZ);
      fpsPitch = pitch;
      walkPhase = 0;
      exploreBlend = 1;
      // Up from dark, not from transparent: the drawing behind the canvas would show through
      if (!reduced) {
        canvas.animate([{ filter: 'brightness(0)' }, { filter: 'brightness(1)' }], { duration: 320, easing: 'ease-out' });
      }
      requestRender();
    };

    /** What E does next to a sign, the flashlight pickup, or the chair. */
    const pressNearby = () => {
      if (activeNearbyTarget?.kind === 'workspace') propsRef.current.onOpenWorkspace?.(activeNearbyTarget.tab);
      else if (activeNearbyTarget?.kind === 'flashlight') propsRef.current.onPickupFlashlight?.();
      else if (activeNearbyTarget) propsRef.current.onCameraModeChange?.('seated');
    };

    const isFacingSign = (tab: WorkspaceTab) => {
      const { x, z } = SIGN_POSTS[tab];
      return Math.cos(Math.atan2(playerPos.x - x, playerPos.z - z) - fpsYaw) > 0.9;
    };

    const resize = () => {
      const w = root.clientWidth || 1;
      const h = root.clientHeight || 1;
      const ratio = pickPixelRatio(quality, w, h, window.devicePixelRatio) * governor.scale;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      stars.uniforms.uPixelRatio.value = ratio;
    };

    const updateResponsiveCamera = () => {
      const aspect = (root.clientWidth || 1) / (root.clientHeight || 1);
      camera.aspect = aspect;
      // From an upright phone (0) to a landscape screen (1): a tall screen needs a taller view to fit the desk's width
      const wide = THREE.MathUtils.clamp((aspect - 0.46) / 0.74, 0, 1);
      seatedFov = THREE.MathUtils.lerp(60, 44, wide);
      exploreFov = THREE.MathUtils.lerp(68, 45, wide);
      baseTarget.y = THREE.MathUtils.lerp(0.9, 1.23, wide);
      // The view angle each prop's holding distance was measured with
      const propFov = aspect < 0.72 ? 44 : aspect < 1.05 ? 39 : 34;
      holdCloser = Math.tan(THREE.MathUtils.degToRad(propFov / 2)) / Math.tan(THREE.MathUtils.degToRad(seatedFov / 2));
      // On a phone held sideways the header and the inspect card leave less height for the prop
      if (root.clientHeight <= 500) holdCloser *= 1.3;
      resize();
      requestRender();
    };

    const setCursor = () => {
      if (propsRef.current.workspaceOpen) {
        canvas.style.cursor = 'default';
      } else if (rightDrag || dragMoved) {
        canvas.style.cursor = 'grabbing';
      } else if (propsRef.current.cameraMode === 'explore') {
        canvas.style.cursor = isPointerLocked ? 'none' : pointerDown ? 'grabbing' : 'grab';
      } else if (propsRef.current.inspectedId) {
        canvas.style.cursor = pointerDown ? 'grabbing' : hoveredId && hoveredId !== 'laptop' ? 'grab' : 'default';
      } else {
        canvas.style.cursor = hoveredId ? 'pointer' : 'grab';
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

    const requestRender = () => {
      lastActive = performance.now();
      if (rafId || !started || docHidden || !visible) return;
      lastTime = lastActive - 16;
      rafId = requestAnimationFrame(tick);
    };
    requestRenderBridge = requestRender;

    const tick = (now: number) => {
      rafId = 0;
      if (docHidden || !visible) return;

      const sinceLast = now - lastTime;
      const idle = now - lastActive > IDLE_AFTER_MS;
      if (sinceLast < (idle ? IDLE_FRAME_MS : MIN_FRAME_MS)) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      if (!idle && governor.sample(sinceLast)) resize();

      const dt = Math.min(0.05, Math.max(0.001, sinceLast / 1000));
      lastTime = now;
      if (!reduced) elapsed += dt;

      const mood = MOODS[targetResolved];
      // With reduced motion the loop stops after one frame, so that frame has to show the new time of day
      const mLambda = reduced ? Infinity : 3.2;

      curZenith.lerp(mood.zenith, 1 - Math.exp(-mLambda * dt));
      curMid.lerp(mood.mid, 1 - Math.exp(-mLambda * dt));
      curHorizon.lerp(mood.horizon, 1 - Math.exp(-mLambda * dt));
      curSunPos.lerp(mood.sunPos, 1 - Math.exp(-mLambda * dt));
      curSunCol.lerp(mood.sunColor, 1 - Math.exp(-mLambda * dt));
      curMistCol.lerp(mood.mistColor, 1 - Math.exp(-mLambda * dt));
      curMistOp = damp(curMistOp, mood.mistOpacity, mLambda, dt);
      curMorningMist = damp(curMorningMist, targetResolved === 'pagi' ? 1 : 0, mLambda, dt);
      curDayMix = damp(curDayMix, targetResolved === 'siang' ? 1 : 0, mLambda, dt);
      curDuskMix = damp(curDuskMix, targetResolved === 'sore' ? 1 : 0, mLambda, dt);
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
      sky.uniforms.uDayMix.value = curDayMix;
      sky.uniforms.uDuskMix.value = curDuskMix;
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
      // Soften penumbra at low sun angles (morning/dusk/night) and keep crisp-soft midday shadows
      sun.shadow.radius = THREE.MathUtils.lerp(4.4, 2.4, THREE.MathUtils.clamp((curSunPos.y - 3.5) / 8.0, 0, 1));

      const curRidgeNear = ridgeNear.uniforms.uBaseColor.value;
      const curRidgeFar = ridgeFar.uniforms.uBaseColor.value;
      const curRidgeDist = ridgeDistant.uniforms.uBaseColor.value;
      curRidgeNear.lerp(mood.ridgeNear, 1 - Math.exp(-mLambda * dt));
      curRidgeFar.lerp(mood.ridgeFar, 1 - Math.exp(-mLambda * dt));
      curRidgeDist.lerp(mood.ridgeFar, 1 - Math.exp(-mLambda * dt));

      ridgeNear.uniforms.uMid.value.copy(curMid);
      ridgeNear.uniforms.uHorizon.value.copy(curHorizon);
      ridgeNear.uniforms.uSunColor.value.copy(curSunCol);
      ridgeNear.uniforms.uSunDir.value.copy(curSunPos).normalize();
      ridgeNear.uniforms.uNightMix.value = curStarOp;
      ridgeNear.uniforms.uMorningMist.value = curMorningMist;
      ridgeNear.uniforms.uDayClear.value = curDayMix;
      ridgeFar.uniforms.uMid.value.copy(curMid);
      ridgeFar.uniforms.uHorizon.value.copy(curHorizon);
      ridgeFar.uniforms.uSunColor.value.copy(curSunCol);
      ridgeFar.uniforms.uSunDir.value.copy(curSunPos).normalize();
      ridgeFar.uniforms.uNightMix.value = curStarOp;
      ridgeFar.uniforms.uMorningMist.value = curMorningMist;
      ridgeFar.uniforms.uDayClear.value = curDayMix;
      ridgeDistant.uniforms.uMid.value.copy(curMid);
      ridgeDistant.uniforms.uHorizon.value.copy(curHorizon);
      ridgeDistant.uniforms.uSunColor.value.copy(curSunCol);
      ridgeDistant.uniforms.uSunDir.value.copy(curSunPos).normalize();
      ridgeDistant.uniforms.uNightMix.value = curStarOp;
      ridgeDistant.uniforms.uMorningMist.value = curMorningMist;
      ridgeDistant.uniforms.uDayClear.value = curDayMix;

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

      // A held prop turns its back to the sun, so the light from the visitor's side is what it is read by.
      // At night the desk lamp already does that.
      const fillTarget = activeId ? 1.7 - curStarOp * 1.3 : FILL_INTENSITY;
      fill.intensity = reduced ? fillTarget : damp(fill.intensity, fillTarget, 6, dt);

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

        // Proximity interactable check (workspace signposts, flashlight pickup & desk chair)
        let bestId: string | null = null;
        let bestTarget: InteractTarget | null = null;
        let bestDist = Infinity;
        for (const item of worldHandle.interactables) {
          if (item.id === 'pickup-flashlight' && propsRef.current.hasFlashlight) continue;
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
      const fov = THREE.MathUtils.lerp(seatedFov, exploreFov, exploreBlend);
      if (Math.abs(fov - camera.fov) > 0.01) camera.fov = fov;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      sky.mesh.position.copy(camera.position);
      stars.points.position.copy(camera.position);

      camera.getWorldDirection(tmpForward);
      tmpRight.crossVectors(tmpForward, camera.up).normalize();

      const torchTarget =
        isExplore && propsRef.current.hasFlashlight && propsRef.current.flashlightOn
          ? targetResolved === 'malam'
            ? 28
            : targetResolved === 'sore'
              ? 12
              : 4.5
          : 0;
      torch.intensity = reduced ? torchTarget : damp(torch.intensity, torchTarget, 12, dt);
      if (torch.intensity > 0.01) {
        torch.position.copy(camera.position).addScaledVector(tmpRight, 0.24).addScaledVector(camera.up, -0.18);
        torch.target.position.copy(camera.position).addScaledVector(tmpForward, 12);
      }

      // Update inspectable props
      const isFlipped = propsRef.current.flipped;
      let moving =
        Math.abs(torch.intensity - torchTarget) > 0.05 ||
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
          // As close as it was designed for, but far enough to fit the width of a phone
          const fit = rig.halfWidth / (0.92 * camera.aspect * Math.tan(THREE.MathUtils.degToRad(seatedFov / 2)));
          const dist = Math.max(rig.inspectDist * holdCloser, fit) + (isActive ? zoomOffset * holdCloser : 0);
          tmpPos.copy(camera.position).addScaledVector(tmpForward, dist);
          // Clear of the inspect card at the bottom; the mug is measured from its base, the rest from their middle
          tmpPos.y += id === 'mug' ? -0.26 : 0.08;
          // The open cover swings to the left of the pages, and to their right seen from the back
          const turn = rig.currentFlip + rig.userYaw;
          if (id === 'notebook' && rig.currentLift > 0.2) {
            tmpPos.addScaledVector(tmpRight, 0.42 * rig.currentLift * Math.cos(turn));
          }
          rig.group.position.lerpVectors(rig.restPos, tmpPos, rig.currentLift);
          rig.group.position.y += rig.currentHover * rig.hoverLift * (1 - rig.currentLift);

          const scale = THREE.MathUtils.lerp(1, rig.inspectScale, rig.currentLift);
          rig.group.scale.setScalar(scale);

          const restQ = tmpQuat.setFromEuler(rig.restRot).clone();
          heldRotation(tmpHeldQuat, rig.inspectBaseRot, rig.liesFlat, turn, rig.userPitch);
          rig.group.quaternion.slerpQuaternions(restQ, tmpHeldQuat, rig.currentLift);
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

      // Stars & dust/fireflies (keep pagi/siang completely clear; subtle twilight in sore; rich sky in malam)
      const nightStarFactor = THREE.MathUtils.smoothstep(curStarOp, 0.12, 0.85);
      stars.uniforms.uOpacity.value = nightStarFactor;
      stars.uniforms.uTime.value = reduced ? 0 : elapsed;
      stars.points.visible = nightStarFactor > 0.005;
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
      worldHandle.update(reduced ? 0 : elapsed, dt, tmpWorldMood, reduced, camera.position);
      riceValley.update(reduced ? 0 : elapsed, dt, tmpWorldMood, reduced);
      canal.update(reduced ? 0 : elapsed, tmpWorldMood);
      feederCanal.update(reduced ? 0 : elapsed, tmpWorldMood);
      waterfall.update(reduced ? 0 : elapsed, tmpWorldMood);
      waterAudio.update(camera.position.x, camera.position.z, propsRef.current.soundEnabled && !docHidden, dt);
      updateLamps(camera, dt, reduced);

      // Live typing laptop terminal
      laptopCtrl.update(
        reduced ? 0 : elapsed,
        isModalOpen || isExplore ? null : hoveredId,
        activeId,
        getTimeLabel(targetResolved, propsRef.current.data.language),
      );

      let pose = laptop.lid.rotation.x + curSunPos.x + curSunPos.y * 3 + curSunPos.z * 7;
      INSPECT_ORDER.forEach((id) => {
        const { group, hinge } = rigs[id];
        const { position: p, quaternion: q } = group;
        pose += p.x + p.y * 3 + p.z * 7 + q.x * 11 + q.y * 13 + q.z * 17 + (hinge ? hinge.rotation.z * 19 : 0);
      });
      if (Math.abs(pose - shadowPose) > 1e-5) {
        shadowPose = pose;
        renderer.shadowMap.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (moving) lastActive = now;
      // Behind the open workspace a single frame is enough
      if (!isModalOpen && (!reduced || moving)) rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (propsRef.current.workspaceOpen) return;
      if (dragPointer !== null && e.pointerId !== dragPointer) return;
      // A tap with a finger wobbles more than a click
      const isDrag = Math.hypot(e.clientX - downPointer.x, e.clientY - downPointer.y) > (e.pointerType === 'mouse' ? 4 : 10);

      if (propsRef.current.cameraMode === 'explore') {
        if (isPointerLocked) {
          lookTravel += Math.hypot(e.movementX, e.movementY);
          fpsYaw -= e.movementX * 0.0026;
          fpsPitch = THREE.MathUtils.clamp(fpsPitch - e.movementY * 0.0022, -1.15, 1.15);
          requestRender();
        } else if (pointerDown) {
          const dx = e.clientX - lastPointer.x;
          const dy = e.clientY - lastPointer.y;
          lastPointer = { x: e.clientX, y: e.clientY };
          if (isDrag) dragMoved = true;
          fpsYaw -= dx * 0.0055;
          fpsPitch = THREE.MathUtils.clamp(fpsPitch - dy * 0.0045, -1.15, 1.15);
          requestRender();
        }
        return;
      }

      const rect = canvas.getBoundingClientRect();
      pointerParallax.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerParallax.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      const activeId = propsRef.current.inspectedId;

      // Dragging looks around from the chair; with a prop in hand that takes the right button
      if (rightDrag || (pointerDown && !activeId)) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        lastPointer = { x: e.clientX, y: e.clientY };
        if (!isDrag && !dragMoved) return;
        if (!dragMoved) {
          dragMoved = true;
          setCursor();
        }
        seatedYawTarget = THREE.MathUtils.clamp(seatedYawTarget - dx * 0.0055, -1.05, 1.05);
        seatedPitchTarget = THREE.MathUtils.clamp(seatedPitchTarget - dy * 0.004, -0.52, 0.36);
        requestRender();
        return;
      }

      if (pointerDown && activeId) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        lastPointer = { x: e.clientX, y: e.clientY };
        if (isDrag) dragMoved = true;
        const rig = rigs[activeId];
        rig.userYaw += dx * 0.011;
        rig.userPitch = THREE.MathUtils.clamp(rig.userPitch + dy * 0.009, -Math.PI, Math.PI);
        requestRender();
        return;
      }

      // Over a button the pointer is no longer on anything in the scene
      const hit = e.target === canvas ? getHit(e.clientX, e.clientY).id : null;
      const nextHover = activeId && hit === 'laptop' ? null : hit;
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
      if (dragPointer !== null && e.pointerId !== dragPointer) return;
      if (e.button === 2 && propsRef.current.cameraMode !== 'explore') {
        dragPointer = e.pointerId;
        rightDrag = true;
        pointerDown = false;
        dragMoved = false;
        downPointer = { x: e.clientX, y: e.clientY };
        lastPointer = { x: e.clientX, y: e.clientY };
        setCursor();
        return;
      }
      if (e.button !== 0) return;
      dragPointer = e.pointerId;
      pointerDown = true;
      dragMoved = false;
      pressedAt = e.timeStamp;
      lookTravel = 0;
      downPointer = { x: e.clientX, y: e.clientY };
      lastPointer = { x: e.clientX, y: e.clientY };
      setCursor();
      // On the press, not on the release: a hand that is already looking around never holds still for a click
      if (e.pointerType === 'mouse' && propsRef.current.cameraMode === 'explore' && !isPointerLocked) mouseLook.take();
    };

    const onContextMenu = (e: MouseEvent) => {
      if (!propsRef.current.workspaceOpen) {
        e.preventDefault();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== dragPointer) return;
      dragPointer = null;
      if (rightDrag) {
        rightDrag = false;
        dragMoved = false;
        setCursor();
        return;
      }
      const wasDrag = dragMoved || (isPointerLocked && isLookingAround(lookTravel, e.timeStamp - pressedAt));
      pointerDown = false;
      dragMoved = false;
      setCursor();
      if (wasDrag || propsRef.current.workspaceOpen) return;

      if (propsRef.current.cameraMode === 'explore') {
        // While the mouse turns the view, there is no cursor to press the button under the prompt with
        if (isPointerLocked && activeNearbyTarget) {
          if (activeNearbyTarget.kind === 'flashlight') pressNearby();
          else if (activeNearbyTarget.kind === 'workspace' && isFacingSign(activeNearbyTarget.tab)) pressNearby();
        }
        return;
      }

      if (e.target !== canvas) return;
      const hit = getHit(e.clientX, e.clientY);
      const activeId = propsRef.current.inspectedId;

      if (hit.easterEgg && activeId === 'nametag' && propsRef.current.flipped) {
        propsRef.current.onEasterEgg?.();
        return;
      }

      if (hit.notebookCallout && activeId === 'notebook') {
        propsRef.current.onOpenWorkspace?.('portfolio');
        return;
      }

      if (hit.id === 'laptop') {
        if (!activeId) {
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
        if (hit.id === 'nametag') propsRef.current.onEasterEgg?.();
      } else if (activeId === 'notebook') {
        const hit = getHit(e.clientX, e.clientY);
        if (hit.id === 'notebook') propsRef.current.onOpenWorkspace?.('portfolio');
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (propsRef.current.workspaceOpen || propsRef.current.cameraMode === 'explore' || !propsRef.current.inspectedId) return;
      e.preventDefault();
      zoomOffset = THREE.MathUtils.clamp(zoomOffset + e.deltaY * 0.0018, -0.55, 0.75);
      requestRender();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (propsRef.current.workspaceOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest(ABOVE_SCENE)) return;

      if (propsRef.current.cameraMode === 'explore') {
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
        if (e.code === 'KeyE') pressNearby();
        else if (e.code === 'KeyF' && !e.repeat && propsRef.current.hasFlashlight) propsRef.current.onToggleFlashlight?.();
        else if (e.code === 'KeyR') propsRef.current.onCameraModeChange?.('seated');
        return;
      }

      if (e.code === 'KeyR' && !propsRef.current.inspectedId) {
        seatedYawTarget = 0;
        seatedPitchTarget = 0;
        requestRender();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };

    const dropPointer = () => {
      dragPointer = null;
      pointerDown = false;
      rightDrag = false;
      dragMoved = false;
      setCursor();
    };

    const onWindowBlur = () => {
      keysDown.clear();
      dropPointer();
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (e.pointerId === dragPointer) dropPointer();
    };

    // The graphics card can drop everything it holds, for example after the laptop sleeps
    const onContextRestored = () => {
      bakeRidges();
      renderer.shadowMap.needsUpdate = true;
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
      setFlashlightTaken: (taken) => {
        worldHandle.setFlashlightTaken(taken);
        if (taken && activeNearbyId === 'pickup-flashlight') setNearby(null, null);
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
          mouseLook.lend();
          keysDown.clear();
          dropPointer();
          if (hoveredId !== null) {
            hoveredId = null;
            propsRef.current.onHoverChange?.(null);
          }
          setNearby(null, null);
        } else {
          mouseLook.takeBack();
        }
        setCursor();
        requestRender();
      },
      onCameraModeSwitch: (mode) => {
        keysDown.clear();
        dropPointer();
        seatedYawTarget = 0;
        seatedPitchTarget = 0;
        if (mode === 'explore') {
          resetPlayerToChair();
          if (hoveredId !== null) {
            hoveredId = null;
            propsRef.current.onHoverChange?.(null);
          }
        } else {
          mouseLook.release();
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
        laptopCtrl = makeLaptopScreenController(nextData, getTimeLabel(targetResolved, nextData.language));
        ownedTextures.add(laptopCtrl.texture);
        laptop.screenMat.map = laptopCtrl.texture;
        laptop.screenMat.emissiveMap = laptopCtrl.texture;
        laptop.screenMat.needsUpdate = true;
      },
    };

    const { apiRef: api } = propsRef.current;
    if (api) {
      api.current = {
        goTo: (place) => {
          if (propsRef.current.cameraMode === 'explore') arriveAt(place);
        },
        takeMouse: mouseLook.take,
      };
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('dblclick', onDoubleClick);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('visibilitychange', onVisibility);
    reducedMedia.addEventListener('change', onReducedChange);

    updateResponsiveCamera();
    camera.fov = seatedFov;

    // Compile the shaders in the background, so the page around the scene answers from the start
    const start = () => {
      if (disposed) return;
      started = true;
      requestRender();
      setReady(true);
      propsRef.current.onStatusChange?.('ready');
    };
    renderer.compileAsync(scene, camera).then(start, start);

    return () => {
      disposed = true;
      if (api) api.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      mouseLook.dispose();
      hooksRef.current = {};
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('dblclick', onDoubleClick);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMedia.removeEventListener('change', onReducedChange);

      scene.remove(worldHandle.group, riceValley.group, canal.group, feederCanal.group, waterfall.group, torch, torch.target);
      worldHandle.dispose();
      riceValley.dispose();
      canal.dispose();
      feederCanal.dispose();
      waterfall.dispose();
      waterAudio.dispose();
      ridges.forEach((ridge) => ridge.dispose());
      torch.dispose();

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
            'Jalan-jalan di teras kafe dan sawah Bogor. Papan penunjuk membuka karya, riwayat, sertifikat, dan kontak.',
            'A walk around the café terrace and rice paddies in Bogor. The signposts open the work, journey, certificates, and contact.',
          )
        : t(
            'Meja di teras kafe, menghadap Gunung Salak. Di atasnya ada laptop, ID card, jurnal, sketsa, dan kopi.',
            'A desk on a café terrace facing Mount Salak, with a laptop, ID card, notebook, sketch, and coffee on it.',
          )}
      className="relative h-full w-full overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${inspectedId || cameraMode === 'explore' ? 'touch-none' : 'touch-pan-y'} ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
