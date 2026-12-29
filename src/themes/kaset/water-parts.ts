/** What the canal and the waterfall share: noise, painted textures, sheets of triangles and flowing water. */
import * as THREE from 'three';
import { seedRand } from './terrace-world';

const { clamp, lerp } = THREE.MathUtils;

const ease = (t: number) => t * t * (3 - 2 * t);
export function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
/** Soft hills and valleys from 0 to 1, one unit apart. */
export function noise2(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = ease(x - xi);
  const v = ease(y - yi);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v);
}
/** The same, with smaller ones on top. */
export function fbm2(x: number, y: number): number {
  return noise2(x, y) * 0.55 + noise2(x * 2.1 + 7, y * 2.1) * 0.28 + noise2(x * 4.3, y * 4.3 + 3) * 0.17;
}

export function paintTexture(
  width: number,
  height: number,
  seed: number,
  paint: (ctx: CanvasRenderingContext2D, rand: () => number) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d')!, seedRand(seed));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/** Noise that repeats without a seam: 3-octave broad in red, 3-octave fine in green at 256x256. */
export function makeNoiseTexture(): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const tile = (x: number, y: number, cells: number, seed: number) => {
    const cx = (x / size) * cells;
    const cy = (y / size) * cells;
    const xi = Math.floor(cx);
    const yi = Math.floor(cy);
    const at = (a: number, b: number) => hash2((a % cells) + seed, (b % cells) + seed * 3);
    const u = ease(cx - xi);
    return lerp(lerp(at(xi, yi), at(xi + 1, yi), u), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), u), ease(cy - yi));
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const at = (y * size + x) * 4;
      data[at] = 255 * (tile(x, y, 8, 1) * 0.48 + tile(x, y, 16, 2) * 0.32 + tile(x, y, 32, 5) * 0.2);
      data[at + 1] = 255 * (tile(x, y, 32, 9) * 0.45 + tile(x, y, 64, 4) * 0.35 + tile(x, y, 128, 13) * 0.2);
      data[at + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.anisotropy = 4;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Derives a tangent-space normal map from an albedo canvas's luminance (Sobel 3x3).
 * Gives real per-texel normal mapping on Lambert materials with zero extra image downloads.
 */
export function makeNormalMapFromTexture(
  source: THREE.CanvasTexture,
  strength = 2.6,
): THREE.DataTexture {
  const image = source.image as HTMLCanvasElement | undefined;
  const width = image?.width ?? 0;
  const height = image?.height ?? 0;
  const ctx = image && typeof image.getContext === 'function' ? image.getContext('2d') : null;
  const imageData = width && height && ctx && typeof ctx.getImageData === 'function'
    ? ctx.getImageData(0, 0, width, height)
    : null;
  if (!imageData || !imageData.data?.length) {
    const empty = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
    empty.colorSpace = THREE.NoColorSpace;
    empty.needsUpdate = true;
    return empty;
  }
  const pixels = imageData.data;
  const luma = (x: number, y: number) => {
    const wx = (x + width) % width;
    const wy = (y + height) % height;
    const at = (wy * width + wx) * 4;
    return (pixels[at] * 0.299 + pixels[at + 1] * 0.587 + pixels[at + 2] * 0.114) / 255;
  };
  const out = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx =
        (luma(x + 1, y - 1) + 2 * luma(x + 1, y) + luma(x + 1, y + 1)) -
        (luma(x - 1, y - 1) + 2 * luma(x - 1, y) + luma(x - 1, y + 1));
      const dy =
        (luma(x - 1, y + 1) + 2 * luma(x, y + 1) + luma(x + 1, y + 1)) -
        (luma(x - 1, y - 1) + 2 * luma(x, y - 1) + luma(x + 1, y - 1));
      const nx = -dx * strength;
      const ny = dy * strength;
      const nz = 1;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const at = (y * width + x) * 4;
      out[at] = clamp(Math.round((nx * inv * 0.5 + 0.5) * 255), 0, 255);
      out[at + 1] = clamp(Math.round((ny * inv * 0.5 + 0.5) * 255), 0, 255);
      out[at + 2] = clamp(Math.round((nz * inv * 0.5 + 0.5) * 255), 0, 255);
      out[at + 3] = 255;
    }
  }
  const normalMap = new THREE.DataTexture(out, width, height);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = source.wrapS;
  normalMap.wrapT = source.wrapT;
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;
  normalMap.anisotropy = source.anisotropy;
  normalMap.generateMipmaps = true;
  normalMap.needsUpdate = true;
  return normalMap;
}

