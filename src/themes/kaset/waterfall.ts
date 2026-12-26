/** The waterfall (curug) at the end of the lane: cliff, falls, pool, moss, stones, plants and the path up to it. */
import * as THREE from 'three';
import { CURUG, CURUG_PATH, CURUG_VIEW, closestOnCurugPath, curugRimY, isAtCurug } from './curug-map';
import {
  makeBroadleafClusterGeometry,
  makeFernClumpGeometry,
  makeMatte,
  makeMossyBoulderGeometry,
  sampleTerrainY,
  seedRand,
} from './terrace-world';
import {
  Sheet,
  fbm2,
  makeNoiseTexture,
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
  update: (elapsed: number, mood: { horizon: THREE.Color }) => void;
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
  ctx.fillRect(0, 0, 512, 512);
  // Stratified volcanic rock blocks for crisp geological facets
  for (let i = 0; i < 180; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const w = 16 + rand() * 68;
    const h = 9 + rand() * 30;
    const v = 124 + rand() * 88;
    ctx.fillStyle = `rgba(${v},${v + 2},${v - 7},${0.18 + rand() * 0.24})`;
    ctx.fillRect(x, y, w, h);
  }
  // Vertical wet seepage streaks and mineral speckles
  for (let i = 0; i < 3000; i++) {
    const v = 86 + rand() * 160;
    ctx.fillStyle = `rgba(${v},${v},${v - 12},0.18)`;
    ctx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 3.2, 5 + rand() * 48);
  }
  // Fine quartz / basalt veins for wet cliff highlight contrast
  for (let i = 0; i < 70; i++) {
    ctx.strokeStyle = `rgba(224,228,218,${0.12 + rand() * 0.2})`;
    ctx.lineWidth = 0.7 + rand() * 1.4;
    let x = rand() * 512;
    let y = rand() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 3; s++) {
      x += (rand() - 0.5) * 28;
      y += 8 + rand() * 24;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Crisp dark rock fractures
  for (let i = 0; i < 340; i++) {
    ctx.strokeStyle = `rgba(20,23,18,${0.22 + rand() * 0.38})`;
    ctx.lineWidth = 0.8 + rand() * 2.2;
    let x = rand() * 512;
    let y = rand() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 3; s++) {
      x += (rand() - 0.5) * 22;
      y += 10 + rand() * 28;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function buildCliff(): THREE.BufferGeometry {
  const ACROSS = 96;
  const UP = 34;
  const SPAN = 1.72;
  const rock = [colour('#605e50'), colour('#47473c'), colour('#7c7663')];
  const moss = [colour('#659631'), colour('#8cc240'), colour('#3f6c25')];
  const wet = colour('#22261f');
  const grass = colour('#2b4a20');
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
    const mossy = clamp((fbm2(angle * 7 + 2, y * 0.42 + 8) - 0.36) * 3.2 + (t - 0.45) * 0.9, 0, 1) * (1 - inFall(angle) * 0.8);
    const green = moss[0].clone().lerp(moss[noise2(angle * 22, y * 1.6) > 0.5 ? 1 : 2], noise2(angle * 15 + 4, y * 1.1));
    const c = rock[0].clone()
      .lerp(rock[fbm2(angle * 9, y * 0.8) > 0.5 ? 1 : 2], fbm2(angle * 13, y) * 0.9)
      .lerp(green, mossy);
    if (j > UP - 1) c.lerp(grass, clamp((j - UP + 1) / 2, 0, 1));
    c.lerp(wet, inFall(angle) * 0.75 + (1 - smoothstep(y, 0, 1.1)) * 0.45);
    return { x: point.x, y: point.y, z: point.z, u: (angle * CURUG.rx) / 5, v: y / 5, c };
  })), true);
  return sheet.toGeometry();
}

