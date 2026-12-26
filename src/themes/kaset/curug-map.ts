/**
 * Where the waterfall (curug) lies: numbers and small functions, no meshes.
 * terrace-world.ts shapes the hill and the walk with them, waterfall.ts builds the cliff and the water.
 */
import * as THREE from 'three';

const { clamp, lerp, smoothstep } = THREE.MathUtils;

/** A bowl in the hill that opens to the north, so the sun shines on the falls all day. */
export const CURUG = { x: -55.5, z: 27.5, rx: 9.2, rz: 8.8, pool: 0 } as const;
/** From the end of the lane up to the place where one sees the falls. */
export const CURUG_PATH = [
  { x: -46.8, z: 16, y: -0.08 },
  { x: -49.4, z: 17, y: 0.3 },
  { x: -51.6, z: 18.7, y: 0.85 },
  { x: -53, z: 20.6, y: 1.25 },
] as const;
export const CURUG_PATH_HALF = 0.95;
export const CURUG_VIEW = { x: -53, z: 20.6, radius: 2.1, y: 1.25 } as const;
/** West of this the lane has ended and the path begins. */
export const CURUG_WALK_X = -46.4;
/** Where the menu puts the visitor, and what they look at. */
export const CURUG_ARRIVAL = { x: -52.9, z: 18.9, lookX: -55.4, lookZ: 35, pitch: 0.045 } as const;

export function closestOnCurugPath(x: number, z: number): { dist: number; cx: number; cz: number; y: number } {
  let best = { dist: Infinity, cx: 0, cz: 0, y: 0 };
  for (let i = 0; i < CURUG_PATH.length - 1; i++) {
    const a = CURUG_PATH[i];
    const b = CURUG_PATH[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
    const cx = a.x + dx * t;
    const cz = a.z + dz * t;
    const dist = Math.hypot(x - cx, z - cz);
    if (dist < best.dist) best = { dist, cx, cz, y: lerp(a.y, b.y, t) };
  }
  return best;
}

/** `rho` is 1 on the wall of the bowl. `side` is 0 behind the falls and grows to both sides. */
function inBowl(x: number, z: number): { rho: number; side: number } {
  const ex = (x - CURUG.x) / CURUG.rx;
  const ez = (z - CURUG.z) / CURUG.rz;
  return { rho: Math.hypot(ex, ez), side: Math.abs(Math.atan2(ex, ez)) };
}

/** On the path, at the view or in the bowl, or closer to them than `margin`. */
export function isAtCurug(x: number, z: number, margin = 0): boolean {
  if (x > -44) return false;
  if (closestOnCurugPath(x, z).dist < CURUG_PATH_HALF + margin) return true;
  if (Math.hypot(x - CURUG_VIEW.x, z - CURUG_VIEW.z) < CURUG_VIEW.radius + margin) return true;
  return inBowl(x, z).rho < 1.02 + Math.min(margin, 3) * 0.05;
}

/** Moves a spot inside the bowl straight west or east over its rim. Everything else stays. */
export function outsideCurug(x: number, z: number): { x: number; z: number } {
  if (inBowl(x, z).rho >= 1.2) return { x, z };
  const reach = CURUG.rx * Math.sqrt(1.2 ** 2 - ((z - CURUG.z) / CURUG.rz) ** 2);
  return { x: CURUG.x + (x < CURUG.x ? -reach : reach), z };
}

/** Top of the cliff: high behind the falls, down to the `hill` on both sides. */
export function curugRimY(side: number, hill: number): number {
  return lerp(9.9, Math.max(hill, 2.6), smoothstep(side, 0.95, 1.7));
}

/** The bowl in the hill, given how high the ground at (x, z) lay before. The lane is cut into it afterwards. */
export function shapeCurug(x: number, z: number, y: number): number {
  if (x > -36 || x < -79 || z < 9) return y;
  const { rho, side } = inBowl(x, z);
  const rim = curugRimY(side, y);
  if (rho >= 1.08) return lerp(y, Math.max(y, rim), 1 - smoothstep(rho, 1.25, 2.05));
  const fromMiddle = Math.hypot((x - CURUG.x) / 7.2, (z - 30.6) / 6.5);
  const floor = 0.35 - 1.5 * (1 - smoothstep(fromMiddle, 0.5, 1));
  return lerp(floor, rim, smoothstep(rho, 0.95, 1.08));
}

/** Cuts the path into the ground. It begins where the lane ends, so it leaves the ground of the lane alone. */
export function carveCurugPath(x: number, z: number, y: number): number {
  const beyondLane = smoothstep(-x, 46.6, 48.4);
  if (beyondLane === 0) return y;
  const view = Math.hypot(x - CURUG_VIEW.x, z - CURUG_VIEW.z);
  const path = closestOnCurugPath(x, z);
  const away = Math.min(path.dist, Math.max(0, view - 1.5));
  // Towards the pool the ground falls away sooner than towards the hill
  const near = 1 - smoothstep(away, 1.4, z > CURUG_VIEW.z + 1 ? 3.6 : 5.4);
  return lerp(y, path.y - 0.06, near * beyondLane);
}

/** Keeps the visitor on the path and at the view. */
export function clampToCurug(pos: THREE.Vector3): void {
  const path = closestOnCurugPath(pos.x, pos.z);
  const dx = pos.x - CURUG_VIEW.x;
  const dz = pos.z - CURUG_VIEW.z;
  const view = Math.hypot(dx, dz);
  if (path.dist <= CURUG_PATH_HALF || view <= CURUG_VIEW.radius) return;
  if (view - CURUG_VIEW.radius < path.dist - CURUG_PATH_HALF) {
    pos.x = CURUG_VIEW.x + (dx / view) * CURUG_VIEW.radius;
    pos.z = CURUG_VIEW.z + (dz / view) * CURUG_VIEW.radius;
  } else {
    pos.x = path.cx + ((pos.x - path.cx) / path.dist) * CURUG_PATH_HALF;
    pos.z = path.cz + ((pos.z - path.cz) / path.dist) * CURUG_PATH_HALF;
  }
}
