/**
 * Where the irrigation canal lies: numbers and small functions, no meshes.
 * terrace-world.ts shapes the ground and the walk with them, canal.ts builds the concrete and the water.
 */
import * as THREE from 'three';

const { clamp, lerp, smoothstep } = THREE.MathUtils;

/** Straight north beside the paddies. Its outer sides lie on grid lines of the ground, so the grass meets the walls. */
export const CANAL = { x: -15.4, half: 0.78, wall: 0.42, start: 6.7, end: -18.6 } as const;
/** From the middle to the outside of a wall. */
export const CANAL_OUTER = CANAL.half + CANAL.wall;

export interface CanalReach {
  from: number;
  to: number;
  /** Heights of the wall, the water and the floor under it. */
  top: number;
  water: number;
  floor: number;
}

/** From the café down to the gate house, one step lower at every weir. The weirs stand where the bank has already come down. */
export const CANAL_REACHES: readonly CanalReach[] = [
  { from: 6.7, to: -10.1, top: -1.5, water: -1.93, floor: -2.45 },
  { from: -10.1, to: -14.2, top: -2.25, water: -2.62, floor: -3.1 },
  { from: -14.2, to: -18.6, top: -2.95, water: -3.32, floor: -3.8 },
];

export function canalReachAt(z: number): CanalReach {
  return CANAL_REACHES.find(({ to }) => z > to) ?? CANAL_REACHES[CANAL_REACHES.length - 1];
}

/** Nobody gets further than the top of the wall. */
export const CANAL_EDGE = CANAL.x - CANAL.half - 0.1;

/** One can walk here, from the certificate sign to the gate house. */
export const CANAL_WALK = [
  { x: -18.62, z: -6.4 },
  { x: -18.3, z: -8.8 },
  { x: -17.75, z: -10.4 },
  { x: -17.75, z: -17.6 },
] as const;
export const CANAL_WALK_HALF = 0.6;

export function closestOnCanalWalk(x: number, z: number): { dist: number; cx: number; cz: number } {
  let best = { dist: Infinity, cx: 0, cz: 0 };
  for (let i = 0; i < CANAL_WALK.length - 1; i++) {
    const a = CANAL_WALK[i];
    const dx = CANAL_WALK[i + 1].x - a.x;
    const dz = CANAL_WALK[i + 1].z - a.z;
    const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
    const cx = a.x + dx * t;
    const cz = a.z + dz * t;
    const dist = Math.hypot(x - cx, z - cz);
    if (dist < best.dist) best = { dist, cx, cz };
  }
  return best;
}

/** On the canal, its gate house or its bank, or closer to them than `margin`. */
export function isAtCanal(x: number, z: number, margin = 0): boolean {
  if (closestOnCanalWalk(x, z).dist < CANAL_WALK_HALF + margin) return true;
  return Math.abs(x - CANAL.x) < CANAL_OUTER + margin && z < CANAL.start + 1.2 + margin && z > CANAL.end - 2.9 - margin;
}

/** Height of the bank one walks on. It follows the steps of the canal without a stair. */
export function canalBankY(z: number): number {
  const lower = lerp(-2.32, -3.02, smoothstep(-z, 13, 14.4));
  return lerp(-1.35, lower, smoothstep(-z, 7.6, 10.2));
}

/** The ground at (x, z), given how high it lay before the canal was dug. */
export function carveCanal(x: number, z: number, y: number): number {
  if (z > 9 || z < -23 || x < -21 || x > -13.9) return y;
  const across = Math.abs(x - CANAL.x);
  const { top, floor } = canalReachAt(z);
  if (across < CANAL_OUTER - 0.02 && z < CANAL.start + 0.2 && z > CANAL.end - 0.2) return floor - 0.35;
  const walked = z < -7.4;
  const bank = walked ? canalBankY(z) - 0.04 : top - 0.1;
  const along = smoothstep(z, -23, -20.6) * (1 - smoothstep(z, 7.4, 8.6));
  const near = 1 - smoothstep(across, CANAL_OUTER + (walked ? 2 : 0.5), CANAL_OUTER + (walked ? 4.6 : 3));
  return lerp(y, bank, near * along);
}

export interface FeederPoint {
  readonly x: number;
  readonly z: number;
  readonly y: number;
}