/** 2x2 botanical atlas of hanging cliff plants (heart-leaf vine, pinnate fern, moss cushion, sunlit creeper). */
function paintMoss(ctx: CanvasRenderingContext2D, rand: () => number) {
  const leafShape = (x: number, y: number, w: number, h: number, rot: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.45);
    ctx.bezierCurveTo(w * 0.65, -h * 0.55, w * 0.72, h * 0.15, 0, h * 0.65);
    ctx.bezierCurveTo(-w * 0.72, h * 0.15, -w * 0.65, -h * 0.55, 0, -h * 0.45);
    ctx.fill();
    ctx.restore();
  };

  const upperShadow = (qx: number, qy: number, count: number, maxY: number) => {
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1;
      const lx = 128 + u * 88;
      const arch = 1 - u * u;
      const ly = 16 + (1 - arch) * 34 + rand() * maxY;
      const c = rand() > 0.45 ? 'rgba(34,62,24,0.88)' : 'rgba(48,86,30,0.85)';
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(qx + lx, qy + ly, 6 + rand() * 11 * (0.4 + 0.6 * arch), 5 + rand() * 9, (rand() - 0.5) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  // Quadrant (0, 0) -> UV [0..0.5, 0.5..1]: Heart-leaf philodendron / betel vine
  {
    const [qx, qy] = [0, 0];
    upperShadow(qx, qy, 38, 66);
    for (let s = 0; s < 12; s++) {
      const sx = 38 + rand() * 180;
      const mid = clamp(1 - Math.abs(sx - 128) / 104, 0, 1);
      const from = 14 + (1 - mid) * 44 + rand() * 28;
      const len = Math.min(238 - from, (64 + rand() * 158) * (0.35 + 0.65 * mid));
      if (len < 34) continue;
      let cx = sx;
      ctx.strokeStyle = 'rgba(42,60,24,0.92)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(qx + cx, qy + from);
      const pts: Array<[number, number, number]> = [];
      for (let d = 8; d < len; d += 10 + rand() * 5) {
        const t = d / len;
        cx = clamp(cx + (rand() - 0.5) * 7 + Math.sin(d * 0.08 + s) * 1.8, 22, 234);
        const cy = from + d;
        ctx.lineTo(qx + cx, qy + cy);
        pts.push([cx, cy, t]);
      }
      ctx.stroke();
      for (const [lx, ly, t] of pts) {
        const side = rand() > 0.5 ? 1 : -1;
        const size = (1 - t * 0.45) * (9 + rand() * 8);
        const sun = rand();
        const col = sun > 0.62 ? '#9fd048' : sun > 0.25 ? '#69a634' : '#3d6e26';
        leafShape(qx + lx + side * (size * 0.45), qy + ly, size, size * 1.25, side * (0.45 + rand() * 0.45), col);
        if (rand() > 0.4) {
          leafShape(qx + lx - side * (size * 0.35), qy + ly + 3, size * 0.78, size, -side * (0.5 + rand() * 0.4), '#4c802b');
        }
      }
    }
  }

  // Quadrant (1, 0) -> UV [0.5..1, 0.5..1]: Hanging pinnate cliff fern fronds
  {
    const [qx, qy] = [256, 0];
    upperShadow(qx, qy, 32, 54);
    for (let f = 0; f < 10; f++) {
      const baseX = 76 + rand() * 104;
      const baseY = 16 + rand() * 34;
      const spread = ((baseX - 128) / 56) * 0.42 + (rand() - 0.5) * 0.35;
      const len = 88 + rand() * 136;
      const shadow = f < 4;
      const col = shadow ? '#356122' : rand() > 0.45 ? '#88c03d' : '#58942e';
      ctx.strokeStyle = shadow ? 'rgba(30,52,18,0.9)' : 'rgba(56,88,28,0.9)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(qx + baseX, qy + baseY);
      const steps = 16;
      for (let k = 1; k <= steps; k++) {
        const t = k / steps;
        const px = clamp(baseX + Math.sin(spread) * len * t * 0.78 + Math.sin(t * 3 + f) * 4, 16, 240);
        const py = clamp(baseY + len * t, 16, 242);
        ctx.lineTo(qx + px, qy + py);
        const pinnaLen = Math.sin(Math.pow(t, 0.65) * Math.PI) * (13 + rand() * 6);
        if (pinnaLen > 2.2) {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(qx + px, qy + py);
            ctx.rotate(spread * 0.4 + side * 1.12);
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.ellipse(0, pinnaLen * 0.5, 2.2 + (1 - t) * 1.4, pinnaLen * 0.58, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      ctx.stroke();
    }
  }

  // Quadrant (0, 1) -> UV [0..0.5, 0..0.5]: Dense mossy cushion & bird's-nest fern crown
  {
    const [qx, qy] = [0, 256];
    upperShadow(qx, qy, 46, 86);
    for (let b = 0; b < 7; b++) {
      const bx = 64 + rand() * 128;
      const by = 22 + rand() * 44;
      const ang = ((bx - 128) / 70) * 0.55 + (rand() - 0.5) * 0.3;
      leafShape(qx + bx, qy + by, 14 + rand() * 9, 44 + rand() * 30, ang, rand() > 0.5 ? '#6ba335' : '#4a7d28');
    }
    for (let m = 0; m < 190; m++) {
      const u = rand() * 2 - 1;
      const lx = 128 + u * 98;
      const arch = clamp(1 - u * u * 0.85, 0, 1);
      const ly = 24 + (1 - arch) * 32 + rand() * (148 * arch + 36);
      if (ly > 236 || lx < 16 || lx > 240) continue;
      const c = rand() > 0.62 ? '#98cb44' : rand() > 0.28 ? '#5b932d' : '#2d551e';
      leafShape(qx + lx, qy + ly, 4 + rand() * 5, 5 + rand() * 7, (rand() - 0.5) * 2.2, c);
    }
  }

  // Quadrant (1, 1) -> UV [0.5..1, 0..0.5]: Sunlit small-leaf trailing creeper cascade
  {
    const [qx, qy] = [256, 256];
    upperShadow(qx, qy, 34, 62);
    for (let v = 0; v < 15; v++) {
      const sx = 34 + rand() * 188;
      const mid = clamp(1 - Math.abs(sx - 128) / 108, 0, 1);
      const from = 14 + (1 - mid) * 42 + rand() * 30;
      const len = Math.min(238 - from, (58 + rand() * 165) * (0.32 + 0.68 * mid));
      if (len < 28) continue;
      let cx = sx;
      for (let d = 0; d < len; d += 5.5) {
        const t = d / len;
        if (t > 0.72 && rand() < (t - 0.68) * 1.1) continue;
        cx = clamp(cx + (rand() - 0.5) * 5 + Math.sin(d * 0.07 + v) * 1.6, 18, 238);
        const cy = from + d;
        const size = (1 - t * 0.52) * (5 + rand() * 5.5);
        const sun = rand();
        const col = sun > 0.58 ? '#b3db52' : sun > 0.24 ? '#78b236' : '#3d6f24';
        leafShape(qx + cx + (rand() - 0.5) * 6, qy + cy, size, size * 1.3, (rand() - 0.5) * 1.8, col);
      }
    }
  }
}

const MOSS_TILES: readonly [number, number][] = [
  [0, 0.5],
  [0.5, 0.5],
  [0, 0],
  [0.5, 0],
];

function makeMossAtlasMaterial(texture: THREE.Texture, skyColor: THREE.Color): THREE.MeshLambertMaterial {
  const material = new THREE.MeshLambertMaterial({ map: texture, alphaTest: 0.42, side: THREE.DoubleSide });
  material.defines = { LEAF: '' };
  material.userData.skyColor = skyColor;
  material.customProgramCacheKey = () => 'waterfall-moss-atlas';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSkyColor = { value: skyColor };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aTile;\nvarying vec3 vMossWorldPos;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vMapUv * 0.45 + aTile + 0.025;')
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
      .replace('#include <common>', '#include <common>\nvarying vec3 vMossWorldPos;\nuniform vec3 uSkyColor;')
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
        #ifdef LEAF
          vec3 skyward = viewMatrix[1].xyz;
          float facingDown = min(dot(normal, skyward), 0.0);
          normal = normalize(normal + (0.4 - 2.0 * facingDown) * skyward);
          diffuseColor.rgb *= 1.0 + 0.55 * facingDown;
        #endif
        diffuseColor.rgb += 0.016;`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        vec3 mV = normalize(cameraPosition - vMossWorldPos);
        vec3 mSun = normalize(vec3(0.45, 0.72, 0.52));
        vec3 mH = normalize(mV + mSun);
        vec3 mWn = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        float cuticle = pow(max(dot(mWn, mH), 0.0), 22.0) * 0.14;
        float rimGlow = pow(1.0 - abs(dot(mWn, mV)), 2.5) * 0.16;
        vec3 mEnergy = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
        totalEmissiveRadiance += (vec3(0.82, 0.96, 0.45) * rimGlow + uSkyColor * cuticle)
          * clamp(dot(mEnergy, vec3(0.333)) * 1.4, 0.04, 1.15);`,
      );
  };
  return material;
}

function buildMoss(texture: THREE.Texture, skyColor: THREE.Color): THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material> {
  const rand = seedRand(526);
  const cards: Array<{ matrix: THREE.Matrix4; tint: THREE.Color; tile: readonly [number, number] }> = [];
  for (let tries = 0; cards.length < 180 && tries < 3000; tries++) {
    const angle = (rand() * 2 - 1) * 1.6;
    const top = cliffTopY(angle);
    if (inFall(angle) > 0.35) continue;
    const y = lerp(1.6, top + 0.35, rand() ** 0.7);
    const narrowPillar = inFall(angle) > 0.04 || Math.abs(angle) < 0.09;
    const frameCanopy = !narrowPillar && Math.abs(angle) > 0.65 && y > 6.2;
    const push = narrowPillar ? 0.09 + rand() * 0.06 : frameCanopy ? 0.36 + rand() * 0.34 : 0.08 + rand() * 0.14;
    const { x, z } = onCliff(angle, y, push);
    const width = narrowPillar ? 0.72 + rand() * 0.68 : 1.3 + rand() * 1.9;
    const height = Math.min(y + 0.18, narrowPillar ? 1.5 + rand() * 2.1 : 1.8 + rand() * 3.0);
    const sunlit = clamp((y - 5.5) / 4.2, 0, 1);
    const pitch = (frameCanopy ? 0.24 + rand() * 0.16 : 0.06) + (rand() - 0.5) * 0.08;
    const yaw = angle + Math.PI + (frameCanopy ? (angle > 0 ? -0.32 : 0.32) : 0) + (rand() - 0.5) * 0.65;
    const tile = narrowPillar
      ? MOSS_TILES[rand() > 0.5 ? 3 : 0]
      : y < 4.5 && rand() > 0.45
        ? MOSS_TILES[2]
        : MOSS_TILES[Math.floor(rand() * MOSS_TILES.length)];
    cards.push({
      matrix: placeAt(x, y, z, [pitch, yaw, (rand() - 0.5) * 0.14], [width, height, 1]),
      tint: new THREE.Color().setHSL(0.22 + rand() * 0.07, 0.25 + 0.22 * rand(), 0.72 + sunlit * 0.14 + rand() * 0.22),
      tile,
    });
  }
  // Nearest first: leaves behind other leaves are then skipped, and most of the moss lies behind other moss
  const fromView = ({ matrix: { elements } }: { matrix: THREE.Matrix4 }) =>
    Math.hypot(elements[12] - CURUG_VIEW.x, elements[14] - CURUG_VIEW.z);
  cards.sort((a, b) => fromView(a) - fromView(b));
  const card = new THREE.PlaneGeometry(1, 1, 1, 2).translate(0, -0.5, 0);
  const cPos = card.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cPos.count; i++) {
    const hang = -cPos.getY(i);
    cPos.setZ(i, Math.sin(hang * Math.PI) * 0.16 - 0.04);
  }
  card.computeVertexNormals();
  const tiles = new Float32Array(cards.length * 2);
  cards.forEach(({ tile }, i) => {
    tiles[i * 2] = tile[0];
    tiles[i * 2 + 1] = tile[1];
  });
  card.setAttribute('aTile', new THREE.InstancedBufferAttribute(tiles, 2));
  const mesh = new THREE.InstancedMesh(card, makeMossAtlasMaterial(texture, skyColor), cards.length);
  cards.forEach(({ matrix, tint }, i) => {
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, tint);
  });
  return mesh;
}

