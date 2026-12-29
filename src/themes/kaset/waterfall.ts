/** The waterfall (curug) at the end of the lane: cliff, falls, pool, moss, stones, plants and the path up to it. */
import * as THREE from 'three';
import { CURUG, CURUG_PATH, CURUG_VIEW, closestOnCurugPath, curugRimY, isAtCurug } from './curug-map';
import {
  makeMatte,
  sampleTerrainY,
  seedRand,
} from './terrace-world';
import {
  Sheet,
  fbm2,
  makeNoiseTexture,
  makeNormalMapFromTexture,
  makeSculptedSurfaceMaterial,
  makeWaterMaterial,
  noise2,
  paintTexture,
  placeAt,
  waterAt,
  type SheetPoint,
} from './water-parts';

const { clamp, lerp, smoothstep } = THREE.MathUtils;

export interface WaterfallHandle {
  group: THREE.Group;
  /** `elapsed` stays 0 for visitors who asked for less motion. */
  update: (elapsed: number, mood: { horizon: THREE.Color; sunColor?: THREE.Color }) => void;
  dispose: () => void;
}

/** Two broad falls side by side and a thin one. `angle` runs along the wall of the bowl, 0 is straight behind the pool. */
export const FALLS = [
  { angle: 0.25, width: 3.9, lip: 9.6 },
  { angle: -0.25, width: 3.2, lip: 9.2 },
  { angle: -0.72, width: 0.95, lip: 8.4 },
] as const;

/** x, z, size, how far it is lifted out of the ground, and how tall it is for its width. */
const BOULDERS: readonly [x: number, z: number, size: number, lift: number, tall: number][] = [
  [-49.8, 23.1, 2.8, -0.08, 1.1], [-57.3, 25.4, 2.3, 0.15, 1.1], [-59.4, 24.4, 3, 0.2, 1], [-54.2, 24.6, 0.9, 0, 1],
  [-52.6, 24.3, 1.1, 0, 1], [-60.4, 26.6, 2.6, 0.3, 1.1], [-55.6, 24.9, 1.2, 0, 1], [-58.7, 27.2, 1.5, -0.1, 1],
  [-51, 25.4, 1.5, -0.04, 1], [-49.2, 26.7, 2.7, 0.3, 1], [-61.4, 28.1, 2.7, 0.3, 1], [-49, 29.6, 2.4, 0.2, 1],
  [-62, 31.3, 2.6, 0.3, 1], [-55.5, 34.6, 2.3, 0.1, 1], [-51.1, 34.2, 1.7, 0.1, 1], [-60.2, 33.4, 1.9, 0.2, 1],
  [-49.6, 32.4, 2.1, 0.2, 1], [-56.6, 34.1, 1.3, 0, 1],
];
/** On top of the second boulder, looking at the falls. */
const VISITOR = { x: -57.3, y: 1.12, z: 25.4, turn: 0.3 };

const colour = (hex: string) => new THREE.Color(hex);

/** 1 where water runs down the cliff, 0 beside it. */
function inFall(angle: number): number {
  return FALLS.reduce((most, fall) => {
    const away = Math.abs(angle - fall.angle) * CURUG.rx;
    return Math.max(most, 1 - smoothstep(away, fall.width * 0.42, fall.width * 0.42 + 0.9));
  }, 0);
}

/** A point `inward` units in front of the wall of the bowl. */
function onWall(angle: number, y: number, inward: number): THREE.Vector3 {
  const r = 0.985 - inward / 9;
  return new THREE.Vector3(CURUG.x + CURUG.rx * Math.sin(angle) * r, y, CURUG.z + CURUG.rz * Math.cos(angle) * r);
}

/** The rough rock, `push` units further out than it is. Behind the falls it is hollow and smooth. */
function onCliff(angle: number, y: number, push = 0): THREE.Vector3 {
  const ledge = 0.75 * Math.abs(Math.sin(y * 0.62 + 2.6 * noise2(angle * 2.4 + 3, 1.7))) ** 3;
  const rough = 0.55 + (fbm2(angle * 4.6 + 11, y * 0.24 + 3) - 0.45) * 3.4 + ledge;
  return onWall(angle, y, lerp(rough, 0.15, inFall(angle) * 0.85) + push);
}

function cliffTopY(angle: number): number {
  const free = curugRimY(Math.abs(angle), 3.4) + 0.15 + (noise2(angle * 4 + 5, 9) - 0.5) * 1.3;
  const nearest = FALLS.reduce((a, b) => (Math.abs(angle - b.angle) < Math.abs(angle - a.angle) ? b : a));
  return lerp(free, nearest.lip - 0.1, smoothstep(inFall(angle), 0.2, 0.9));
}

