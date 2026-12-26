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

/** Noise that repeats without a seam: broad in red, fine in green. */
export function makeNoiseTexture(): THREE.DataTexture {
  const size = 128;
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
      data[at] = 255 * (tile(x, y, 8, 1) * 0.5 + tile(x, y, 16, 2) * 0.3 + tile(x, y, 32, 5) * 0.2);
      data[at + 1] = 255 * (tile(x, y, 32, 9) * 0.6 + tile(x, y, 64, 4) * 0.4);
      data[at + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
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
        vec2 q = mix(vFlow * vec2(mix(0.7, 0.9, falling), mix(1.5, 0.12, falling)), vPlace.xz * 0.16, still);
        vec2 run = mix(vec2(0.0, uTime * mix(0.11, 0.13, falling)), vec2(uTime * 0.018, -uTime * 0.03), still);
        float broad = texture2D(uNoise, q * uWaves - run).r;
        float fine = texture2D(uNoise, q * uWaves * 1.7 - run * 1.6 + 0.37).g;
        float swell = texture2D(uNoise, q * vec2(0.5, 0.42) - run * 0.9 + 0.13).r;
        float cross = texture2D(uNoise, vec2(-q.x, q.y) * vec2(0.62, 0.5) - run * 1.25 + 0.61).r;
        float wave = smoothstep(0.32, 0.68, mix(swell + cross, broad + fine, still) * 0.5) - 0.5;
        float flatness = clamp(normalize(vEye).y - wave * 0.2, 0.0, 1.0);
        float sky = 0.03 + pow(1.0 - flatness, 3.6) * uShine;
        // thin bright lines where two swells meet
        sky += (1.0 - still) * (1.0 - falling) * smoothstep(0.84, 1.0, 1.0 - abs(swell - cross) * 2.2) * 0.022;
        vec3 water = mix(uDeep * 1.35 + 0.02, uDeep, depth) * (1.0 + wave * mix(0.35, 0.5, still));
        // the walls keep the light off the edges
        water *= mix(mix(0.4, 1.0, smoothstep(0.4, 0.25, abs(vFlow.x))), 1.0, max(still, falling));
        // A red sky colours what it is mirrored in, much less the mud and the depth below
        vec3 daylight = mix(vec3(dot(diffuse, vec3(0.3, 0.59, 0.11))), diffuse, 0.35);
        diffuseColor.rgb = mix(water * daylight, diffuse, sky);
        float white = smoothstep(1.0 - foam, 1.25 - foam, fine * 0.65 + broad * 0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * 1.05 + 0.04, white * step(0.01, foam));`,
      );
  };
  return material;
}