/** Long soft strands and fine silk water filaments, light and dark. */
function paintStrands(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.fillStyle = '#707478';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 560; i++) {
    const fine = rand() > 0.35;
    const v = rand() > 0.4 ? 255 : 26;
    const alpha = fine ? 0.14 + rand() * 0.34 : 0.08 + rand() * 0.22;
    const x = rand() * 512;
    const y = rand() * 512;
    const height = fine ? 70 + rand() * 290 : 120 + rand() * 340;
    const width = fine ? 1.5 + rand() * 5.5 : 8 + rand() * rand() * 28;
    const strand = ctx.createLinearGradient(x, 0, x + width, 0);
    strand.addColorStop(0, `rgba(${v},${v},${v},0)`);
    strand.addColorStop(0.5, `rgba(${v},${v},${v},${alpha})`);
    strand.addColorStop(1, `rgba(${v},${v},${v},0)`);
    ctx.fillStyle = strand;
    // Twice, so that it repeats from top to bottom
    ctx.fillRect(x, y, width, height);
    ctx.fillRect(x, y - 512, width, height);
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

/** Lit like everything else, so the falls turn golden in the evening and grey at night. */
function makeFallsMaterial(strands: THREE.Texture, time: { value: number }, skyColor: THREE.Color): THREE.MeshLambertMaterial {
  const material = new THREE.MeshLambertMaterial({
    map: strands, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.uniforms.uSkyColor = { value: skyColor };
    const fallVarying = 'varying vec3 vFallWorldPos;';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${fallVarying}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\nvFallWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${fallVarying}\nuniform float uTime;\nuniform vec3 uSkyColor;`)
      .replace('#include <color_fragment>', '')
      .replace(
        '#include <map_fragment>',
        `
        float t = vColor.g;
        vec2 at = vec2(vMapUv.x * max(0.35, vColor.r), vMapUv.y);
        float slow = texture2D(map, vec2(at.x * 1.15, at.y * 0.52 - uTime * 0.42)).r;
        float quick = texture2D(map, vec2(at.x * 2.15 + 0.4, at.y * 0.85 - uTime * 0.7)).r;
        float fineFilm = texture2D(map, vec2(at.x * 3.8 + 0.17, at.y * 1.25 - uTime * 0.98)).r;
        float silk = pow(clamp(slow * 0.42 + quick * 0.36 + fineFilm * 0.28 + t * 0.08, 0.0, 1.0), 1.28);
        float strand = smoothstep(0.32, 0.74, silk);
        float spray = smoothstep(0.70, 1.0, t) * (0.28 + 0.12 * fineFilm);
        float edge = smoothstep(0.0, 0.18, vMapUv.x + (slow - 0.5) * 0.24)
          * smoothstep(0.0, 0.18, 1.0 - vMapUv.x + (quick - 0.5) * 0.24);
        vec3 fallEye = normalize(cameraPosition - vFallWorldPos);
        float rimSpark = pow(1.0 - abs(fallEye.y), 2.2) * (0.14 + 0.2 * fineFilm);
        vec3 shadowWater = mix(vec3(0.41, 0.62, 0.68), uSkyColor * 0.45 + vec3(0.34, 0.52, 0.58), 0.35);
        diffuseColor.rgb = mix(shadowWater, vec3(0.98, 1.0, 1.0), clamp(strand + spray + rimSpark * 0.45, 0.0, 1.0));
        diffuseColor.a = edge * clamp(0.45 + strand * 0.52 + t * 0.18 - smoothstep(0.84, 1.0, t) * 0.08, 0.0, 1.0);`,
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
  for (const [ox, oy, rad, alpha] of [[64, 66, 54, 0.72], [44, 62, 34, 0.45], [84, 62, 34, 0.45], [64, 48, 36, 0.4]]) {
    const soft = ctx.createRadialGradient(ox + (rand() - 0.5) * 4, oy, 0, ox, oy, rad);
    soft.addColorStop(0, `rgba(245,252,255,${alpha})`);
    soft.addColorStop(0.5, `rgba(240,250,255,${alpha * 0.36})`);
    soft.addColorStop(1, 'rgba(240,250,255,0)');
    ctx.fillStyle = soft;
    ctx.fillRect(0, 0, 128, 128);
  }
}

function buildMist(): THREE.BufferGeometry {
  const sheet = new Sheet();
  FEET.forEach((foot, idx) => [0, 1].forEach((far) => {
    const scale = idx === 2 ? 0.52 : 1;
    const width = (3.1 + far * 1.3) * scale;
    const height = (1.85 + far * 1.05) * scale;
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => sheet.point({
      x: foot.x + (far - 0.5) * 1.0 * scale - a * width,
      y: 0.72 + far * 0.52 * scale + b * height,
      z: foot.z - 0.3 - far * 0.45 * scale,
      u: a * 0.5 + 0.5,
      v: b * 0.5 + 0.5,
      c: colour('#ffffff'),
    }));
    sheet.triangles(corners[0], corners[1], corners[2], corners[0], corners[2], corners[3]);
  }));
  return sheet.toGeometry();
}

function buildStones(rockTexture: THREE.Texture, horizon: THREE.Color): THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material> {
  const rand = seedRand(808);
  const stones: THREE.Matrix4[] = [];
  const stone = (x: number, z: number, size: number, lift = 0, tall = 1) => {
    const y = Math.max(sampleTerrainY(x, z), -0.35) + lift;
    const turn: [number, number, number] = [(rand() - 0.5) * 0.3, rand() * 6, (rand() - 0.5) * 0.3];
    stones.push(placeAt(x, y, z, turn, [size, size * tall, size]));
  };
  BOULDERS.forEach((boulder) => stone(...boulder));
  // Small ones along both sides of the path
  for (let i = 0; i < 26; i++) {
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
  const geo = makeMossyBoulderGeometry();
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  const col = geo.attributes.color as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);
  const darkRock = colour('#353b34');
  const midRock = colour('#585d53');
  const mossShade = colour('#5c8e2d');
  const mossBright = colour('#96ca48');
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const [vx, vy, vz] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const side = clamp(1 - Math.abs(norm.getY(i)), 0, 1);
    uvs[i * 2] = vx * 1.1 + vz * 0.85;
    uvs[i * 2 + 1] = lerp(vz * 1.15, vy * 1.25, side);
    const up = clamp((norm.getY(i) - 0.12) * 1.45, 0, 1);
    const patch = fbm2(vx * 3.8 + 4, vz * 3.8 + 9);
    tmp.copy(darkRock).lerp(midRock, patch);
    tmp.lerp(mossShade.clone().lerp(mossBright, clamp(up * 0.8 + patch * 0.4, 0, 1)), clamp(up * (0.72 + 0.45 * patch), 0, 1));
    col.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  const material = makeSculptedSurfaceMaterial(
    { map: rockTexture, vertexColors: true },
    { wetLevel: 0.28, wetBand: 0.75, wetSheen: 0.38, bumpScale: 0.9, bumpStrength: 0.32, splashZone: [CURUG.x, 0.2, 32.2, 8.0], horizon },
  );
  const mesh = new THREE.InstancedMesh(geo, material, stones.length);
  stones.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
  return mesh;
}

function makeFoliageMaterial(skyColor: THREE.Color, pinnate: number): THREE.MeshLambertMaterial {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  material.defines = { LEAF: '' };
  material.userData.skyColor = skyColor;
  material.customProgramCacheKey = () => 'waterfall-foliage';
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSkyColor = { value: skyColor };
    shader.uniforms.uPinnate = { value: pinnate };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#ifndef USE_UV\n#define USE_UV\n#endif\n#include <common>\nvarying vec2 vLeafUv;\nvarying vec3 vLeafWorldPos;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvLeafUv = uv;')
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
      .replace('#include <common>', '#include <common>\nvarying vec2 vLeafUv;\nvarying vec3 vLeafWorldPos;\nuniform vec3 uSkyColor;\nuniform float uPinnate;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float mid = abs(vLeafUv.x - 0.5) * 2.0;
        float midrib = exp(-mid * 18.0) * (1.0 - vLeafUv.y * 0.4);
        float chev = vLeafUv.y * mix(8.5, 13.0, uPinnate) - mid * mix(3.2, 4.4, uPinnate);
        float sideVein = pow(max(0.0, cos(chev * 6.283185)), 9.0) * smoothstep(0.05, 0.22, mid) * (1.0 - smoothstep(0.68, 0.98, mid));
        float lobe = mix(1.0, 0.88 + 0.14 * sin(chev * 6.283185), uPinnate * smoothstep(0.18, 0.72, mid));
        vec3 baseShade = mix(vec3(0.42, 0.62, 0.38), vec3(1.18, 1.24, 0.92), smoothstep(0.08, 0.92, vLeafUv.y));
        diffuseColor.rgb *= baseShade * lobe;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.38 + vec3(0.08, 0.12, 0.02), clamp(midrib * 0.62 + sideVein * 0.28, 0.0, 0.75));
        diffuseColor.rgb *= 1.0 - smoothstep(0.75, 1.0, mid) * 0.18;`,
      )
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
        #ifdef LEAF
          vec3 skyward = viewMatrix[1].xyz;
          float facingDown = min(dot(normal, skyward), 0.0);
          normal = normalize(normal + (0.4 - 2.0 * facingDown) * skyward);
          diffuseColor.rgb *= 1.0 + 0.55 * facingDown;
        #endif
        float ribSlope = sign(vLeafUv.x - 0.5) * exp(-abs(vLeafUv.x - 0.5) * 28.0) * 0.18;
        normal = normalize(normal + vec3(ribSlope, 0.0, 0.0));
        diffuseColor.rgb += 0.016;`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        vec3 lV = normalize(cameraPosition - vLeafWorldPos);
        vec3 lSun = normalize(vec3(0.45, 0.72, 0.52));
        vec3 lH = normalize(lV + lSun);
        vec3 lWn = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        float cuticle = pow(max(dot(lWn, lH), 0.0), 28.0) * 0.16;
        float subsurf = pow(clamp(dot(-lV, lSun), 0.0, 1.0), 2.5) * 0.22 + smoothstep(0.45, 1.0, vLeafUv.y) * 0.06;
        vec3 lEnergy = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
        totalEmissiveRadiance += (vec3(0.68, 0.92, 0.34) * subsurf + uSkyColor * cuticle)
          * clamp(dot(lEnergy, vec3(0.333)) * 1.4, 0.04, 1.15);`,
      );
  };
  return material;
}