function paintRock(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.fillStyle = '#adb0a6';
  ctx.fillRect(0, 0, 1024, 1024);
  // Stratified volcanic rock blocks with sunlit top lips and deep shaded undercuts
  for (let i = 0; i < 420; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const w = 24 + rand() * 136;
    const h = 14 + rand() * 54;
    const v = 114 + rand() * 98;
    ctx.fillStyle = `rgba(${v},${v + 2},${v - 7},${0.16 + rand() * 0.24})`;
    ctx.fillRect(x, y, w, h);
    if (rand() > 0.45) {
      ctx.fillStyle = `rgba(${Math.min(248, v + 42)},${Math.min(246, v + 40)},${Math.min(238, v + 28)},0.16)`;
      ctx.fillRect(x, y, w, 2 + rand() * 3);
      ctx.fillStyle = 'rgba(18,22,18,0.22)';
      ctx.fillRect(x, y + h - 3, w, 3 + rand() * 3);
    }
  }
  // Horizontal basalt bedding bands so cliff strata read crisply even from the pool
  for (let band = 0; band < 18; band++) {
    const by = rand() * 1024;
    const bh = 6 + rand() * 18;
    ctx.fillStyle = band % 2 === 0 ? `rgba(24,27,22,${0.12 + rand() * 0.14})` : `rgba(202,204,194,${0.08 + rand() * 0.1})`;
    ctx.fillRect(0, by, 1024, bh);
  }
  // Vertical wet seepage streaks and fine mineral pores
  for (let i = 0; i < 6600; i++) {
    const v = 74 + rand() * 172;
    ctx.fillStyle = `rgba(${v},${v},${v - 12},${0.14 + rand() * 0.11})`;
    ctx.fillRect(rand() * 1024, rand() * 1024, 1 + rand() * 4.5, 4 + rand() * 72);
  }
  // Fine basalt mineral grain speckles and subtle lichen flecks
  for (let i = 0; i < 6000; i++) {
    const r = rand();
    ctx.fillStyle = r > 0.92
      ? `rgba(142,162,102,${0.12 + rand() * 0.16})`
      : r > 0.48
        ? `rgba(218,220,210,${0.12 + rand() * 0.18})`
        : `rgba(22,25,20,${0.14 + rand() * 0.18})`;
    ctx.fillRect(rand() * 1024, rand() * 1024, 1 + rand() * 2.8, 1 + rand() * 2.8);
  }
  // Fine quartz / mineral veins for wet cliff highlight contrast
  for (let i = 0; i < 140; i++) {
    ctx.strokeStyle = `rgba(228,232,222,${0.12 + rand() * 0.24})`;
    ctx.lineWidth = 1 + rand() * 2;
    let x = rand() * 1024;
    let y = rand() * 1024;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (rand() - 0.5) * 44;
      y += 14 + rand() * 36;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Crisp dark rock fractures
  for (let i = 0; i < 660; i++) {
    ctx.strokeStyle = `rgba(16,19,15,${0.22 + rand() * 0.38})`;
    ctx.lineWidth = 1 + rand() * 3.4;
    let x = rand() * 1024;
    let y = rand() * 1024;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (rand() - 0.5) * 34;
      y += 16 + rand() * 44;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function buildCliff(): THREE.BufferGeometry {
  const ACROSS = 84;
  const UP = 30;
  const SPAN = 1.72;
  const rock = [colour('#525046'), colour('#3b3c34'), colour('#6d6859')];
  const moss = [colour('#4d6832'), colour('#647e39'), colour('#314924')];
  const wet = colour('#1c201b');
  const grass = colour('#263d1e');
  const sheet = new Sheet();
  // The last three rows lie back over the top, like the grass above a cliff
  sheet.skin(Array.from({ length: UP + 4 }, (_, j) => Array.from({ length: ACROSS + 1 }, (_, i): SheetPoint => {
    const angle = lerp(SPAN, -SPAN, i / ACROSS);
    const t = Math.min(1, j / UP);
    const top = cliffTopY(angle);
    const y = lerp(-1, top, t);
    const point = onCliff(angle, y);
    const back = (j - UP) / 3;
    if (back > 0) {
      point.x = CURUG.x + (point.x - CURUG.x) * (1 + back * 0.3);
      point.z = CURUG.z + (point.z - CURUG.z) * (1 + back * 0.3);
      point.y = top + 0.25 - back * 0.5;
    }
    // Keep mossy patches organic and patchy so wet volcanic strata remain visible between vines
    const mossy = clamp((fbm2(angle * 7 + 2, y * 0.42 + 8) - 0.42) * 3.0 + (t - 0.55) * 0.8, 0, 0.88) * (1 - inFall(angle) * 0.85);
    const green = moss[0].clone().lerp(moss[noise2(angle * 22, y * 1.6) > 0.5 ? 1 : 2], noise2(angle * 15 + 4, y * 1.1));
    const c = rock[0].clone()
      .lerp(rock[fbm2(angle * 9, y * 0.8) > 0.5 ? 1 : 2], fbm2(angle * 13, y) * 0.9)
      .lerp(green, mossy);
    if (j > UP - 1) c.lerp(grass, clamp((j - UP + 1) / 2, 0, 1));
    // Deepen rock ambient occlusion behind the central divider, inside cliff hollows and at pool waterline
    const cavity = clamp(Math.abs(point.y - top * 0.5) < top * 0.42 ? inFall(angle) * 0.32 : 0, 0, 0.32);
    const baseShade = lerp(0.56, 1.0, smoothstep(y, -0.4, 2.2));
    c.multiplyScalar(baseShade * (1 - cavity));
    c.lerp(wet, inFall(angle) * 0.78 + (1 - smoothstep(y, 0, 1.25)) * 0.48);
    return { x: point.x, y: point.y, z: point.z, u: (angle * CURUG.rx) / 5, v: y / 5, c };
  })), true);
  return sheet.toGeometry();
}

/** 1024x1024 (512x512 per quadrant) 2x2 botanical atlas of Indonesian rainforest cliff flora. */
function paintMoss(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.save();
  ctx.scale(2, 2);
  const leafShape = (x: number, y: number, w: number, h: number, rot: number, color: string, vein?: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.44);
    ctx.bezierCurveTo(w * 0.66, -h * 0.52, w * 0.7, h * 0.16, 0, h * 0.66);
    ctx.bezierCurveTo(-w * 0.7, h * 0.16, -w * 0.66, -h * 0.52, 0, -h * 0.44);
    ctx.fill();
    if (vein) {
      ctx.strokeStyle = vein;
      ctx.lineWidth = Math.max(0.45, w * 0.065);
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.34);
      ctx.lineTo(0, h * 0.52);
      for (let v = -1; v <= 1; v++) {
        const vy = v * h * 0.16;
        ctx.moveTo(0, vy);
        ctx.lineTo(w * 0.32, vy - h * 0.08);
        ctx.moveTo(0, vy);
        ctx.lineTo(-w * 0.32, vy - h * 0.08);
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawTwig = (x: number, y: number, angle: number, len: number, width: number, depth: number) => {
    if (len < 12 || width < 0.7) return;
    const midX = x + Math.cos(angle + (rand() - 0.5) * 0.35) * len * 0.52;
    const midY = y + Math.sin(angle + (rand() - 0.5) * 0.25) * len * 0.52;
    const endX = clamp(x + Math.cos(angle) * len, 14, 242);
    const endY = clamp(y + Math.sin(angle) * len, 14, 242);
    ctx.strokeStyle = depth === 0 ? 'rgba(38,31,23,0.95)' : 'rgba(48,40,29,0.9)';
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();
    if (depth < 2 && rand() > 0.22) {
      const side = rand() > 0.5 ? 1 : -1;
      drawTwig(midX, midY, angle + side * (0.45 + rand() * 0.35), len * (0.5 + rand() * 0.18), width * 0.6, depth + 1);
    }
    if (depth < 1 && rand() > 0.35) {
      drawTwig(endX, endY, angle + (rand() - 0.5) * 0.8, len * 0.55, width * 0.58, depth + 1);
    }
  };

  const dampAnchor = (qx: number, qy: number, count: number, maxY: number) => {
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1;
      const lx = 128 + u * 82;
      const arch = 1 - u * u;
      const ly = 16 + (1 - arch) * 32 + rand() * maxY;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(28,44,23,0.86)' : 'rgba(40,60,29,0.82)';
      ctx.beginPath();
      ctx.ellipse(qx + lx, qy + ly, 5 + rand() * 9 * (0.4 + 0.6 * arch), 4 + rand() * 7, (rand() - 0.5) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const earthGreen = (sunBias = 0) => {
    const r = rand() + sunBias;
    if (r > 0.86) return '#7b9441';
    if (r > 0.56) return '#567532';
    if (r > 0.26) return '#3a5928';
    return '#263e1e';
  };

  // Quadrant (0, 0) -> UV [0..0.5, 0.5..1]: Airy branching heart-leaf vine on dark twigs
  {
    const [qx, qy] = [0, 0];
    ctx.save();
    ctx.translate(qx, qy);
    dampAnchor(0, 0, 18, 42);
    for (let s = 0; s < 6; s++) {
      const fromX = 36 + rand() * 184;
      const fromY = 16 + rand() * 44;
      const sweep = Math.PI * 0.5 + (rand() - 0.5) * 1.15;
      const len = 76 + rand() * 116;
      if (s % 2 === 0) drawTwig(fromX, fromY, sweep, len * 0.72, 2.6, 0);
      let cx = fromX;
      let cy = fromY;
      let dir = sweep;
      const steps = 6 + Math.floor(rand() * 5);
      ctx.strokeStyle = 'rgba(44,37,25,0.9)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let k = 0; k < steps; k++) {
        dir += (rand() - 0.5) * 0.55;
        cx = clamp(cx + Math.cos(dir) * (15 + rand() * 9), 20, 236);
        cy = clamp(cy + Math.sin(dir) * (14 + rand() * 11), 18, 234);
        ctx.lineTo(cx, cy);
        const t = k / steps;
        const size = (1 - t * 0.42) * (9.5 + rand() * 8.5);
        const side = k % 2 === 0 ? 1 : -1;
        const col = earthGreen(t > 0.6 ? 0.14 : -0.04);
        leafShape(cx + side * size * 0.42, cy, size, size * 1.32, dir - Math.PI * 0.5 + side * (0.65 + rand() * 0.4), col, 'rgba(130,152,78,0.32)');
        if (rand() > 0.55) {
          leafShape(cx - side * size * 0.36, cy + 3, size * 0.72, size * 0.96, dir - Math.PI * 0.5 - side * 0.75, earthGreen(-0.1));
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Quadrant (1, 0) -> UV [0.5..1, 0.5..1]: Arching tropical rock fern fronds with open gaps
  {
    const [qx, qy] = [256, 0];
    ctx.save();
    ctx.translate(qx, qy);
    dampAnchor(0, 0, 14, 34);
    for (let f = 0; f < 6; f++) {
      const baseX = 58 + rand() * 140;
      const baseY = 18 + rand() * 38;
      const ang = Math.PI * 0.5 + ((baseX - 128) / 76) * 0.78 + (rand() - 0.5) * 0.48;
      const len = 84 + rand() * 118;
      const shadow = f < 2;
      const col = shadow ? '#263d1f' : earthGreen(0.06);
      ctx.strokeStyle = shadow ? 'rgba(26,34,20,0.88)' : 'rgba(54,48,30,0.92)';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      const steps = 14;
      for (let k = 1; k <= steps; k++) {
        const t = k / steps;
        const bend = ang + Math.sin(t * 2.1 + f) * 0.24;
        const px = clamp(baseX + Math.cos(bend) * len * t, 18, 238);
        const py = clamp(baseY + Math.sin(bend) * len * t, 18, 238);
        ctx.lineTo(px, py);
        const pinnaLen = Math.sin(Math.pow(t, 0.62) * Math.PI) * (15 + rand() * 7);
        if (pinnaLen > 2.5) {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(bend - Math.PI * 0.5 + side * (1.05 + (rand() - 0.5) * 0.2));
            ctx.fillStyle = shadow ? col : earthGreen(t * 0.12 - 0.05);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(3.1, pinnaLen * 0.42, 0, pinnaLen);
            ctx.quadraticCurveTo(-3.1, pinnaLen * 0.42, 0, 0);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Quadrant (0, 1) -> UV [0..0.5, 0..0.5]: Irregular damp moss clump with dark rock hollows
  {
    const [qx, qy] = [0, 256];
    ctx.save();
    ctx.translate(qx, qy);
    dampAnchor(0, 0, 24, 58);
    for (let b = 0; b < 5; b++) {
      const bx = 54 + rand() * 148;
      const by = 22 + rand() * 44;
      const ang = ((bx - 128) / 68) * 0.92 + (rand() - 0.5) * 0.42;
      leafShape(bx, by, 13 + rand() * 8, 38 + rand() * 24, ang, earthGreen(0.02), 'rgba(116,142,68,0.28)');
    }
    for (let m = 0; m < 105; m++) {
      const u = rand() * 2 - 1;
      const lx = 128 + u * 90;
      const arch = clamp(1 - u * u * 0.9, 0, 1);
      const ly = 26 + (1 - arch) * 30 + rand() * (124 * arch + 34);
      if (ly > 224 || lx < 20 || lx > 236) continue;
      // Leave interior pockets open so dark cliff rock reads behind the moss
      if (Math.hypot((lx - 128) / 48, (ly - 108) / 40) < 0.72 && rand() < 0.42) continue;
      leafShape(lx, ly, 4.5 + rand() * 6, 5.5 + rand() * 7.5, (rand() - 0.5) * 2.5, earthGreen((1 - ly / 200) * 0.08 - 0.06));
    }
    ctx.restore();
  }

  // Quadrant (1, 1) -> UV [0.5..1, 0..0.5]: Lateral overhanging dark forest branch & sparse leaves
  {
    const [qx, qy] = [256, 256];
    ctx.save();
    ctx.translate(qx, qy);
    drawTwig(20, 44, 0.24, 152, 5.4, 0);
    drawTwig(58, 56, 0.62, 108, 3.6, 0);
    drawTwig(112, 66, -0.18, 98, 3.0, 1);
    drawTwig(124, 88, 0.92, 92, 2.4, 1);
    for (let v = 0; v < 72; v++) {
      const t = rand();
      const bx = 26 + t * 196;
      const by = 24 + Math.sin(t * 2.6) * 44 + (rand() - 0.5) * 86;
      if (bx < 16 || bx > 240 || by < 16 || by > 232) continue;
      const size = 6 + rand() * 8.5;
      leafShape(bx, by, size, size * 1.42, (rand() - 0.5) * 2.8, earthGreen(0.14 - Math.abs(t - 0.55) * 0.24), 'rgba(138,158,82,0.3)');
    }
    ctx.restore();
  }
  ctx.restore();
}

const MOSS_TILES: readonly [number, number][] = [
  [0, 0.5],
  [0.5, 0.5],
  [0, 0],
  [0.5, 0],
];

function makeMossAtlasMaterial(
  texture: THREE.Texture,
  normalMap: THREE.Texture,
  skyColor: THREE.Color,
  time: { value: number },
): THREE.MeshLambertMaterial {
  const material = new THREE.MeshLambertMaterial({
    map: texture,
    normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });
  material.defines = { LEAF: '' };
  material.userData.skyColor = skyColor;
  material.customProgramCacheKey = () => 'waterfall-moss-atlas-v2';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSkyColor = { value: skyColor };
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aTile;\nuniform float uTime;\nvarying vec3 vMossWorldPos;\nvarying float vCardHang;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvCardHang = 1.0 - uv.y;\nvMapUv = vMapUv * 0.45 + aTile + 0.025;\n#ifdef USE_NORMALMAP\nvNormalMapUv = vMapUv;\n#endif')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float hangW = clamp(1.0 - uv.y, 0.0, 1.0);
        #ifdef USE_INSTANCING
          vec2 mSeed = vec2(instanceMatrix[3].x, instanceMatrix[3].z);
        #else
          vec2 mSeed = vec2(0.0);
        #endif
        float mPhase = mSeed.x * 0.73 + mSeed.y * 0.41;
        transformed.x += sin(uTime * 1.15 + mPhase) * 0.08 * hangW * hangW;
        transformed.z += cos(uTime * 0.88 + mPhase * 1.3) * 0.055 * hangW * hangW;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 mossWp = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          mossWp = instanceMatrix * mossWp;
        #endif
        vMossWorldPos = (modelMatrix * mossWp).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMossWorldPos;\nvarying float vCardHang;\nuniform vec3 uSkyColor;')
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
        #ifdef LEAF
          vec3 skyward = viewMatrix[1].xyz;
          float facingDown = min(dot(normal, skyward), 0.0);
          normal = normalize(normal + (0.35 - 1.8 * facingDown) * skyward);
          diffuseColor.rgb *= 1.0 + 0.5 * facingDown;
        #endif
        // Subtle contact AO against the damp cliff behind the foliage
        float rockAo = mix(0.58, 1.04, smoothstep(0.0, 0.85, vCardHang)) * smoothstep(0.0, 2.2, vMossWorldPos.y + 0.25);
        diffuseColor.rgb *= clamp(rockAo, 0.46, 1.05);
        diffuseColor.rgb += 0.012;`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        vec3 mV = normalize(cameraPosition - vMossWorldPos);
        vec3 mSun = normalize(vec3(0.45, 0.72, 0.52));
        vec3 mH = normalize(mV + mSun);
        vec3 mWn = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        float cuticle = pow(max(dot(mWn, mH), 0.0), 22.0) * 0.2;
        float rimGlow = pow(1.0 - abs(dot(mWn, mV)), 2.4) * 0.16;
        vec3 mEnergy = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
        totalEmissiveRadiance += (vec3(0.68, 0.80, 0.36) * rimGlow + uSkyColor * cuticle)
          * clamp(dot(mEnergy, vec3(0.333)) * 1.45, 0.05, 1.15);`,
      );
  };
  return material;
}

function buildMoss(
  texture: THREE.Texture,
  normalMap: THREE.Texture,
  skyColor: THREE.Color,
  time: { value: number },
): THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material> {
  const rand = seedRand(526);
  const cards: Array<{ matrix: THREE.Matrix4; tint: THREE.Color; tile: readonly [number, number] }> = [];
  for (let tries = 0; cards.length < 130 && tries < 3600; tries++) {
    const angle = (rand() * 2 - 1) * 1.62;
    const top = cliffTopY(angle);
    if (inFall(angle) > 0.32) continue;
    const y = lerp(1.5, top + 0.4, rand() ** 0.72);
    // Cluster flora along moist rock fissures so 30-40% of the wet cliff stays exposed
    const fissure = fbm2(angle * 3.8 + 4.2, y * 0.32 + 1.5);
    const nearRim = y > top - 1.6;
    const narrowPillar = inFall(angle) > 0.04 || Math.abs(angle) < 0.09;
    if (!nearRim && !narrowPillar && fissure < 0.42 && rand() < 0.78) continue;
    const frameCanopy = !narrowPillar && Math.abs(angle) > 0.62 && y > 6.0;
    const push = narrowPillar ? 0.08 + rand() * 0.06 : frameCanopy ? 0.42 + rand() * 0.45 : 0.07 + rand() * 0.16;
    const { x, z } = onCliff(angle, y, push);
    const width = narrowPillar ? 0.72 + rand() * 0.62 : frameCanopy ? 1.8 + rand() * 1.7 : 1.2 + rand() * 1.7;
    const height = Math.min(y + 0.2, narrowPillar ? 1.45 + rand() * 1.8 : 1.6 + rand() * 2.5);
    const sunlit = clamp((y - 5.2) / 4.2, 0, 1);
    const pitch = (frameCanopy ? 0.3 + rand() * 0.22 : 0.08) + (rand() - 0.5) * 0.12;
    const yaw = angle + Math.PI + (frameCanopy ? (angle > 0 ? -0.45 : 0.45) : 0) + (rand() - 0.5) * 0.85;
    const roll = (frameCanopy ? (angle > 0 ? -0.25 : 0.25) : 0) + (rand() - 0.5) * 0.28;
    const tile = frameCanopy && rand() > 0.4
      ? MOSS_TILES[3]
      : narrowPillar
        ? MOSS_TILES[rand() > 0.55 ? 1 : 0]
        : y < 4.4 && rand() > 0.35
          ? MOSS_TILES[2]
          : MOSS_TILES[Math.floor(rand() * 3)];
    // Deep damp olive-green in shadows, warmer muted olive on sunlit upper rims
    const hue = lerp(0.27, 0.21, sunlit) + (rand() - 0.5) * 0.04;
    const sat = lerp(0.24, 0.34, sunlit) + (rand() - 0.5) * 0.1;
    const lit = lerp(0.54, 0.92, sunlit) + (rand() - 0.5) * 0.16;
    cards.push({
      matrix: placeAt(x, y, z, [pitch, yaw, roll], [width, height, 1]),
      tint: new THREE.Color().setHSL(hue, clamp(sat, 0.14, 0.44), clamp(lit, 0.34, 0.9)),
      tile,
    });
  }
  // Curved natural framing branches sweeping inward along the upper left and right edges (away from the two main falls)
  const frameBranches: Array<{ angle: number; y: number; push: number; w: number; h: number; turn: [number, number, number]; tint: string }> = [
    { angle: 1.04, y: 9.8, push: 1.5, w: 3.4, h: 2.3, turn: [0.22, -1.9, -0.18], tint: '#7b8a58' },
    { angle: 0.78, y: 10.6, push: 1.8, w: 3.0, h: 2.0, turn: [0.28, -2.2, -0.24], tint: '#8b9962' },
    { angle: -1.08, y: 9.4, push: 1.4, w: 3.3, h: 2.3, turn: [0.22, 1.9, 0.18], tint: '#7b8a58' },
    { angle: -0.88, y: 10.4, push: 1.65, w: 2.8, h: 1.9, turn: [0.26, 2.25, 0.22], tint: '#8c9964' },
  ];
  for (const b of frameBranches) {
    const { x, z } = onCliff(b.angle, b.y, b.push);
    cards.push({ matrix: placeAt(x, b.y, z, b.turn, [b.w, b.h, 1]), tint: colour(b.tint), tile: MOSS_TILES[3] });
  }
  // Nearest first: leaves behind other leaves are then skipped, and most of the moss lies behind other moss
  const fromView = ({ matrix: { elements } }: { matrix: THREE.Matrix4 }) =>
    Math.hypot(elements[12] - CURUG_VIEW.x, elements[14] - CURUG_VIEW.z);
  cards.sort((a, b) => fromView(a) - fromView(b));
  const card = new THREE.PlaneGeometry(1, 1, 1, 2).translate(0, -0.5, 0);
  const cPos = card.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cPos.count; i++) {
    const hang = -cPos.getY(i);
    cPos.setZ(i, Math.sin(hang * Math.PI) * 0.18 - 0.05);
  }
  card.computeVertexNormals();
  const tiles = new Float32Array(cards.length * 2);
  cards.forEach(({ tile }, i) => {
    tiles[i * 2] = tile[0];
    tiles[i * 2 + 1] = tile[1];
  });
  card.setAttribute('aTile', new THREE.InstancedBufferAttribute(tiles, 2));
  const mesh = new THREE.InstancedMesh(card, makeMossAtlasMaterial(texture, normalMap, skyColor, time), cards.length);
  cards.forEach(({ matrix, tint }, i) => {
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, tint);
  });
  return mesh;
}

/** 1024x1024 organic frothy plumes and wavy interlaced water ribbons (seamless in X and Y). */
function paintStrands(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.fillStyle = '#4e5860';
  ctx.fillRect(0, 0, 1024, 1024);

  // Soft billowing aerated sheets wrapped in both axes for seamless scrolling
  for (let i = 0; i < 240; i++) {
    const cx = rand() * 1024;
    const cy = rand() * 1024;
    const rx = 28 + rand() * 98;
    const ry = 48 + rand() * 148;
    const light = rand() > 0.35 ? 235 + Math.floor(rand() * 20) : 42 + Math.floor(rand() * 46);
    const alpha = 0.08 + rand() * 0.16;
    for (const ox of [-1024, 0, 1024]) {
      for (const oy of [-1024, 0, 1024]) {
        const px = cx + ox;
        const py = cy + oy;
        if (px + rx < 0 || px - rx > 1024 || py + ry < 0 || py - ry > 1024) continue;
        const g = ctx.createRadialGradient(px, py, 0, px, py, Math.max(rx, ry));
        g.addColorStop(0, `rgba(${light},${light},${light},${alpha})`);
        g.addColorStop(0.6, `rgba(${light},${light},${light},${alpha * 0.35})`);
        g.addColorStop(1, `rgba(${light},${light},${light},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, (rand() - 0.5) * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Wavy organic flow ribbons breaking into frothy bursts
  for (let i = 0; i < 420; i++) {
    const startX = rand() * 1024;
    const startY = rand() * 1024;
    const height = 110 + rand() * 410;
    const sway1 = (rand() - 0.5) * 48;
    const sway2 = (rand() - 0.5) * 44;
    const v = rand() > 0.3 ? 255 : 28;
    const alpha = 0.12 + rand() * 0.28;
    const lw = 2.2 + rand() * rand() * 22;
    ctx.strokeStyle = `rgba(${v},${v},${v},${alpha})`;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    for (const ox of [-1024, 0, 1024]) {
      for (const oy of [-1024, 0]) {
        ctx.beginPath();
        ctx.moveTo(startX + ox, startY + oy);
        ctx.bezierCurveTo(
          startX + ox + sway1, startY + oy + height * 0.33,
          startX + ox + sway2, startY + oy + height * 0.66,
          startX + ox + (sway1 + sway2) * 0.2, startY + oy + height,
        );
        ctx.stroke();
      }
    }
  }

  // Fine spray droplets and lacy foam breakup
  for (let i = 0; i < 2000; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const bright = rand() > 0.26 ? 255 : 54;
    ctx.fillStyle = `rgba(${bright},${bright},${bright},${0.09 + rand() * 0.24})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 1 + rand() * 4.5, 2.2 + rand() * 16, (rand() - 0.5) * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
}

function buildFalls(): THREE.BufferGeometry {
  const ACROSS = 12;
  const DOWN = 22;
  const sheet = new Sheet();
  FALLS.forEach(({ angle, width, lip }, n) => {
    sheet.skin(Array.from({ length: DOWN + 1 }, (_, j) => {
      const t = j / DOWN;
      return Array.from({ length: ACROSS + 1 }, (_, i): SheetPoint => {
        const s = i / ACROSS - 0.5;
        const bow = Math.cos(s * Math.PI) * 0.25;
        const loose = (noise2(s * 7 + n * 9, t * 3) - 0.5) * 0.3;
        // The first row lies behind the edge of the cliff
        const inward = 0.42 + 1.25 * Math.sqrt(t) + bow + loose - (j === 0 ? 0.7 : 0);
        const y = lerp(lip, -0.08, t) + (j === 0 ? 0.12 : 0);
        const point = onWall(angle + (s * width * (1 + t * 0.16)) / CURUG.rx, y, inward);
        return { x: point.x, y, z: point.z, u: i / ACROSS, v: t * (lip / 5) + n * 0.31, c: new THREE.Color(width / 4, t, 0) };
      });
    }));
  });
  return sheet.toGeometry();
}

/** Lit like everything else, so the falls turn golden in the evening and cool blue at night. */
function makeFallsMaterial(
  strands: THREE.Texture,
  time: { value: number },
  skyColor: THREE.Color,
  sunColor: THREE.Color,
): THREE.MeshLambertMaterial {
  const material = new THREE.MeshLambertMaterial({
    map: strands, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.uniforms.uSkyColor = { value: skyColor };
    shader.uniforms.uSunColor = { value: sunColor };
    const fallVarying = 'varying vec3 vFallWorldPos;';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${fallVarying}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\nvFallWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${fallVarying}\nuniform float uTime;\nuniform vec3 uSkyColor;\nuniform vec3 uSunColor;`)
      .replace('#include <color_fragment>', '')
      .replace(
        '#include <map_fragment>',
        `
        float t = vColor.g;
        vec2 at = vec2(vMapUv.x * max(0.35, vColor.r), vMapUv.y);
        // Domain-warp sampling so vertical ribbons curve, surge, and break naturally instead of forming straight bars
        float warpA = texture2D(map, vec2(at.x * 0.42 + 0.13, at.y * 0.24 - uTime * 0.22)).r;
        float warpB = texture2D(map, vec2(at.x * 0.78 - 0.29, at.y * 0.36 - uTime * 0.34)).r;
        vec2 flowWarp = vec2((warpA - 0.5) * 0.22 + (warpB - 0.5) * 0.11, (warpA - 0.5) * 0.14);
        float swell = texture2D(map, vec2(at.x * 0.55, at.y * 0.30 - uTime * 0.46) + flowWarp * 0.5).r;
        float mainFlow = texture2D(map, vec2(at.x * 0.95 + 0.11, at.y * 0.54 - uTime * 0.56) + flowWarp).r;
        float fineSpray = texture2D(map, vec2(at.x * 1.95 + 0.47, at.y * 0.92 - uTime * 0.84) + flowWarp * 1.3).r;
        // Horizontal surge waves & mid-fall stepped splash breaks
        float surge = smoothstep(0.28, 0.78, swell * 0.65 + warpB * 0.35);
        float stepBreak = smoothstep(0.32, 0.78, sin(t * 9.2 + warpA * 4.2 - uTime * 2.4) * 0.5 + 0.5)
          * smoothstep(0.18, 0.82, t) * (0.16 + 0.22 * fineSpray);
        float body = mainFlow * 0.48 + fineSpray * 0.30 + surge * 0.28 + stepBreak;
        float foam = smoothstep(0.34, 0.72, body + t * 0.14);
        float crest = smoothstep(0.18, 0.0, t) * (0.45 + 0.55 * fineSpray);
        float splashMist = smoothstep(0.66, 1.0, t) * (0.34 + 0.24 * fineSpray);
        float edge = smoothstep(0.0, 0.22, vMapUv.x + (warpA - 0.5) * 0.28 + (mainFlow - 0.5) * 0.16)
          * smoothstep(0.0, 0.22, 1.0 - vMapUv.x + (warpB - 0.5) * 0.28 + (fineSpray - 0.5) * 0.16);
        vec3 fallEye = normalize(cameraPosition - vFallWorldPos);
        vec3 sunDir = normalize(vec3(0.45, 0.72, 0.52));
        float daySpark = smoothstep(0.22, 0.76, dot(uSkyColor, vec3(0.3, 0.59, 0.11)));
        float sunGlint = pow(max(dot(reflect(-sunDir, vec3(0.0, 0.28, -0.96)), fallEye), 0.0), 16.0)
          * fineSpray * daySpark * 0.38;
        float rimSpark = pow(1.0 - abs(fallEye.y), 2.0) * (0.14 + 0.22 * fineSpray);
        // Backlit rim catches the sun/sky hue along the upper crest and aerated mist
        float crestLight = smoothstep(0.36, 0.0, t) * (0.38 + 0.4 * fineSpray);
        vec3 thinWater = mix(vec3(0.14, 0.30, 0.36), uSkyColor * 0.38 + vec3(0.18, 0.42, 0.48), 0.45);
        vec3 brightFoam = mix(vec3(0.95, 0.99, 1.0), uSunColor * 0.96 + vec3(0.12), 0.28 + crestLight * 0.22);
        diffuseColor.rgb = mix(thinWater, brightFoam, clamp(foam + crest * 0.65 + splashMist * 0.55 + rimSpark * 0.35 + sunGlint, 0.0, 1.0));
        diffuseColor.rgb += uSunColor * sunGlint * 0.22 + uSkyColor * smoothstep(0.72, 1.0, t) * 0.08;
        float density = clamp(0.32 + foam * 0.58 + crest * 0.28 + splashMist * 0.24 - smoothstep(0.86, 1.0, t) * 0.12, 0.0, 0.97);
        diffuseColor.a = edge * density;`,
      )
      // Water scatters light: it is never dark on the side away from the sun
      .replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal = normalize(normal * 0.35 + viewMatrix[1].xyz * 0.9);',
      );
  };
  return material;
}

/** Where each fall meets the pool. */
const FEET = FALLS.map(({ angle, width }) => ({
  x: CURUG.x + CURUG.rx * Math.sin(angle) * 0.8,
  z: CURUG.z + CURUG.rz * Math.cos(angle) * 0.8,
  width,
}));

function buildPool(): THREE.BufferGeometry {
  const RINGS = 14;
  const AROUND = 40;
  const sheet = new Sheet();
  sheet.skin(Array.from({ length: RINGS + 1 }, (_, i) => Array.from({ length: AROUND + 1 }, (_, j): SheetPoint => {
    const turn = (j / AROUND) * Math.PI * 2;
    const out = (i / RINGS) * 1.12;
    const x = CURUG.x + Math.sin(turn) * 8.2 * out;
    const z = 30.4 + Math.cos(turn) * 7.4 * out;
    const deep = smoothstep(CURUG.pool - sampleTerrainY(x, z), 0, 1);
    const foam = Math.max(...FEET.map((foot) =>
      1 - smoothstep(Math.hypot((x - foot.x) / (foot.width * 0.62 + 0.6), (z - foot.z) / 1.9), 0.3, 1.2)));
    const spill = 0.2 * (1 - smoothstep(Math.hypot(x - -48.6, z - 25.1), 0.2, 1.6));
    return { x, y: CURUG.pool, z, u: 0, v: 0, c: waterAt(Math.min(1, foam * 0.95 + (1 - deep) * 0.12 + spill), deep, 1) };
  })));
  return sheet.toGeometry();
}

function paintMist(ctx: CanvasRenderingContext2D, rand: () => number) {
  for (let i = 0; i < 14; i++) {
    const ox = 28 + rand() * 72;
    const oy = 48 + rand() * 44;
    const rad = 18 + rand() * 28;
    const alpha = 0.09 + rand() * 0.16;
    const soft = ctx.createRadialGradient(ox, oy, 0, ox, oy, rad);
    soft.addColorStop(0, `rgba(242,250,255,${alpha})`);
    soft.addColorStop(0.55, `rgba(235,248,255,${alpha * 0.38})`);
    soft.addColorStop(1, 'rgba(235,248,255,0)');
    ctx.fillStyle = soft;
    ctx.fillRect(0, 0, 128, 128);
  }
}

function buildMist(): THREE.BufferGeometry {
  const sheet = new Sheet();
  FEET.forEach((foot, idx) => [0, 1].forEach((far) => {
    const scale = idx === 2 ? 0.55 : 1;
    const width = (3.4 + far * 1.6) * scale;
    const height = (2.0 + far * 1.15) * scale;
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => sheet.point({
      x: foot.x + (far - 0.5) * 1.3 * scale - a * width,
      y: 0.65 + far * 0.58 * scale + b * height,
      z: foot.z - 0.25 - far * 0.55 * scale,
      u: a * 0.5 + 0.5,
      v: b * 0.5 + 0.5,
      c: colour('#ffffff'),
    }));
    sheet.triangles(corners[0], corners[1], corners[2], corners[0], corners[2], corners[3]);
  }));
  return sheet.toGeometry();
}

/** Smooth-shaded indexed river boulder sculpted by multi-octave 3D displacement (no flat low-poly facets). */
function makeSmoothBoulderGeometry(): THREE.BufferGeometry {
  const W = 14;
  const H = 8;
  const geo = new THREE.SphereGeometry(0.57, W, H);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const n1 = Math.sin(x * 4.3 + z * 3.1) * Math.cos(y * 3.8 - x * 2.3);
    const n2 = Math.sin(z * 7.2 - y * 4.9 + 1.4) * Math.cos(x * 6.5 + z * 2.1);
    const lump = 0.9 + 0.14 * n1 + 0.06 * n2;
    // Slightly flattened river-worn top and wider seated base
    const flattenY = y > 0 ? 0.66 : 0.78;
    const spread = y < 0 ? 1.12 - y * 0.18 : 1.04;
    pos.setXYZ(i, x * lump * 1.18 * spread, y * lump * flattenY, z * lump * 1.04 * spread);
  }
  geo.computeVertexNormals();
  // Weld normals across the longitude UV wrap seam so boulders show zero vertical crease
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  const avg = new THREE.Vector3();
  for (let row = 0; row <= H; row++) {
    const a = row * (W + 1);
    const b = a + W;
    avg.set(
      norm.getX(a) + norm.getX(b),
      norm.getY(a) + norm.getY(b),
      norm.getZ(a) + norm.getZ(b),
    ).normalize();
    norm.setXYZ(a, avg.x, avg.y, avg.z);
    norm.setXYZ(b, avg.x, avg.y, avg.z);
  }
  const uvs = new Float32Array(pos.count * 2);
  const cols = new Float32Array(pos.count * 3);
  const wetBase = colour('#212521');
  const darkRock = colour('#393d35');
  const slateRock = colour('#525449');
  const deepMoss = colour('#2d4322');
  const oliveMoss = colour('#4c632e');
  const warmMoss = colour('#677938');
  const tmp = new THREE.Color();
  const mossTmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const [vx, vy, vz] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const ny = norm.getY(i);
    const side = clamp(1 - Math.abs(ny), 0, 1);
    uvs[i * 2] = vx * 1.15 + vz * 0.9;
    uvs[i * 2 + 1] = lerp(vz * 1.15, vy * 1.25, side);
    const patch = fbm2(vx * 3.4 + 4.2, vz * 3.4 + 8.7);
    const grain = noise2(vx * 8.2 + 1.1, vy * 6.5 + vz * 4.4);
    tmp.copy(darkRock).lerp(slateRock, patch * 0.8 + grain * 0.25);
    // Damp moss clings unevenly with warm sunlit tops and deep wet seams
    const upAmt = smoothstep(ny, 0.2, 0.76);
    const mossMask = clamp(upAmt * (patch * 1.2 + grain * 0.35 - 0.1), 0, 0.9);
    mossTmp.copy(deepMoss).lerp(oliveMoss, patch).lerp(warmMoss, clamp(upAmt * grain * 0.85, 0, 0.65));
    tmp.lerp(mossTmp, mossMask);
    // Slight warm sunlit highlight lip on upper curved faces
    tmp.multiplyScalar(0.92 + upAmt * 0.16);
    // Dark wet rim around the base touching the pool
    tmp.lerp(wetBase, (1 - smoothstep(vy, -0.22, 0.1)) * 0.62);
    cols[i * 3] = tmp.r;
    cols[i * 3 + 1] = tmp.g;
    cols[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return geo;
}

function buildStones(
  rockTexture: THREE.Texture,
  rockNormal: THREE.Texture,
  horizon: THREE.Color,
  time: { value: number },
): THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material> {
  const rand = seedRand(808);
  const stones: THREE.Matrix4[] = [];
  const stone = (x: number, z: number, size: number, lift = 0, tall = 1) => {
    const y = Math.max(sampleTerrainY(x, z), -0.35) + lift;
    const turn: [number, number, number] = [(rand() - 0.5) * 0.26, rand() * 6, (rand() - 0.5) * 0.26];
    stones.push(placeAt(x, y, z, turn, [size, size * tall, size]));
  };
  BOULDERS.forEach((boulder) => stone(...boulder));
  // Small ones along both sides of the path
  for (let i = 0; i < 16; i++) {
    const along = rand() * (CURUG_PATH.length - 1);
    const a = CURUG_PATH[Math.floor(along)];
    const b = CURUG_PATH[Math.floor(along) + 1];
    const side = (rand() > 0.5 ? 1 : -1) * (1.15 + rand() * 0.5);
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const x = lerp(a.x, b.x, along % 1) - ((b.z - a.z) / length) * side;
    const z = lerp(a.z, b.z, along % 1) + ((b.x - a.x) / length) * side;
    if (Math.hypot(x - CURUG_VIEW.x, z - CURUG_VIEW.z) < CURUG_VIEW.radius + 0.5) continue;
    stone(x, z, 0.35 + rand() * 0.6);
  }
  const geo = makeSmoothBoulderGeometry();
  const material = makeSculptedSurfaceMaterial(
    { map: rockTexture, normalMap: rockNormal, normalScale: new THREE.Vector2(1.15, 1.15), vertexColors: true },
    { wetLevel: 0.42, wetBand: 1.05, wetSheen: 0.6, bumpScale: 1.9, bumpStrength: 0.52, causticStrength: 0.65, time, splashZone: [CURUG.x, 0.25, 32.2, 9.2], horizon },
  );
  const mesh = new THREE.InstancedMesh(geo, material, stones.length);
  stones.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
  return mesh;
}

function paintFernFrond(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.save();
  ctx.scale(2, 2);
  ctx.strokeStyle = 'rgba(42,60,26,0.95)';
  ctx.lineWidth = 3.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(128, 250);
  ctx.quadraticCurveTo(127, 130, 128, 12);
  ctx.stroke();

  const pairs = 17;
  for (let i = 0; i < pairs; i++) {
    const t = i / (pairs - 1);
    const y = lerp(236, 18, t);
    const reach = Math.sin(Math.pow(1 - t, 0.58) * Math.PI * 0.92) * (98 + (rand() - 0.5) * 14);
    if (reach < 6) continue;
    const width = (1 - t * 0.38) * 11.5;
    for (const side of [-1, 1]) {
      const py = y + side * 2.1;
      const tilt = side * (1.28 - t * 0.34) + (rand() - 0.5) * 0.06;
      const col = t > 0.65 ? '#759642' : t > 0.3 ? '#4d7330' : '#304e23';
      ctx.save();
      ctx.translate(128, py);
      ctx.rotate(-tilt);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      // Finely serrated leaflet margin
      const notches = 5;
      for (let n = 1; n <= notches; n++) {
        const nt = n / notches;
        const w = Math.sin(nt * Math.PI * 0.92) * width * 0.65;
        ctx.lineTo(w * 1.15, -reach * (nt - 0.06));
        ctx.lineTo(w * 0.86, -reach * nt);
      }
      ctx.lineTo(0, -reach);
      for (let n = notches; n >= 1; n--) {
        const nt = n / notches;
        const w = Math.sin(nt * Math.PI * 0.92) * width * 0.68;
        ctx.lineTo(-w * 0.86, -reach * nt);
        ctx.lineTo(-w * 1.15, -reach * (nt - 0.06));
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(134,162,78,0.42)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(0, -reach * 0.84);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

function paintTaroLeaf(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.save();
  ctx.scale(2, 2);
  // Slight central petiole entering the heart base
  ctx.strokeStyle = 'rgba(46,66,28,0.92)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 250);
  ctx.lineTo(128, 198);
  ctx.stroke();

  const grad = ctx.createLinearGradient(128, 224, 128, 18);
  grad.addColorStop(0, '#2a4720');
  grad.addColorStop(0.52, '#4a702f');
  grad.addColorStop(1, '#799743');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(128, 15);
  ctx.bezierCurveTo(164, 48, 198, 86, 210, 124);
  ctx.bezierCurveTo(222, 148, 218, 174, 208, 196);
  ctx.bezierCurveTo(198, 222, 162, 230, 128, 194);
  ctx.bezierCurveTo(94, 230, 58, 222, 48, 196);
  ctx.bezierCurveTo(38, 174, 34, 148, 46, 124);
  ctx.bezierCurveTo(58, 86, 92, 48, 128, 15);
  ctx.fill();

  // Natural subtle mottled shade spots & wet dew sheen patches
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = rand() > 0.45 ? 'rgba(26,46,19,0.16)' : 'rgba(148,172,82,0.14)';
    ctx.beginPath();
    ctx.ellipse(58 + rand() * 140, 56 + rand() * 144, 8 + rand() * 18, 5 + rand() * 11, (rand() - 0.5) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp primary midrib, secondary arched veins, and fine tertiary veinlets
  ctx.strokeStyle = 'rgba(154,176,92,0.58)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(128, 198);
  ctx.lineTo(128, 24);
  ctx.stroke();

  for (let v = 0; v < 8; v++) {
    const sy = 188 - v * 20;
    const span = (1 - v / 8.5) * 74;
    for (const side of [-1, 1]) {
      const mx = 128 + side * span * 0.55;
      const my = sy - 6;
      const ex = 128 + side * span;
      const ey = sy - 22;
      ctx.strokeStyle = 'rgba(148,172,88,0.48)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(128, sy);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(144,168,84,0.24)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + side * 12, my - 12);
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + side * 10, my + 7);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Asymmetric arching cutout clump of curved leaf cards sharing one geometry budget. */
function makeCutoutClumpGeometry(blades: number, lenBase: number, widBase: number, droop: number, baseLift: number, seed: number): THREE.BufferGeometry {
  const rand = seedRand(seed);
  const sheet = new Sheet();
  const white = colour('#ffffff');
  const dark = colour('#849776');
  const SEG_Y = 4;
  for (let b = 0; b < blades; b++) {
    const outer = b < Math.ceil(blades * 0.62);
    const len = lenBase * (outer ? 1.08 : 0.82) * (0.82 + rand() * 0.36);
    const wid = widBase * (outer ? 1.04 : 0.88) * (0.86 + rand() * 0.28);
    const yaw = (b / blades) * Math.PI * 2 + (outer ? 0 : 0.46) + (rand() - 0.5) * 0.42;
    const tilt = (outer ? droop : droop * 0.52) * (0.76 + rand() * 0.44);
    const twist = (rand() - 0.5) * 0.22;
    const sideBend = (rand() - 0.5) * 0.16;
    const [sy, cy] = [Math.sin(yaw), Math.cos(yaw)];
    const rows = Array.from({ length: SEG_Y + 1 }, (_, j) => {
      const t = j / SEG_Y;
      const dist = Math.sin(tilt) * len * t + t * t * droop * 0.32;
      const h = baseLift + Math.cos(tilt) * len * t - t * t * droop * 0.2;
      const tone = dark.clone().lerp(white, t * (0.88 + rand() * 0.12));
      return [-0.5, 0, 0.5].map((u) => {
        const across = u * wid + sideBend * t * t;
        const arch = Math.abs(u) * wid * 0.15 + u * twist * t;
        return {
          x: cy * across + sy * dist,
          y: h - arch,
          z: -sy * across + cy * dist,
          u: u + 0.5,
          v: t,
          c: tone,
        };
      });
    });
    sheet.skin(rows);
  }
  return sheet.toGeometry();
}

function makeFoliageMaterial(
  map: THREE.Texture,
  normalMap: THREE.Texture,
  skyColor: THREE.Color,
  time: { value: number },
): THREE.MeshLambertMaterial {
  const material = new THREE.MeshLambertMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    alphaTest: 0.35,
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  material.defines = { LEAF: '' };
  material.userData.skyColor = skyColor;
  material.customProgramCacheKey = () => 'waterfall-foliage-cutout-v2';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSkyColor = { value: skyColor };
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec3 vLeafWorldPos;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float tipW = clamp(uv.y, 0.0, 1.0);
        #ifdef USE_INSTANCING
          vec2 lSeed = vec2(instanceMatrix[3].x, instanceMatrix[3].z);
        #else
          vec2 lSeed = vec2(0.0);
        #endif
        float lPhase = lSeed.x * 0.87 + lSeed.y * 0.63;
        transformed.x += sin(uTime * 1.35 + lPhase) * 0.065 * tipW * tipW;
        transformed.z += cos(uTime * 1.05 + lPhase * 1.2) * 0.045 * tipW * tipW;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 leafWp = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          leafWp = instanceMatrix * leafWp;
        #endif
        vLeafWorldPos = (modelMatrix * leafWp).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLeafWorldPos;\nuniform vec3 uSkyColor;')
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
        #ifdef LEAF
          vec3 skyward = viewMatrix[1].xyz;
          float facingDown = min(dot(normal, skyward), 0.0);
          normal = normalize(normal + (0.35 - 1.8 * facingDown) * skyward);
          diffuseColor.rgb *= 1.0 + 0.5 * facingDown;
        #endif
        diffuseColor.rgb += 0.012;`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        vec3 lV = normalize(cameraPosition - vLeafWorldPos);
        vec3 lSun = normalize(vec3(0.45, 0.72, 0.52));
        vec3 lH = normalize(lV + lSun);
        vec3 lWn = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        float cuticle = pow(max(dot(lWn, lH), 0.0), 18.0) * 0.34;
        float subsurf = pow(clamp(dot(-lV, lSun), 0.0, 1.0), 2.2) * 0.24;
        vec3 lEnergy = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
        totalEmissiveRadiance += (vec3(0.64, 0.78, 0.32) * subsurf + uSkyColor * cuticle)
          * clamp(dot(lEnergy, vec3(0.333)) * 1.45, 0.05, 1.15);`,
      );
  };
  return material;
}

/** Leaves around the bowl and the path, out of the way of who walks there and of the view of the falls. */
function buildPlants(
  leaf: THREE.BufferGeometry,
  texture: THREE.Texture,
  normalMap: THREE.Texture,
  count: number,
  sizes: [number, number],
  seed: number,
  skyColor: THREE.Color,
  time: { value: number },
): THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material> {
  const rand = seedRand(seed);
  const [small, big] = sizes;
  const spots: THREE.Matrix4[] = [];
  for (let tries = 0; spots.length < count && tries < 6000; tries++) {
    const x = -65 + rand() * 21;
    const z = 13 + rand() * 21;
    const y = sampleTerrainY(x, z);
    const toPath = closestOnCurugPath(x, z).dist;
    const toView = Math.hypot(x - CURUG_VIEW.x, z - CURUG_VIEW.z) - CURUG_VIEW.radius;
    const beforeFalls = x > -50.5 && z > 18.5 && z < 24;
    if (y < 0.12 || y > 6 || beforeFalls || toView < 0.25 || toPath < (big > 1.85 ? 2.3 : 1.25)) continue;
    if (toPath > 7 && !isAtCurug(x, z, 3)) continue;
    const size = small + rand() * (big - small);
    spots.push(placeAt(x, y - 0.06, z, [(rand() - 0.5) * 0.2, rand() * 6, (rand() - 0.5) * 0.2], [size, size, size]));
  }
  const mesh = new THREE.InstancedMesh(leaf, makeFoliageMaterial(texture, normalMap, skyColor, time), spots.length);
  const greens = [colour('#99ab78'), colour('#a9b682'), colour('#869a6a'), colour('#b6be8e')];
  spots.forEach((matrix, i) => {
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, greens[i % greens.length]);
  });
  return mesh;
}

const UNDER_LANE = { x: -46.1, z: 15.84, y: -0.24 };

function buildPath(): THREE.BufferGeometry {
  const sheet = new Sheet();
  // Damp clay, sunlit gravel, and mossy verge blend so the trail and view pad look textured rather than flat brown
  const [damp, dry, mossRim] = [colour('#7d4f38'), colour('#b98262'), colour('#4d5f34')];
  const onGround = (x: number, y: number, z: number, edge = 0): SheetPoint => {
    const pebble = fbm2(x * 1.1 + 3.2, z * 1.1 + 1.7);
    const wet = smoothstep(-x, 51, 54.5) * smoothstep(z, 19.2, 22.8);
    const c = damp.clone().lerp(dry, clamp((pebble - 0.24) * 2.1, 0, 1));
    c.lerp(mossRim, clamp(edge * (0.38 + 0.45 * noise2(x * 2.8, z * 2.8)), 0, 0.72));
    c.multiplyScalar(1 - wet * 0.16);
    return { x, y, z, u: x * 0.36, v: z * 0.36, c };
  };
  // It begins under the end of the lane: side by side, the grass would show between the two
  const line = new THREE.CatmullRomCurve3([UNDER_LANE, ...CURUG_PATH].map(({ x, y, z }) => new THREE.Vector3(x, y, z)));
  sheet.skin(Array.from({ length: 41 }, (_, i) => {
    const point = line.getPoint(i / 40);
    const ahead = line.getTangent(i / 40);
    const length = Math.hypot(ahead.x, ahead.z);
    // It ends under the round place
    const under = Math.hypot(point.x - CURUG_VIEW.x, point.z - CURUG_VIEW.z) < 1.9 ? 0.06 : 0;
    return [-1.25, -0.85, 0, 0.85, 1.25].map((across, j): SheetPoint => {
      // As wide as the lane where they meet
      const out = across * Math.max(0.92 + noise2(i * 0.5, j) * 0.2, 1.16 - Math.max(0, i - 11) * 0.06);
      return onGround(
        point.x - (ahead.z / length) * out,
        // The sides go into the ground
        point.y + (Math.abs(across) > 1 ? -0.3 : 0.045) - under,
        point.z + (ahead.x / length) * out,
        smoothstep(Math.abs(across), 0.55, 1.1),
      );
    });
  }), true);
  const { x, y, z } = CURUG_VIEW;
  // Its rim goes into the ground too
  sheet.skin([[0, 0.05], [0.8, 0.05], [1.5, 0.05], [2.15, 0.05], [2.6, -0.3]].map(([reach, lift]) =>
    Array.from({ length: 25 }, (_, i) => {
      const turn = (i / 24) * Math.PI * 2;
      const r = reach * (1 + (noise2(i % 24, 3) - 0.5) * 0.18);
      return onGround(x + Math.sin(turn) * r, y + lift, z + Math.cos(turn) * r, smoothstep(reach, 1.4, 2.5));
    })));
  return sheet.toGeometry();
}

/** Hiker sitting relaxed on a boulder looking at the falls: jacket, folded hood, joined limbs, layered hair, boots, and rounded daypack. */
function buildVisitor(): THREE.BufferGeometry {
  const sheet = new Sheet();
  const seat = placeAt(VISITOR.x, VISITOR.y, VISITOR.z, [0, VISITOR.turn, 0]);
  const up = new THREE.Vector3(0, 1, 0);
  const add = (part: THREE.BufferGeometry, hex: string, matrix: THREE.Matrix4) => {
    sheet.add(part, hex, seat.clone().multiply(matrix));
    part.dispose();
  };
  // Places a capsule spanning cleanly from joint `a` to joint `b` so limbs never detach
  const limb = (a: [number, number, number], b: [number, number, number], radius: number, hex: string, seg = 8) => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const dir = end.clone().sub(start);
    const len = dir.length();
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
    add(new THREE.CapsuleGeometry(radius, Math.max(0.01, len - radius * 0.3), 3, seg), hex, new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1)));
  };

  const jacket = '#4a5f50';
  const jacketDark = '#3a4b3f';
  const shirt = '#d8d4c8';
  const pants = '#2e3c4f';
  const skin = '#a97a55';
  const hair = '#181310';
  const hairSoft = '#241c16';
  const boot = '#2a2320';
  const sole = '#c7bfb0';
  const pack = '#6e553d';
  const packDark = '#523f2d';
  const strap = '#3a2f25';

  // Pelvis and seated torso leaning gently forward toward the falls
  add(new THREE.CapsuleGeometry(0.17, 0.2, 2, 8), pants, placeAt(0, 0.14, 0.03, [0.06, 0, Math.PI / 2], [0.82, 1, 0.92]));
  add(new THREE.CapsuleGeometry(0.22, 0.44, 3, 10), jacket, placeAt(0, 0.56, 0.03, [0.14, 0, 0], [1.14, 1, 0.78]));
  // Tapered shoulders / trapezius slope blending directly into upper torso
  add(new THREE.CylinderGeometry(0.14, 0.255, 0.22, 10), jacket, placeAt(0, 0.84, 0.065, [0.14, 0, 0], [1.2, 1, 0.74]));
  // Low-profile cream collar and slim folded jacket hood tucked close behind the neck
  add(new THREE.CylinderGeometry(0.095, 0.12, 0.08, 8), shirt, placeAt(0, 0.95, 0.085, [0.14, 0, 0]));
  add(new THREE.SphereGeometry(0.12, 10, 6), jacketDark, placeAt(0, 0.92, -0.045, [0.28, 0, 0], [1.32, 0.34, 0.62]));
  add(new THREE.CylinderGeometry(0.23, 0.24, 0.09, 10), jacketDark, placeAt(0, 0.31, 0.015, [0.12, 0, 0], [1.14, 1, 0.82]));

  // Neck, ears, head, and layered hair crown + tapered nape + subtle side/back tufts
  add(new THREE.CylinderGeometry(0.065, 0.074, 0.15, 8), skin, placeAt(0, 1.03, 0.095, [0.1, 0, 0]));
  add(new THREE.SphereGeometry(0.18, 12, 10), skin, placeAt(0, 1.22, 0.125, [0.04, 0, 0], [0.94, 1.05, 1.02]));
  for (const side of [-1, 1]) {
    add(new THREE.SphereGeometry(0.04, 6, 5), skin, placeAt(side * 0.16, 1.2, 0.095, [0, 0, 0], [0.55, 1, 0.8]));
  }
  add(new THREE.SphereGeometry(0.194, 12, 9), hair, placeAt(0, 1.28, 0.075, [-0.14, 0, 0], [1.02, 0.98, 1.05]));
  add(new THREE.SphereGeometry(0.155, 10, 7), hairSoft, placeAt(0, 1.16, -0.01, [0.22, 0, 0], [0.98, 0.78, 0.82]));
  add(new THREE.CapsuleGeometry(0.062, 0.11, 2, 6), hair, placeAt(-0.075, 1.16, -0.06, [0.28, -0.25, 0.16], [1, 1, 0.7]));
  add(new THREE.CapsuleGeometry(0.058, 0.1, 2, 6), hairSoft, placeAt(0.085, 1.17, -0.055, [0.3, 0.28, -0.18], [1, 1, 0.7]));
  add(new THREE.SphereGeometry(0.09, 8, 6), hairSoft, placeAt(0.02, 1.38, 0.025, [-0.1, 0.2, 0.05], [1.18, 0.58, 0.95]));

  // Slightly asymmetric seated legs + knees + hiking boots with thin cream soles
  const legs = [
    { hip: [-0.14, 0.14, 0.06] as [number, number, number], knee: [-0.2, 0.17, 0.52] as [number, number, number], ankle: [-0.23, -0.24, 0.76] as [number, number, number], bootYaw: -0.14 },
    { hip: [0.14, 0.14, 0.06] as [number, number, number], knee: [0.2, 0.16, 0.49] as [number, number, number], ankle: [0.24, -0.23, 0.74] as [number, number, number], bootYaw: 0.2 },
  ];
  for (const l of legs) {
    limb(l.hip, l.knee, 0.1, pants);
    limb(l.knee, l.ankle, 0.082, pants);
    add(new THREE.BoxGeometry(0.135, 0.095, 0.23), boot, placeAt(l.ankle[0], l.ankle[1] - 0.04, l.ankle[2] + 0.05, [0.16, l.bootYaw, 0]));
    add(new THREE.BoxGeometry(0.145, 0.03, 0.24), sole, placeAt(l.ankle[0], l.ankle[1] - 0.092, l.ankle[2] + 0.05, [0.16, l.bootYaw, 0]));
  }

  // Joined two-segment arms: shoulders tucked inside torso, forearms and hands resting directly on the thighs
  const arms = [
    { shoulder: [-0.2, 0.78, 0.05] as [number, number, number], elbow: [-0.29, 0.47, 0.16] as [number, number, number], hand: [-0.2, 0.24, 0.42] as [number, number, number] },
    { shoulder: [0.2, 0.78, 0.05] as [number, number, number], elbow: [0.28, 0.48, 0.15] as [number, number, number], hand: [0.2, 0.23, 0.4] as [number, number, number] },
  ];
  for (const a of arms) {
    limb(a.shoulder, a.elbow, 0.072, jacket, 7);
    limb(a.elbow, a.hand, 0.06, jacket, 7);
    add(new THREE.SphereGeometry(0.05, 6, 5), skin, placeAt(a.hand[0], a.hand[1] - 0.01, a.hand[2] + 0.025, [0.2, 0, 0], [0.95, 0.65, 1.2]));
  }

  // Rounded canvas daypack nestled against the leaning torso + straps + water bottle beside the boulder
  add(new THREE.CapsuleGeometry(0.125, 0.22, 2, 8), pack, placeAt(0, 0.56, -0.145, [0.14, 0, 0], [1.28, 1, 0.72]));
  add(new THREE.SphereGeometry(0.13, 8, 5), packDark, placeAt(0, 0.68, -0.135, [0.14, 0, 0], [1.2, 0.62, 0.72]));
  add(new THREE.CapsuleGeometry(0.08, 0.12, 2, 6), packDark, placeAt(0, 0.48, -0.225, [0.14, 0, Math.PI / 2], [0.95, 1, 0.58]));
  for (const side of [-1, 1]) {
    limb([side * 0.13, 0.81, 0.04], [side * 0.14, 0.68, -0.11], 0.024, strap, 5);
  }
  add(new THREE.CylinderGeometry(0.046, 0.046, 0.21, 8), '#4d7c8a', placeAt(0.42, 0.13, 0.06, [0, 0, 0.05]));
  add(new THREE.CylinderGeometry(0.029, 0.034, 0.048, 8), '#222629', placeAt(0.415, 0.255, 0.06, [0, 0, 0.05]));

  return sheet.toGeometry();
}

/** `plants` thins out the leaves for devices that cannot draw them all. */
export function buildWaterfall(hillside: THREE.Texture, horizon: THREE.Color, plants = 1): WaterfallHandle {
  const group = new THREE.Group();
  group.name = 'waterfall';
  const time = { value: 0 };
  const noise = makeNoiseTexture();
  const rock = paintTexture(1024, 1024, 31, paintRock);
  const rockNormal = makeNormalMapFromTexture(rock, 3.1);
  const moss = paintTexture(1024, 1024, 12, paintMoss);
  const mossNormal = makeNormalMapFromTexture(moss, 2.2);
  const fernTex = paintTexture(512, 512, 41, paintFernFrond);
  const fernNormal = makeNormalMapFromTexture(fernTex, 2.0);
  const taroTex = paintTexture(512, 512, 42, paintTaroLeaf);
  const taroNormal = makeNormalMapFromTexture(taroTex, 2.2);
  moss.wrapS = moss.wrapT = fernTex.wrapS = fernTex.wrapT = taroTex.wrapS = taroTex.wrapT = THREE.ClampToEdgeWrapping;
  mossNormal.wrapS = mossNormal.wrapT = fernNormal.wrapS = fernNormal.wrapT = taroNormal.wrapS = taroNormal.wrapT = THREE.ClampToEdgeWrapping;
  const strands = paintTexture(1024, 1024, 5, paintStrands);
  strands.colorSpace = THREE.NoColorSpace;
  const soft = paintTexture(128, 128, 1, paintMist);
  const pool = makeWaterMaterial({ deep: '#038184', horizon, noise, time, shine: 0.22, waves: 1.25 });
  const mist = new THREE.MeshBasicMaterial({
    map: soft, color: horizon.clone(), transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide,
  });
  const skyColor = horizon.clone();
  const sunColor = new THREE.Color('#fff9ec');
  const cliffMat = makeSculptedSurfaceMaterial(
    { map: rock, normalMap: rockNormal, normalScale: new THREE.Vector2(1.35, 1.35), vertexColors: true, side: THREE.DoubleSide },
    { wetLevel: 1.85, wetBand: 4.2, wetSheen: 0.62, bumpScale: 1.85, bumpStrength: 0.56, aoStrength: 0.72, aoBaseY: 0.3, causticStrength: 0.55, time, splashZone: [CURUG.x, 0.6, 32.2, 11.2], horizon },
  );
  const pathMat = makeSculptedSurfaceMaterial(
    { map: hillside, vertexColors: true, side: THREE.DoubleSide },
    { wetLevel: 0.38, wetBand: 1.0, wetSheen: 0.32, bumpScale: 3.4, bumpStrength: 0.54, aoStrength: 0.62, aoBaseY: 0.25, splashZone: [CURUG.x, 0.4, 32.2, 8.8], horizon },
  );
  const white = colour('#ffffff');

  const parts: Record<string, THREE.Mesh<THREE.BufferGeometry, THREE.Material>> = {
    cliff: new THREE.Mesh(buildCliff(), cliffMat),
    moss: buildMoss(moss, mossNormal, skyColor, time),
    stones: buildStones(rock, rockNormal, horizon, time),
    path: new THREE.Mesh(buildPath(), pathMat),
    visitor: new THREE.Mesh(buildVisitor(), makeMatte({ vertexColors: true })),
    ferns: buildPlants(makeCutoutClumpGeometry(7, 0.78, 0.36, 0.72, 0.04, 701), fernTex, fernNormal, Math.round(90 * plants), [0.9, 1.8], 61, skyColor, time),
    leaves: buildPlants(makeCutoutClumpGeometry(5, 0.88, 0.58, 0.88, 0.08, 702), taroTex, taroNormal, Math.round(60 * plants), [0.9, 1.9], 62, skyColor, time),
    pool: new THREE.Mesh(buildPool(), pool),
    falls: new THREE.Mesh(buildFalls(), makeFallsMaterial(strands, time, skyColor, sunColor)),
    mist: new THREE.Mesh(buildMist(), mist),
  };
  Object.entries(parts).forEach(([name, part]) => {
    part.name = `waterfall-${name}`;
    group.add(part);
  });
  // Before the rest of the garden and what is nearest first, so that nothing behind the moss is drawn in vain
  parts.stones.renderOrder = -3;
  parts.visitor.renderOrder = -3;
  parts.moss.renderOrder = -2;
  parts.cliff.renderOrder = -1;
  // See-through things after everything solid, from the back to the front
  parts.pool.renderOrder = 6;
  parts.falls.renderOrder = 7;
  parts.mist.renderOrder = 8;

  return {
    group,
    update(elapsed, mood) {
      time.value = elapsed;
      pool.color.copy(mood.horizon);
      mist.color.copy(mood.horizon).lerp(white, 0.45);
      skyColor.copy(mood.horizon);
      if (mood.sunColor) sunColor.copy(mood.sunColor);
      else sunColor.copy(mood.horizon).lerp(white, 0.35);
      (cliffMat.userData.skyColor as THREE.Color).copy(mood.horizon);
      (pathMat.userData.skyColor as THREE.Color).copy(mood.horizon);
      (parts.stones.material.userData.skyColor as THREE.Color).copy(mood.horizon);
    },
    dispose() {
      Object.values(parts).forEach((part) => {
        part.geometry.dispose();
        part.material.dispose();
        if (part instanceof THREE.InstancedMesh) part.dispose();
      });
      [noise, rock, rockNormal, moss, mossNormal, strands, soft].forEach((texture) => texture.dispose());
      [fernTex, fernNormal, taroTex, taroNormal].forEach((texture) => texture.dispose());
    },
  };
}