export function placeAt(x: number, y: number, z: number, turn: [number, number, number] = [0, 0, 0], size: [number, number, number] = [1, 1, 1]) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),
    new THREE.Vector3(...size),
  );
}

export interface SheetPoint {
  x: number;
  y: number;
  z: number;
  u: number;
  v: number;
  c: THREE.Color;
}

/** Collects triangles of one material, so that they are drawn in one go. */
export class Sheet {
  private readonly position: number[] = [];
  private readonly uv: number[] = [];
  private readonly color: number[] = [];
  private readonly index: number[] = [];

  point({ x, y, z, u, v, c }: SheetPoint): number {
    this.position.push(x, y, z);
    this.uv.push(u, v);
    this.color.push(c.r, c.g, c.b);
    return this.position.length / 3 - 1;
  }

  triangles(...corners: number[]): void {
    this.index.push(...corners);
  }

  /** A skin over rows of points. `flip` turns its front to the other side. */
  skin(rows: SheetPoint[][], flip = false): void {
    const ids = rows.map((row) => row.map((point) => this.point(point)));
    for (let i = 0; i + 1 < ids.length; i++) {
      for (let j = 0; j + 1 < ids[i].length; j++) {
        const [a, b, c, d] = [ids[i][j], ids[i + 1][j], ids[i + 1][j + 1], ids[i][j + 1]];
        if (flip) this.triangles(a, d, c, a, c, b);
        else this.triangles(a, b, c, a, c, d);
      }
    }
  }

  /** A block whose texture runs down from its top edge. */
  block(x: number, y: number, z: number, w: number, h: number, d: number, c: THREE.Color): void {
    const box = new THREE.BoxGeometry(w, h, d);
    const { position, normal } = box.attributes;
    const first = this.position.length / 3;
    for (let i = 0; i < position.count; i++) {
      const [px, py, pz] = [position.getX(i) + x, position.getY(i) + y, position.getZ(i) + z];
      const along = Math.abs(normal.getX(i)) > 0.5 ? pz : px;
      this.point({ x: px, y: py, z: pz, u: along * 0.35, v: 1 - clamp((y + h / 2 - py) * 0.4, 0, 0.98), c });
    }
    this.triangles(...Array.from(box.index!.array, (i) => first + i));
  }

  /** Any geometry in one colour, without a texture. */
  add(geometry: THREE.BufferGeometry, color: string, matrix: THREE.Matrix4): void {
    const position = geometry.attributes.position.clone().applyMatrix4(matrix);
    const c = new THREE.Color(color);
    const first = this.position.length / 3;
    for (let i = 0; i < position.count; i++) {
      this.point({ x: position.getX(i), y: position.getY(i), z: position.getZ(i), u: 0, v: 0, c });
    }
    this.triangles(...Array.from(geometry.index!.array, (i) => first + i));
  }

  toGeometry(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.color, 3));
    geometry.setIndex(this.index);
    geometry.computeVertexNormals();
    return geometry;
  }
}

/** Colour of a point of the water: how much foam, how deep, and 1 where it stands still instead of flowing along v. */
export const waterAt = (foam: number, depth: number, still: 0 | 1) => new THREE.Color(foam, depth, still);
/** This depth marks water that falls over an edge. */
export const FALLING = 0.1;