/** Leaves around the bowl and the path, out of the way of who walks there and of the view of the falls. */
function buildPlants(leaf: THREE.BufferGeometry, count: number, sizes: [number, number], seed: number, skyColor: THREE.Color, pinnate: number): THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material> {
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
  const mesh = new THREE.InstancedMesh(leaf, makeFoliageMaterial(skyColor, pinnate), spots.length);
  const greens = [colour('#7cb860'), colour('#96cb6c'), colour('#649c50'), colour('#aad472')];
  spots.forEach((matrix, i) => {
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, greens[i % greens.length]);
  });
  return mesh;
}

const UNDER_LANE = { x: -46.1, z: 15.84, y: -0.24 };

function buildPath(): THREE.BufferGeometry {
  const sheet = new Sheet();
  // The texture under it is grass, so the soil is redder than it looks
  const [damp, dry] = [colour('#a5664a'), colour('#c88a6a')];
  // Texture and colour come from the place on the ground, so that the path and the round place at its end show no seam
  const onGround = (x: number, y: number, z: number): SheetPoint => ({
    x, y, z, u: x * 0.3, v: z * 0.3, c: damp.clone().lerp(dry, clamp((fbm2(x * 0.9, z * 0.9) - 0.25) * 2, 0, 1)),
  });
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
      );
    });
  }), true);
  const { x, y, z } = CURUG_VIEW;
  // Its rim goes into the ground too
  sheet.skin([[0, 0.05], [0.8, 0.05], [1.5, 0.05], [2.15, 0.05], [2.6, -0.3]].map(([reach, lift]) =>
    Array.from({ length: 25 }, (_, i) => {
      const turn = (i / 24) * Math.PI * 2;
      const r = reach * (1 + (noise2(i % 24, 3) - 0.5) * 0.18);
      return onGround(x + Math.sin(turn) * r, y + lift, z + Math.cos(turn) * r);
    })));
  return sheet.toGeometry();
}