/**
 * Feeder canal linking the eastern overflow of the waterfall pool, along the northern shoulder
 * of jalan tikus and under the trail bridge, into the head of the main canal at CANAL.start.
 */
export const FEEDER_CANAL_POINTS: readonly FeederPoint[] = [
  { x: -47.8, z: 24.4, y: -0.02 },
  { x: -45.2, z: 22.0, y: -0.18 },
  { x: -43.6, z: 15.6, y: -0.78 },
  { x: -42.4, z: 12.4, y: -0.92 },
  { x: -36.5, z: 12.8, y: -1.18 },
  { x: -31.5, z: 11.4, y: -1.36 },
  { x: -27.2, z: 9.4, y: -1.56 },
  { x: -24.0, z: 8.0, y: -1.68 },
  { x: -19.8, z: 7.2, y: -1.80 },
  { x: -18.2, z: 7.1, y: -1.85 },
  { x: -16.4, z: 7.0, y: -1.90 },
  { x: CANAL.x, z: CANAL.start, y: CANAL_REACHES[0].water },
] as const;

export const FEEDER_HALF = 0.56;
export const FEEDER_WALL = 0.32;

const FEEDER_SEGS = (() => {
  let acc = 0;
  return FEEDER_CANAL_POINTS.slice(0, -1).map((a, i) => {
    const b = FEEDER_CANAL_POINTS[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const seg = { a, b, dx: b.x - a.x, dz: b.z - a.z, len, start: acc };
    acc += len;
    return seg;
  });
})();
const FEEDER_TOTAL = FEEDER_SEGS.reduce((sum, s) => sum + s.len, 0);

export function closestOnFeederCanal(x: number, z: number): {
  dist: number;
  cx: number;
  cz: number;
  y: number;
  t: number;
  tx: number;
  tz: number;
} {
  let best = { dist: Infinity, cx: 0, cz: 0, y: 0, t: 0, tx: 1, tz: 0 };
  for (const seg of FEEDER_SEGS) {
    const { a, b, dx, dz, len, start } = seg;
    const u = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
    const cx = a.x + dx * u;
    const cz = a.z + dz * u;
    const dist = Math.hypot(x - cx, z - cz);
    if (dist < best.dist) {
      best = {
        dist,
        cx,
        cz,
        y: lerp(a.y, b.y, u),
        t: (start + u * len) / FEEDER_TOTAL,
        tx: dx / len,
        tz: dz / len,
      };
    }
  }
  return best;
}

/** On the feeder canal channel or its walls, or closer than `margin`. */
export function isNearFeederCanal(x: number, z: number, margin = 0): boolean {
  if (x > -14 || x < -50 || z < 5.5 || z > 26) return false;
  return closestOnFeederCanal(x, z).dist < FEEDER_HALF + FEEDER_WALL + margin;
}

/** Shapes the terrain trench for the feeder canal while leaving jalan tikus, trail bridge, and test hills intact. */
export function carveFeederCanal(x: number, z: number, y: number, laneDist: number, pathDist: number): number {
  if (x > -14.5 || x < -49.5 || z < 5.5 || z > 26) return y;
  if (laneDist < 1.55 || pathDist < 1.55) return y;
  const f = closestOnFeederCanal(x, z);
  if (f.dist > 2.8) return y;
  const endFade = smoothstep(f.t, 0.06, 0.14) * (1 - smoothstep(f.t, 0.94, 0.99));
  const cover = smoothstep(Math.min(laneDist, pathDist), 1.55, 2.45);
  const pdx = Math.max(0, -24.2 - x, x - -14.8);
  const pdz = Math.max(0, 10.6 - z, z - 19.6);
  const parkFade = smoothstep(Math.hypot(pdx, pdz), 0.3, 1.25);
  const weight = endFade * cover * parkFade;
  if (weight <= 0) return y;
  const inner = 1 - smoothstep(f.dist, FEEDER_HALF + 0.05, FEEDER_HALF + FEEDER_WALL + 0.15);
  const outer = 1 - smoothstep(f.dist, FEEDER_HALF + FEEDER_WALL + 0.2, 2.75);
  const target = lerp(f.y + 0.14, f.y - 0.42, inner);
  return lerp(y, target, outer * weight);
}
