import * as THREE from 'three';
import {
  PADDY_SLOPE,
  makeBananaClumpGeometry,
  makeMatte,
  paddySlopeStart,
  samplePaddySlopeY,
  seedRand,
  type TerraceWorldMood,
} from './terrace-world';

/**
 * The valley between the café's own paddies and the mountains: rice terraces that step down from
 * the last paddy and climb the rise across the valley, with bananas on the bunds.
 *
 * Visitors only ever see it from the café's side, so faces that point away from there are left out.
 */

const { clamp, lerp, smoothstep } = THREE.MathUtils;

type Point = readonly [x: number, y: number, z: number];

export interface Slope {
  /** Edge towards the café and edge towards the mountains, at a distance `x` from the middle. */
  from: (x: number) => number;
  to: (x: number) => number;
  halfWidth: number;
  /** Height of the first terrace, and from each terrace to the next. Down is negative. */
  start: number;
  step: number;
  /** The lie of the land that the terraces follow. */
  land: (x: number, z: number) => number;
  /** Narrowest and widest field on a terrace. */
  field: readonly [min: number, max: number];
  /** Length of the straight pieces that make up a curved edge. */
  segment: number;
  bund: { width: number; height: number };
  /** A card shows a short row of rice; `gap` is the distance between rows. */
  rice: { width: number; height: number; gap: number };
  seed: number;
}

export const NEAR_SLOPE: Slope = {
  from: paddySlopeStart,
  to: () => PADDY_SLOPE.to,
  halfWidth: 17.8,
  start: -3.9,
  step: -0.45,
  land: samplePaddySlopeY,
  field: [4.5, 9],
  segment: 1.3,
  bund: { width: 0.34, height: 0.13 },
  rice: { width: 1.5, height: 0.76, gap: 0.82 },
  seed: 4711,
};

/** The rise across the valley. Its ends sink into the forest hills on both sides. */
function sampleFarSlopeY(x: number, z: number): number {
  const side = Math.abs(x);
  return (
    -9.3 +
    (-49 - z) * 0.082 +
    Math.min(side, 36) ** 2 * 0.0007 -
    smoothstep(side, 36, 56) * 2.6 +
    Math.sin(x * 0.085 + z * 0.05 + 0.8) * 0.32 +
    Math.sin(x * 0.19 - z * 0.07 + 2.4) * 0.15
  );
}

export const FAR_SLOPE: Slope = {
  from: () => -48,
  to: (x) => -78 + Math.sin(x * 0.11) * 1.4,
  halfWidth: 56,
  start: -9.3,
  step: 0.36,
  land: sampleFarSlopeY,
  field: [7, 15],
  segment: 2.2,
  bund: { width: 0.6, height: 0.2 },
  rice: { width: 2.6, height: 0.62, gap: 1.35 },
  seed: 815,
};

const COLUMN = 0.7;
const STRIDES = 160;

export interface Terraces {
  slope: Slope;
  count: number;
  /** How far back terrace `k` begins: the contour line of the land at its height. */
  line: (k: number, x: number) => number;
  /** Height of the terrace at a place, or null beside the terraces. */
  heightAt: (x: number, z: number) => number | null;
}

/**
 * Finds the contour lines of a slope. Walking away from the café, a terrace never begins before
 * the one in front of it, whatever small hollows the land has.
 */
export function traceTerraces(slope: Slope): Terraces {
  const { from, to, halfWidth, start, step, land } = slope;
  const columns = Math.ceil((halfWidth * 2) / COLUMN);
  const starts: number[][] = [];
  for (let c = 0; c <= columns; c++) {
    const x = lerp(-halfWidth, halfWidth, c / columns);
    const own: number[] = [];
    let passed = -Infinity;
    for (let i = 0; i <= STRIDES; i++) {
      const z = lerp(from(x), to(x), i / STRIDES);
      passed = Math.max(passed, (land(x, z) - start) / step);
      while (own.length <= passed) own.push(z);
    }
    starts.push(own);
  }

  const count = Math.max(...starts.map((own) => own.length));
  const line = (k: number, x: number) => {
    const at = clamp(((x + halfWidth) / (halfWidth * 2)) * columns, 0, columns);
    const left = Math.min(columns - 1, Math.floor(at));
    const begins = (c: number) => starts[c][k] ?? to(lerp(-halfWidth, halfWidth, c / columns));
    return lerp(begins(left), begins(left + 1), at - left);
  };
  const heightAt = (x: number, z: number) => {
    if (Math.abs(x) > halfWidth || z > from(x) || z < to(x)) return null;
    for (let k = count - 1; k >= 0; k--) if (z <= line(k, x)) return start + k * step;
    return null;
  };
  return { slope, count, line, heightAt };
}