/** Someone who sits on a boulder and looks at the falls, seen from behind. */
function buildVisitor(): THREE.BufferGeometry {
  const sheet = new Sheet();
  const seat = placeAt(VISITOR.x, VISITOR.y, VISITOR.z, [0, VISITOR.turn, 0]);
  const add = (part: THREE.BufferGeometry, hex: string, matrix: THREE.Matrix4) => sheet.add(part, hex, seat.clone().multiply(matrix));
  const shirt = '#dcdcd6';
  const skin = '#a97a55';
  const jeans = '#39475c';
  add(new THREE.CapsuleGeometry(0.3, 0.62, 4, 12), shirt, placeAt(0, 0.52, 0, [0.1, 0, 0], [1.12, 1, 0.78]));
  add(new THREE.CylinderGeometry(0.075, 0.08, 0.16, 8), skin, placeAt(0, 1.1, 0));
  add(new THREE.SphereGeometry(0.2, 14, 12), skin, placeAt(0, 1.28, 0.02));
  add(new THREE.SphereGeometry(0.225, 14, 12), '#17130f', placeAt(0, 1.33, -0.035, [0, 0, 0], [1, 1.02, 1]));
  for (const side of [-1, 1]) {
    add(new THREE.CapsuleGeometry(0.09, 0.5, 3, 8), shirt, placeAt(side * 0.36, 0.55, 0.06, [0.22, 0, side * 0.16]));
    add(new THREE.CapsuleGeometry(0.13, 0.6, 3, 8), jeans, placeAt(side * 0.17, 0.1, 0.42, [Math.PI / 2 - 0.2, 0, 0]));
    add(new THREE.CapsuleGeometry(0.1, 0.5, 3, 8), jeans, placeAt(side * 0.18, -0.2, 0.82, [0.2, 0, 0]));
  }
  return sheet.toGeometry();
}