/** Water that shows the sky at a flat angle and its own colour from above. `color` of the material is the sky. */
export function makeWaterMaterial(options: {
  deep: string;
  horizon: THREE.Color;
  noise: THREE.Texture;
  time: { value: number };
  /** How much sky it shows. */
  shine: number;
  /** Bigger numbers give smaller waves. */
  waves: number;
}): THREE.MeshBasicMaterial {
  const { deep, horizon, noise, time, shine, waves } = options;
  const material = new THREE.MeshBasicMaterial({ color: horizon.clone(), vertexColors: true });
  material.onBeforeCompile = (shader) => {
    // All that differs between two waters is a uniform. three.js shares one program between materials whose
    // onBeforeCompile reads the same, so a number written into the shader would also be used by the other water
    Object.assign(shader.uniforms, {
      uTime: time,
      uNoise: { value: noise },
      uDeep: { value: new THREE.Color(deep) },
      uShine: { value: shine },
      uWaves: { value: waves },
    });
    const passed = 'varying vec3 vEye; varying vec2 vFlow; varying vec3 vPlace;';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#define USE_UV\n#include <common>\n${passed}`)
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vEye = cameraPosition - vPlace;
        vFlow = uv;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${passed} uniform float uTime, uShine, uWaves; uniform sampler2D uNoise; uniform vec3 uDeep;`)
      .replace(
        '#include <color_fragment>',
        `
        float foam = vColor.r, depth = vColor.g, still = vColor.b;
        float falling = (1.0 - still) * step(depth, 0.15);
        // Stretch UVs along the flow direction, then domain-warp them so ripples swirl naturally instead of striping
        vec2 qBase = mix(vFlow * vec2(mix(0.62, 0.92, falling), mix(1.85, 0.16, falling)), vPlace.xz * 0.145, still);
        vec2 run = mix(vec2(0.0, uTime * mix(0.115, 0.145, falling)), vec2(-uTime * 0.015, uTime * 0.024), still);
        vec2 warpSampleA = texture2D(uNoise, qBase * vec2(0.36, 0.42) + run * 0.55 + 0.17).rg - 0.5;
        vec2 warpSampleB = texture2D(uNoise, qBase * vec2(0.72, 0.58) + vec2(0.43, -0.29) + run * 0.78).rg - 0.5;
        vec2 q = qBase + (warpSampleA * 0.34 + warpSampleB * 0.14) * vec2(mix(0.85, 0.45, falling), mix(0.55, 0.3, falling));
        float broad = texture2D(uNoise, q * uWaves + run).r;
        float fine = texture2D(uNoise, q * uWaves * vec2(1.45, 1.75) + run * 1.55 + 0.37).g;
        float swell = texture2D(uNoise, q * vec2(0.44, 0.58) + run * 0.85 + 0.13).r;
        float cross = texture2D(uNoise, vec2(-q.x, q.y) * vec2(0.52, 0.64) + run * 1.18 + 0.61).r;
        float microRipple = texture2D(uNoise, q * vec2(2.6, 3.1) + warpSampleB * 0.4 + run * 1.9 + 0.71).g;
        // Smooth domain-warped gradient normals for liquid sky reflections and soft highlights
        vec2 eps = vec2(0.048, 0.0);
        float nC = broad * 0.55 + swell * 0.30 + fine * 0.15;
        float nX = texture2D(uNoise, (q + eps.xy) * uWaves + run).r * 0.55
          + texture2D(uNoise, (q + eps.xy) * vec2(0.44, 0.58) + run * 0.85 + 0.13).r * 0.30
          + texture2D(uNoise, (q + eps.xy) * uWaves * vec2(1.45, 1.75) + run * 1.55 + 0.37).g * 0.15;
        float nZ = texture2D(uNoise, (q + eps.yx) * uWaves + run).r * 0.55
          + texture2D(uNoise, (q + eps.yx) * vec2(0.44, 0.58) + run * 0.85 + 0.13).r * 0.30
          + texture2D(uNoise, (q + eps.yx) * uWaves * vec2(1.45, 1.75) + run * 1.55 + 0.37).g * 0.15;
        vec3 microN = normalize(vec3((nC - nX) * 1.35, 1.0, (nC - nZ) * 1.35));
        float wave = smoothstep(0.28, 0.72, mix(swell + cross, broad * 1.1 + swell * 0.9, still) * 0.5) - 0.5;
        vec3 eyeDir = normalize(vEye);
        float flatness = clamp(dot(eyeDir, microN) - wave * 0.15, 0.0, 1.0);
        float sky = 0.03 + pow(1.0 - flatness, 3.6) * uShine;
        // Thin bright liquid filaments where two warped swells intersect
        float ridge = smoothstep(0.84, 1.0, 1.0 - abs(swell - cross) * 2.4);
        sky += (1.0 - still) * (1.0 - falling) * ridge * (0.018 + fine * 0.016);
        float dayLum = dot(diffuse, vec3(0.3, 0.59, 0.11));
        // Clearer turquoise-emerald shallows in the pool and warmer earthy depth in canals
        vec3 poolShallow = uDeep * vec3(1.62, 1.92, 1.72) + vec3(0.018, 0.072, 0.060);
        vec3 canalShallow = uDeep * vec3(1.38, 1.42, 1.32);
        vec3 shallowTint = mix(canalShallow, poolShallow, still);
        vec3 water = mix(shallowTint, uDeep * mix(0.82, 0.75, still), pow(depth, mix(0.88, 0.80, still)));
        water *= 1.0 + wave * mix(0.24, 0.32, still) + (microRipple - 0.5) * mix(0.09, 0.13, still);
        // Sharper dual-layer underwater caustics net for both the turquoise pool and shallow flowing canals
        vec2 causQ = mix(vFlow * vec2(0.75, 1.15), vPlace.xz * 0.24, still) + warpSampleA * 0.32 + warpSampleB * 0.14;
        float causA = texture2D(uNoise, causQ + mix(vec2(0.0, run.y), vec2(uTime * 0.028, -uTime * 0.022), still)).g;
        float causB = texture2D(uNoise, causQ * 1.24 + mix(vec2(0.0, run.y * 1.24), vec2(-uTime * 0.019, uTime * 0.031), still) + 0.41).r;
        float causC = texture2D(uNoise, causQ * 1.72 + mix(vec2(0.0, run.y * 1.72), vec2(-uTime * 0.014, -uTime * 0.025), still) + 0.73).g;
        float causticNet = pow(clamp(1.0 - abs(causA - causB) * 3.4, 0.0, 1.0), 2.8)
          + pow(clamp(1.0 - abs(causB - causC) * 3.6, 0.0, 1.0), 3.1) * 0.55;
        float causticMask = mix(0.28 * (1.0 - falling), 1.0 - depth * 0.44, still);
        float caustic = smoothstep(0.42, 0.96, causticNet) * causticMask * smoothstep(0.14, 0.68, dayLum);
        vec3 causticTint = mix(uDeep * vec3(0.55, 1.05, 0.92), vec3(0.66, 0.98, 0.92), 0.52);
        water += causticTint * caustic * mix(0.32, 0.62, still);
        // Smooth meniscus darkening beside concrete walls and soft bright edge sheen in the pool
        float wallEdge = abs(vFlow.x);
        water *= mix(mix(0.36, 1.0, smoothstep(0.44, 0.18, wallEdge)), 1.0, max(still, falling));
        water = mix(water, water * 1.16 + vec3(0.03, 0.035, 0.035), falling * smoothstep(0.35, 0.85, broad * 0.6 + fine * 0.4));
        // A red sky colours what it is mirrored in, much less the mud and the depth below
        vec3 daylight = mix(vec3(dayLum), diffuse, 0.35);
        vec3 halfVec = normalize(eyeDir + normalize(vec3(0.45, 0.72, 0.52)));
        vec3 rippleN = normalize(microN + vec3((microRipple - 0.5) * 0.26, 0.0, (fine - 0.5) * 0.26));
        float crest = smoothstep(0.50, 0.86, nC);
        float glintBroad = pow(max(dot(microN, halfVec), 0.0), 22.0) * crest;
        float glintSharp = pow(max(dot(rippleN, halfVec), 0.0), 54.0) * smoothstep(0.46, 0.84, nC);
        float glint = (glintBroad * 0.06 + glintSharp * 0.16) * smoothstep(0.28, 0.8, dayLum) * (0.35 + uShine * 1.45);
        float edgeGlow = mix((1.0 - still) * (1.0 - falling) * smoothstep(0.28, 0.42, wallEdge) * 0.06, still * (1.0 - depth) * 0.08, still);
        diffuseColor.rgb = mix(water * daylight, diffuse, clamp(sky + edgeGlow, 0.0, 0.92)) + diffuse * glint;
        // Two-scale lacy foam: broad clumps broken up by crisp fine webbing instead of cloudy patches
        float wallFoam = (1.0 - still) * (1.0 - falling) * smoothstep(0.34, 0.43, wallEdge) * 0.22 * smoothstep(0.45, 0.78, fine);
        float foamMask = (foam + wallFoam) * mix(0.84, 0.96, max(still, falling));
        float foamBroad = smoothstep(0.36, 0.78, broad * 0.7 + swell * 0.3);
        float foamLace = smoothstep(0.34, 0.82, fine * 0.68 + microRipple * 0.32);
        float foamField = foamBroad * (0.62 + 0.55 * foamLace) + foamLace * 0.22;
        float white = smoothstep(0.98 - foamMask * 0.9, 1.16 - foamMask * 0.9, foamField);
        float frothDetail = 0.86 + 0.22 * foamLace;
        vec3 foamCol = (diffuse * 1.04 + 0.045) * frothDetail;
        diffuseColor.rgb = mix(diffuseColor.rgb, foamCol, white * step(0.01, foam + wallFoam));`,
      );
  };
  return material;
}

export interface SculptedSurfaceOptions {
  /** World Y height where rock or concrete stays wet. */
  wetLevel?: number;
  /** Capillary dampness height above `wetLevel`. */
  wetBand?: number;
  /** Specular sheen strength on wet surfaces. */
  wetSheen?: number;
  /** World-space scale for procedural rock/concrete micro-bump. */
  bumpScale?: number;
  /** Micro-bump and crevice contrast strength. */
  bumpStrength?: number;
  /** Baked ambient occlusion strength in crevices, base contact and overhangs. */
  aoStrength?: number;
  /** World Y height where ground/pool contact AO starts fading upward. */
  aoBaseY?: number;
  /** Enables animated water-reflected caustics dancing along wet rock and walls. */
  causticStrength?: number;
  /** Optional splash sphere `[x, y, z, radius]` (e.g. waterfall foot). */
  splashZone?: readonly [number, number, number, number];
  /** Sky/horizon colour for wet Fresnel glint. */
  horizon?: THREE.Color;
  /** Shared clock uniform driving projected water caustics when `causticStrength > 0`. */
  time?: { value: number };
}

/**
 * Lightweight HD surface shader for wet volcanic rock and damp canal concrete:
 * procedural world-space micro-bump normals, crevice/moss contrast and wetness specular sheen,
 * without adding triangles or draw calls.
 */
export function makeSculptedSurfaceMaterial(
  look: THREE.MeshLambertMaterialParameters,
  options: SculptedSurfaceOptions = {},
): THREE.MeshLambertMaterial {
  const {
    wetLevel = 0.4,
    wetBand = 1.35,
    wetSheen = 0.42,
    bumpScale = 3.2,
    bumpStrength = 0.28,
    aoStrength = 0.55,
    aoBaseY = wetLevel,
    causticStrength = 0,
    splashZone = [0, -999, 0, 0],
    horizon,
    time,
  } = options;
  const material = new THREE.MeshLambertMaterial(look);
  const skyColor = horizon ? horizon.clone() : new THREE.Color('#bcd8ea');
  material.userData.skyColor = skyColor;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uWetLevel: { value: wetLevel },
      uWetBand: { value: wetBand },
      uWetSheen: { value: wetSheen },
      uBumpScale: { value: bumpScale },
      uBumpStrength: { value: bumpStrength },
      uAoStrength: { value: aoStrength },
      uAoBaseY: { value: aoBaseY },
      uCausticStrength: { value: causticStrength },
      uTime: time ?? { value: 0 },
      uSplashZone: { value: new THREE.Vector4(...splashZone) },
      uSkyColor: { value: skyColor },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSculptWorldPos;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 sculptWp = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          sculptWp = instanceMatrix * sculptWp;
        #endif
        vSculptWorldPos = (modelMatrix * sculptWp).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vSculptWorldPos;
        uniform float uWetLevel, uWetBand, uWetSheen, uBumpScale, uBumpStrength, uAoStrength, uAoBaseY, uCausticStrength, uTime;
        uniform vec4 uSplashZone;
        uniform vec3 uSkyColor;
        float sculptHash(vec3 p) {
          p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.23));
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }
        float sculptNoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(sculptHash(i), sculptHash(i + vec3(1.0, 0.0, 0.0)), f.x),
                mix(sculptHash(i + vec3(0.0, 1.0, 0.0)), sculptHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
            mix(mix(sculptHash(i + vec3(0.0, 0.0, 1.0)), sculptHash(i + vec3(1.0, 0.0, 1.0)), f.x),
                mix(sculptHash(i + vec3(0.0, 1.0, 1.0)), sculptHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
            f.z
          );
        }
        float sculptFbm(vec3 p) {
          return sculptNoise(p) * 0.56 + sculptNoise(p * 2.15 + 7.3) * 0.29 + sculptNoise(p * 4.4 + 2.1) * 0.15;
        }`,
      )
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
        vec3 sp = vSculptWorldPos * uBumpScale;
        float bC = sculptFbm(sp);
        float bX = sculptFbm(sp + vec3(0.09, 0.0, 0.0));
        float bY = sculptFbm(sp + vec3(0.0, 0.09, 0.0));
        float bZ = sculptFbm(sp + vec3(0.0, 0.0, 0.09));
        float microGrain = sculptNoise(sp * 3.8 + vec3(11.4, 3.7, 6.2));
        float mossPatch = sculptNoise(sp * 1.45 + vec3(-4.2, 8.1, 2.9));
        float crackA = abs(sculptNoise(sp * 1.9 + vec3(2.3, -1.7, 4.1)) - 0.5) * 2.0;
        float crackB = abs(sculptNoise(sp * 3.3 + vec3(-3.1, 4.4, -1.8)) - 0.5) * 2.0;
        float ridgeCrack = clamp((1.0 - smoothstep(0.0, 0.16, crackA)) * 0.75 + (1.0 - smoothstep(0.0, 0.13, crackB)) * 0.45, 0.0, 1.0);
        float pore = smoothstep(0.76, 0.95, sculptNoise(sp * 6.4 + vec3(-5.1, 2.7, 8.3)));
        float wetH = 1.0 - smoothstep(uWetLevel - 0.15, uWetLevel + uWetBand, vSculptWorldPos.y);
        float splashD = length((vSculptWorldPos - uSplashZone.xyz) * vec3(1.0, 0.45, 1.0));
        float wetS = step(0.001, uSplashZone.w)
          * (1.0 - smoothstep(uSplashZone.w * 0.35, max(uSplashZone.w, 0.01), splashD))
          * smoothstep(-0.6, 0.4, vSculptWorldPos.y - uSplashZone.y);
        float wetness = clamp(max(wetH, wetS * 0.92), 0.0, 1.0);
        vec3 gradWorld = vec3(bC - bX, bC - bY, bC - bZ) * (1.9 * uBumpStrength * (1.0 - wetness * 0.3));
        gradWorld += ((microGrain - 0.5) * 0.22 - ridgeCrack * 0.26 - pore * 0.14) * uBumpStrength * vec3(0.72, 0.52, 0.72);
        vec3 gradView = (viewMatrix * vec4(gradWorld, 0.0)).xyz;
        normal = normalize(normal + gradView);
        // Natural mineral speckling, sharp micro-cracks, pores and crevice contrast
        float crevice = smoothstep(0.26, 0.70, bC);
        float speckle = mix(0.91, 1.10, microGrain);
        diffuseColor.rgb *= mix(1.0 - 0.22 * uBumpStrength, 1.0 + 0.17 * uBumpStrength, crevice) * speckle;
        diffuseColor.rgb *= 1.0 - ridgeCrack * 0.24 * uBumpStrength - pore * 0.14 * uBumpStrength;
        float mossBlend = smoothstep(0.42, 0.78, mossPatch) * (0.28 + wetness * 0.34);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.84, 0.95, 0.80), mossBlend * uBumpStrength);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.58, 0.63, 0.60), wetness * 0.54);
        // Lightweight multi-scale Ambient Occlusion (crevices, micro-cracks, contact base, overhangs)
        float baseAo = mix(0.52, 1.0, smoothstep(uAoBaseY - 0.55, uAoBaseY + 1.35, vSculptWorldPos.y));
        vec3 nWorldAo = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        float hemiAo = mix(0.58, 1.0, clamp(nWorldAo.y * 0.5 + 0.5, 0.0, 1.0));
        float creviceAo = clamp(mix(0.48, 1.0, crevice) * (1.0 - ridgeCrack * 0.52) * (1.0 - pore * 0.24), 0.38, 1.0);
        float sculptAo = mix(1.0, clamp(creviceAo * mix(1.0, baseAo, 0.55) * mix(1.0, hemiAo, 0.42), 0.34, 1.0), uAoStrength);
        diffuseColor.rgb *= sculptAo;
        diffuseColor.rgb += 0.016;`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        vec3 sV = normalize(vViewPosition);
        vec3 sunV = normalize((viewMatrix * vec4(0.45, 0.72, 0.52, 0.0)).xyz);
        vec3 sH = normalize(sV + sunV);
        float wetGloss = 1.0 - ridgeCrack * 0.42;
        float wetSpec = (pow(max(dot(normal, sH), 0.0), 46.0) * 1.0 + pow(max(dot(normal, sH), 0.0), 12.0) * 0.32) * wetness * uWetSheen * wetGloss * mix(0.45, 1.0, sculptAo);
        float wetFresnel = pow(1.0 - clamp(dot(normal, sV), 0.0, 1.0), 2.6) * wetness * uWetSheen * 0.64 * wetGloss;
        vec3 lightEnergy = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
        reflectedLight.indirectDiffuse *= mix(1.0, sculptAo, 0.55);
        // Projected dual-wave water caustics dancing on wet cliff faces, boulders and canal walls
        vec3 causticGlow = vec3(0.0);
        if (uCausticStrength > 0.001) {
          vec2 cUv = (vSculptWorldPos.xz + vSculptWorldPos.y * 0.42) * 0.58;
          vec2 cWarp = vec2(
            sculptNoise(vec3(cUv * 1.15, uTime * 0.28)),
            sculptNoise(vec3(cUv * 1.15 + vec2(4.7, -3.1), uTime * 0.24))
          ) - 0.5;
          vec2 cq = cUv + cWarp * 0.55;
          float c1 = abs(sin((cq.x + cq.y * 0.72) * 3.14 + uTime * 1.15));
          float c2 = abs(sin((cq.x * 0.68 - cq.y) * 3.65 - uTime * 0.92 + 1.4));
          float c3 = abs(sin((cq.x * 0.35 + cq.y * 1.12) * 4.2 + uTime * 0.78 + 2.7));
          float cRidge = pow(1.0 - min(c1, min(c2, c3)), 4.6);
          float cBand = (1.0 - smoothstep(uWetLevel - 0.25, uWetLevel + 1.85, vSculptWorldPos.y)) * (0.35 + 0.65 * wetness);
          float cUp = smoothstep(-0.35, 0.55, nWorldAo.y);
          float cLit = clamp(dot(lightEnergy, vec3(0.333)) * 1.35, 0.08, 1.3);
          causticGlow = mix(vec3(0.45, 0.94, 0.92), uSkyColor, 0.32) * cRidge * cBand * (0.55 + 0.45 * cUp) * uCausticStrength * cLit;
        }
        totalEmissiveRadiance += causticGlow + (uSkyColor * wetFresnel + vec3(1.0, 0.98, 0.94) * wetSpec)
          * clamp(dot(lightEnergy, vec3(0.333)) * 1.55, 0.08, 1.45);`,
      );
  };
  return material;
}