/** Collects faces into one mesh. Corners go round counterclockwise as the visitor sees them. */
function makeSheet() {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();

  return {
    quad(corners: readonly [Point, Point, Point, Point], tint: THREE.Color) {
      const [p, q, , s] = corners;
      a.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      b.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]);
      a.cross(b).normalize();
      // The sides are overgrown, and grass catches the light from above. Bare walls would be black lines at noon.
      a.y += 0.45;
      a.normalize();
      const first = positions.length / 3;
      for (const [x, y, z] of corners) {
        positions.push(x, y, z);
        normals.push(a.x, a.y, a.z);
        colors.push(tint.r, tint.g, tint.b);
        // The same scale as on the hills around, and running on down the side of a terrace
        uvs.push((x + 80) / 160, (54 - z + y * 2) / 120);
      }
      index.push(first, first + 1, first + 2, first, first + 2, first + 3);
    },
    geometry() {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geometry.setIndex(index);
      return geometry;
    },
  };
}
type Sheet = ReturnType<typeof makeSheet>;

interface RiceCard {
  x: number;
  y: number;
  z: number;
  turn: number;
  width: number;
  height: number;
  tint: THREE.Color;
}

const color = (hex: string) => new THREE.Color(hex);
const BUND = color('#d8d596');
const BANK = color('#6b8549');
const FOREST_FLOOR = color('#2f4a2c');
/** What the farmers have on a field, from just flooded to ready for the harvest. */
const CROPS = [
  { share: 0.2, water: true, soil: color('#ffffff'), rice: color('#a5cf62'), ripe: color('#c4e67c'), tall: 0.42, dense: 0.25 },
  { share: 0.25, water: true, soil: color('#ffffff'), rice: color('#a2d556'), ripe: color('#c8ec70'), tall: 0.7, dense: 0.7 },
  { share: 0.37, water: false, soil: color('#6f8d42'), rice: color('#4d8f36'), ripe: color('#74ac44'), tall: 1, dense: 1 },
  { share: 0.18, water: false, soil: color('#cdb562'), rice: color('#d8bd48'), ripe: color('#f2d668'), tall: 1, dense: 1 },
];
const GROWN = CROPS[2];