/** `plants` thins out the leaves for devices that cannot draw them all. */
export function buildWaterfall(hillside: THREE.Texture, horizon: THREE.Color, plants = 1): WaterfallHandle {
  const group = new THREE.Group();
  group.name = 'waterfall';
  const time = { value: 0 };
  const noise = makeNoiseTexture();
  const rock = paintTexture(512, 512, 31, paintRock);
  const moss = paintTexture(512, 512, 12, paintMoss);
  moss.wrapS = moss.wrapT = THREE.ClampToEdgeWrapping;
  moss.anisotropy = rock.anisotropy = 1;
  const strands = paintTexture(512, 512, 5, paintStrands);
  strands.colorSpace = THREE.NoColorSpace;
  const soft = paintTexture(128, 128, 1, paintMist);
  const pool = makeWaterMaterial({ deep: '#038184', horizon, noise, time, shine: 0.22, waves: 1.25 });
  const mist = new THREE.MeshBasicMaterial({
    map: soft, color: horizon.clone(), transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide,
  });
  const skyColor = horizon.clone();
  const cliffMat = makeSculptedSurfaceMaterial(
    { map: rock, vertexColors: true, side: THREE.DoubleSide },
    { wetLevel: 1.4, wetBand: 3.2, wetSheen: 0.42, bumpScale: 0.65, bumpStrength: 0.34, splashZone: [CURUG.x, 0.4, 32.2, 9.5], horizon },
  );
  const white = colour('#ffffff');

  const parts: Record<string, THREE.Mesh<THREE.BufferGeometry, THREE.Material>> = {
    cliff: new THREE.Mesh(buildCliff(), cliffMat),
    moss: buildMoss(moss, skyColor),
    stones: buildStones(rock, horizon),
    path: new THREE.Mesh(buildPath(), makeMatte({ map: hillside, vertexColors: true, side: THREE.DoubleSide })),
    visitor: new THREE.Mesh(buildVisitor(), makeMatte({ vertexColors: true })),
    ferns: buildPlants(makeFernClumpGeometry(), Math.round(90 * plants), [0.9, 1.8], 61, skyColor, 1),
    leaves: buildPlants(makeBroadleafClusterGeometry(), Math.round(60 * plants), [0.9, 1.9], 62, skyColor, 0),
    pool: new THREE.Mesh(buildPool(), pool),
    falls: new THREE.Mesh(buildFalls(), makeFallsMaterial(strands, time, skyColor)),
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
      (cliffMat.userData.skyColor as THREE.Color).copy(mood.horizon);
      (parts.stones.material.userData.skyColor as THREE.Color).copy(mood.horizon);
    },
    dispose() {
      Object.values(parts).forEach((part) => {
        part.geometry.dispose();
        part.material.dispose();
        if (part instanceof THREE.InstancedMesh) part.dispose();
      });
      [noise, rock, moss, strands, soft].forEach((texture) => texture.dispose());
    },
  };
}