/** Lays the fields of a slope: soil and bunds into `land`, flooded fields into `water`, rice into `cards`. */
function layTerraces(terraces: Terraces, plants: number, land: Sheet, water: Sheet, cards: RiceCard[]) {
  const { slope, count, line } = terraces;
  const { halfWidth, start, step, segment, bund, rice } = slope;
  // The fields stay the same on a device that gets less rice
  const [rand, sow] = [seedRand(slope.seed), seedRand(slope.seed + 1)];
  const between = (min: number, max: number, from = rand) => min + from() * (max - min);
  const climbs = step > 0;
  const tint = new THREE.Color();

  for (let k = 0; k < count; k++) {
    const y = start + k * step;
    const top = y + bund.height;

    if (climbs) {
      // The side of the terrace, which faces the café
      // The first one runs out into the forest floor
      const foot = k === 0 ? y - 2.6 : y - step - 0.05;
      const slant = k === 0 ? 4 : 0.12;
      const pieces = Math.ceil((halfWidth * 2) / segment);
      for (let i = 0; i < pieces; i++) {
        const x0 = lerp(-halfWidth, halfWidth, i / pieces);
        const x1 = lerp(-halfWidth, halfWidth, (i + 1) / pieces);
        const z0 = line(k, x0);
        const z1 = line(k, x1);
        // No room left for this terrace between the one in front of it and the trees
        if (z0 - slope.to(x0) < 0.05 && z1 - slope.to(x1) < 0.05) continue;
        tint.copy(k === 0 ? FOREST_FLOOR : BANK).multiplyScalar(between(0.82, 1.12));
        land.quad([[x0, foot, z0 + slant], [x1, foot, z1 + slant], [x1, top, z1], [x0, top, z0]], tint);
      }
    }

    // Where one field ends and the next begins
    const borders = [{ x: -halfWidth, slant: 0 }];
    for (let x = -halfWidth + between(1, slope.field[1]); x < halfWidth - slope.field[0]; x += between(...slope.field)) {
      borders.push({ x, slant: between(-0.7, 0.7) });
    }
    borders.push({ x: halfWidth, slant: 0 });
    const bend = (at: number, x: number) => Math.abs(line(at, x + 1) - line(at, x - 1)) / 2;
    /** Front and back of a border. Where the terrace is narrow or bends steeply, a slanted one would cross its edges. */
    const across = (x: number, slant: number): [front: number, back: number] => {
      const steep = smoothstep(Math.max(bend(k, x), bend(k + 1, x)), 0.3, 1);
      const wide = smoothstep(line(k, x) - line(k + 1, x), bund.width, bund.width + 1);
      const kept = slant * wide * (1 - steep);
      return [x - kept, x + kept];
    };

    const edges = (front: number, back: number): [zFront: number, zBack: number] => {
      const zFront = line(k, front);
      const zBack = line(k + 1, back);
      const [zf, zb] = climbs ? [zFront - bund.width, zBack] : [zFront, zBack + bund.width];
      return [zf, Math.min(zf, zb)];
    };

    for (let f = 0; f + 1 < borders.length; f++) {
      const [left, right] = [borders[f], borders[f + 1]];
      let pick = rand();
      const outer = f === 0 || f + 2 === borders.length;
      const crop = outer ? GROWN : (CROPS.find(({ share }) => (pick -= share) < 0) ?? GROWN);
      const soil = tint.copy(crop.soil).multiplyScalar(crop.water ? 1 : between(0.9, 1.08)).clone();
      const pieces = Math.max(1, Math.ceil((right.x - left.x) / segment));
      const piece = (i: number) => across(lerp(left.x, right.x, i / pieces), lerp(left.slant, right.slant, i / pieces));

      for (let i = 0; i < pieces; i++) {
        const [f0, b0] = piece(i);
        const [f1, b1] = piece(i + 1);
        const [zf0, zb0] = edges(f0, b0);
        const [zf1, zb1] = edges(f1, b1);
        if (zf0 - zb0 < 0.05 && zf1 - zb1 < 0.05) continue;
        const level = crop.water ? y - 0.02 : y;
        (crop.water ? water : land).quad([[f0, level, zf0], [f1, level, zf1], [b1, level, zb1], [b0, level, zb0]], soil);

        tint.copy(BUND).multiplyScalar(between(0.86, 1.08));
        // Where the terraces run out into the hill at the side, their edges all follow the same steep line
        if (Math.abs(zb1 - zb0) > (b1 - b0) * 2.5) continue;
        if (climbs) {
          land.quad([[f0, top, zf0 + bund.width], [f1, top, zf1 + bund.width], [f1, top, zf1], [f0, top, zf0]], tint);
        } else {
          land.quad([[b0, top, zb0], [b1, top, zb1], [b1, top, zb1 - bund.width], [b0, top, zb0 - bund.width]], tint);
          tint.copy(BANK).multiplyScalar(between(0.9, 1.1));
          land.quad([[b0, y - 0.05, zb0], [b1, y - 0.05, zb1], [b1, top, zb1], [b0, top, zb0]], tint);
        }
      }

      if (f > 0) {
        const [front, back] = piece(0);
        const [zf, zb] = edges(front, back);
        if (zf - zb > 0.4) {
          const half = bund.width * 0.42;
          tint.copy(BUND).multiplyScalar(between(0.86, 1.05));
          land.quad([[front - half, top, zf], [front + half, top, zf], [back + half, top, zb], [back - half, top, zb]], tint);
          tint.copy(BANK);
          land.quad([[front + half, y - 0.05, zf], [back + half, y - 0.05, zb], [back + half, top, zb], [front + half, top, zf]], tint);
          land.quad([[back - half, y - 0.05, zb], [front - half, y - 0.05, zf], [front - half, top, zf], [back - half, top, zb]], tint);
        }
      }

      const middle = (left.x + right.x) / 2;
      const [zf, zb] = edges(middle, middle);
      const rows = Math.max(1, Math.round((zf - zb) / rice.gap));
      const spacing = (rice.width * 0.84) / crop.dense;
      for (let row = 0; row < rows; row++) {
        for (let x = left.x + spacing * between(0.4, 0.7, sow); x < right.x - rice.width * 0.3; x += spacing) {
          if (sow() > plants) continue;
          const back = (row + 0.5) / rows;
          const [z0, z1] = edges(x, x);
          const depth = z0 - z1;
          if (depth < rice.gap * 0.45) continue;
          const lean = (line(k, x + 1) - line(k, x - 1)) / 2;
          cards.push({
            x: x + between(-0.12, 0.12, sow) * rice.width,
            y,
            z: z0 - depth * back + between(-0.12, 0.12, sow) * rice.gap,
            turn: -Math.atan(lean) + between(-0.22, 0.22, sow),
            width: rice.width * between(0.92, 1.12, sow),
            height: rice.height * crop.tall * between(0.86, 1.16, sow),
            tint: crop.rice.clone().lerp(crop.ripe, sow()).multiplyScalar(between(0.9, 1.06, sow)),
          });
        }
      }
    }
  }
}

/** A short row of rice, drawn once and planted everywhere. */
function makeRiceRowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const rand = seedRand(77);
    const blades = Array.from({ length: 118 }, (_, i) => ({ near: i / 118, x: 8 + rand() * 240, lean: (rand() - 0.5) * 58 }));
    for (const { near, x, lean } of blades) {
      const height = 122 - near * 52 - rand() * 18;
      const width = 2.6 + rand() * 2.2;
      const shade = ctx.createLinearGradient(0, 128, 0, 128 - height);
      const light = 0.66 + near * 0.34;
      shade.addColorStop(0, `rgb(${70 * light}, ${84 * light}, ${52 * light})`);
      shade.addColorStop(0.45, `rgb(${150 * light}, ${164 * light}, ${122 * light})`);
      shade.addColorStop(1, `rgb(${246 * light}, ${250 * light}, ${222 * light})`);
      ctx.fillStyle = shade;
      const tipX = x + lean;
      const tipY = 128 - height;
      ctx.beginPath();
      ctx.moveTo(x - width, 128);
      ctx.quadraticCurveTo(x - width * 0.4 + lean * 0.12, 128 - height * 0.62, tipX, tipY);
      ctx.quadraticCurveTo(x + width * 1.3 + lean * 0.2, 128 - height * 0.52, x + width, 128);
      ctx.closePath();
      ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** The edge of the forest above the last terrace, with coconut palms that stick out of it. */
function makeForestEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const rand = seedRand(909);
    const around = (x: number, draw: (at: number) => void) => [x - 1024, x, x + 1024].forEach(draw);
    const crown = (x: number, y: number, r: number, tone: number) => {
      const leaves = Array.from({ length: 26 }, () => {
        const angle = rand() * Math.PI * 2;
        const away = Math.sqrt(rand()) * r;
        return { dx: Math.cos(angle) * away, dy: Math.sin(angle) * away * 0.72, size: r * (0.16 + rand() * 0.2) };
      }).sort((a, b) => b.dy - a.dy);
      around(x, (at) => {
        if (at < -r * 2 || at > 1024 + r * 2) return;
        for (const { dx, dy, size } of leaves) {
          const l = tone * (0.78 - (dy / r) * 0.42);
          ctx.fillStyle = `rgb(${58 * l}, ${88 * l}, ${50 * l})`;
          ctx.beginPath();
          ctx.ellipse(at + dx, y + dy, size * 1.25, size * 0.85, dx * 0.05, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };
    const palm = (x: number, height: number, lean: number) =>
      around(x, (at) => {
        const [tx, ty] = [at + lean, 128 - height];
        ctx.strokeStyle = 'rgb(62, 58, 44)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(at, 128);
        ctx.quadraticCurveTo(at + lean * 0.2, 128 - height * 0.6, tx, ty);
        ctx.stroke();
        ctx.strokeStyle = 'rgb(56, 86, 46)';
        ctx.lineWidth = 1.9;
        for (let i = 0; i < 13; i++) {
          // All around except straight down, each leaf bent by its own weight
          const angle = Math.PI * (0.72 + (i / 12) * 1.56);
          const reach = 13 + ((i * 7) % 5) * 1.6;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.quadraticCurveTo(
            tx + Math.cos(angle) * reach * 0.7,
            ty + Math.sin(angle) * reach * 0.8 - 2,
            tx + Math.cos(angle) * reach * 1.15,
            ty + Math.sin(angle) * reach * 0.62 + 5,
          );
          ctx.stroke();
        }
      });

    for (let x = 20; x < 1010; x += 34 + rand() * 96) palm(x, 80 + rand() * 30, (rand() - 0.5) * 26);
    for (let row = 0; row < 3; row++) {
      for (let x = 0; x < 1024; x += 16 + rand() * 34) {
        crown(x, 74 + row * 17 - rand() * 26, 15 + rand() * 19, 0.72 + row * 0.12 + rand() * 0.26);
      }
    }
    ctx.fillStyle = 'rgb(38, 58, 33)';
    ctx.fillRect(0, 112, 1024, 16);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

/**
 * The haze thins out across the valley, because the hills behind it are drawn without any: rice
 * that is paler than the forest behind it would look like a cut-out.
 */
function thinHaze<T extends THREE.Material>(material: T, extra?: (shader: THREE.WebGLProgramParametersWithUniforms) => void): T {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.vertexShader = shader.vertexShader.replace(
      '#include <fog_vertex>',
      `#include <fog_vertex>
       vFogDepth *= mix(1.0, 0.5, smoothstep(34.0, 62.0, vFogDepth));`,
    );
    extra?.(shader);
  };
  material.customProgramCacheKey = () => `${before.toString()}|haze|${extra?.toString() ?? ''}`;
  return material;
}

/** Pictures cut out of a transparent sheet turn dark from a distance, where the gaps are averaged in. */
const WHOLE_CUTOUT = `#include <map_fragment>
  diffuseColor.rgb /= max(diffuseColor.a, 0.3);`;

/** Places on the bunds: distance to the side, distance to the back, size. */
const BANANAS: ReadonlyArray<readonly [x: number, z: number, size: number]> = [
  [-12.2, -21.6, 1.3],
  [-9.9, -23.2, 1.02],
  [9.2, -21.4, 1.22],
  [11.9, -24.4, 1.38],
  [-11.8, -31.5, 1.35],
  [2.2, -33.5, 1.2],
  [-23.6, -53.4, 1.5],
  [-20.4, -55, 1.25],
  [13.4, -57.5, 1.4],
  [30.5, -60.5, 1.5],
  [33.8, -62.4, 1.3],
  [-7.6, -65.5, 1.4],
  [19.5, -71, 1.45],
  [-33, -68.5, 1.5],
];

export interface RiceValleyHandle {
  group: THREE.Group;
  update: (elapsed: number, dt: number, mood: Pick<TerraceWorldMood, 'horizon'>, reducedMotion: boolean) => void;
  dispose: () => void;
}

const flooded = (horizon: THREE.Color, into: THREE.Color) => into.copy(horizon).lerp(color('#5f7f78'), 0.24);

/** `hillside` is the grass of the hills around. `plants` thins out the rice for a weaker device. */
export function buildRiceValley(hillside: THREE.Texture, horizon: THREE.Color, plants = 1): RiceValleyHandle {
  const group = new THREE.Group();
  group.name = 'rice-valley';
  const owned: Array<{ dispose: () => void }> = [];
  const own = <T extends { dispose: () => void }>(thing: T): T => {
    owned.push(thing);
    return thing;
  };

  const landMat = own(thinHaze(makeMatte({ map: hillside, vertexColors: true })));
  const waterMat = own(
    thinHaze(new THREE.MeshBasicMaterial({ color: flooded(horizon, new THREE.Color()) }), (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vToEye;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvToEye = cameraPosition - (modelMatrix * vec4(transformed, 1.0)).xyz;');
      // Looking down into it shows the mud, looking across it shows the sky
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vToEye;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           diffuseColor.rgb *= mix(vec3(0.13, 0.16, 0.1), vec3(1.0), pow(1.0 - normalize(vToEye).y, 3.0));`,
        );
    }),
  );

  const wind = { uTime: { value: 0 }, uSway: { value: 0 } };
  const riceTexture = own(makeRiceRowTexture());
  const riceMat = own(
    thinHaze(makeMatte({ map: riceTexture, alphaTest: 0.36 }), (shader) => {
      Object.assign(shader.uniforms, wind);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uSway;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           float gust = instanceMatrix[3][0] * 0.42 + instanceMatrix[3][2] * 0.5;
           transformed.x += sin(uTime * 1.3 + gust) * uSway * position.y * position.y;`,
        );
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', WHOLE_CUTOUT);
    }),
  );
  // One unit wide and high, standing on the ground, and lit like the ground
  const riceGeo = own(new THREE.PlaneGeometry(1, 1, 1, 2).translate(0, 0.5, 0));
  const up = riceGeo.attributes.normal;
  for (let i = 0; i < up.count; i++) up.setXYZ(i, 0, 1, 0);

  const all = [NEAR_SLOPE, FAR_SLOPE].map(traceTerraces);
  const spot = new THREE.Object3D();
  all.forEach((terraces, i) => {
    const land = makeSheet();
    const water = makeSheet();
    const cards: RiceCard[] = [];
    layTerraces(terraces, plants, land, water, cards);

    // Before the hills, which are mostly hidden behind the terraces
    const landMesh = new THREE.Mesh(own(land.geometry()), landMat);
    landMesh.name = 'land';
    landMesh.renderOrder = 4 + i * 0.1;
    const waterMesh = new THREE.Mesh(own(water.geometry()), waterMat);
    waterMesh.name = 'water';
    waterMesh.renderOrder = 4 + i * 0.1;

    const riceMesh = own(new THREE.InstancedMesh(riceGeo, riceMat, cards.length));
    cards.forEach(({ x, y, z, turn, width, height, tint }, at) => {
      spot.position.set(x, y - 0.03, z);
      spot.rotation.set(0, turn, 0);
      spot.scale.set(width, height, 1);
      spot.updateMatrix();
      riceMesh.setMatrixAt(at, spot.matrix);
      riceMesh.setColorAt(at, tint);
    });
    riceMesh.computeBoundingSphere();
    group.add(landMesh, waterMesh, riceMesh);
  });

  const heightAt = (x: number, z: number) => {
    for (const terraces of all) {
      const height = terraces.heightAt(x, z);
      if (height !== null) return height;
    }
    return null;
  };

  const leafMat = own(thinHaze(makeMatte({ vertexColors: true, side: THREE.DoubleSide }, true)));
  const bananaMesh = own(new THREE.InstancedMesh(own(makeBananaClumpGeometry()), leafMat, BANANAS.length));
  BANANAS.forEach(([x, z, size], i) => {
    spot.position.set(x, (heightAt(x, z) ?? 0) - 0.05, z);
    spot.rotation.set(0, i * 1.9, 0);
    spot.scale.setScalar(size);
    spot.updateMatrix();
    bananaMesh.setMatrixAt(i, spot.matrix);
  });
  bananaMesh.computeBoundingSphere();
  group.add(bananaMesh);

  const forestTexture = own(makeForestEdgeTexture());
  const forestMat = own(
    thinHaze(makeMatte({ map: forestTexture, alphaTest: 0.4 }), (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', WHOLE_CUTOUT);
    }),
  );
  const forest = makeForestEdge(all[1]);
  const forestMesh = new THREE.Mesh(own(forest), forestMat);
  forestMesh.renderOrder = 4.2;
  group.add(forestMesh);

  const reflected = new THREE.Color();
  return {
    group,
    update(elapsed, dt, mood, reducedMotion) {
      wind.uTime.value = elapsed;
      wind.uSway.value = reducedMotion ? 0 : 0.09;
      waterMat.color.lerp(flooded(mood.horizon, reflected), reducedMotion ? 1 : 1 - Math.exp(-3.2 * Math.min(dt, 0.1)));
    },
    dispose() {
      owned.forEach((thing) => thing.dispose());
    },
  };
}

/**
 * Trees along the top of the far slope, lower towards the hills on both sides. They stand in front
 * of terraces that have no room left to begin.
 */
function makeForestEdge({ slope }: Terraces): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  const pieces = 44;
  for (let i = 0; i <= pieces; i++) {
    const x = lerp(-slope.halfWidth, slope.halfWidth, i / pieces);
    const z = slope.to(x) + 1.6;
    const foot = slope.land(x, z) - 0.6;
    const height = 3.1 * (1 - smoothstep(Math.abs(x), 40, slope.halfWidth) * 0.8);
    positions.push(x, foot, z, x, foot + height, z);
    uvs.push(x / 34, 0, x / 34, 1);
    if (i < pieces) index.push(i * 2, i * 2 + 2, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(positions.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return geometry;
}
