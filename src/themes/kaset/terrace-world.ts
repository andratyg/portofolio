import * as THREE from 'three';
import {
  CANAL,
  CANAL_EDGE,
  CANAL_WALK_HALF,
  FEEDER_HALF,
  canalBankY,
  carveCanal,
  carveFeederCanal,
  closestOnCanalWalk,
  closestOnFeederCanal,
  isAtCanal,
  isNearFeederCanal,
} from './canal-map';
import { CURUG_WALK_X, carveCurugPath, clampToCurug, closestOnCurugPath, isAtCurug, outsideCurug, shapeCurug } from './curug-map';
import {
  buildCafeRoof,
  cafeCeilingY,
  cafeWallShape,
  makeBambooWeaveTexture,
  makeLanternGeometry,
  makeRiverStoneTexture,
  makeShingleTexture,
} from './cafe-building';
import {
  COCONUT_CROWN,
  POTTED_CROWN,
  makePalmCrownGeometry,
  makePalmTrunkGeometry,
  type Palm,
} from './coconut-palm';
import { mergeStaticMeshes, splitInstancesByArea } from './scene-optimize';
import { SECTIONS, type InteractTarget, type WorkspaceTab } from './scene-types';

export interface TerraceWorldMood {
  mistColor: THREE.Color;
  mistOpacity: number;
  lampEmissive: number;
  sunColor: THREE.Color;
  horizon: THREE.Color;
}

export interface BogorWorldHandle {
  group: THREE.Group;
  interactables: Array<{
    id: string;
    position: THREE.Vector3;
    radius: number;
    target: InteractTarget;
    mesh: THREE.Object3D;
  }>;
  update: (elapsed: number, dt: number, mood: TerraceWorldMood, reducedMotion: boolean, viewer: THREE.Vector3) => void;
  getGroundHeight: (x: number, z: number) => number;
  clampPlayerPosition: (pos: THREE.Vector3) => void;
  /** Hide the pickup mesh once the visitor takes the flashlight (stand stays). */
  setFlashlightTaken: (taken: boolean) => void;
  /** The grass on the hills. */
  hillside: THREE.Texture;
  dispose: () => void;
}

/** Small wooden stand beside the left exit doorway holding the pickup flashlight. */
export const FLASHLIGHT_SPOT = { x: -11.6, z: 7.35 } as const;

const FONT_SANS = '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif';
const FONT_MONO = '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, monospace';

const DESK_BOUNDS: Aabb2D = { minX: -4.55, maxX: 4.55, minZ: -2.45, maxZ: 2.55 };
const RAIL_Z = -2.55;
const GATE_MIN_X = 4.6;
const GATE_MAX_X = 7.4;
const STAIR_END_Z = -5.4;
const TERRACE_Y = -1.15;
const TIER1_Y = -2.35;
const TIER2_Y = -2.85;
const TIER3_Y = -3.45;

/** They frame the view on both sides and lean towards it, except the two that lean away from the roof of the café. */
export const COCONUT_PALMS: readonly Palm[] = [
  { x: -20.2, z: -10.4, height: 8, lean: [-0.7, -0.6], scale: 1.15 },
  { x: -20.2, z: -15.8, height: 7.8, lean: [0.6, -0.3], scale: 1.2 },
  { x: -12.2, z: -17.2, height: 6.2, lean: [0.9, -0.35], scale: 1.1, paddy: TIER3_Y },
  { x: 14.6, z: -6.5, height: 6.9, lean: [-1.0, -0.4], scale: 1.15 },
  { x: 15.6, z: -11.8, height: 6.6, lean: [-0.9, 0.25], scale: 1.18 },
  { x: 12.4, z: -17.4, height: 6.1, lean: [-0.8, -0.3], scale: 1.08, paddy: TIER3_Y },
  { x: -17.4, z: 3.4, height: 6.6, lean: [-0.5, -1.2], scale: 1.15 },
  { x: 16.4, z: 3.0, height: 6.4, lean: [0.6, -1.1], scale: 1.12 },
];
const SAUNG_CENTER = { x: -4.4, z: -8.4 };
const SAUNG_FLOOR_Y = -1.98;

export interface Aabb2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Circle2D {
  x: number;
  z: number;
  radius: number;
}

export interface TrailWaypoint {
  x: number;
  z: number;
  y: number;
}

export const CAFE_HALL_LAYOUT = {
  desk: DESK_BOUNDS,
  barCollider: { minX: -3.98, maxX: 3.98, minZ: 10.94, maxZ: 12.16 } as Aabb2D,
  barStoolsCollider: { minX: -3.98, maxX: 3.98, minZ: 10.02, maxZ: 10.76 } as Aabb2D,
  barCounterWidth: 7.8,
  barCounterDepth: 1.12,
  barCenterZ: 11.55,
  barBackWallZ: 13.1,
  barStoolZ: 10.38,
  barStoolXs: [-2.7, -0.9, 0.9, 2.7] as const,
  innerColumnXs: [-6.4, 6.4] as readonly [number, number],
  columnZs: [7.8, 13.1] as readonly [number, number],
  innerColumnColliders: [
    { minX: -6.4 - 0.48, maxX: -6.4 + 0.48, minZ: 7.8 - 0.48, maxZ: 7.8 + 0.48 },
    { minX: 6.4 - 0.48, maxX: 6.4 + 0.48, minZ: 7.8 - 0.48, maxZ: 7.8 + 0.48 },
  ] as readonly Aabb2D[],
  arecaPalmCollider: { x: 11.55, z: 11.95, radius: 0.55 } as Circle2D,
  tables: [
    { x: -9.2, z: 0.6, radius: 1.25 },
    { x: -9.0, z: 4.8, radius: 1.25 },
    { x: 9.2, z: 0.6, radius: 1.25 },
    { x: 9.2, z: 5.2, radius: 1.25 },
    { x: -4.8, z: 5.6, radius: 1.25 },
  ] as readonly Circle2D[],
  lounge: { minX: 7.1, maxX: 10.9, minZ: 9.25, maxZ: 12.2 } as Aabb2D,
  planter: { minX: -12.5, maxX: -10.0, minZ: 10.65, maxZ: 12.85 } as Aabb2D,
  doorway: { wallX: -12.6, minZ: 8.1, maxZ: 10.7, passMinZ: 8.45, passMaxZ: 10.35 },
  baristaAisle: { minX: -5.4, maxX: 5.4, minZ: 12.16, maxZ: 12.78 } as Aabb2D,
} as const;

export const PARKING_LOT_BOUNDS: Aabb2D = { minX: -24.2, maxX: -14.8, minZ: 10.6, maxZ: 19.6 };
export const PARKING_LOT_Y = -1.62;
const PARKING_MOTOR_COLLIDERS: readonly Aabb2D[] = [
  { minX: -22.5, maxX: -20.5, minZ: 12.0, maxZ: 13.05 },
  { minX: -22.5, maxX: -20.5, minZ: 13.55, maxZ: 14.6 },
  { minX: -22.5, maxX: -20.5, minZ: 16.65, maxZ: 17.7 },
  { minX: -17.3, maxX: -15.3, minZ: 16.4, maxZ: 17.45 },
];
const PARKING_RIDER_COLLIDERS: readonly Circle2D[] = [
  { x: -19.2, z: 13.3, radius: 0.42 },
  { x: -19.1, z: 14.6, radius: 0.42 },
];

export const TRAIL_WAYPOINTS: readonly TrailWaypoint[] = [
  { x: -12.6, z: 9.4, y: TERRACE_Y },
  { x: -15.0, z: 9.4, y: -1.65 },
  { x: -17.8, z: 8.0, y: -1.52 },
  { x: -19.5, z: 4.0, y: -1.32 },
  { x: -19.8, z: -0.8, y: -1.25 },
  { x: -18.6, z: -5.8, y: -1.35 },
];

export const PARKING_ENTRY_WAYPOINT: TrailWaypoint = { x: -16.8, z: 10.6, y: PARKING_LOT_Y };

/** Winding narrow "jalan tikus" (alleyway/motorbike path) exiting the parking lot west/southwest into the hillside trees. */
export const JALAN_TIKUS_WAYPOINTS: readonly TrailWaypoint[] = [
  { x: -24.0, z: 15.6, y: PARKING_LOT_Y },
  { x: -27.5, z: 16.4, y: -1.52 },
  { x: -31.8, z: 15.0, y: -1.28 },
  { x: -36.5, z: 16.6, y: -0.95 },
  { x: -41.5, z: 14.8, y: -0.52 },
  { x: -46.8, z: 16.0, y: -0.08 },
];
export const JALAN_TIKUS_HALF_WIDTH = 0.92;

function closestOnJalanTikus(x: number, z: number): { dist: number; cx: number; cz: number; y: number } {
  let bestDist = Infinity;
  let bestCx = JALAN_TIKUS_WAYPOINTS[0].x;
  let bestCz = JALAN_TIKUS_WAYPOINTS[0].z;
  let bestY = JALAN_TIKUS_WAYPOINTS[0].y;
  for (let i = 0; i < JALAN_TIKUS_WAYPOINTS.length - 1; i++) {
    const a = JALAN_TIKUS_WAYPOINTS[i];
    const b = JALAN_TIKUS_WAYPOINTS[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lenSq = dx * dx + dz * dz;
    const t = lenSq > 1e-6 ? THREE.MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / lenSq, 0, 1) : 0;
    const px = a.x + dx * t;
    const pz = a.z + dz * t;
    const dist = Math.hypot(x - px, z - pz);
    if (dist < bestDist) {
      bestDist = dist;
      bestCx = px;
      bestCz = pz;
      bestY = THREE.MathUtils.lerp(a.y, b.y, t);
    }
  }
  return { dist: bestDist, cx: bestCx, cz: bestCz, y: bestY };
}

export function isInJalanTikus(x: number, z: number, margin = 0): boolean {
  return closestOnJalanTikus(x, z).dist <= JALAN_TIKUS_HALF_WIDTH + margin;
}

/** Between the landing outside the café door and the parking lot one can walk anywhere. */
const PARKING_CONNECTOR: Aabb2D = { minX: -18.8, maxX: -14.8, minZ: 9.0, maxZ: 11.2 };

/** How far (x, z) lies outside this rectangle. */
function outsideOf({ minX, maxX, minZ, maxZ }: Aabb2D, x: number, z: number): number {
  return Math.hypot(Math.max(0, minX - x, x - maxX), Math.max(0, minZ - z, z - maxZ));
}

export function isInParkingArea(x: number, z: number, margin = 0): boolean {
  return (
    x >= PARKING_LOT_BOUNDS.minX - margin &&
    x <= PARKING_LOT_BOUNDS.maxX + margin &&
    z >= PARKING_LOT_BOUNDS.minZ - margin &&
    z <= PARKING_LOT_BOUNDS.maxZ + margin
  );
}

export const TRAIL_HALF_WIDTH = 1.25;
export const OVERLOOK_CLEARING: Circle2D = { x: -18.6, z: -5.8, radius: 2.5 };

const OVERLOOK_BENCH_COLLIDER: Aabb2D = { minX: -20.15, maxX: -19.05, minZ: -7.15, maxZ: -5.25 };

/**
 * Where the four signposts stand, how far each board is turned, and from which direction it
 * is read. The hut's sign has the terrace wall close in front, so it is read more from the side.
 */
export const SIGN_POSTS: Readonly<Record<WorkspaceTab, { x: number; z: number; turn: number; approach: number }>> = {
  portfolio: { x: 7.9, z: -1.3, turn: -0.35, approach: -0.35 },
  journey: { x: -1.6, z: -7.2, turn: 0.42, approach: 1.02 },
  contact: { x: -6.0, z: -1.2, turn: 0.38, approach: 0.38 },
  certificates: { x: -17.6, z: -6.6, turn: 0.45, approach: 0.45 },
};
/** Around a sign: as wide as its board, and with reading distance on the side it is read from. */
const SIGN_KEEP_OUT = { side: 0.66, front: 1.7, back: 0.5 };

/** The marker above a sign helps to find it from afar. Up close it would fill the view, so it shrinks away. */
export function signPinScale(distance: number): number {
  return THREE.MathUtils.smoothstep(distance, 1.1, 2.2);
}

const SAUNG_POST_OFFSETS: ReadonlyArray<[number, number]> = [
  [-1.52, -1.52],
  [1.52, -1.52],
  [-1.52, 1.52],
  [1.52, 1.52],
];

/** 0 at the desk and anywhere under the roof, 1 from a few steps outside. */
export function outsideCafe(x: number, z: number): number {
  return THREE.MathUtils.smoothstep(Math.max(Math.abs(x) - 12.6, z - 13.4, -2.6 - z), 0, 7);
}

export function isInMountainVistaCorridor(x: number, z: number): boolean {
  return z <= -17.5 && Math.abs(x) < 9.5 + Math.max(0, (-18 - z) * 0.22);
}

/** The slope behind the third paddy, which the rice terraces of `rice-valley.ts` step down. */
export const PADDY_SLOPE = { from: -18.85, to: -48, halfWidth: 13.2, spread: 0.16 } as const;

/** Where the terraces begin at a distance `x` from the middle: they get wider going down. */
export function paddySlopeStart(x: number): number {
  return PADDY_SLOPE.from - Math.max(0, Math.abs(x) - PADDY_SLOPE.halfWidth) / PADDY_SLOPE.spread;
}

export function isOnPaddySlope(x: number, z: number): boolean {
  return z <= paddySlopeStart(x) && z >= PADDY_SLOPE.to;
}

/** The lie of the land under the terraces. At the sides it runs into the hills. */
export function samplePaddySlopeY(x: number, z: number): number {
  const down = PADDY_SLOPE.from - z;
  const middle =
    -3.95 -
    down * 0.184 +
    THREE.MathUtils.smoothstep(down, 0, 7) *
      (Math.sin(x * 0.17 + z * 0.09 + 0.6) * 0.4 + Math.sin(x * 0.33 - z * 0.06 + 2) * 0.22);
  const side = THREE.MathUtils.smoothstep(Math.abs(x) / (PADDY_SLOPE.halfWidth + down * PADDY_SLOPE.spread), 0.7, 1);
  return THREE.MathUtils.lerp(middle, sampleTerrainY(x, z) - 0.05, side);
}

function closestOnTrail(
  x: number,
  z: number,
  startIdx: number,
  throatRadius = 0.95,
): { dist: number; cx: number; cz: number; y: number; radius: number } {
  let bestDist = Infinity;
  let bestCx = TRAIL_WAYPOINTS[startIdx].x;
  let bestCz = TRAIL_WAYPOINTS[startIdx].z;
  let bestY = TRAIL_WAYPOINTS[startIdx].y;
  let bestRadius = startIdx === 0 ? throatRadius : TRAIL_HALF_WIDTH;

  for (let i = startIdx; i < TRAIL_WAYPOINTS.length - 1; i++) {
    const a = TRAIL_WAYPOINTS[i];
    const b = TRAIL_WAYPOINTS[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lenSq = dx * dx + dz * dz;
    const t = lenSq > 1e-6 ? THREE.MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / lenSq, 0, 1) : 0;
    const px = a.x + dx * t;
    const pz = a.z + dz * t;
    const dist = Math.hypot(x - px, z - pz);
    const r = i === 0 ? throatRadius : TRAIL_HALF_WIDTH;
    if (dist - r < bestDist - bestRadius) {
      bestDist = dist;
      bestCx = px;
      bestCz = pz;
      bestY = THREE.MathUtils.lerp(a.y, b.y, t);
      bestRadius = r;
    }
  }

  const cDist = Math.hypot(x - OVERLOOK_CLEARING.x, z - OVERLOOK_CLEARING.z);
  if (cDist - OVERLOOK_CLEARING.radius < bestDist - bestRadius) {
    bestDist = cDist;
    bestCx = OVERLOOK_CLEARING.x;
    bestCz = OVERLOOK_CLEARING.z;
    bestY = TRAIL_WAYPOINTS[TRAIL_WAYPOINTS.length - 1].y;
    bestRadius = OVERLOOK_CLEARING.radius;
  }

  return { dist: bestDist, cx: bestCx, cz: bestCz, y: bestY, radius: bestRadius };
}

export function isInTrailCorridor(x: number, z: number, margin = 0): boolean {
  if (isInParkingArea(x, z, margin)) return true;
  if (isInJalanTikus(x, z, margin)) return true;
  for (let i = 0; i < TRAIL_WAYPOINTS.length - 1; i++) {
    const a = TRAIL_WAYPOINTS[i];
    const b = TRAIL_WAYPOINTS[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lenSq = dx * dx + dz * dz;
    const t = lenSq > 1e-6 ? THREE.MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / lenSq, 0, 1) : 0;
    const px = a.x + dx * t;
    const pz = a.z + dz * t;
    const r = (i === 0 ? 0.95 : TRAIL_HALF_WIDTH) + margin;
    if (Math.hypot(x - px, z - pz) <= r) return true;
  }
  return Math.hypot(x - OVERLOOK_CLEARING.x, z - OVERLOOK_CLEARING.z) <= OVERLOOK_CLEARING.radius + margin;
}

/** Boards that point to the waterfall. The first one hangs on the post of the lane's own sign. */
export const CURUG_SIGNS: readonly { x: number; y: number; z: number; turn: number; postY?: number }[] = [
  { x: -24.45, y: -0.16, z: 14.38, turn: Math.PI * 0.42 },
  { x: -20.5, y: 0.3, z: 9.7, turn: Math.PI * 0.5, postY: -0.5 },
  { x: -48.7, y: 1.92, z: 15.1, turn: Math.PI * 0.5 - 0.2, postY: 1.1 },
];

/** The lane ends here, and the path to the waterfall begins. */
const LANE_END = JALAN_TIKUS_WAYPOINTS[JALAN_TIKUS_WAYPOINTS.length - 1];

/** Free ground near the path to the waterfall, for the trees that stood in its way. */
const BESIDE_CURUG: readonly { x: number; z: number }[] = [
  { x: -49.4, z: 10.4 },
  { x: -52.6, z: 13.2 },
  { x: -56, z: 15.2 },
  { x: -58.8, z: 13.2 },
  { x: -61.6, z: 17.4 },
  { x: -54.6, z: 10.4 },
  { x: -60.2, z: 10.6 },
  { x: -51.8, z: 8 },
];

interface TreeSpot {
  x: number;
  z: number;
  /** How far the trunk is stretched, and the crown. */
  h: number;
  s: number;
}

/**
 * Trees on the hills behind and beside the café and past the end of the lane: what a visitor
 * sees when turning away from the mountains. The trees and bushes on the crest hide where the
 * ground stops, so they stay when `plants` thins out the slopes for a weaker device.
 */
export function plantBackHills(
  plants: number,
  taken: ReadonlyArray<{ x: number; z: number }> = [],
): { trees: TreeSpot[]; bushes: Array<{ x: number; z: number; s: number }> } {
  const rand = seedRand(2417);
  const spots: TreeSpot[] = [];
  const plant = (x: number, z: number, h: number, s: number, gap: number): boolean => {
    const tooClose = (other: { x: number; z: number }) => Math.hypot(other.x - x, other.z - z) < gap;
    if (Math.abs(x) < 16 && z < 18) return false;
    if (isInTrailCorridor(x, z, 3) || taken.some(tooClose) || spots.some(tooClose)) return false;
    spots.push({ x, z, h, s });
    return true;
  };

  // Past the last stones of the lane
  [
    [-4.9, -1.9],
    [-5.4, 2.4],
    [-3.2, 5.0],
    [-2.6, -4.9],
    [-8.3, 0.4],
  ].forEach(([dx, dz]) => plant(LANE_END.x + dx, LANE_END.z + dz, 4 + rand() * 1.2, 1.4 + rand() * 0.4, 2));

  // Along the south and the west crest
  for (let x = -62; x <= 62; x += 3.2) {
    plant(x + (rand() - 0.5) * 1.8, 41 + rand() * 5, 4.2 + rand() * 1.6, 1.5 + rand() * 0.5, 1.6);
  }
  for (let z = 39; z >= -12; z -= 3.2) {
    plant(-60 - rand() * 5, z + (rand() - 0.5) * 1.8, 4.2 + rand() * 1.6, 1.5 + rand() * 0.5, 1.6);
  }

  // Loosely down the slopes in between
  let left = Math.round(72 * plants);
  for (let tries = 0; left > 0 && tries < 1600; tries++) {
    const x = -60 + rand() * 118;
    const z = -10 + rand() * 51;
    if (x > -48 && z < 22) continue;
    if (plant(x, z, 3 + rand() * 2.4, 1.1 + rand() * 0.8, 3.4)) left--;
  }

  // They are drawn in this order: nearest to the walk first, so leaves behind other leaves are skipped
  const fromWalk = ({ x, z }: TreeSpot) => Math.max(-44 - x, z - 18);
  spots.sort((a, b) => fromWalk(a) - fromWalk(b));

  // Low leaves between the trunks on the crest, where the sky would show through
  const bushes: Array<{ x: number; z: number; s: number }> = [];
  const bush = (x: number, z: number) => bushes.push({ ...outsideCurug(x, z), s: 1.3 + rand() ** 2 * 2 });
  for (let x = -63; x <= 63; x += 1.9) bush(x + (rand() - 0.5) * 2.4, 42.5 + rand() * 4);
  for (let z = 43; z >= -14; z -= 1.9) bush(-61.5 - rand() * 4, z + (rand() - 0.5) * 2.4);

  // The hill east of the terrace, crest first. It comes last so that nothing above changes place
  const before = spots.length;
  for (let z = 38; z >= -17; z -= 3.2) {
    plant(57 + rand() * 6, z + (rand() - 0.5) * 1.8, 4.2 + rand() * 1.6, 1.5 + rand() * 0.5, 1.6);
  }
  left = Math.round(16 * plants);
  for (let tries = 0; left > 0 && tries < 400; tries++) {
    if (plant(23 + rand() * 32, -9 + rand() * 22, 3 + rand() * 2.4, 1.1 + rand() * 0.8, 3.4)) left--;
  }
  spots.push(...spots.splice(before).sort((a, b) => a.x - b.x));
  for (let z = 40; z >= -18; z -= 1.9) bush(60 + rand() * 4, z + (rand() - 0.5) * 2.4);

  // What stood where the waterfall is now moves over its rim or beside its path. All others keep their place and shape
  const inTheWay = ({ x, z }: { x: number; z: number }) => isAtCurug(x, z, 3);
  const placed = [...taken, ...spots.filter((tree) => !inTheWay(tree))];
  const trees = spots.flatMap((tree) => {
    if (!inTheWay(tree)) return [tree];
    const free = [outsideCurug(tree.x, tree.z), ...BESIDE_CURUG].find(
      (spot) => !inTheWay(spot) && placed.every((other) => Math.hypot(other.x - spot.x, other.z - spot.z) >= 1.6),
    );
    if (!free) return [];
    placed.push(free);
    return [{ ...tree, ...free }];
  });
  return { trees, bushes };
}

/** Soft random patches `size` units wide, from 0 to 1. */
function groundPatches(x: number, z: number, size: number): number {
  const at = (i: number, j: number) => {
    const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const i = Math.floor(x / size);
  const j = Math.floor(z / size);
  const u = THREE.MathUtils.smoothstep(x / size - i, 0, 1);
  const v = THREE.MathUtils.smoothstep(z / size - j, 0, 1);
  const { lerp } = THREE.MathUtils;
  return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v);
}

export function seedRand(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

interface KeyDef {
  label: string;
  units: number;
  sub?: string;
  small?: boolean;
  align?: 'left' | 'center' | 'right';
  arrowStack?: true;
}

const THINKPAD_ROWS: KeyDef[][] = [
  // Row 0: F-row (sum = 15.00u)
  [
    { label: 'Esc', units: 1.0, small: true },
    { label: 'F1', units: 0.93, small: true },
    { label: 'F2', units: 0.93, small: true },
    { label: 'F3', units: 0.93, small: true },
    { label: 'F4', units: 0.93, small: true },
    { label: 'F5', units: 0.93, small: true },
    { label: 'F6', units: 0.93, small: true },
    { label: 'F7', units: 0.93, small: true },
    { label: 'F8', units: 0.93, small: true },
    { label: 'F9', units: 0.93, small: true },
    { label: 'F10', units: 0.93, small: true },
    { label: 'F11', units: 0.93, small: true },
    { label: 'F12', units: 0.93, small: true },
    { label: 'Home', units: 0.94, small: true },
    { label: 'End', units: 0.94, small: true },
    { label: 'Del', units: 0.96, small: true },
  ],
  // Row 1: Numbers (sum = 15.00u)
  [
    { label: '`', sub: '~', units: 1 },
    { label: '1', sub: '!', units: 1 },
    { label: '2', sub: '@', units: 1 },
    { label: '3', sub: '#', units: 1 },
    { label: '4', sub: '$', units: 1 },
    { label: '5', sub: '%', units: 1 },
    { label: '6', sub: '^', units: 1 },
    { label: '7', sub: '&', units: 1 },
    { label: '8', sub: '*', units: 1 },
    { label: '9', sub: '(', units: 1 },
    { label: '0', sub: ')', units: 1 },
    { label: '-', sub: '_', units: 1 },
    { label: '=', sub: '+', units: 1 },
    { label: 'Backspace', units: 2, small: true, align: 'right' },
  ],
  // Row 2: QWERTY (sum = 15.00u)
  [
    { label: 'Tab', units: 1.5, small: true, align: 'left' },
    ...'QWERTYUIOP'.split('').map((l) => ({ label: l, units: 1 })),
    { label: '[', sub: '{', units: 1 },
    { label: ']', sub: '}', units: 1 },
    { label: '\\', sub: '|', units: 1.5 },
  ],
  // Row 3: Home row (sum = 15.00u)
  [
    { label: 'Caps', units: 1.75, small: true, align: 'left' },
    ...'ASDFGHJKL'.split('').map((l) => ({ label: l, units: 1 })),
    { label: ';', sub: ':', units: 1 },
    { label: "'", sub: '"', units: 1 },
    { label: 'Enter', units: 2.25, small: true, align: 'right' },
  ],
  // Row 4: Bottom alpha (sum = 15.00u)
  [
    { label: 'Shift', units: 2.25, small: true, align: 'left' },
    ...'ZXCVBNM'.split('').map((l) => ({ label: l, units: 1 })),
    { label: ',', sub: '<', units: 1 },
    { label: '.', sub: '>', units: 1 },
    { label: '/', sub: '?', units: 1 },
    { label: 'Shift', units: 2.75, small: true, align: 'right' },
  ],
  // Row 5: Modifiers + single 5.5u Spacebar + inverted-T arrows (sum = 15.00u)
  [
    { label: 'Fn', units: 0.9, small: true },
    { label: 'Ctrl', units: 1.1, small: true },
    { label: 'Win', units: 0.9, small: true },
    { label: 'Alt', units: 1.0, small: true },
    { label: '', units: 5.5 },
    { label: 'Alt', units: 0.9, small: true },
    { label: 'Prt', units: 0.85, small: true },
    { label: 'Ctrl', units: 0.85, small: true },
    { label: '◄', units: 1.0, small: true },
    { label: '▲', units: 1.0, small: true, arrowStack: true },
    { label: '►', units: 1.0, small: true },
  ],
];

interface PlacedKey {
  def: KeyDef;
  row: number;
  cx: number;
  cz: number;
  w: number;
  d: number;
}

/**
 * Builds the 6-row ANSI ThinkPad E14 keyboard assembly (keycaps, legend overlay,
 * red TrackPoint precisely at the G/H/B seam, 3-button TrackPoint bar, and trackpad).
 */
export function buildThinkPadKeyboard(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'thinkpad-keyboard';

  const keyMat = new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.72, metalness: 0.06 });
  const keyDeckMat = new THREE.MeshStandardMaterial({ color: '#191c22', roughness: 0.82, metalness: 0.06 });
  const padMat = new THREE.MeshStandardMaterial({ color: '#24282e', roughness: 0.54, metalness: 0.14 });
  const trackRedMat = new THREE.MeshStandardMaterial({
    color: '#d41f2a',
    emissive: new THREE.Color('#8f1119'),
    emissiveIntensity: 0.3,
    roughness: 0.68,
    metalness: 0.04,
  });

  const kbW = 1.86;
  const kbZMin = -0.51;
  const kbZMax = 0.23;
  const kbD = kbZMax - kbZMin;
  const totalUnits = 15.0;
  const unitW = kbW / totalUnits;
  const gapX = 0.011;
  const gapZ = 0.013;
  const fRowD = 0.076;
  const mainRowD = (kbD - fRowD - gapZ * 5) / 5;
  const keyH = 0.022;
  const keyCenterY = 0.091;

  // Recessed dark keyboard tray
  const well = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.008, 0.78), keyDeckMat);
  well.position.set(0, 0.08, -0.14);
  group.add(well);

  const placed: PlacedKey[] = [];
  let zCursor = kbZMin;
  let gRightX = 0;
  let hLeftX = 0;
  let bCenterX = 0;
  let row3BottomZ = 0;
  let row4TopZ = 0;

  THINKPAD_ROWS.forEach((rowDefs, r) => {
    const rowD = r === 0 ? fRowD : mainRowD;
    const cz = zCursor + rowD / 2;
    let xCursor = -kbW / 2;

    rowDefs.forEach((def) => {
      const slotW = def.units * unitW;
      const w = Math.max(0.04, slotW - gapX);
      const cx = xCursor + slotW / 2;

      if (r === 3 && def.label === 'G') gRightX = xCursor + slotW;
      if (r === 3 && def.label === 'H') hLeftX = xCursor;
      if (r === 3) row3BottomZ = zCursor + rowD;
      if (r === 4 && def.label === 'B') bCenterX = cx;
      if (r === 4) row4TopZ = zCursor;

      if (def.arrowStack) {
        const halfD = (rowD - 0.008) / 2;
        placed.push({ def: { label: '▲', units: def.units, small: true }, row: r, cx, cz: cz - halfD / 2 - 0.004, w, d: halfD });
        placed.push({ def: { label: '▼', units: def.units, small: true }, row: r, cx, cz: cz + halfD / 2 + 0.004, w, d: halfD });
      } else {
        const d = r === 5 && (def.label === '◄' || def.label === '►') ? (rowD - 0.008) / 2 : rowD;
        const adjZ = r === 5 && (def.label === '◄' || def.label === '►') ? cz + rowD / 4 + 0.002 : cz;
        placed.push({ def, row: r, cx, cz: adjZ, w, d });
      }
      xCursor += slotW;
    });
    zCursor += rowD + gapZ;
  });

  // Single instanced draw call for all sculpted keycaps
  const keyGeo = new THREE.BoxGeometry(1, keyH, 1);
  const keys = new THREE.InstancedMesh(keyGeo, keyMat, placed.length);
  const dummy = new THREE.Object3D();
  placed.forEach((k, i) => {
    dummy.position.set(k.cx, keyCenterY, k.cz);
    dummy.scale.set(k.w, 1, k.d);
    dummy.updateMatrix();
    keys.setMatrixAt(i, dummy.matrix);
  });
  keys.instanceMatrix.needsUpdate = true;
  group.add(keys);

  // Crisp shared legend CanvasTexture positioned right atop the keycaps (1 draw call)
  const cw = 1024;
  const ch = Math.round((kbD / kbW) * cw);
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, cw, ch);
    ctx.textBaseline = 'middle';
    const toPxX = (x: number) => ((x + kbW / 2) / kbW) * cw;
    const toPxY = (z: number) => ((z - kbZMin) / kbD) * ch;

    placed.forEach((k) => {
      const px = toPxX(k.cx);
      const py = toPxY(k.cz);
      const pw = (k.w / kbW) * cw;
      const ph = (k.d / kbD) * ch;

      // Subtle bevel rim highlight so keys read sharply even in bright light
      ctx.strokeStyle = 'rgba(255,255,255,0.11)';
      ctx.lineWidth = 1.5;
      makeRoundedRect(ctx, px - pw / 2 + 1.5, py - ph / 2 + 1.5, pw - 3, ph - 3, 5);
      ctx.stroke();

      if (k.def.label === '') return; // Blank spacebar top

      // Home-row homing bars on F and J
      if (k.def.label === 'F' || k.def.label === 'J') {
        ctx.fillStyle = 'rgba(240,244,248,0.72)';
        ctx.fillRect(px - 10, py + ph * 0.28, 20, 2.5);
      }

      ctx.fillStyle = 'rgba(242,245,250,0.9)';
      if (k.def.sub) {
        ctx.font = `600 ${Math.round(ph * 0.28)}px ${FONT_MONO}`;
        ctx.textAlign = 'left';
        ctx.fillText(k.def.sub, px - pw * 0.32, py - ph * 0.2);
        ctx.font = `700 ${Math.round(ph * 0.32)}px ${FONT_MONO}`;
        ctx.fillText(k.def.label, px - pw * 0.32, py + ph * 0.16);
      } else {
        const fontSize = k.def.small
          ? Math.max(10, Math.round(Math.min(ph * 0.34, k.def.label.length > 4 ? pw * 0.16 : pw * 0.3)))
          : Math.round(ph * 0.39);
        ctx.font = `700 ${fontSize}px ${FONT_SANS}`;
        if (k.def.align === 'left') {
          ctx.textAlign = 'left';
          ctx.fillText(k.def.label, px - pw * 0.38, py + 1);
        } else if (k.def.align === 'right') {
          ctx.textAlign = 'right';
          ctx.fillText(k.def.label, px + pw * 0.38, py + 1);
        } else {
          ctx.textAlign = 'center';
          ctx.fillText(k.def.label, px, py + 1);
        }
      }
    });
  }
  const legendTex = new THREE.CanvasTexture(canvas);
  legendTex.colorSpace = THREE.SRGBColorSpace;
  legendTex.anisotropy = 4;
  legendTex.needsUpdate = true;

  const legendMat = new THREE.MeshBasicMaterial({
    map: legendTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const legendPlane = new THREE.Mesh(new THREE.PlaneGeometry(kbW, kbD), legendMat);
  legendPlane.rotation.x = -Math.PI / 2;
  legendPlane.position.set(0, 0.1035, (kbZMin + kbZMax) / 2);
  group.add(legendPlane);

  // Red TrackPoint nub computed directly at the seam between G, H, and B
  const tpX = (gRightX + hLeftX) * 0.25 + bCenterX * 0.5;
  const tpZ = (row3BottomZ + row4TopZ) * 0.5;
  const tpCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.029, 0.022, 16), keyDeckMat);
  tpCollar.position.set(tpX, 0.095, tpZ);
  group.add(tpCollar);
  const tpDome = new THREE.Mesh(new THREE.SphereGeometry(0.0235, 16, 12), trackRedMat);
  tpDome.scale.set(1, 0.72, 1);
  tpDome.position.set(tpX, 0.111, tpZ);
  group.add(tpDome);

  // ThinkPad 3-button TrackPoint bar above trackpad
  const btnY = 0.086;
  const btnZ = 0.275;
  const btnSpecs = [
    { x: -0.19, w: 0.22, accent: 'red' as const },
    { x: 0, w: 0.125, accent: 'blue' as const },
    { x: 0.19, w: 0.22, accent: 'red' as const },
  ];
  const midDotMat = new THREE.MeshStandardMaterial({ color: '#4d8ce0', roughness: 0.45 });
  btnSpecs.forEach((b) => {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.012, 0.056), padMat);
    btn.position.set(b.x, btnY, btnZ);
    group.add(btn);
    if (b.accent === 'red') {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.004, 0.009), trackRedMat);
      stripe.position.set(b.x, btnY + 0.007, btnZ + 0.018);
      group.add(stripe);
    } else {
      for (let i = -1; i <= 1; i++) {
        const dot = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.004, 0.008), midDotMat);
        dot.position.set(b.x, btnY + 0.007, btnZ + i * 0.013);
        group.add(dot);
      }
    }
  });

  // Recessed smooth trackpad
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.008, 0.34), padMat);
  trackpad.position.set(0, 0.083, 0.49);
  group.add(trackpad);

  return group;
}

/** Where each picture sits in `makeOuterWallTexture()`: left, top, width and height in pixels. */
const OUTER_WALL_PICTURES = {
  width: 1024,
  height: 512,
  board: [0, 0, 720, 254],
  /** Half of a sun that rises behind paper: its middle is at the bottom left. */
  paper: [726, 2, 296, 250],
  windows: [
    [0, 256, 256, 256],
    [256, 256, 256, 256],
    [512, 256, 256, 256],
    [768, 256, 256, 256],
  ],
} as const;

/**
 * What the café shows to someone outside: its name, and windows with bamboo blinds, which is also
 * why nobody can look in through a wall that has none on the inside. `lit` paints the same
 * pictures as they glow after dark.
 */
function makeOuterWallTexture(lit: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = OUTER_WALL_PICTURES.width;
  canvas.height = OUTER_WALL_PICTURES.height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const rand = seedRand(4127);
    const [bx, by, bw, bh] = OUTER_WALL_PICTURES.board;
    ctx.fillStyle = '#4a2f1b';
    ctx.fillRect(bx, by, bw, bh);
    for (let i = 0; i < 46; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(30,17,8,0.28)' : 'rgba(186,136,88,0.14)';
      ctx.lineWidth = 1.5 + rand() * 3;
      const y = by + rand() * bh;
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.bezierCurveTo(bx + 240, y + (rand() - 0.5) * 12, bx + 480, y + (rand() - 0.5) * 12, bx + bw, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#eebe54';
    ctx.lineWidth = 7;
    makeRoundedRect(ctx, bx + 13, by + 13, bw - 26, bh - 26, 16);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#faf3e3';
    ctx.font = `800 96px ${FONT_SANS}`;
    ctx.fillText('KOPI TERAS', bx + bw / 2, by + 90, bw - 70);
    ctx.fillStyle = '#eebe54';
    ctx.font = `800 78px ${FONT_SANS}`;
    ctx.fillText('SALAK', bx + bw / 2, by + 178);
    ctx.fillRect(bx + 60, by + 174, 150, 6);
    ctx.fillRect(bx + bw - 210, by + 174, 150, 6);
    if (lit) {
      // Two lamps above the board: brightest under each, dim at the bottom and the ends
      ctx.globalCompositeOperation = 'multiply';
      const pool = ctx.createLinearGradient(bx, by, bx, by + bh);
      pool.addColorStop(0, '#ffe3b0');
      pool.addColorStop(1, '#a87a45');
      ctx.fillStyle = pool;
      ctx.fillRect(bx, by, bw, bh);
      ctx.globalCompositeOperation = 'source-over';
    }

    const [px, py, pw, ph] = OUTER_WALL_PICTURES.paper;
    const paper = ctx.createRadialGradient(px, py + ph, 20, px, py + ph, pw * 1.1);
    paper.addColorStop(0, lit ? '#ffe0a0' : '#f6ead0');
    paper.addColorStop(0.45, lit ? '#f3b765' : '#eadbb9');
    paper.addColorStop(1, lit ? '#a9642a' : '#d3bf97');
    ctx.fillStyle = paper;
    ctx.fillRect(px - 2, py - 2, pw + 4, ph + 4);
    ctx.fillStyle = lit ? '#ffd070' : '#eebe54';
    ctx.beginPath();
    ctx.moveTo(px, py + ph);
    ctx.ellipse(px, py + ph, pw * 0.162, ph * 0.271, 0, -Math.PI / 2, 0);
    ctx.fill();
    // Past the edge as well: the other half of the sun is this one mirrored, and paper would show in between
    ctx.fillRect(px - 5, py + ph * 0.729, 5, ph * 0.271 + 2);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(120,80,40,0.08)';
      ctx.fillRect(px + rand() * pw, py + rand() * ph, 1 + rand() * 2, 14 + rand() * 60);
    }

    const drops = [0.72, 0.46, 1, 0.6];
    OUTER_WALL_PICTURES.windows.forEach(([x, y, w, h], at) => {
      const room = ctx.createLinearGradient(0, y, 0, y + h);
      room.addColorStop(0, lit ? '#ffd596' : '#4b3a2b');
      room.addColorStop(1, lit ? '#e8a052' : '#2a211a');
      ctx.fillStyle = room;
      ctx.fillRect(x, y, w, h);

      // Things on the sill inside, dark against the room
      ctx.fillStyle = lit ? '#4d2c12' : '#17110d';
      if (at === 0) {
        [30, 58, 84].forEach((left, i) => {
          ctx.fillRect(x + left, y + h - 44 - i * 5, 18, 50 + i * 5);
          ctx.fillRect(x + left + 6, y + h - 58 - i * 5, 6, 16);
        });
        ctx.fillRect(x + 168, y + h - 26, 44, 30);
        for (let i = 0; i < 9; i++) {
          const lean = (i - 4) * 0.24;
          ctx.beginPath();
          ctx.ellipse(x + 190 + lean * 40, y + h - 46, 7, 26, lean, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (at === 1) {
        ctx.fillRect(x + 126, y, 3, h * 0.6);
        ctx.beginPath();
        ctx.ellipse(x + 128, y + h * 0.66, 46, 26, 0, Math.PI, 0);
        ctx.fill();
        [26, 176].forEach((left) => {
          ctx.fillRect(x + left, y + h - 66, 7, 66);
          ctx.fillRect(x + left + 46, y + h - 66, 7, 66);
          ctx.fillRect(x + left, y + h - 66, 53, 12);
          ctx.fillRect(x + left, y + h - 34, 53, 6);
        });
      } else if (at === 3) {
        for (let i = 0; i < 5; i++) ctx.fillRect(x + 34 + i * 26, y + h - 30 - (i % 3) * 8, 19, 40);
        ctx.fillRect(x + 186, y + h - 62, 40, 62);
      }

      // The blind, let down more or less far
      const drop = h * drops[at];
      const slat = 7;
      for (let sy = 0; sy < drop; sy += slat) {
        const glow = lit ? 0.62 + 0.38 * (sy / h) : 1;
        const tone = (0.9 + rand() * 0.2) * glow;
        const [r, g, b] = lit ? [246, 170, 86] : [184, 146, 92];
        ctx.fillStyle = `rgb(${Math.min(255, r * tone)},${Math.min(255, g * tone)},${Math.min(255, b * tone)})`;
        ctx.fillRect(x, y + sy, w, slat);
        ctx.fillStyle = lit ? 'rgba(74,38,12,0.55)' : 'rgba(58,40,20,0.5)';
        ctx.fillRect(x, y + sy + slat - 2, w, 2);
      }
      ctx.fillStyle = lit ? 'rgba(74,38,12,0.7)' : 'rgba(70,48,24,0.8)';
      [0.2, 0.8].forEach((along) => ctx.fillRect(x + w * along, y, 4, drop));
      ctx.fillStyle = lit ? '#7a4a1e' : '#6d4d2a';
      if (drop < h) ctx.fillRect(x, y + drop, w, 8);
      // Daylight on the glass
      if (!lit) {
        ctx.fillStyle = 'rgba(214,234,242,0.12)';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.42, y);
        ctx.lineTo(x + w * 0.74, y);
        ctx.lineTo(x + w * 0.4, y + h);
        ctx.lineTo(x + w * 0.08, y + h);
        ctx.fill();
      }
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** How bright the lit windows and boards are, and the woven lamp shades, compared to the bulbs. */
const OUTER_WALL_GLOW = 0.55;
const RATTAN_GLOW = 0.5;

function makeSignTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5c3c22';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const rand = seedRand(title.length * 919);
    for (let i = 0; i < 28; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(38,22,10,0.22)' : 'rgba(186,136,88,0.16)';
      ctx.lineWidth = 2 + rand() * 3;
      const y = rand() * canvas.height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + (rand() - 0.5) * 14, 340, y + (rand() - 0.5) * 14, canvas.width, y);
      ctx.stroke();
    }

    ctx.strokeStyle = '#eebe54';
    ctx.lineWidth = 8;
    makeRoundedRect(ctx, 14, 14, canvas.width - 28, canvas.height - 28, 18);
    ctx.stroke();

    ctx.fillStyle = '#faf3e3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 44px ${FONT_SANS}`;
    ctx.fillText(title, canvas.width / 2, 78);
    ctx.fillStyle = '#eebe54';
    ctx.font = `700 24px ${FONT_MONO}`;
    ctx.fillText(subtitle, canvas.width / 2, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeSoilTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4f3a26';
    ctx.fillRect(0, 0, 256, 256);
    const rand = seedRand(404);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(66,92,46,0.28)' : 'rgba(38,24,14,0.28)';
      ctx.beginPath();
      ctx.arc(rand() * 256, rand() * 256, 2 + rand() * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1.5);
  tex.needsUpdate = true;
  return tex;
}

function makeWoodPlankTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const rand = seedRand(731);
  if (ctx && bctx) {
    const planks = 8;
    const ph = h / planks;
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, w, h);
    for (let r = 0; r < planks; r++) {
      const y = r * ph;
      const tone = 132 + Math.floor((rand() - 0.5) * 30);
      ctx.fillStyle = `rgb(${tone + 26}, ${tone - 16}, ${tone - 56})`;
      ctx.fillRect(0, y, w, ph);
      // Horizontal honey-oak grain
      for (let g = 0; g < 26; g++) {
        ctx.strokeStyle = g % 2 === 0 ? 'rgba(68,38,16,0.16)' : 'rgba(220,174,116,0.14)';
        ctx.lineWidth = 1 + rand() * 2.2;
        const gy = y + rand() * ph;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + (rand() - 0.5) * 5, 340, gy + (rand() - 0.5) * 5, w, gy);
        ctx.stroke();
        bctx.strokeStyle = g % 2 === 0 ? '#6b6b6b' : '#969696';
        bctx.lineWidth = 1;
        bctx.beginPath();
        bctx.moveTo(0, gy);
        bctx.lineTo(w, gy);
        bctx.stroke();
      }
      // Plank seam
      ctx.fillStyle = 'rgba(42,24,10,0.68)';
      ctx.fillRect(0, y, w, 3);
      bctx.fillStyle = '#202020';
      bctx.fillRect(0, y, w, 4);
      // Staggered butt joint
      const jx = ((r * 173 + 90) % (w - 80)) + 40;
      ctx.fillRect(jx, y, 3, ph);
      bctx.fillRect(jx, y, 3, ph);
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 4);
  map.anisotropy = 4;
  map.needsUpdate = true;

  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(6, 4);
  bump.needsUpdate = true;
  return { map, bump };
}

function makeRattanWeaveTexture(): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, s, s);
    // Warm criss-cross open weave leaving soft light gaps
    const step = 16;
    for (let i = -s; i < s * 2; i += step) {
      ctx.strokeStyle = i % (step * 2) === 0 ? '#d2a266' : '#b88346';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + s, s);
      ctx.stroke();

      ctx.strokeStyle = i % (step * 2) === 0 ? '#c39052' : '#ddb176';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(i + s, 0);
      ctx.lineTo(i, s);
      ctx.stroke();
    }
    // Horizontal binding bands so dome reads distinctly handwoven
    ctx.fillStyle = '#9e6d36';
    for (let y = 0; y < s; y += 64) {
      ctx.fillRect(0, y, s, 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeCaneSeatTexture(): THREE.CanvasTexture {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#a67b46';
    ctx.fillRect(0, 0, s, s);
    const step = 12;
    for (let x = 0; x < s; x += step) {
      ctx.fillStyle = '#cfa66c';
      ctx.fillRect(x, 0, 5, s);
    }
    for (let y = 0; y < s; y += step) {
      ctx.fillStyle = '#dfba83';
      ctx.fillRect(0, y, s, 4);
      ctx.fillStyle = 'rgba(72,44,16,0.32)';
      ctx.fillRect(0, y + 6, s, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

function makeTableTentTexture(label: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c89b62';
    ctx.fillRect(0, 0, 128, 160);
    ctx.strokeStyle = '#4e331b';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 112, 144);
    ctx.fillStyle = '#24180f';
    ctx.font = `800 54px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 64, 82);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makePebbleTexture(): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5a5850';
    ctx.fillRect(0, 0, s, s);
    const rand = seedRand(912);
    for (let i = 0; i < 320; i++) {
      const v = 96 + Math.floor(rand() * 88);
      ctx.fillStyle = `rgb(${v}, ${v - 2}, ${v - 6})`;
      ctx.beginPath();
      ctx.ellipse(
        rand() * s,
        rand() * s,
        4 + rand() * 8,
        3 + rand() * 6,
        rand() * Math.PI,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  tex.needsUpdate = true;
  return tex;
}

function makeHillsideTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const b = document.createElement('canvas');
  b.width = s;
  b.height = s;
  const ctx = c.getContext('2d');
  const bctx = b.getContext('2d');
  const rand = seedRand(515);

  const drawToroidal = (
    target: CanvasRenderingContext2D,
    x: number,
    y: number,
    drawFn: (ox: number, oy: number) => void,
  ) => {
    for (let dx = -s; dx <= s; dx += s) {
      for (let dy = -s; dy <= s; dy += s) {
        const ox = x + dx;
        const oy = y + dy;
        if (ox < -64 || ox > s + 64 || oy < -64 || oy > s + 64) continue;
        drawFn(ox, oy);
      }
    }
  };

  /** A round spot that fades out, ready to be stamped: far cheaper than a gradient for every mark. */
  const softSpot = (color: string) => {
    const spot = document.createElement('canvas');
    spot.width = 64;
    spot.height = 64;
    const sctx = spot.getContext('2d');
    if (sctx) {
      const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, `rgba(${color}, 1)`);
      g.addColorStop(1, `rgba(${color}, 0)`);
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 64, 64);
    }
    return spot;
  };
  const stamp = (target: CanvasRenderingContext2D, spot: HTMLCanvasElement, x: number, y: number, r: number, alpha: number) => {
    target.globalAlpha = alpha;
    drawToroidal(target, x, y, (ox, oy) => target.drawImage(spot, ox - r, oy - r, r * 2, r * 2));
    target.globalAlpha = 1;
  };

  if (ctx && bctx) {
    // Mid-bright leafy mossy base so multiplying by dark valley vertexColors stays rich, never black
    ctx.fillStyle = '#9db58b';
    ctx.fillRect(0, 0, s, s);
    bctx.fillStyle = '#767676';
    bctx.fillRect(0, 0, s, s);

    const shade = softSpot('38, 60, 35');
    const light = softSpot('182, 208, 148');
    const low = softSpot('45, 45, 45');
    const high = softSpot('205, 205, 205');

    // 1. Broad light and shade. Faint: a strong patch would be recognised in every tile
    for (let i = 0; i < 110; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const r = 26 + rand() * 38;
      const dark = rand() < 0.5;
      stamp(ctx, dark ? shade : light, x, y, r, 0.2);
      stamp(bctx, dark ? low : high, x, y, r, 0.2);
    }

    // 2. Tufts of grass: thin leaves side by side that lean one way out of a soft shadow. A round
    // tuft looks like a scale on a slope, and leaves from one point look like a star or an arrow
    for (let i = 0; i < 1500; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const r = 6 + rand() * 10;
      const warmTip = rand() > 0.42;
      const lean = rand() * Math.PI * 2;
      const leaves = Array.from({ length: 5 + Math.floor(rand() * 4) }, () => {
        const angle = lean + (rand() - 0.5) * 1.3;
        return {
          fromX: (rand() - 0.5) * r,
          fromY: (rand() - 0.5) * r,
          angle,
          tip: angle + (rand() - 0.5) * 0.9,
          length: r * (0.45 + rand() * 0.6),
        };
      });
      const fan = (target: CanvasRenderingContext2D, style: string, width: number, shift: number) =>
        drawToroidal(target, x, y, (ox, oy) => {
          target.strokeStyle = style;
          target.lineWidth = width;
          target.beginPath();
          for (const { fromX, fromY, angle, tip, length } of leaves) {
            const rootX = ox + shift + fromX;
            const rootY = oy + shift + fromY;
            target.moveTo(rootX, rootY);
            target.quadraticCurveTo(
              rootX + Math.cos(angle) * length * 0.55,
              rootY + Math.sin(angle) * length * 0.55,
              rootX + Math.cos(tip) * length,
              rootY + Math.sin(tip) * length,
            );
          }
          target.stroke();
        });

      stamp(ctx, shade, x, y, r, 0.34);
      fan(ctx, 'rgba(48, 72, 42, 0.42)', 2.2, 1);
      fan(ctx, warmTip ? 'rgba(158, 190, 124, 0.6)' : 'rgba(120, 156, 98, 0.6)', 1.9, 0);
      fan(ctx, warmTip ? 'rgba(212, 230, 170, 0.42)' : 'rgba(178, 206, 148, 0.38)', 0.8, -0.4);
      stamp(bctx, low, x, y, r, 0.32);
      fan(bctx, 'rgba(196, 196, 196, 0.34)', 2, 0);
    }

    // 3. Grains of soil and single blades of grass
    for (let i = 0; i < 1900; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const len = 2.5 + rand() * 5.5;
      const dx = (rand() - 0.5) * 3.8;
      const light = i % 3 === 0;
      drawToroidal(ctx, x, y, (ox, oy) => {
        ctx.strokeStyle = light ? 'rgba(210, 228, 174, 0.28)' : 'rgba(42, 62, 36, 0.34)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + dx, oy - len);
        ctx.stroke();
      });
      if (i % 2 === 0) {
        drawToroidal(bctx, x, y, (ox, oy) => {
          bctx.fillStyle = light ? 'rgba(225, 225, 225, 0.22)' : 'rgba(45, 45, 45, 0.25)';
          bctx.fillRect(ox, oy, 1.5, 1.5);
        });
      }
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(20, 16);
  map.anisotropy = 8;
  map.needsUpdate = true;

  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(20, 16);
  bump.needsUpdate = true;
  return { map, bump };
}

function makePalmBarkTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const rand = seedRand(618);
  if (ctx) {
    ctx.fillStyle = '#92806a';
    ctx.fillRect(0, 0, w, h);
    // Every leaf that fell off left a ring
    for (let y = 0; y < h; y += 16) {
      ctx.fillStyle = 'rgba(48,36,24,0.55)';
      ctx.fillRect(0, y, w, 4);
      ctx.fillStyle = 'rgba(206,190,164,0.4)';
      ctx.fillRect(0, y + 4, w, 4);
    }
    // Vertical fibrous grain
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(54,40,26,0.22)' : 'rgba(164,146,120,0.18)';
      ctx.fillRect(rand() * w, rand() * h, 1.5, 8 + rand() * 18);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.needsUpdate = true;
  return tex;
}

/** Merges simple non-indexed BufferGeometries sharing position, normal, and optional uv/color. */
function mergeSimpleGeos(inputs: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const normList = inputs.map((g) => {
    const out = g.index ? g.toNonIndexed() : g.clone();
    if (!out.attributes.normal) out.computeVertexNormals();
    return out;
  });
  let totalVerts = 0;
  let hasColor = true;
  let hasUv = true;
  normList.forEach((g) => {
    totalVerts += g.attributes.position.count;
    if (!g.attributes.color) hasColor = false;
    if (!g.attributes.uv) hasUv = false;
  });
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = hasColor ? new Float32Array(totalVerts * 3) : null;
  const uvs = hasUv ? new Float32Array(totalVerts * 2) : null;
  let offset = 0;
  normList.forEach((g) => {
    const p = g.attributes.position as THREE.BufferAttribute;
    const n = g.attributes.normal as THREE.BufferAttribute;
    positions.set(p.array as Float32Array, offset * 3);
    normals.set(n.array as Float32Array, offset * 3);
    if (colors && g.attributes.color) {
      colors.set((g.attributes.color as THREE.BufferAttribute).array as Float32Array, offset * 3);
    }
    if (uvs && g.attributes.uv) {
      uvs.set((g.attributes.uv as THREE.BufferAttribute).array as Float32Array, offset * 2);
    }
    offset += p.count;
    g.dispose();
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  if (colors) out.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  if (uvs) out.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return out;
}

interface BranchTip {
  x: number;
  y: number;
  z: number;
  rx: number;
  rz: number;
  scale: number;
}

/**
 * Procedural multi-branched tropical broadleaf trunk & limb skeleton:
 * flared buttress roots, curved tapered main trunk, 4 primary limbs,
 * and secondary sub-branches with mossy-to-warm bark vertex colors.
 */
function makeTropicalTrunkGeometry(variant: 0 | 1): {
  geometry: THREE.BufferGeometry;
  tips: BranchTip[];
} {
  const parts: THREE.BufferGeometry[] = [];
  const rootColor = new THREE.Color('#382b20');
  const barkColor = new THREE.Color('#594230');
  const tmpCol = new THREE.Color();
  const upVec = new THREE.Vector3(0, 1, 0);

  // Slightly overlap segment joints so curved trunks look continuous (no gap notches)
  const addLimbSegment = (
    p0: THREE.Vector3,
    p1: THREE.Vector3,
    rBottom: number,
    rTop: number,
    radialSegs: number,
  ) => {
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = Math.max(0.05, dir.length());
    const segLen = len + Math.max(rBottom, rTop) * 0.45;
    // Open ends: every joint is buried in the next segment, the soil or the leaves
    const seg = new THREE.CylinderGeometry(rTop, rBottom, segLen, radialSegs, 1, true);
    const quat = new THREE.Quaternion().setFromUnitVectors(upVec, dir.normalize());
    const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
    const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
    seg.applyMatrix4(mat);

    const pos = seg.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const hFrac = THREE.MathUtils.clamp(pos.getY(i) / 0.65, 0, 1);
      tmpCol.copy(rootColor).lerp(barkColor, hFrac);
      cols[i * 3] = tmpCol.r;
      cols[i * 3 + 1] = tmpCol.g;
      cols[i * 3 + 2] = tmpCol.b;
    }
    seg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    parts.push(seg);
  };

  // Flared buttress roots gripping hillside slopes
  const rootCount = variant === 0 ? 5 : 4;
  for (let i = 0; i < rootCount; i++) {
    const a = (i / rootCount) * Math.PI * 2 + variant * 0.42;
    const reach = variant === 0 ? 0.25 : 0.22;
    addLimbSegment(
      new THREE.Vector3(Math.cos(a) * reach, -0.05, Math.sin(a) * reach),
      new THREE.Vector3(Math.cos(a) * 0.06, 0.2, Math.sin(a) * 0.06),
      0.078,
      0.045,
      5,
    );
  }

  // Curved tapered main trunk segments
  const trunkPts =
    variant === 0
      ? [
          new THREE.Vector3(0, -0.05, 0),
          new THREE.Vector3(0.03, 0.22, -0.02),
          new THREE.Vector3(-0.02, 0.46, 0.03),
          new THREE.Vector3(0.02, 0.68, 0.01),
        ]
      : [
          new THREE.Vector3(0, -0.05, 0),
          new THREE.Vector3(-0.03, 0.2, 0.02),
          new THREE.Vector3(0.04, 0.44, -0.02),
          new THREE.Vector3(0.01, 0.64, 0.02),
        ];
  const trunkRadii = [0.185, 0.145, 0.115, 0.088];
  for (let i = 0; i < trunkPts.length - 1; i++) {
    addLimbSegment(trunkPts[i], trunkPts[i + 1], trunkRadii[i], trunkRadii[i + 1], 7);
  }

  // Primary limbs + secondary sub-branches + canopy cluster anchor tips
  const tips: BranchTip[] = [];
  const limbCount = variant === 0 ? 4 : 5;
  const forkBase = trunkPts[2];
  const crownTop = trunkPts[3];

  for (let i = 0; i < limbCount; i++) {
    const yaw = (i / limbCount) * Math.PI * 2 + (variant === 0 ? 0.25 : 0.62);
    const startT = i % 2 === 0 ? 0.85 : 0.45;
    const origin = new THREE.Vector3().lerpVectors(forkBase, crownTop, startT);
    const reach = (variant === 0 ? 0.34 : 0.32) + (i % 2) * 0.08;
    const lift = 0.24 + (i % 3) * 0.05;
    const mid = new THREE.Vector3(
      origin.x + Math.cos(yaw) * reach * 0.58,
      origin.y + lift * 0.55,
      origin.z + Math.sin(yaw) * reach * 0.58,
    );
    const limbEnd = new THREE.Vector3(
      origin.x + Math.cos(yaw) * reach,
      origin.y + lift,
      origin.z + Math.sin(yaw) * reach,
    );
    addLimbSegment(origin, mid, 0.072, 0.05, 6);
    addLimbSegment(mid, limbEnd, 0.05, 0.032, 5);

    // Secondary twig sub-branch fanning out
    const subYaw = yaw + (i % 2 === 0 ? 0.52 : -0.52);
    const subEnd = new THREE.Vector3(
      mid.x + Math.cos(subYaw) * 0.22,
      mid.y + 0.14,
      mid.z + Math.sin(subYaw) * 0.22,
    );
    addLimbSegment(mid, subEnd, 0.036, 0.02, 5);

    if (i < 4) {
      tips.push({
        x: limbEnd.x,
        y: limbEnd.y,
        z: limbEnd.z,
        rx: (i % 2 === 0 ? 1 : -1) * 0.14,
        rz: (i % 3 === 0 ? -1 : 1) * 0.14,
        scale: variant === 0 ? 0.92 + (i % 2) * 0.14 : 0.86 + (i % 2) * 0.14,
      });
    }
  }

  // Central apex limb & cluster tip
  const apexEnd = new THREE.Vector3(
    crownTop.x + (variant === 0 ? 0.04 : -0.04),
    crownTop.y + 0.24,
    crownTop.z + (variant === 0 ? -0.03 : 0.03),
  );
  addLimbSegment(crownTop, apexEnd, 0.068, 0.03, 5);
  tips.push({
    x: apexEnd.x,
    y: apexEnd.y,
    z: apexEnd.z,
    rx: 0.05,
    rz: -0.05,
    scale: variant === 0 ? 1.08 : 1.0,
  });

  const geometry = mergeSimpleGeos(parts);
  parts.forEach((g) => g.dispose());
  return { geometry, tips };
}

/** Procedural scalloped tropical leaf-cluster alpha cutout texture (zero external URLs). */
function makeFoliageClusterTexture(): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, s, s);
    const rand = seedRand(4242);

    // Dense inner core so canopy silhouette reads lush without thin gaps
    const coreGrad = ctx.createRadialGradient(128, 128, 12, 128, 128, 86);
    coreGrad.addColorStop(0, '#2a5c2a');
    coreGrad.addColorStop(0.75, '#3b7a35');
    coreGrad.addColorStop(1, 'rgba(59,122,53,0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(128, 128, 86, 0, Math.PI * 2);
    ctx.fill();

    // Radiating overlapping tropical scalloped leaves
    const leafColors = ['#204f25', '#2d6a2f', '#3d8239', '#4c9542', '#357433'];
    const leafCount = 26;
    for (let i = 0; i < leafCount; i++) {
      const ring = i < 14 ? 1 : 0.62;
      const angle = (i / (i < 14 ? 14 : 12)) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const dist = (38 + rand() * 34) * ring;
      const lx = 128 + Math.cos(angle) * dist;
      const ly = 128 + Math.sin(angle) * dist;
      const rx = 26 + rand() * 14;
      const ry = 14 + rand() * 7;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(angle + (rand() - 0.5) * 0.35);
      ctx.fillStyle = leafColors[i % leafColors.length];
      ctx.beginPath();
      ctx.moveTo(-rx * 0.8, 0);
      ctx.quadraticCurveTo(0, -ry * 1.15, rx, 0);
      ctx.quadraticCurveTo(0, ry * 1.15, -rx * 0.8, 0);
      ctx.closePath();
      ctx.fill();

      // Subtle bright midrib highlight
      ctx.strokeStyle = 'rgba(185, 224, 138, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.55, 0);
      ctx.lineTo(rx * 0.72, 0);
      ctx.stroke();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** 3D layered dome of foliage cards with AO-to-sunlight vertex colors & preserved UVs. */
function makeFoliageClusterGeometry(): THREE.BufferGeometry {
  const cards: THREE.BufferGeometry[] = [];
  const innerShade = new THREE.Color('#6b885e');
  const outerSun = new THREE.Color('#ffffff');
  const tmp = new THREE.Color();

  const planes = [
    { rx: -Math.PI / 2 + 0.18, ry: 0, rz: 0, y: 0.16, s: 1.0 },
    { rx: -Math.PI / 2 - 0.22, ry: 1.05, rz: 0.12, y: 0.04, s: 1.08 },
    { rx: -0.68, ry: 0.35, rz: 0.08, y: -0.02, s: 0.96 },
    { rx: -0.68, ry: 2.45, rz: -0.08, y: -0.02, s: 0.96 },
    { rx: -0.68, ry: 4.55, rz: 0.06, y: -0.02, s: 0.96 },
  ];

  planes.forEach((p, idx) => {
    const g = new THREE.PlaneGeometry(1.45 * p.s, 1.45 * p.s, 2, 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const r2 = THREE.MathUtils.clamp((vx * vx + vy * vy) / (0.72 * p.s * 0.72 * p.s), 0, 1);
      // Cup each card into a gentle umbrella dome
      pos.setZ(i, (1 - r2) * 0.22);
      const shade = idx < 2 ? 0.65 + (1 - r2) * 0.35 : 0.45 + r2 * 0.45;
      tmp.copy(innerShade).lerp(outerSun, THREE.MathUtils.clamp(shade, 0, 1));
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.rotateX(p.rx);
    g.rotateZ(p.rz);
    g.rotateY(p.ry);
    g.translate(0, p.y, 0);
    g.computeVertexNormals();
    cards.push(g);
  });

  const merged = mergeSimpleGeos(cards);
  cards.forEach((g) => g.dispose());
  return merged;
}

/** Tropical fern clump: 7 arching tapered fronds in 2 tiers for hillside undergrowth. */
export function makeFernClumpGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const baseC = new THREE.Color('#1c4622');
  const tipC = new THREE.Color('#5da642');
  const tmp = new THREE.Color();
  const count = 7;

  for (let i = 0; i < count; i++) {
    const upper = i >= 4;
    const len = upper ? 0.56 : 0.74;
    const wid = upper ? 0.22 : 0.26;
    const g = new THREE.PlaneGeometry(wid, len, 2, 4);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    for (let v = 0; v < pos.count; v++) {
      const vx = pos.getX(v);
      const t = THREE.MathUtils.clamp((pos.getY(v) + len * 0.5) / len, 0, 1);
      const taper = Math.sin(Math.pow(t, 0.68) * Math.PI * 0.96);
      pos.setX(v, vx * (0.22 + taper * 0.95));
      pos.setY(v, t * len * (upper ? 0.92 : 0.78));
      pos.setZ(v, t * t * (upper ? 0.36 : 0.54) - Math.abs(vx) * 0.14);
      tmp.copy(baseC).lerp(tipC, t * 0.85);
      cols[v * 3] = tmp.r;
      cols[v * 3 + 1] = tmp.g;
      cols[v * 3 + 2] = tmp.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.rotateX(upper ? 0.36 : 0.68);
    g.rotateY((i / count) * Math.PI * 2 + (upper ? 0.45 : 0));
    g.computeVertexNormals();
    parts.push(g);
  }
  const merged = mergeSimpleGeos(parts);
  parts.forEach((g) => g.dispose());
  return merged;
}

/**
 * For the ground, stones and plants, which fill most of the view outside. MeshStandardMaterial
 * takes up to twice as long there, and all it adds to a rough surface is a faint grey sheen,
 * which is mixed into the colour here.
 *
 * Sunlight shines through a `leaf`, so the side turned away from it is lit as well, only dimmer.
 * three.js leaves that side black, and next to a path the visitor sees little else.
 */
export function makeMatte(look: THREE.MeshLambertMaterialParameters, leaf = false): THREE.MeshLambertMaterial {
  const material = new THREE.MeshLambertMaterial(look);
  if (leaf) material.defines = { LEAF: '' };
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
       #ifdef LEAF
         vec3 skyward = viewMatrix[1].xyz;
         float facingDown = min(dot(normal, skyward), 0.0);
         normal = normalize(normal + (0.4 - 2.0 * facingDown) * skyward);
         diffuseColor.rgb *= 1.0 + 0.55 * facingDown;
       #endif
       diffuseColor.rgb += 0.016;`,
    );
  };
  return material;
}

/** Broadleaf taro / heliconia undergrowth cluster with midrib crease. */
export function makeBroadleafClusterGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const baseC = new THREE.Color('#225728');
  const tipC = new THREE.Color('#6db84c');
  const tmp = new THREE.Color();
  const count = 5;

  for (let i = 0; i < count; i++) {
    const len = 0.72 + (i % 2) * 0.16;
    const wid = 0.42 + (i % 2) * 0.08;
    const g = new THREE.PlaneGeometry(wid, len, 2, 4);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    for (let v = 0; v < pos.count; v++) {
      const vx = pos.getX(v);
      const t = THREE.MathUtils.clamp((pos.getY(v) + len * 0.5) / len, 0, 1);
      const heart = Math.sin(Math.pow(t, 0.55) * Math.PI * 0.94);
      pos.setX(v, vx * (0.2 + heart * 1.05));
      pos.setY(v, 0.16 + t * len * 0.85);
      pos.setZ(v, t * t * 0.34 + Math.abs(vx) * 0.12);
      tmp.copy(baseC).lerp(tipC, t * 0.72 + (i % 2) * 0.1);
      cols[v * 3] = tmp.r;
      cols[v * 3 + 1] = tmp.g;
      cols[v * 3 + 2] = tmp.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.rotateX(0.42 + (i % 3) * 0.15);
    g.rotateY((i / count) * Math.PI * 2 + 0.3);
    g.computeVertexNormals();
    parts.push(g);
  }
  const merged = mergeSimpleGeos(parts);
  parts.forEach((g) => g.dispose());
  return merged;
}

/** Mossy hillside rock / boulder with deterministic facets & mossy green-slate vertex colors. */
export function makeMossyBoulderGeometry(): THREE.BufferGeometry {
  const base = new THREE.DodecahedronGeometry(0.55, 1);
  const g = base.index ? base.toNonIndexed() : base.clone();
  base.dispose();
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const bump = 0.88 + 0.22 * Math.sin(x * 5.2 + z * 3.7) * Math.cos(y * 4.4 - x * 2.1);
    pos.setXYZ(i, x * bump * 1.18, y * bump * 0.72, z * bump);
  }
  g.computeVertexNormals();
  const norm = g.attributes.normal as THREE.BufferAttribute;
  const cols = new Float32Array(pos.count * 3);
  const rockCol = new THREE.Color('#4f5750');
  const mossCol = new THREE.Color('#3e6635');
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const upAmt = THREE.MathUtils.clamp((norm.getY(i) - 0.15) * 1.25, 0, 1);
    tmp.copy(rockCol).lerp(mossCol, upAmt);
    cols[i * 3] = tmp.r;
    cols[i * 3 + 1] = tmp.g;
    cols[i * 3 + 2] = tmp.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return g;
}

/** 5-blade arching fanned rice tuft with base-to-tip vertex color gradient. */
function makeRiceTuftGeometry(): THREE.BufferGeometry {
  const blades: THREE.BufferGeometry[] = [];
  const baseCol = new THREE.Color('#355e28');
  const tipCol = new THREE.Color('#eef2be');
  const specs = [
    { h: 0.68, w: 0.044, arch: 0.24, yaw: 0.0, tilt: 0.14 },
    { h: 0.58, w: 0.04, arch: 0.22, yaw: 1.25, tilt: 0.22 },
    { h: 0.64, w: 0.042, arch: 0.26, yaw: 2.52, tilt: 0.18 },
    { h: 0.52, w: 0.038, arch: 0.2, yaw: 3.78, tilt: 0.26 },
    { h: 0.61, w: 0.04, arch: 0.23, yaw: 5.04, tilt: 0.2 },
  ];
  const tmp = new THREE.Color();
  specs.forEach((s) => {
    const g = new THREE.PlaneGeometry(s.w, s.h, 1, 3);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) + s.h * 0.5;
      const t = THREE.MathUtils.clamp(y / s.h, 0, 1);
      // Taper cleanly to a pointed rice blade tip
      const widthScale = Math.pow(1 - t, 0.85);
      pos.setX(i, pos.getX(i) * widthScale);
      pos.setY(i, y * (1 - t * 0.14));
      pos.setZ(i, t * t * s.arch + t * s.tilt * 0.18);
      tmp.copy(baseCol).lerp(tipCol, t);
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.rotateY(s.yaw);
    g.computeVertexNormals();
    blades.push(g);
  });
  const merged = mergeSimpleGeos(blades);
  blades.forEach((g) => g.dispose());
  return merged;
}

/** Curved broad banana leaf with raised midrib fold, tapered outline & vertex colors. */
function makeBananaLeafGeometry(segments = 8): THREE.BufferGeometry {
  // Curved broad banana leaf: arched outward & downward from stem so it never looks like upward spikes
  const g = new THREE.PlaneGeometry(0.68, 1.95, 2, segments);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const cols = new Float32Array(pos.count * 3);
  const baseC = new THREE.Color('#275f28');
  const tipC = new THREE.Color('#539d3f');
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = THREE.MathUtils.clamp((pos.getY(i) + 0.975) / 1.95, 0, 1);
    const profile = Math.sin(Math.pow(t, 0.68) * Math.PI);
    const nx = x * (0.22 + profile * 0.96);
    // Arch outward (+Z) and droop gracefully downward along t^2
    const archY = Math.sin(t * Math.PI * 0.72) * 0.52 - t * t * 0.92;
    const crease = Math.abs(x) * 0.16;
    pos.setX(i, nx);
    pos.setY(i, archY - crease);
    pos.setZ(i, t * 1.92);
    tmp.copy(baseC).lerp(tipC, t * 0.72 + Math.abs(x) * 0.3);
    cols[i * 3] = tmp.r;
    cols[i * 3 + 1] = tmp.g;
    cols[i * 3 + 2] = tmp.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
}

/** A banana clump: a tall plant with fruit, a half-grown one and a young shoot. */
export function makeBananaClumpGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const paint = (geometry: THREE.BufferGeometry, at: (y: number, i: number) => THREE.Color) => {
    const position = geometry.attributes.position;
    const colors = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++) at(position.getY(i), i).toArray(colors, i * 3);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    parts.push(geometry);
    return geometry;
  };
  const tone = new THREE.Color();
  const blend = (from: string, to: string, t: number) =>
    tone.set(from).lerp(new THREE.Color(to), THREE.MathUtils.clamp(t, 0, 1));

  const plant = (x: number, z: number, height: number, leaves: number, size: number, turn: number) => {
    const stem = new THREE.CylinderGeometry(0.07 * size, 0.15 * size, height, 7, 2).translate(0, height / 2, 0);
    paint(stem, (y) => blend('#75693f', '#9db457', (y / height) * 1.6)).translate(x, 0, z);
    for (let i = 0; i < leaves; i++) {
      // The youngest leaf stands up in the middle, the oldest hang down around it
      const age = i / (leaves - 1);
      const leaf = makeBananaLeafGeometry(6);
      leaf.scale(size * (0.86 + age * 0.2), size * (0.78 + age * 0.3), size * (0.78 + age * 0.3));
      leaf.rotateX(-1.1 + Math.sqrt(age) * 1.12);
      leaf.rotateY(turn + i * 2.4);
      leaf.translate(x, height * (1 - age * 0.09), z);
      parts.push(leaf);
    }
  };
  plant(0, 0, 1.75, 9, 1, 0);
  plant(0.5, 0.26, 1.15, 7, 0.78, 1.1);
  plant(-0.4, 0.36, 0.5, 5, 0.52, 2.3);

  // Dead leaves along the stem
  [0.7, 3.4].forEach((turn, i) => {
    const dry = makeBananaLeafGeometry(3);
    dry.scale(0.5, 0.62, 0.62);
    dry.rotateX(1.2 + i * 0.12);
    dry.rotateY(turn);
    dry.translate(0, 1.5 - i * 0.12, 0);
    dry.deleteAttribute('color');
    paint(dry, () => blend('#8a7042', '#5e4a2c', i * 0.6));
  });

  // The bunch of fruit with the flower below it
  const stalk = new THREE.CylinderGeometry(0.028, 0.028, 0.62, 5).rotateX(-1.05).translate(0.1, 1.66, 0.3);
  paint(stalk, () => tone.set('#7e9143'));
  for (let hand = 0; hand < 4; hand++) {
    const fingers = new THREE.CylinderGeometry(0.06, 0.17 - hand * 0.018, 0.17, 8, 1, true);
    paint(fingers, (y) => blend('#c3c95e', '#6f8a3a', y / 0.17 + 0.5)).translate(0.12, 1.38 - hand * 0.13, 0.56);
  }
  const flower = new THREE.ConeGeometry(0.075, 0.24, 6).rotateX(Math.PI).translate(0.12, 0.76, 0.57);
  paint(flower, () => tone.set('#6d2743'));

  const merged = mergeSimpleGeos(parts);
  parts.forEach((g) => g.dispose());
  return merged;
}

/** Layered arched tropical leaf-fan cluster (replaces boxy/icosahedron shrub blobs). */
function makeLeafFanGeometry(bladeCount: number, spread: number, height: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const baseC = new THREE.Color('#1d4b26');
  const tipC = new THREE.Color('#599b44');
  const tmp = new THREE.Color();
  for (let i = 0; i < bladeCount; i++) {
    const layer = i % 3;
    const h = height * (0.72 + layer * 0.18);
    const w = spread * (0.34 + (layer % 2) * 0.08);
    const g = new THREE.PlaneGeometry(w, h, 1, 3);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    for (let v = 0; v < pos.count; v++) {
      const t = THREE.MathUtils.clamp((pos.getY(v) + h * 0.5) / h, 0, 1);
      const taper = Math.sin(Math.pow(t, 0.75) * Math.PI * 0.95);
      pos.setX(v, pos.getX(v) * (0.28 + taper * 0.92));
      pos.setY(v, t * h);
      pos.setZ(v, t * t * spread * (0.48 + layer * 0.18));
      tmp.copy(baseC).lerp(tipC, t * 0.8 + layer * 0.1);
      cols[v * 3] = tmp.r;
      cols[v * 3 + 1] = tmp.g;
      cols[v * 3 + 2] = tmp.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.rotateX(0.32 + layer * 0.2);
    g.rotateY((i / bladeCount) * Math.PI * 2 + layer * 0.35);
    g.computeVertexNormals();
    parts.push(g);
  }
  const merged = mergeSimpleGeos(parts);
  parts.forEach((g) => g.dispose());
  return merged;
}

/** Deterministic continuous highland terrain elevation (seals all gaps around deck, steps & trail). */
function samplePreFeederTerrainY(x: number, z: number): number {
  const undulate =
    Math.sin(x * 0.095 + z * 0.06) * 1.15 +
    Math.cos(x * 0.18 - z * 0.11) * 0.55 +
    Math.sin(z * 0.075) * 0.65;

  // Keep terrain snugly flush below the 26×16 cafe deck footprint
  const inDeckX = Math.max(0, Math.abs(x) - 13.3);
  const inDeckZ = z > 13.7 ? z - 13.7 : z < -2.55 ? -2.55 - z : 0;
  const deckDist = Math.hypot(inDeckX, inDeckZ);

  const absX = Math.abs(x);
  // Preserve exact flank profile inside |x| <= 36; softly crest distant flanks beyond |x| > 36
  const effAbsX = absX <= 36 ? absX : 36 + Math.tanh((absX - 36) / 18) * 14;

  const computeFlankBaseY = (pz: number): number => {
    // Sweeping rolling valley flanks north of the deck (z < -2.55) so no raised mesa walls or U-notch
    // frame the sawah pocket; trail/overlook grading below cleanly holds W1..W5 & OVERLOOK_CLEARING.
    const sawahDropT = THREE.MathUtils.smoothstep(-pz, 2.55, 22.0);
    const tierBaseY = THREE.MathUtils.lerp(TERRACE_Y - 0.62, TIER3_Y - 0.62, sawahDropT);
    const flankScale = 1 - 0.85 * THREE.MathUtils.smoothstep(-pz, 2.55, 22.0);
    const flankLift = Math.pow(Math.max(0, (effAbsX - 13.3) / 44), 1.6) * 4.8 * flankScale;
    const rearLift = Math.pow(Math.max(0, (pz - 13.7) / 26), 1.25) * 5.2;
    const undulateScale = 1 - 0.65 * sawahDropT;
    const rawTargetY = tierBaseY + flankLift + rearLift + Math.max(0, undulate * 0.65) * undulateScale;

    // Wide gentle side blend (30..36u north of deck) so horizon angle stays < 0.55°/step out past x = ±45
    const northWideT = THREE.MathUtils.smoothstep(-pz, -0.5, 6.0);
    const blendWidth = 6.2 + 28.0 * northWideT;
    if (absX > 13.3 && absX < 13.3 + blendWidth && pz >= -19.5 && pz <= 14.2) {
      const tx = (absX - 13.3) / blendWidth;
      const sx = tx * tx * (3 - 2 * tx);
      const edgeY =
        pz >= -2.55
          ? TERRACE_Y - 0.62
          : pz >= -9.6
            ? THREE.MathUtils.lerp(TERRACE_Y - 0.62, TIER1_Y - 0.55, THREE.MathUtils.smoothstep(-pz, 2.55, 6.2))
            : pz >= -14.1
              ? THREE.MathUtils.lerp(TIER1_Y - 0.55, TIER3_Y - 0.62, THREE.MathUtils.smoothstep(-pz, 9.6, 14.1))
              : TIER3_Y - 0.62;
      return THREE.MathUtils.lerp(edgeY, rawTargetY, sx);
    }
    if (deckDist < 5.0 && pz > 13.7) {
      const td = deckDist / 5.0;
      const sd = td * td * (3 - 2 * td);
      return THREE.MathUtils.lerp(TERRACE_Y - 0.62, rawTargetY, sd);
    }
    return rawTargetY;
  };

  // Unified wide smooth valley slope for z < -19.2 (continuous with z = -19.2 across ALL x)
  const computeNorthValleyY = (px: number, pz: number): number => {
    const dz = Math.max(0, -19.2 - pz);
    const dropRatio =
      0.56 * THREE.MathUtils.smoothstep(dz, 0, 26) +
      0.44 * THREE.MathUtils.smoothstep(dz, 16, 44.8);
    const ridgeWave =
      Math.sin(px * 0.068 + pz * 0.048) * 1.0 +
      Math.cos(px * 0.115 - pz * 0.085) * 0.5 +
      Math.sin(px * 0.036 - pz * 0.072) * 0.7;
    const detailWeight =
      THREE.MathUtils.smoothstep(dz, 2, 14) *
      (1 - 0.72 * THREE.MathUtils.smoothstep(-pz, 48, 64));

    const startProfileY = absX <= 13.3 ? TIER3_Y - 0.62 : computeFlankBaseY(-19.2);
    const shoulderDecay = 1 - THREE.MathUtils.smoothstep(dz, 0, 34);
    const valleyBase = THREE.MathUtils.lerp(TIER3_Y - 0.62, startProfileY, shoulderDecay);

    return valleyBase - dropRatio * 7.8 + ridgeWave * 0.72 * detailWeight;
  };

  let baseY: number;

  // Sawah pocket (z ∈ [-19.2, 13.8], |x| <= 13.8) stays smoothly beneath deck & paddy tiers
  if (absX <= 13.8 && z >= -19.2 && z <= 13.8) {
    if (z >= -2.55) baseY = TERRACE_Y - 0.62;
    else if (z >= -5.4) {
      const t = (z - -2.55) / (-5.4 - -2.55);
      const s = t * t * (3 - 2 * t);
      baseY = THREE.MathUtils.lerp(TERRACE_Y - 0.62, TIER1_Y - 0.55, s);
    } else if (z >= -9.6) baseY = TIER1_Y - 0.55;
    else if (z >= -14.1) {
      const t = THREE.MathUtils.smoothstep(-z, 9.6, 10.6);
      baseY = THREE.MathUtils.lerp(TIER1_Y - 0.55, TIER2_Y - 0.55, t);
      if (z < -12.4) {
        const t2 = THREE.MathUtils.smoothstep(-z, 12.4, 14.1);
        baseY = THREE.MathUtils.lerp(baseY, TIER3_Y - 0.62, t2);
      }
    } else baseY = TIER3_Y - 0.62;
  } else if (z < -19.2) {
    baseY = computeNorthValleyY(x, z);
  } else {
    baseY = computeFlankBaseY(z);
  }

  // Smoothly taper extreme outer skirts downward so raw plane edges never expose
  const northSkirt = THREE.MathUtils.smoothstep(-z, 56, 66);
  const sideSkirt = THREE.MathUtils.smoothstep(absX, 64, 80);
  const southSkirt = THREE.MathUtils.smoothstep(z, 44, 54);
  baseY -= northSkirt * 1.1 + sideSkirt * 4.5 + southSkirt * 2.5;

  baseY = shapeCurug(x, z, baseY);

  // Grade hillside earth cleanly along W1..W5, OVERLOOK_CLEARING, and motorcycle parking lot
  if (x < -14.0) {
    const tr = closestOnTrail(x, z, 1, TRAIL_HALF_WIDTH);
    const fadeDist = tr.dist - (tr.radius - TRAIL_HALF_WIDTH);
    if (fadeDist < 3.2) {
      const t = THREE.MathUtils.clamp((fadeDist - 1.45) / (3.2 - 1.45), 0, 1);
      const w = (1 - t * t * (3 - 2 * t)) * THREE.MathUtils.smoothstep(-x, 14.0, 15.0);
      baseY = THREE.MathUtils.lerp(baseY, tr.y - 0.04, w);
    }
    // Flat gravel/paving pad for the motorcycle-only parking area south of the exit steps
    const pdx = Math.max(0, PARKING_LOT_BOUNDS.minX - x, x - PARKING_LOT_BOUNDS.maxX);
    const pdz = Math.max(0, PARKING_LOT_BOUNDS.minZ - z, z - PARKING_LOT_BOUNDS.maxZ);
    const pDist = Math.hypot(pdx, pdz);
    if (pDist < 2.6) {
      const pt = THREE.MathUtils.clamp(pDist / 2.6, 0, 1);
      const pw = (1 - pt * pt * (3 - 2 * pt)) * THREE.MathUtils.smoothstep(-x, 14.0, 14.8);
      baseY = THREE.MathUtils.lerp(baseY, PARKING_LOT_Y - 0.04, pw);
    }
    // Grade a gentle shallow shelf around the narrow winding jalan tikus so the 1.78u ribbon sits cleanly proud of grass
    // (dx/dz of terrain grid is 1.25u, so keep shelf flat out to 2.4u and blend gently to 6.8u to prevent trench clipping)
    if (x < -22.5 && z >= 8.5 && z <= 23.0) {
      const jt = closestOnJalanTikus(x, z);
      if (jt.dist < 6.8) {
        const jtt = THREE.MathUtils.clamp((jt.dist - 2.35) / (6.8 - 2.35), 0, 1);
        const jw = 1 - jtt * jtt * (3 - 2 * jtt);
        baseY = THREE.MathUtils.lerp(baseY, jt.y - 0.14, jw);
      }
    }
  }

  if (x >= -14.0 && x <= 14.0 && z >= -3.0 && z <= 14.0) {
    baseY = Math.min(baseY, -1.42);
  }

  return carveCurugPath(x, z, carveCanal(x, z, baseY));
}

export function sampleTerrainY(x: number, z: number): number {
  const baseY = samplePreFeederTerrainY(x, z);
  if (x > -14.5 || x < -49.5 || z < 5.5 || z > 26) return baseY;
  const laneDist = Math.min(closestOnJalanTikus(x, z).dist, closestOnTrail(x, z, 1, TRAIL_HALF_WIDTH).dist);
  const pathDist = closestOnCurugPath(x, z).dist;
  return carveFeederCanal(x, z, baseY, laneDist, pathDist);
}

function isInsideSaungFloor(x: number, z: number): boolean {
  return Math.abs(x - SAUNG_CENTER.x) <= 1.65 && Math.abs(z - SAUNG_CENTER.z) <= 1.65;
}

function pushOutAabb(
  pos: THREE.Vector3,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
) {
  if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
    const dxMin = pos.x - minX;
    const dxMax = maxX - pos.x;
    const dzMin = pos.z - minZ;
    const dzMax = maxZ - pos.z;
    const m = Math.min(dxMin, dxMax, dzMin, dzMax);
    if (m === dxMin) pos.x = minX;
    else if (m === dxMax) pos.x = maxX;
    else if (m === dzMin) pos.z = minZ;
    else pos.z = maxZ;
  }
}

function pushOutCircle(pos: THREE.Vector3, cx: number, cz: number, radius: number) {
  const dx = pos.x - cx;
  const dz = pos.z - cz;
  const dist = Math.hypot(dx, dz);
  if (dist < radius && dist > 0.0001) {
    pos.x = cx + (dx / dist) * radius;
    pos.z = cz + (dz / dist) * radius;
  } else if (dist <= 0.0001) {
    pos.x = cx + radius;
  }
}

export function sampleGroundHeight(x: number, z: number): number {
  // Threshold steps descending from left doorway (x = -13.0) down to W1 (x = -14.6)
  if (x >= -14.6 && x < -12.6 && z >= 8.0 && z <= 10.8) {
    const t = THREE.MathUtils.clamp((-13.0 - x) / 1.6, 0, 1);
    return THREE.MathUtils.lerp(TERRACE_Y, TRAIL_WAYPOINTS[1].y, t);
  }
  // Outdoor motorcycle parking lot
  if (isInParkingArea(x, z)) return PARKING_LOT_Y;
  // The path from the end of the lane to the waterfall
  if (x < CURUG_WALK_X) return closestOnCurugPath(x, z).y;
  // Narrow jalan tikus exiting west from the parking lot
  if (x <= -23.5 && z >= 12.5 && z <= 19.0) {
    return closestOnJalanTikus(x, z).y;
  }
  // The bank of the canal, below the clearing
  if (x > -20.5 && x < -14.6 && z < -7.4) return canalBankY(z);
  // Outdoor hillside trail & overlook clearing
  if (x < -14.6 || (x < -12.6 && (z < 8.0 || z > 10.8))) {
    return closestOnTrail(x, z, 1, TRAIL_HALF_WIDTH).y;
  }
  if (z >= RAIL_Z) return TERRACE_Y;
  if (z >= STAIR_END_Z && x >= GATE_MIN_X - 0.3 && x <= GATE_MAX_X + 0.3) {
    const t = THREE.MathUtils.clamp((RAIL_Z - z) / (RAIL_Z - STAIR_END_Z), 0, 1);
    return THREE.MathUtils.lerp(TERRACE_Y, TIER1_Y, t);
  }
  if (isInsideSaungFloor(x, z)) return SAUNG_FLOOR_Y;
  if (z >= -9.2) return TIER1_Y;
  if (z >= -9.8) {
    const t = THREE.MathUtils.clamp((-9.2 - z) / 0.6, 0, 1);
    return THREE.MathUtils.lerp(TIER1_Y, TIER2_Y, t);
  }
  return TIER2_Y;
}

/** Someone who walks up to a sign stops where it can still be read; closer, the view goes over the board. */
function pushOutOfSigns(pos: THREE.Vector3): void {
  const { side, front, back } = SIGN_KEEP_OUT;
  for (const { x, z, approach } of Object.values(SIGN_POSTS)) {
    const sin = Math.sin(approach);
    const cos = Math.cos(approach);
    let across = (pos.x - x) * cos - (pos.z - z) * sin;
    let ahead = (pos.x - x) * sin + (pos.z - z) * cos;
    if (Math.abs(across) >= side || ahead >= front || ahead <= -back) continue;

    // Out through the nearest edge
    const toSide = side - Math.abs(across);
    const toFront = front - ahead;
    const toBack = ahead + back;
    if (toFront <= toSide && toFront <= toBack) ahead = front;
    else if (toBack <= toSide) ahead = -back;
    else across = across < 0 ? -side : side;
    pos.x = x + across * cos + ahead * sin;
    pos.z = z - across * sin + ahead * cos;
  }
}

/** Trail bridge over the feeder canal between W2 and W3. */
const FEEDER_BRIDGE = (() => {
  const len = Math.hypot(TRAIL_WAYPOINTS[3].x - TRAIL_WAYPOINTS[2].x, TRAIL_WAYPOINTS[3].z - TRAIL_WAYPOINTS[2].z);
  const tx = (TRAIL_WAYPOINTS[3].x - TRAIL_WAYPOINTS[2].x) / len;
  const tz = (TRAIL_WAYPOINTS[3].z - TRAIL_WAYPOINTS[2].z) / len;
  return { x: -18.2, z: 7.1, tx, tz, nx: -tz, nz: tx, turn: Math.atan2(tx, tz) };
})();

/** Keeps walkers off the open feeder canal walls/water while letting them cross the trail bridge. */
function clampFeederCanalGap(pos: THREE.Vector3): void {
  const f = closestOnFeederCanal(pos.x, pos.z);
  const minSafe = FEEDER_HALF + 0.18;
  if (f.dist >= minSafe) return;

  const dx = pos.x - FEEDER_BRIDGE.x;
  const dz = pos.z - FEEDER_BRIDGE.z;
  const along = dx * FEEDER_BRIDGE.tx + dz * FEEDER_BRIDGE.tz;
  const across = dx * FEEDER_BRIDGE.nx + dz * FEEDER_BRIDGE.nz;
  if (Math.abs(along) <= 1.15) {
    if (Math.abs(across) <= 0.82) return;
    if (Math.abs(across) <= 1.1) {
      const clampedAcross = Math.sign(across) * 0.82;
      pos.x = FEEDER_BRIDGE.x + FEEDER_BRIDGE.tx * along + FEEDER_BRIDGE.nx * clampedAcross;
      pos.z = FEEDER_BRIDGE.z + FEEDER_BRIDGE.tz * along + FEEDER_BRIDGE.nz * clampedAcross;
      return;
    }
  }

  if (f.dist > 1e-6) {
    const s = minSafe / f.dist;
    pos.x = f.cx + (pos.x - f.cx) * s;
    pos.z = f.cz + (pos.z - f.cz) * s;
  } else {
    pos.x = f.cx - f.tz * minSafe;
    pos.z = f.cz + f.tx * minSafe;
  }
}

export function clampExplorePosition(pos: THREE.Vector3): void {
  // 1. Outdoors west of cafe left wall (x < -12.6): allow walking on trail, overlook, bank of the canal, parking lot, jalan tikus AND the path to the waterfall
  if (pos.x < CAFE_HALL_LAYOUT.doorway.wallX) {
    if (pos.x < CURUG_WALK_X) return clampToCurug(pos);
    // Whoever steps over an edge stays in the place they were in: the nearest one
    const jt = closestOnJalanTikus(pos.x, pos.z);
    const toParking = outsideOf(PARKING_LOT_BOUNDS, pos.x, pos.z);
    if (pos.x <= -23.6 && jt.dist - JALAN_TIKUS_HALF_WIDTH < toParking) {
      if (jt.dist > JALAN_TIKUS_HALF_WIDTH && jt.dist > 1e-6) {
        const s = JALAN_TIKUS_HALF_WIDTH / jt.dist;
        pos.x = jt.cx + (pos.x - jt.cx) * s;
        pos.z = jt.cz + (pos.z - jt.cz) * s;
      }
      return;
    }
    const closest = closestOnTrail(pos.x, pos.z, 0, 0.95);
    const bank = closestOnCanalWalk(pos.x, pos.z);
    const toConnector = outsideOf(PARKING_CONNECTOR, pos.x, pos.z);
    const toWalk = Math.min(closest.dist - closest.radius, bank.dist - CANAL_WALK_HALF);
    if (isInParkingArea(pos.x, pos.z, 0.05) || toParking < Math.min(toConnector, toWalk)) {
      const inAlleyMouth = pos.z >= 14.5 && pos.z <= 16.7 && pos.x <= PARKING_LOT_BOUNDS.minX + 0.6;
      if (!inAlleyMouth) {
        pos.x = THREE.MathUtils.clamp(pos.x, PARKING_LOT_BOUNDS.minX + 0.35, PARKING_LOT_BOUNDS.maxX - 0.35);
      }
      pos.z = THREE.MathUtils.clamp(pos.z, PARKING_LOT_BOUNDS.minZ, PARKING_LOT_BOUNDS.maxZ - 0.35);
      for (const mb of PARKING_MOTOR_COLLIDERS) {
        pushOutAabb(pos, mb.minX, mb.maxX, mb.minZ, mb.maxZ);
      }
      for (const rc of PARKING_RIDER_COLLIDERS) {
        pushOutCircle(pos, rc.x, rc.z, rc.radius);
      }
      return;
    }
    if (toConnector < toWalk) {
      pos.x = THREE.MathUtils.clamp(pos.x, PARKING_CONNECTOR.minX, PARKING_CONNECTOR.maxX);
      pos.z = THREE.MathUtils.clamp(pos.z, PARKING_CONNECTOR.minZ, PARKING_CONNECTOR.maxZ);
    } else if (bank.dist - CANAL_WALK_HALF < closest.dist - closest.radius) {
      if (bank.dist > CANAL_WALK_HALF) {
        const s = CANAL_WALK_HALF / bank.dist;
        pos.x = bank.cx + (pos.x - bank.cx) * s;
        pos.z = bank.cz + (pos.z - bank.cz) * s;
      }
    } else if (closest.dist > closest.radius && closest.dist > 1e-6) {
      const s = closest.radius / closest.dist;
      pos.x = closest.cx + (pos.x - closest.cx) * s;
      pos.z = closest.cz + (pos.z - closest.cz) * s;
    }
    clampFeederCanalGap(pos);
    // The overlook reaches over the wall of the canal, not over its water
    if (pos.z < CANAL.start + 0.8) pos.x = Math.min(pos.x, CANAL_EDGE);
    if (pos.z < CAFE_HALL_LAYOUT.doorway.passMinZ || pos.z > CAFE_HALL_LAYOUT.doorway.passMaxZ) {
      pos.x = Math.min(pos.x, CAFE_HALL_LAYOUT.doorway.wallX);
    }
    pushOutAabb(
      pos,
      OVERLOOK_BENCH_COLLIDER.minX,
      OVERLOOK_BENCH_COLLIDER.maxX,
      OVERLOOK_BENCH_COLLIDER.minZ,
      OVERLOOK_BENCH_COLLIDER.maxZ,
    );
    pushOutOfSigns(pos);
    return;
  }

  // 2. Back railing & front stair-corridor guard (no sideways teleporting from terrace edge)
  const inGate = pos.x >= GATE_MIN_X && pos.x <= GATE_MAX_X;
  const inStairDepth = pos.z <= RAIL_Z - 0.36 && pos.z >= STAIR_END_Z + 0.36;
  if (inStairDepth && pos.x >= GATE_MIN_X - 0.5 && pos.x <= GATE_MAX_X + 0.5) {
    pos.x = THREE.MathUtils.clamp(pos.x, GATE_MIN_X + 0.15, GATE_MAX_X - 0.15);
  } else if (!inGate && pos.z < RAIL_Z + 0.36 && pos.z > STAIR_END_Z - 0.36) {
    pos.z = pos.z >= (RAIL_Z + STAIR_END_Z) * 0.5 ? RAIL_Z + 0.36 : STAIR_END_Z - 0.36;
  }

  // 3. Patio & Cafe Hall (z >= RAIL_Z + 0.36)
  if (pos.z >= RAIL_Z + 0.36) {
    let inDoorwayThroat = false;
    if (pos.x < -12.0) {
      const inPassZ =
        pos.z >= CAFE_HALL_LAYOUT.doorway.passMinZ && pos.z <= CAFE_HALL_LAYOUT.doorway.passMaxZ;
      if (inPassZ) {
        inDoorwayThroat = pos.x <= -12.25;
      } else if (pos.x > -12.25) {
        pos.x = -12.0;
      } else {
        pos.z = THREE.MathUtils.clamp(
          pos.z,
          CAFE_HALL_LAYOUT.doorway.passMinZ,
          CAFE_HALL_LAYOUT.doorway.passMaxZ,
        );
        inDoorwayThroat = true;
      }
    } else {
      pos.x = Math.min(pos.x, 12.0);
    }

    // Allow walking behind the bar counter into the barista zone (z up to 12.62 when |x| <= 5.8)
    pos.z = Math.min(pos.z, Math.abs(pos.x) <= 5.8 ? 12.62 : 12.0);

    if (!inDoorwayThroat) {
      pushOutAabb(pos, DESK_BOUNDS.minX, DESK_BOUNDS.maxX, DESK_BOUNDS.minZ, DESK_BOUNDS.maxZ);
      pushOutAabb(
        pos,
        CAFE_HALL_LAYOUT.barCollider.minX,
        CAFE_HALL_LAYOUT.barCollider.maxX,
        CAFE_HALL_LAYOUT.barCollider.minZ,
        CAFE_HALL_LAYOUT.barCollider.maxZ,
      );
      pushOutAabb(
        pos,
        CAFE_HALL_LAYOUT.barStoolsCollider.minX,
        CAFE_HALL_LAYOUT.barStoolsCollider.maxX,
        CAFE_HALL_LAYOUT.barStoolsCollider.minZ,
        CAFE_HALL_LAYOUT.barStoolsCollider.maxZ,
      );
      pushOutAabb(
        pos,
        CAFE_HALL_LAYOUT.lounge.minX,
        CAFE_HALL_LAYOUT.lounge.maxX,
        CAFE_HALL_LAYOUT.lounge.minZ,
        CAFE_HALL_LAYOUT.lounge.maxZ,
      );
      pushOutAabb(
        pos,
        CAFE_HALL_LAYOUT.planter.minX,
        CAFE_HALL_LAYOUT.planter.maxX,
        CAFE_HALL_LAYOUT.planter.minZ,
        CAFE_HALL_LAYOUT.planter.maxZ,
      );
      for (const col of CAFE_HALL_LAYOUT.innerColumnColliders) {
        pushOutAabb(pos, col.minX, col.maxX, col.minZ, col.maxZ);
      }
      pushOutCircle(
        pos,
        CAFE_HALL_LAYOUT.arecaPalmCollider.x,
        CAFE_HALL_LAYOUT.arecaPalmCollider.z,
        CAFE_HALL_LAYOUT.arecaPalmCollider.radius,
      );
      for (const tbl of CAFE_HALL_LAYOUT.tables) {
        pushOutCircle(pos, tbl.x, tbl.z, tbl.radius);
      }

      // Re-apply patio wall bounds so no obstacle push-out ejects player past cafe walls
      pos.x = Math.min(pos.x, 12.0);
      pos.z = Math.min(pos.z, Math.abs(pos.x) <= 5.8 ? 12.62 : 12.0);
      if (
        pos.z < CAFE_HALL_LAYOUT.doorway.passMinZ ||
        pos.z > CAFE_HALL_LAYOUT.doorway.passMaxZ
      ) {
        pos.x = Math.max(pos.x, -12.0);
      }

      // If wall clamp pushed player back inside Areca palm collider, project onto valid in-room arc
      const palm = CAFE_HALL_LAYOUT.arecaPalmCollider;
      const pdx = pos.x - palm.x;
      const pdz = pos.z - palm.z;
      if (pdx * pdx + pdz * pdz < palm.radius * palm.radius - 1e-6) {
        if (pos.z < palm.z) {
          pos.z = palm.z - Math.sqrt(Math.max(0, palm.radius * palm.radius - pdx * pdx));
        } else {
          pos.x = palm.x - Math.sqrt(Math.max(0, palm.radius * palm.radius - pdz * pdz));
        }
      }
      pushOutOfSigns(pos);
    }
  } else if (pos.z <= STAIR_END_Z - 0.36) {
    // 4. Lower Sawah & Saung
    pos.x = THREE.MathUtils.clamp(pos.x, -10.5, 10.5);
    pos.z = Math.max(pos.z, -13.5);
    for (const [ox, oz] of SAUNG_POST_OFFSETS) {
      pushOutCircle(pos, SAUNG_CENTER.x + ox, SAUNG_CENTER.z + oz, 0.34);
    }
    pushOutOfSigns(pos);
  }
}

/**
 * Builds the walkable Bogor terrace extension, staircase, terraced sawah with
 * shimmering water & instanced swaying rice stalks, saung bamboo gazebo,
 * framing coconut/banana palms, warm string lights, wooden desk chair, and
 * 4 interactive wooden signposts. `plants` thins out rice, forest and undergrowth
 * (1 = all of it) for devices that cannot draw the full garden.
 */
export function buildBogorOutdoorWorld(
  woodMap: THREE.CanvasTexture,
  dotTex: THREE.CanvasTexture,
  initialMood: TerraceWorldMood,
  plants = 1,
): BogorWorldHandle {
  const group = new THREE.Group();
  group.name = 'bogor-outdoor-world';

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTexs: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    ownedTexs.push(t);
    return t;
  };

  const soilTex = trackTex(makeSoilTexture());
  const plankTex = makeWoodPlankTextures();
  trackTex(plankTex.map);
  trackTex(plankTex.bump);
  const rattanTex = trackTex(makeRattanWeaveTexture());
  const caneTex = trackTex(makeCaneSeatTexture());
  const pebbleTex = trackTex(makePebbleTexture());
  const hillsideTex = makeHillsideTextures();
  trackTex(hillsideTex.map);
  trackTex(hillsideTex.bump);
  const palmBarkTex = trackTex(makePalmBarkTexture());

  const deckMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: plankTex.map,
      bumpMap: plankTex.bump,
      bumpScale: 0.018,
      color: '#d4a373',
      roughness: 0.52,
      metalness: 0.03,
    }),
  );
  const teakMat = trackMat(
    new THREE.MeshStandardMaterial({ map: woodMap, color: '#a87447', roughness: 0.48, metalness: 0.04 }),
  );
  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ map: woodMap, color: '#452b1a', roughness: 0.72, metalness: 0.04 }),
  );
  const blackMetalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.46, metalness: 0.68 }),
  );
  const slateBarMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#262a30', roughness: 0.22, metalness: 0.14 }),
  );
  const rattanMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: rattanTex,
      emissive: '#ffa64f',
      emissiveMap: rattanTex,
      emissiveIntensity: initialMood.lampEmissive * RATTAN_GLOW,
      alphaTest: 0.22,
      side: THREE.DoubleSide,
      roughness: 0.86,
      metalness: 0.0,
    }),
  );
  const caneMat = trackMat(
    new THREE.MeshStandardMaterial({ map: caneTex, roughness: 0.76, metalness: 0.0 }),
  );
  const pebbleMat = trackMat(
    new THREE.MeshStandardMaterial({ map: pebbleTex, roughness: 0.92, metalness: 0.0 }),
  );
  const bambooMat = trackMat(new THREE.MeshStandardMaterial({ color: '#9c7e47', roughness: 0.72, metalness: 0.04 }));
  const thatchMat = trackMat(new THREE.MeshStandardMaterial({ color: '#6b4d2b', roughness: 0.96, metalness: 0.0 }));
  const stoneMat = trackMat(new THREE.MeshStandardMaterial({ color: '#787d78', roughness: 0.9, metalness: 0.02 }));
  const bundMat = trackMat(
    new THREE.MeshStandardMaterial({ map: soilTex, color: '#5a4932', roughness: 0.95, metalness: 0.0 }),
  );

  // ── 1. Continuous Highland Valley Terrain & Grounded Cafe Patio (26 × 16) ──
  const hillsideGrassMat = trackMat(
    makeMatte({ map: hillsideTex.map, bumpMap: hillsideTex.bump, bumpScale: 0.14, vertexColors: true }),
  );
  const hillsideEarthMat = trackMat(
    new THREE.MeshStandardMaterial({ map: soilTex, color: '#4f3f30', roughness: 0.97, metalness: 0.0 }),
  );
  const retainingStoneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: '#61665e', roughness: 0.92, metalness: 0.02 }),
  );

  // ONE continuous vertex-displaced terrain PlaneGeometry(160, 120, 192, 144) spanning x ∈ [-80, 80], z ∈ [-66, 54]
  const terrainGeo = trackGeo(new THREE.PlaneGeometry(160, 120, 192, 144));
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(0, 0, -6);
  const tPos = terrainGeo.attributes.position as THREE.BufferAttribute;
  const tCols = new Float32Array(tPos.count * 3);
  const cMoss = new THREE.Color('#345e2e');
  const cMeadow = new THREE.Color('#5a7e3a');
  const cEarth = new THREE.Color('#52402d');
  const cTrail = new THREE.Color('#7a6246');
  const cLushSlope = new THREE.Color('#28522b');
  const cDeepCanopy = new THREE.Color('#1c3d22');
  const cRavineShadow = new THREE.Color('#132b18');
  const cTmp = new THREE.Color();

  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const z = tPos.getZ(i);
    const y = sampleTerrainY(x, z);
    tPos.setY(i, isOnPaddySlope(x, z) ? Math.min(y, samplePaddySlopeY(x, z) - 0.6) : y);
  }
  terrainGeo.computeVertexNormals();
  const tNorm = terrainGeo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const y = tPos.getY(i);
    const z = tPos.getZ(i);
    const slope = 1 - Math.abs(tNorm.getY(i));
    const patch = 0.5 + 0.5 * Math.sin(x * 0.14 + z * 0.12) * Math.cos(x * 0.07 - z * 0.16);
    cTmp.copy(cMoss).lerp(cMeadow, patch * 0.65);

    if (z < -9.5 || Math.abs(x) > 22) {
      const northT = THREE.MathUtils.smoothstep(-z, 9.5, 28.0);
      const flankT = THREE.MathUtils.smoothstep(Math.abs(x), 20.0, 44.0);
      // Beside and behind the café the visitor stands right at the slope, so it stays lighter there
      const outerT = Math.max(northT, flankT * 0.85) * (1 - 0.6 * THREE.MathUtils.smoothstep(z, -4, 10));
      // Rich tropical mountain greens on the steep foreground valley plunge & outer flanks
      cTmp.lerp(cLushSlope, outerT * 0.88);
      const canopyMix = THREE.MathUtils.clamp(northT * 0.72 + (1 - patch) * 0.32, 0, 1);
      cTmp.lerp(cDeepCanopy, outerT * canopyMix * 0.82);

      // Deepen shadowed ravines & steeper north-facing drop-offs without turning slopes brown
      const ravineDepth = THREE.MathUtils.clamp((slope - 0.04) * 3.4 + Math.max(0, (-6.2 - y) / 7.5) * 0.55, 0, 1);
      cTmp.lerp(cRavineShadow, outerT * ravineDepth * 0.68);
    }

    if ((slope > 0.14 || y < -5.2) && z >= -9.5) {
      const bareMost = THREE.MathUtils.lerp(0.58, 0.24, THREE.MathUtils.smoothstep(z, 0, 10));
      cTmp.lerp(cEarth, THREE.MathUtils.clamp((slope - 0.12) * 2.4, 0, bareMost));
    } else if (z < -9.5 && slope > 0.24) {
      cTmp.lerp(cEarth, THREE.MathUtils.clamp((slope - 0.24) * 0.85, 0, 0.22));
    }

    if (x < -14.2) {
      const tr = closestOnTrail(x, z, 1, TRAIL_HALF_WIDTH);
      const edge = tr.dist - tr.radius;
      if (edge < 0.85) {
        const tw = 1 - THREE.MathUtils.smoothstep(edge, -0.25, 0.85);
        cTmp.lerp(cTrail, tw * 0.88);
      }
      if (x < -23.0 && z >= 12.0 && z <= 20.0) {
        const jt = closestOnJalanTikus(x, z);
        if (jt.dist < 1.55) {
          const jw = 1 - THREE.MathUtils.smoothstep(jt.dist, 0.55, 1.55);
          cTmp.lerp(cTrail, jw * 0.92);
        }
      }
      if (isNearFeederCanal(x, z, 0.45)) {
        const f = closestOnFeederCanal(x, z);
        const onWalk =
          closestOnTrail(x, z, 1, TRAIL_HALF_WIDTH).dist < TRAIL_HALF_WIDTH ||
          closestOnJalanTikus(x, z).dist < JALAN_TIKUS_HALF_WIDTH + 0.3;
        if (!onWalk) {
          const fw = 1 - THREE.MathUtils.smoothstep(f.dist, FEEDER_HALF, FEEDER_HALF + 0.77);
          cTmp.lerp(cDeepCanopy, fw * 0.42).lerp(cEarth, fw * 0.25);
        }
      }
    }
    // Uneven light over the whole hill, so the eye does not pick out the repeated texture
    cTmp.multiplyScalar(0.84 + groundPatches(x, z, 6.5) * 0.2 + groundPatches(x + 90, z, 2.4) * 0.12);
    tCols[i * 3] = cTmp.r;
    tCols[i * 3 + 1] = cTmp.g;
    tCols[i * 3 + 2] = cTmp.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(tCols, 3));
  const terrainMesh = new THREE.Mesh(terrainGeo, hillsideGrassMat);
  terrainMesh.receiveShadow = true;
  // After the café and the garden, which hide most of it
  terrainMesh.renderOrder = 5;
  group.add(terrainMesh);

  // Deep stone/earth foundation skirt anchoring the 26 × 16 cafe deck straight into the hillside
  const skirt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26.4, 2.6, 16.4)), hillsideEarthMat);
  skirt.position.set(0, TERRACE_Y - 1.54, 5.45);
  skirt.receiveShadow = true;
  group.add(skirt);

  const deckGeo = trackGeo(new THREE.BoxGeometry(26.0, 0.24, 16.0));
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.set(0, TERRACE_Y - 0.12, 5.45);
  deck.receiveShadow = true;
  group.add(deck);

  // Pebbled stone garden courtyard strip tucked into rear-left corner (clear of doorway z ∈ [8.1, 10.7])
  const pebbleStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.0, 0.03, 2.4)), pebbleMat);
  pebbleStrip.position.set(-11.3, TERRACE_Y + 0.015, 12.0);
  pebbleStrip.receiveShadow = true;
  group.add(pebbleStrip);

  // Supporting timber pilings along front edge dropping down to sawah level
  const pilingGeo = trackGeo(new THREE.BoxGeometry(0.36, 1.35, 0.36));
  [-12.2, -8.5, -4.5, 0, 4.3, 7.7, 12.2].forEach((px) => {
    const piling = new THREE.Mesh(pilingGeo, darkWoodMat);
    piling.position.set(px, -1.8, -2.75);
    piling.castShadow = true;
    piling.receiveShadow = true;
    group.add(piling);
  });

  // Grounded desk legs beneath the existing desktop (y = -0.24 → -1.15)
  const legGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.94, 0.24));
  [
    [-3.75, -1.75],
    [3.75, -1.75],
    [-3.75, 1.85],
    [3.75, 1.85],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, darkWoodMat);
    leg.position.set(lx, -0.68, lz);
    leg.castShadow = true;
    leg.receiveShadow = true;
    group.add(leg);
  });

  // Crossbar apron under desk
  const apron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.6, 0.14, 0.12)), darkWoodMat);
  apron.position.set(0, -0.45, -1.75);
  group.add(apron);

  // ── 2. Wooden Desk Chair behind desk (human scale 1.55u=1m, seat=0.68) ─────
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0, TERRACE_Y, 2.82);
  const cushionMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2b4d3e', roughness: 0.9 }));
  const chairSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.09, 0.76)), darkWoodMat);
  chairSeat.position.y = 0.68;
  chairSeat.castShadow = true;
  chairSeat.receiveShadow = true;
  chairGroup.add(chairSeat);

  const cushion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.065, 0.66)), cushionMat);
  cushion.position.y = 0.755;
  cushion.receiveShadow = true;
  chairGroup.add(cushion);

  const cLegGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.028, 0.68, 8));
  [
    [-0.34, -0.3],
    [0.34, -0.3],
    [-0.34, 0.3],
    [0.34, 0.3],
  ].forEach(([x, z]) => {
    const cl = new THREE.Mesh(cLegGeo, darkWoodMat);
    cl.position.set(x, 0.34, z);
    cl.castShadow = true;
    chairGroup.add(cl);
  });

  const backPostGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.78, 0.08));
  [-0.35, 0.35].forEach((x) => {
    const bp = new THREE.Mesh(backPostGeo, darkWoodMat);
    bp.position.set(x, 1.07, 0.33);
    bp.rotation.x = 0.08;
    bp.castShadow = true;
    chairGroup.add(bp);
  });
  [1.02, 1.34].forEach((by) => {
    const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.13, 0.05)), darkWoodMat);
    slat.position.set(0, by, 0.35);
    slat.rotation.x = 0.08;
    slat.castShadow = true;
    chairGroup.add(slat);
  });
  group.add(chairGroup);

  // ── 3. Open-Gate Staircase (x ∈ [4.6, 7.4], z ∈ [-2.55, -5.4]) ─────────────
  const stepCount = 8;
  const stairW = GATE_MAX_X - GATE_MIN_X;
  const stairX = (GATE_MIN_X + GATE_MAX_X) * 0.5;
  const stairDepth = Math.abs(STAIR_END_Z - RAIL_Z);
  const stepD = stairDepth / stepCount;
  const stepH = (TERRACE_Y - TIER1_Y) / stepCount;
  const stepGeo = trackGeo(new THREE.BoxGeometry(stairW, stepH + 0.07, stepD + 0.05));
  for (let i = 0; i < stepCount; i++) {
    const topY = TERRACE_Y - (i + 1) * stepH;
    const z = RAIL_Z - (i + 0.5) * stepD;
    const step = new THREE.Mesh(stepGeo, i % 2 === 0 ? stoneMat : darkWoodMat);
    step.position.set(stairX, topY - (stepH + 0.07) / 2, z);
    step.receiveShadow = true;
    step.castShadow = true;
    group.add(step);
  }
  const stringerGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.24, stairDepth + 0.08));
  [GATE_MIN_X - 0.08, GATE_MAX_X + 0.08].forEach((sx) => {
    const st = new THREE.Mesh(stringerGeo, darkWoodMat);
    st.position.set(sx, (TERRACE_Y + TIER1_Y) / 2 - 0.08, (RAIL_Z + STAIR_END_Z) * 0.5);
    st.rotation.x = -Math.atan2(TERRACE_Y - TIER1_Y, stairDepth);
    st.castShadow = true;
    group.add(st);
  });

  // ── 4. Terraced Sawah (3 Tiers + Bunds + Water Shimmer + Footpath) ─────────
  const paddyMats = [
    trackMat(new THREE.MeshStandardMaterial({ color: '#396f34', roughness: 0.88, metalness: 0.02 })),
    trackMat(new THREE.MeshStandardMaterial({ color: '#6b8636', roughness: 0.84, metalness: 0.04 })),
    trackMat(new THREE.MeshStandardMaterial({ color: '#2f5d38', roughness: 0.9, metalness: 0.02 })),
  ];
  const waterMat1 = trackMat(
    new THREE.MeshStandardMaterial({
      color: initialMood.horizon.clone().lerp(new THREE.Color('#3b6e68'), 0.6),
      roughness: 0.16,
      metalness: 0.35,
      transparent: true,
      opacity: 0.62,
    }),
  );
  const waterMat2 = trackMat(
    new THREE.MeshStandardMaterial({
      color: initialMood.sunColor.clone().lerp(new THREE.Color('#477a6f'), 0.55),
      roughness: 0.16,
      metalness: 0.35,
      transparent: true,
      opacity: 0.72,
    }),
  );

  // Tier 1 (z ∈ [-5.0, -9.5], y = -2.35)
  const tier1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(27, 0.5, 4.7)), paddyMats[0]);
  tier1.position.set(0, TIER1_Y - 0.25, -7.25);
  tier1.receiveShadow = true;
  group.add(tier1);

  const water1 = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(25.6, 3.8)), waterMat1);
  water1.rotation.x = -Math.PI / 2;
  water1.position.set(0, TIER1_Y + 0.015, -7.25);
  group.add(water1);

  // Tier 2 (z ∈ [-9.5, -14.0], y = -2.85)
  const tier2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(27, 0.55, 4.7)), paddyMats[1]);
  tier2.position.set(0, TIER2_Y - 0.275, -11.75);
  tier2.receiveShadow = true;
  group.add(tier2);

  const water2 = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(25.8, 3.9)), waterMat2);
  water2.rotation.x = -Math.PI / 2;
  water2.position.set(0, TIER2_Y + 0.018, -11.75);
  group.add(water2);

  // Tier 3 (z ∈ [-14.0, -18.5], y = -3.45)
  const tier3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(29, 0.7, 4.8)), paddyMats[2]);
  tier3.position.set(0, TIER3_Y - 0.35, -16.25);
  tier3.receiveShadow = true;
  group.add(tier3);

  // Stone retaining risers/embankments sealing front & side drops of every sawah tier
  const frontRisers = [
    { w: 27.6, h: 1.5, d: 0.65, y: TIER1_Y - 0.6, z: -5.08 },
    { w: 27.6, h: 1.15, d: 0.72, y: TIER1_Y - 0.45, z: -9.5 },
    { w: 27.6, h: 1.25, d: 0.72, y: TIER2_Y - 0.55, z: -14.0 },
    { w: 29.8, h: 1.85, d: 0.85, y: TIER3_Y - 0.85, z: -18.45 },
  ];
  frontRisers.forEach((r) => {
    const rm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(r.w, r.h, r.d)), retainingStoneMat);
    rm.position.set(0, r.y, r.z);
    rm.receiveShadow = true;
    rm.castShadow = true;
    group.add(rm);
  });
  // Stepped stone side banks hugging each sawah tier so nothing protrudes above Tier 2/3 or terrain
  const sideBankSteps = [
    { d: 4.9, z: -7.25, h: 1.8, y: TIER1_Y - 0.96 },
    { d: 4.7, z: -11.75, h: 1.6, y: TIER2_Y - 0.86 },
    { d: 4.6, z: -16.25, h: 1.5, y: TIER3_Y - 0.81 },
  ];
  [-13.55, 13.55].forEach((sx) => {
    sideBankSteps.forEach((step) => {
      const sideBank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, step.h, step.d)), retainingStoneMat);
      sideBank.position.set(sx, step.y, step.z);
      sideBank.receiveShadow = true;
      group.add(sideBank);
    });
  });

  // Raised earthen bunds (pematang) separating terraces
  const bundSpecs = [
    { x: 0, y: TIER1_Y + 0.02, z: -5.2, w: 27, d: 0.58 },
    { x: 0, y: TIER1_Y - 0.05, z: -9.5, w: 27, d: 0.7 },
    { x: 0, y: TIER2_Y - 0.08, z: -14.0, w: 27, d: 0.7 },
    { x: 0, y: TIER3_Y + 0.04, z: -18.3, w: 29, d: 0.78 },
    // Cross-bunds for authentic checkerboard sawah fields
    { x: -7.8, y: TIER1_Y + 0.03, z: -7.35, w: 0.54, d: 4.3 },
    { x: 7.8, y: TIER1_Y + 0.03, z: -7.35, w: 0.54, d: 4.3 },
    { x: -4.2, y: TIER2_Y + 0.04, z: -11.75, w: 0.54, d: 4.4 },
    { x: 4.4, y: TIER2_Y + 0.04, z: -11.75, w: 0.54, d: 4.4 },
  ];
  bundSpecs.forEach((b) => {
    const bm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(b.w, 0.34, b.d)), bundMat);
    bm.position.set(b.x, b.y, b.z);
    bm.receiveShadow = true;
    bm.castShadow = true;
    group.add(bm);
  });

  // Stepping stone path from stairs (x=6.0, z=-5.6) across Tier 1 to Saung (-4.4, -8.4) & center vista
  const stoneGeo = trackGeo(new THREE.CylinderGeometry(0.5, 0.56, 0.08, 7));
  const pathPoints: Array<[number, number, number]> = [
    [6.0, TIER1_Y + 0.03, -5.8],
    [5.05, TIER1_Y + 0.03, -6.1],
    [3.95, TIER1_Y + 0.03, -6.25],
    [2.85, TIER1_Y + 0.03, -6.35],
    [1.75, TIER1_Y + 0.03, -6.45],
    [0.65, TIER1_Y + 0.03, -6.6],
    [-0.45, TIER1_Y + 0.03, -6.85],
    [-1.55, TIER1_Y + 0.03, -7.2],
    [-2.45, TIER1_Y + 0.03, -7.7],
    // Short vista branch forward onto Tier 2
    [0.3, TIER1_Y + 0.03, -7.6],
    [0.3, TIER1_Y + 0.03, -8.55],
    [0.3, TIER1_Y + 0.02, -9.4],
    [0.3, TIER2_Y + 0.04, -10.35],
    [0.3, TIER2_Y + 0.04, -11.35],
  ];
  pathPoints.forEach(([sx, sy, sz], i) => {
    const st = new THREE.Mesh(stoneGeo, stoneMat);
    st.position.set(sx, sy, sz);
    st.rotation.y = i * 0.7;
    st.scale.set(1.08, 1, 0.86);
    st.receiveShadow = true;
    group.add(st);
  });

  // ── 5. Dense Instanced 5-Blade Swaying Rice Tufts (2,200 tufts = 11,000 blades)
  const windUniforms = {
    uTime: { value: 0 },
    uWindAmp: { value: 0.095 },
  };
  const riceMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  riceMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = windUniforms.uTime;
    shader.uniforms.uWindAmp = windUniforms.uWindAmp;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         uniform float uWindAmp;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float heightFactor = clamp(position.y / 0.68, 0.0, 1.0);
         #ifdef USE_INSTANCING
           vec3 instOrigin = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
           float swayPhase = instOrigin.x * 0.55 + instOrigin.z * 0.42;
         #else
           float swayPhase = 0.0;
         #endif
         transformed.x += sin(uTime * 1.45 + swayPhase) * uWindAmp * heightFactor * heightFactor;
         transformed.z += cos(uTime * 1.1 + swayPhase * 0.8) * uWindAmp * 0.55 * heightFactor * heightFactor;`,
      );
  };

  // 5-blade arching fanned rice tuft (base-to-tip vertex colors)
  const bladeGeo = trackGeo(makeRiceTuftGeometry());

  const isBlockedForRice = (x: number, z: number): boolean => {
    // Keep stepping stones & central walkway clear
    if (z > -7.2 && z < -5.5 && x > -2.8 && x < 6.6) return true;
    if (Math.abs(x - 0.3) < 1.1 && z > -12.0 && z < -5.6) return true;
    // Keep saung footprint clear
    if (Math.abs(x - SAUNG_CENTER.x) < 2.25 && Math.abs(z - SAUNG_CENTER.z) < 2.15) return true;
    // Keep bund lines clear
    if (Math.abs(z + 9.5) < 0.46 || Math.abs(z + 14.0) < 0.46) return true;
    return false;
  };

  const randRice = seedRand(2026);
  const stalkData: Array<{ x: number; y: number; z: number; sx: number; sy: number; ry: number; color: THREE.Color }> = [];
  const targetCount = Math.round(2200 * plants);
  let guard = 0;
  while (stalkData.length < targetCount && guard < 8000) {
    guard++;
    const x = -12.8 + randRice() * 25.6;
    const z = -5.55 - randRice() * 12.45;
    if (isBlockedForRice(x, z)) continue;

    let y = TIER1_Y;
    const c = new THREE.Color();
    if (z < -14.2) {
      y = TIER3_Y;
      c.set('#3d8432').lerp(new THREE.Color('#74b644'), randRice() * 0.58);
    } else if (z < -9.7) {
      y = TIER2_Y;
      // Ripening golden-green Tier 2
      c.set('#8db43a').lerp(new THREE.Color('#e0c44e'), randRice() * 0.68);
    } else {
      y = TIER1_Y;
      // Young emerald Tier 1
      c.set('#2e8534').lerp(new THREE.Color('#66b848'), randRice() * 0.6);
    }
    stalkData.push({
      x,
      y,
      z,
      sx: 0.85 + randRice() * 0.7,
      sy: 0.78 + randRice() * 0.62,
      ry: randRice() * Math.PI * 2,
      color: c,
    });
  }

  const riceMesh = new THREE.InstancedMesh(bladeGeo, riceMat, stalkData.length);
  const dummy = new THREE.Object3D();
  stalkData.forEach((s, i) => {
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(0, s.ry, (randRice() - 0.5) * 0.14);
    dummy.scale.set(s.sx, s.sy, s.sx);
    dummy.updateMatrix();
    riceMesh.setMatrixAt(i, dummy.matrix);
    riceMesh.setColorAt(i, s.color);
  });
  riceMesh.instanceMatrix.needsUpdate = true;
  if (riceMesh.instanceColor) riceMesh.instanceColor.needsUpdate = true;
  group.add(riceMesh);

  // Soft grass/weed tufts along the earthen pematang bunds so terraces blend organically
  const bundTuftCount = Math.round(320 * plants);
  const bundGrassMesh = new THREE.InstancedMesh(bladeGeo, riceMat, bundTuftCount);
  const bgColor = new THREE.Color();
  const bgRand = seedRand(3033);
  for (let i = 0; i < bundTuftCount; i++) {
    const b = bundSpecs[i % bundSpecs.length];
    const alongX = b.w > b.d;
    const x = alongX ? b.x + (bgRand() - 0.5) * (b.w - 0.6) : b.x + (bgRand() - 0.5) * b.w;
    const z = alongX ? b.z + (bgRand() - 0.5) * b.d : b.z + (bgRand() - 0.5) * (b.d - 0.4);
    dummy.position.set(x, b.y + 0.14, z);
    dummy.rotation.set(0, bgRand() * Math.PI * 2, (bgRand() - 0.5) * 0.18);
    dummy.scale.set(0.75 + bgRand() * 0.5, 0.36 + bgRand() * 0.34, 0.75 + bgRand() * 0.5);
    dummy.updateMatrix();
    bundGrassMesh.setMatrixAt(i, dummy.matrix);
    bgColor.set('#3d6c2c').lerp(new THREE.Color('#7ca23c'), bgRand() * 0.55);
    bundGrassMesh.setColorAt(i, bgColor);
  }
  bundGrassMesh.instanceMatrix.needsUpdate = true;
  if (bundGrassMesh.instanceColor) bundGrassMesh.instanceColor.needsUpdate = true;
  group.add(bundGrassMesh);

  // ── 6. Roomier Saung Bambu/Kayu Bogor (3.4 × 3.4, airy roof 2.9 above floor)
  const saung = new THREE.Group();
  saung.position.set(SAUNG_CENTER.x, TIER1_Y, SAUNG_CENTER.z);

  const platform = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.16, 3.4)), bambooMat);
  platform.position.y = 0.29;
  platform.castShadow = true;
  platform.receiveShadow = true;
  saung.add(platform);

  // Entry step facing +X path
  const sStep = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.15, 1.35)), bambooMat);
  sStep.position.set(1.9, 0.13, 0.35);
  sStep.receiveShadow = true;
  saung.add(sStep);

  // Stilts + 4 main corner bamboo posts (roof eaves at 2.9 above platform = 3.27 above ground)
  const postGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.11, 3.3, 8));
  const saungPostOffsets: Array<[number, number]> = [
    [-1.52, -1.52],
    [1.52, -1.52],
    [-1.52, 1.52],
    [1.52, 1.52],
  ];
  saungPostOffsets.forEach(([px, pz]) => {
    const p = new THREE.Mesh(postGeo, darkWoodMat);
    p.position.set(px, 1.65, pz);
    p.castShadow = true;
    saung.add(p);
  });

  // Low side rails (leave front -Z completely open to Gunung Salak!)
  const westRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.11, 3.04)), bambooMat);
  westRail.position.set(-1.52, 1.05, 0);
  saung.add(westRail);
  const backRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.04, 0.11, 0.09)), bambooMat);
  backRail.position.set(0, 1.05, 1.52);
  saung.add(backRail);

  // Woven tikar mat + human-scale cushion bench facing Gunung Salak
  const tikarMat = trackMat(new THREE.MeshStandardMaterial({ color: '#c7a467', roughness: 0.94 }));
  const tikar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.65, 0.03, 2.55)), tikarMat);
  tikar.position.set(0, 0.385, 0);
  tikar.receiveShadow = true;
  saung.add(tikar);

  const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.12, 0.56)), darkWoodMat);
  bench.position.set(-0.2, 0.72, 0.95);
  bench.castShadow = true;
  saung.add(bench);

  // Airy sloped ijuk/thatch hipped roof (eaves 2.9 above platform)
  const roofGeo = trackGeo(new THREE.ConeGeometry(2.95, 1.25, 4));
  const roof = new THREE.Mesh(roofGeo, thatchMat);
  roof.position.y = 3.72;
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.06, 1, 1.06);
  roof.castShadow = true;
  roof.receiveShadow = true;
  saung.add(roof);

  // Solid soil/stone pad beneath saung stilts so it anchors firmly into Tier 1
  const saungAnchor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.52, 3.8)), retainingStoneMat);
  saungAnchor.position.y = -0.18;
  saungAnchor.receiveShadow = true;
  saung.add(saungAnchor);

  const ridgeBeam = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 1.35, 6)), bambooMat);
  ridgeBeam.rotation.z = Math.PI / 2;
  ridgeBeam.position.y = 4.28;
  saung.add(ridgeBeam);

  group.add(saung);

  // ── 7. Feathered Coconut Palms, Banana Clumps & Hillside Rainforest ─────────
  const trunkMat = trackMat(makeMatte({ name: 'palm trunk', map: palmBarkTex }));
  // One material for all of these leaves, so the palms and bananas of an area are drawn together
  const leafMat = trackMat(makeMatte({ vertexColors: true, side: THREE.DoubleSide }, true));

  // Layered arched tropical leaf-fan geometry (for curved planter)
  const leafFanGeo = trackGeo(makeLeafFanGeometry(9, 0.58, 0.78));

  const palmCrownGeo = trackGeo(makePalmCrownGeometry(COCONUT_CROWN));
  COCONUT_PALMS.forEach((palm, i) => {
    const trunk = new THREE.Mesh(trackGeo(makePalmTrunkGeometry(palm)), trunkMat);
    trunk.position.set(palm.x, palm.paddy ?? sampleTerrainY(palm.x, palm.z) - 0.1, palm.z);
    trunk.castShadow = true;
    const crown = new THREE.Mesh(palmCrownGeo, leafMat);
    crown.position.copy(trunk.position).add(new THREE.Vector3(palm.lean[0], palm.height, palm.lean[1]));
    crown.rotation.y = i * 1.9;
    crown.scale.setScalar(palm.scale);
    group.add(trunk, crown);
  });

  const bananaGeo = trackGeo(makeBananaClumpGeometry());

  const addBananaClump = (x: number, y: number, z: number, scale = 1) => {
    const clump = new THREE.Mesh(bananaGeo, leafMat);
    clump.position.set(x, y, z);
    clump.rotation.y = x * 1.7 + z;
    clump.scale.setScalar(scale);
    group.add(clump);
  };

  // Re-space foreground banana clumps well clear of doorway steps & overlook sightlines
  addBananaClump(-20.9, sampleTerrainY(-20.9, -13.2) - 0.1, -13.2, 1);
  addBananaClump(-20.3, sampleTerrainY(-20.3, -19) - 0.1, -19, 1.06);
  addBananaClump(-13.1, sampleTerrainY(-13.1, -3.8) - 0.1, -3.8, 0.8);
  addBananaClump(14.2, sampleTerrainY(14.2, -4.4) - 0.1, -4.4, 0.96);
  addBananaClump(14.8, sampleTerrainY(14.8, -10.2) - 0.1, -10.2, 1.02);
  addBananaClump(-10.2, TIER3_Y, -17.4, 0.98);
  addBananaClump(10.2, TIER3_Y, -17.4, 0.98);

  // Procedural multi-branched tropical hillside forest + undergrowth (6 InstancedMeshes total)
  // Strictly clears central mountain vista corridor, deck/sawah pocket, and outdoor trail corridor
  const forestRand = seedRand(8088);
  interface TreePlacement {
    x: number;
    y: number;
    z: number;
    h: number;
    s: number;
    ry: number;
    variant: 0 | 1;
  }
  const forestPositions: TreePlacement[] = [];
  const isBlockedForForest = (x: number, z: number): boolean => {
    if (Math.abs(x) < 15.0 && z > -19.2 && z < 16.0) return true;
    if (isInMountainVistaCorridor(x, z)) return true;
    if (isInTrailCorridor(x, z, 2.4)) return true;
    return false;
  };

  // Framing foothill flank trees grounded via sampleTerrainY (replaces legacy stage silhouettes)
  const flankCoords: Array<[number, number, number, number]> = [
    [-20.5, -11.5, 4.4, 1.55],
    [-22.8, -17.4, 4.1, 1.42],
    [-17.4, -22.5, 3.9, 1.35],
    [-24.5, -19.2, 4.8, 1.68],
    [-22.2, -7.2, 4.2, 1.48],
    [17.6, -21.8, 4.0, 1.38],
    [19.2, -16.2, 4.3, 1.48],
    [21.4, -11.2, 4.6, 1.58],
    [25.0, -19.0, 4.9, 1.72],
    [22.0, -7.0, 4.2, 1.45],
  ];
  const sampleTerrainSlope = (x: number, z: number): number => {
    const gx = (sampleTerrainY(x + 0.6, z) - sampleTerrainY(x - 0.6, z)) / 1.2;
    const gz = (sampleTerrainY(x, z + 0.6) - sampleTerrainY(x, z - 0.6)) / 1.2;
    return Math.hypot(gx, gz);
  };

  flankCoords.forEach(([fx, fz, fh, fs], i) => {
    if (isBlockedForForest(fx, fz)) return;
    const slopeSink = Math.min(0.28, sampleTerrainSlope(fx, fz) * 0.35);
    forestPositions.push({
      x: fx,
      y: sampleTerrainY(fx, fz) - 0.16 - slopeSink,
      z: fz,
      h: fh,
      s: fs,
      ry: (i * 1.37) % (Math.PI * 2),
      variant: (i % 2) as 0 | 1,
    });
  });

  const rootY = (x: number, z: number): number =>
    sampleTerrainY(x, z) - 0.18 - Math.min(0.32, sampleTerrainSlope(x, z) * 0.38);

  let fGuard = 0;
  const treeCount = Math.round(168 * plants);
  while (forestPositions.length < treeCount && fGuard < 3400) {
    fGuard++;
    const x = -48 + forestRand() * 96;
    const z = -50 + forestRand() * 76;
    if (isBlockedForForest(x, z)) continue;
    forestPositions.push({
      x,
      y: rootY(x, z),
      z,
      h: 2.6 + forestRand() * 2.6,
      s: 0.95 + forestRand() * 0.85,
      ry: forestRand() * Math.PI * 2,
      variant: (forestPositions.length % 2) as 0 | 1,
    });
  }

  // A tree that stood where the canal is now moves west, onto the hill
  for (const tree of forestPositions) {
    if (!isAtCanal(tree.x, tree.z, 0.9)) continue;
    tree.x -= 8;
    tree.y = rootY(tree.x, tree.z);
  }

  const besideTerraces = ({ x, z }: { x: number; z: number }) => !isOnPaddySlope(x, z);
  forestPositions.splice(0, Infinity, ...forestPositions.filter(besideTerraces));

  const backHills = plantBackHills(plants, forestPositions);
  backHills.trees.forEach(({ x, z, h, s }, i) => {
    forestPositions.push({ x, y: rootY(x, z), z, h, s, ry: (i * 2.4) % (Math.PI * 2), variant: (i % 2) as 0 | 1 });
  });
  // Dark trunks and leaves on both sides of the view of the falls
  [
    [-58.4, 19.6, 4.6, 2.1],
    [-48.2, 21.9, 4.2, 1.9],
    [-60.9, 22.6, 5, 2.2],
    [-46.4, 25.4, 5.2, 2],
  ].forEach(([x, z, h, s], i) => {
    forestPositions.push({ x, y: rootY(x, z), z, h, s, ry: i * 1.9, variant: (i % 2) as 0 | 1 });
  });

  const trunkArch0 = makeTropicalTrunkGeometry(0);
  const trunkArch1 = makeTropicalTrunkGeometry(1);
  trackGeo(trunkArch0.geometry);
  trackGeo(trunkArch1.geometry);
  const fTrunkMat = trackMat(makeMatte({ vertexColors: true }));
  const foliageTex = trackTex(makeFoliageClusterTexture());
  const foliageClusterGeo = trackGeo(makeFoliageClusterGeometry());
  const fCrownMat = trackMat(
    makeMatte({ map: foliageTex, alphaTest: 0.42, vertexColors: true, side: THREE.DoubleSide }, true),
  );

  // Filter out feeder-canal trees only after keeping the original RNG tilt and palette index for all others
  const treeDraws = forestPositions
    .map((tp, idx) => ({ tp, idx, tilt: (forestRand() - 0.5) * 0.06 }))
    .filter(({ tp }) => !isNearFeederCanal(tp.x, tp.z, 0.65));
  const trees0 = treeDraws.filter(({ tp }) => tp.variant === 0);
  const trees1 = treeDraws.filter(({ tp }) => tp.variant === 1);
  const fTrunkMesh0 = new THREE.InstancedMesh(trunkArch0.geometry, fTrunkMat, trees0.length);
  const fTrunkMesh1 = new THREE.InstancedMesh(trunkArch1.geometry, fTrunkMat, trees1.length);
  const crownCount = treeDraws.length * 5;
  const fCrownMesh = new THREE.InstancedMesh(foliageClusterGeo, fCrownMat, crownCount + backHills.bushes.length);

  const fPalette = [
    new THREE.Color('#2d612e'),
    new THREE.Color('#3a7535'),
    new THREE.Color('#25522a'),
    new THREE.Color('#4a863a'),
  ];

  let idx0 = 0;
  let idx1 = 0;
  treeDraws.forEach(({ tp, idx, tilt }, drawIdx) => {
    dummy.position.set(tp.x, tp.y, tp.z);
    dummy.rotation.set(0, tp.ry, tilt);
    dummy.scale.set(tp.s, tp.h, tp.s);
    dummy.updateMatrix();
    if (tp.variant === 0) {
      fTrunkMesh0.setMatrixAt(idx0++, dummy.matrix);
    } else {
      fTrunkMesh1.setMatrixAt(idx1++, dummy.matrix);
    }

    const tips = tp.variant === 0 ? trunkArch0.tips : trunkArch1.tips;
    const cosR = Math.cos(tp.ry);
    const sinR = Math.sin(tp.ry);
    tips.forEach((tip, ti) => {
      const wx = tp.x + (tip.x * cosR + tip.z * sinR) * tp.s;
      const wy = tp.y + tip.y * tp.h;
      const wz = tp.z + (-tip.x * sinR + tip.z * cosR) * tp.s;
      const cs = tp.s * tip.scale;
      dummy.position.set(wx, wy, wz);
      dummy.rotation.set(tip.rx, tp.ry + ti * 1.25, tip.rz);
      dummy.scale.set(cs, cs * 0.9, cs);
      dummy.updateMatrix();
      const ci = drawIdx * 5 + ti;
      fCrownMesh.setMatrixAt(ci, dummy.matrix);
      fCrownMesh.setColorAt(ci, fPalette[(idx + ti) % fPalette.length]);
    });
  });
  // A bush is a crown without a tree
  backHills.bushes.forEach(({ x, z, s }, i) => {
    dummy.position.set(x, rootY(x, z) + s * 0.32, z);
    dummy.rotation.set(0.1, i * 2.4, -0.08);
    dummy.scale.set(s, s * 1.15, s);
    dummy.updateMatrix();
    fCrownMesh.setMatrixAt(crownCount + i, dummy.matrix);
    fCrownMesh.setColorAt(crownCount + i, fPalette[i % fPalette.length]);
  });
  fTrunkMesh0.instanceMatrix.needsUpdate = true;
  fTrunkMesh1.instanceMatrix.needsUpdate = true;
  fCrownMesh.instanceMatrix.needsUpdate = true;
  if (fCrownMesh.instanceColor) fCrownMesh.instanceColor.needsUpdate = true;
  group.add(fTrunkMesh0, fTrunkMesh1, fCrownMesh);

  // Iconic wide-crowned beringin (banyan) trees with hanging aerial roots (photo 5 silhouette)
  const beringinSpots: Array<{ x: number; z: number; scale: number; ry: number }> = [
    { x: -30.5, z: 25.0, scale: 1.25, ry: 0.4 },
    { x: -11.5, z: 28.5, scale: 1.35, ry: 1.7 },
    { x: 25.0, z: 16.5, scale: 1.2, ry: 2.5 },
    { x: 20.0, z: -4.5, scale: 1.05, ry: 0.9 },
  ];
  const beringinBarkMat = trackMat(makeMatte({ color: '#3b3026' }));
  const beringinRootMat = trackMat(makeMatte({ color: '#4d3e30' }));
  const beringinLeafMat = trackMat(
    makeMatte({ map: foliageTex, alphaTest: 0.42, vertexColors: true, side: THREE.DoubleSide }, true),
  );
  const beringinCol = ['#1f4623', '#2a582b', '#19391c', '#366830'];
  beringinSpots.forEach(({ x, z, scale, ry }, bi) => {
    const by = rootY(x, z);
    const bGroup = new THREE.Group();
    bGroup.name = `beringin-${bi}`;
    bGroup.position.set(x, by, z);
    bGroup.rotation.y = ry;
    // Broad buttressed trunk + spreading main limbs
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46 * scale, 0.92 * scale, 3.6 * scale, 8)), beringinBarkMat);
    trunk.position.y = 1.7 * scale;
    bGroup.add(trunk);
    for (let li = 0; li < 5; li++) {
      const a = (li / 5) * Math.PI * 2 + bi * 0.6;
      const limb = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16 * scale, 0.30 * scale, 3.2 * scale, 6)), beringinBarkMat);
      limb.position.set(Math.cos(a) * 1.15 * scale, 3.8 * scale, Math.sin(a) * 1.15 * scale);
      limb.rotation.set(Math.sin(a) * 0.72, 0, -Math.cos(a) * 0.72);
      bGroup.add(limb);
      // Hanging aerial roots dropping down from the main branches
      const rootLen = (2.8 + (li % 2) * 0.9) * scale;
      const aRoot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032 * scale, 0.052 * scale, rootLen, 5)), beringinRootMat);
      aRoot.position.set(Math.cos(a) * 2.15 * scale, rootLen * 0.5, Math.sin(a) * 2.15 * scale);
      bGroup.add(aRoot);
      const aRoot2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022 * scale, 0.035 * scale, rootLen * 0.82, 4)), beringinRootMat);
      aRoot2.position.set(Math.cos(a + 0.32) * 1.65 * scale, rootLen * 0.59, Math.sin(a + 0.32) * 1.65 * scale);
      bGroup.add(aRoot2);
    }
    // Dense wide umbrella canopy using existing foliageClusterGeo (zero extra textures)
    const canopyCount = 14;
    const canopy = new THREE.InstancedMesh(foliageClusterGeo, beringinLeafMat, canopyCount);
    const crownOffsets: Array<[number, number, number, number, number]> = [
      [0, 5.8, 0, 2.55, 2.05],
      [0, 6.4, 0, 2.05, 1.85],
      [-1.7, 5.4, -1.0, 2.05, 1.65],
      [1.7, 5.3, -1.1, 2.15, 1.65],
      [-1.9, 5.1, 1.1, 2.0, 1.6],
      [1.8, 5.2, 1.2, 2.05, 1.65],
      [0, 5.2, -2.0, 1.95, 1.55],
      [0, 5.0, 2.1, 2.0, 1.55],
      [-2.5, 4.7, 0, 1.75, 1.45],
      [2.5, 4.8, 0.1, 1.8, 1.45],
      [-1.2, 5.8, 1.4, 1.7, 1.55],
      [1.3, 5.7, -1.4, 1.75, 1.55],
      [-1.0, 4.3, -2.2, 1.55, 1.4],
      [1.2, 4.4, 2.1, 1.55, 1.4],
    ];
    crownOffsets.forEach(([ox, oy, oz, sx, sy], ci) => {
      dummy.position.set(ox * scale, oy * scale, oz * scale);
      dummy.rotation.set((ci % 3 - 1) * 0.12, ci * 1.37, ((ci + 1) % 3 - 1) * 0.1);
      dummy.scale.set(sx * scale, sy * scale, sx * scale);
      dummy.updateMatrix();
      canopy.setMatrixAt(ci, dummy.matrix);
      canopy.setColorAt(ci, new THREE.Color(beringinCol[(ci + bi) % beringinCol.length]));
    });
    canopy.instanceMatrix.needsUpdate = true;
    if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true;
    bGroup.add(canopy);
    group.add(bGroup);
  });

  // Undergrowth Layer 1-3: Tropical ferns (~300), broadleaf taro/heliconia (~200), mossy boulders (~60)
  const ugRand = seedRand(9191);
  const ugMat = trackMat(makeMatte({ vertexColors: true, side: THREE.DoubleSide }, true));
  const boulderMat = trackMat(makeMatte({ vertexColors: true }));

  const fernGeo = trackGeo(makeFernClumpGeometry());
  const broadleafGeo = trackGeo(makeBroadleafClusterGeometry());
  const boulderGeo = trackGeo(makeMossyBoulderGeometry());

  // The south edge of the parking lot and both sides of the lane, which the wide scatter below does not reach
  const edgeRand = seedRand(6203);
  const plantEdges = (
    fullCount: number,
    minScale: number,
    maxScale: number,
    laneEnd: ReadonlyArray<readonly [dx: number, dz: number, scale: number]>,
  ) => {
    const spots = laneEnd.map(([dx, dz, s]) => ({ x: LANE_END.x + dx, z: LANE_END.z + dz, s }));
    const target = spots.length + Math.round(fullCount * plants);
    for (let tries = 0; spots.length < target && tries < fullCount * 30; tries++) {
      const x = -60 + edgeRand() * 54;
      const z = 7 + edgeRand() * 25;
      if ((x > -40 && z < 20) || isInTrailCorridor(x, z, 1) || !isInTrailCorridor(x, z, 9)) continue;
      if (forestPositions.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 1.5)) continue;
      spots.push({ x, z, s: minScale + edgeRand() * (maxScale - minScale) });
    }
    return spots;
  };

  const populateUndergrowth = (
    fullCount: number,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    minScale: number,
    maxScale: number,
    palette: THREE.Color[] | null,
    ySink: number,
    edges: ReadonlyArray<{ x: number; z: number; s: number }>,
  ) => {
    const target = Math.round(fullCount * plants);
    let pts: Array<{ x: number; y: number; z: number; s: number; ry: number; rx: number; rz: number; stretch?: number }> = [];
    let g = 0;
    while (pts.length < target && g < target * 18) {
      g++;
      const x = -40 + ugRand() * 80;
      const z = -42 + ugRand() * 62;
      if (isBlockedForForest(x, z)) continue;
      const slopeSink = Math.min(0.24, sampleTerrainSlope(x, z) * 0.36);
      pts.push({
        x,
        y: sampleTerrainY(x, z) - ySink - slopeSink,
        z,
        s: minScale + ugRand() * (maxScale - minScale),
        ry: ugRand() * Math.PI * 2,
        rx: (ugRand() - 0.5) * 0.16,
        rz: (ugRand() - 0.5) * 0.16,
      });
    }
    pts = pts.filter(besideTerraces);
    for (const { x, z, s } of edges) {
      pts.push({
        x,
        y: sampleTerrainY(x, z) - ySink - Math.min(0.24, sampleTerrainSlope(x, z) * 0.36),
        z,
        s,
        ry: edgeRand() * Math.PI * 2,
        rx: (edgeRand() - 0.5) * 0.16,
        rz: (edgeRand() - 0.5) * 0.16,
        stretch: 0.88 + edgeRand() * 0.24,
      });
    }
    // Left out only after all of them are drawn up, so that the others keep their place, size and colour
    const shown = pts
      .map((p, i) => ({ ...p, stretch: p.stretch ?? 0.88 + ugRand() * 0.24, color: palette?.[i % palette.length] }))
      .filter(({ x, z }) => !isAtCanal(x, z, 0.9) && !isAtCurug(x, z, 1) && !isNearFeederCanal(x, z, 0.65));
    const mesh = new THREE.InstancedMesh(geo, mat, shown.length);
    shown.forEach((p, idx) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.set(p.s, p.s * p.stretch, p.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      if (p.color) mesh.setColorAt(idx, p.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
  };

  populateUndergrowth(
    300,
    fernGeo,
    ugMat,
    0.85,
    1.55,
    [new THREE.Color('#86c478'), new THREE.Color('#9fd68d'), new THREE.Color('#73b068')],
    0.05,
    plantEdges(64, 0.9, 1.6, [[-1.3, 0.1, 1.4], [-1.0, -1.9, 1.3], [-1.2, 2.0, 1.35], [-3.3, 1.9, 1.6]]),
  );
  populateUndergrowth(
    200,
    broadleafGeo,
    ugMat,
    0.85,
    1.45,
    [new THREE.Color('#8ac87d'), new THREE.Color('#a4d892'), new THREE.Color('#76b36b')],
    0.06,
    plantEdges(44, 0.9, 1.5, [[-3.6, 0.1, 1.7], [-2.6, -2.7, 1.5], [-2.9, 3.0, 1.55], [-3.9, -3.5, 1.6]]),
  );
  populateUndergrowth(
    60,
    boulderGeo,
    boulderMat,
    0.75,
    1.65,
    null,
    0.18,
    plantEdges(9, 0.8, 1.5, [[-1.9, -1.0, 2.3], [-2.1, 1.2, 2.5], [-1.0, 2.7, 1.4], [-0.9, -2.6, 1.5]]),
  );

  // ── 8. Bali-Bogor Highland Cafe Hall, Cliffside Slate Bar & String Lights ──
  const cableMat = trackMat(new THREE.MeshBasicMaterial({ color: '#1b1d20' }));
  const socketMat = trackMat(new THREE.MeshStandardMaterial({ color: '#262421', roughness: 0.7 }));
  const bulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffe2aa',
      emissive: new THREE.Color('#ffaa3d'),
      emissiveIntensity: initialMood.lampEmissive,
      roughness: 0.25,
    }),
  );
  const pagodaGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffdca0',
      emissive: new THREE.Color('#ff9d2e'),
      emissiveIntensity: Math.max(0.18, initialMood.lampEmissive * 0.95),
      roughness: 0.3,
    }),
  );
  const sideBeamMat = darkWoodMat;
  // Clear warm-white cafe plaster (rough, subtle warm beige-cream like Bali-Bogor cafes)
  const plasterMat = trackMat(new THREE.MeshStandardMaterial({ color: '#ece3d2', roughness: 0.92 }));
  // Thin dark walnut frame around the chalkboard menu
  const menuFrameMat = sideBeamMat;
  const shingleMat = trackMat(makeMatte({ map: trackTex(makeShingleTexture(seedRand(311))) }));
  const glassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#dceef2',
      emissive: '#ff9a45',
      emissiveIntensity: 0,
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.38,
    }),
  );
  const cupMat = trackMat(new THREE.MeshStandardMaterial({ color: '#f7f2e5', roughness: 0.5 }));
  const machineMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2b3036', roughness: 0.35, metalness: 0.65 }));
  const chromeMat = trackMat(new THREE.MeshStandardMaterial({ color: '#c4ccd4', roughness: 0.25, metalness: 0.82 }));
  const rattanDomeGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.06, 0.36),
        new THREE.Vector2(0.24, 0.34),
        new THREE.Vector2(0.42, 0.22),
        new THREE.Vector2(0.5, 0.08),
        new THREE.Vector2(0.52, 0),
      ],
      20,
    ),
  );

  // Helper: Woven rattan dome pendant lamp + glowing Edison bulb
  const addRattanPendant = (parent: THREE.Group, x: number, topY: number, dropY: number, z: number, scale = 1) => {
    const cordLen = Math.max(0.25, topY - dropY);
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, cordLen, 6)), cableMat);
    cord.position.set(x, dropY + cordLen / 2, z);
    parent.add(cord);
    const dome = new THREE.Mesh(rattanDomeGeo, rattanMat);
    dome.position.set(x, dropY - 0.1 * scale, z);
    dome.scale.setScalar(scale);
    dome.castShadow = true;
    parent.add(dome);
    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085 * scale, 10, 8)), bulbMat);
    bulb.position.set(x, dropY + 0.04 * scale, z);
    parent.add(bulb);
  };

  // Helper: Sculpted wishbone / curved-back teak dining chair with woven cane seat
  const wishboneArcGeo = trackGeo(new THREE.TorusGeometry(0.32, 0.032, 8, 18, Math.PI * 1.15));
  const addWishboneChair = (parent: THREE.Group, x: number, z: number, facingAngle: number) => {
    const ch = new THREE.Group();
    ch.position.set(x, 0, z);
    ch.rotation.y = facingAngle;
    const seatFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.06, 0.62)), teakMat);
    seatFrame.position.y = 0.66;
    seatFrame.castShadow = true;
    ch.add(seatFrame);
    const canePad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.025, 0.52)), caneMat);
    canePad.position.y = 0.7;
    ch.add(canePad);
    // Splayed tapered wooden legs
    [
      [-0.27, -0.24, 0.06, 0.05],
      [0.27, -0.24, 0.06, -0.05],
      [-0.27, 0.24, -0.08, 0.06],
      [0.27, 0.24, -0.08, -0.06],
    ].forEach(([lx, lz, rx, rz]) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.02, 0.68, 7)), teakMat);
      leg.position.set(lx, 0.34, lz);
      leg.rotation.set(rx, 0, rz);
      leg.castShadow = true;
      ch.add(leg);
    });
    // Rear uprights + wishbone center spine
    [-0.26, 0.26].forEach((lx) => {
      const up = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.022, 0.54, 7)), teakMat);
      up.position.set(lx, 0.94, -0.19);
      up.rotation.x = -0.05;
      ch.add(up);
    });
    const ySpine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.54, 0.03)), teakMat);
    ySpine.position.set(0, 0.94, -0.28);
    ySpine.rotation.x = -0.14;
    ch.add(ySpine);
    // Curved horseshoe backrest wrapping backward (-Z) directly onto the uprights & spine
    const arc = new THREE.Mesh(wishboneArcGeo, teakMat);
    arc.position.set(0, 1.19, 0);
    arc.rotation.x = -Math.PI / 2;
    arc.rotation.z = -Math.PI * 0.075;
    arc.castShadow = true;
    ch.add(arc);
    parent.add(ch);
  };

  // ── 8a. Exterior Cliffside Slate Bar Counter, Slatted Bar Stools & Pagoda Lanterns
  const cliffBarSegments: Array<[number, number]> = [
    [-12.6, 4.4],
    [7.6, 12.6],
  ];
  cliffBarSegments.forEach(([x0, x1]) => {
    const w = x1 - x0;
    const cx = (x0 + x1) * 0.5;
    // Cantilevered dark-slate overlook counter catching golden sky reflections
    const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.09, 0.78)), slateBarMat);
    slab.position.set(cx, TERRACE_Y + 1.56, RAIL_Z + 0.08);
    slab.castShadow = true;
    slab.receiveShadow = true;
    group.add(slab);
    // Support apron & recessed dark steel legs
    const underRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 0.2, 0.12, 0.22)), blackMetalMat);
    underRail.position.set(cx, TERRACE_Y + 1.46, RAIL_Z + 0.18);
    group.add(underRail);
    const legCount = Math.max(2, Math.floor(w / 4.2) + 1);
    for (let i = 0; i < legCount; i++) {
      const lx = x0 + 0.35 + ((w - 0.7) * i) / (legCount - 1);
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 1.52, 0.11)), blackMetalMat);
      leg.position.set(lx, TERRACE_Y + 0.76, RAIL_Z + 0.22);
      leg.castShadow = true;
      group.add(leg);
      // Angled cantilever knee brace
      const brace = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.65, 0.08)), blackMetalMat);
      brace.position.set(lx, TERRACE_Y + 1.24, RAIL_Z + 0.02);
      brace.rotation.x = 0.68;
      group.add(brace);
    }
    // Lower minimalist safety curb rail along cliff edge
    const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.06, 0.06)), blackMetalMat);
    curb.position.set(cx, TERRACE_Y + 0.62, RAIL_Z + 0.24);
    group.add(curb);
  });

  // 6 slatted matte-black metal/wood high bar stools facing the mountain vista (-Z)
  [-10.2, -7.8, -5.2, -2.4, 1.8, 10.2].forEach((sx) => {
    const stool = new THREE.Group();
    stool.position.set(sx, TERRACE_Y, -1.62);
    // Individual wooden/matte-black slats forming the seat (height = 1.08)
    for (let k = -2; k <= 2; k++) {
      const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.04, 0.075)), darkWoodMat);
      slat.position.set(0, 1.08, k * 0.095);
      slat.castShadow = true;
      stool.add(slat);
    }
    // 4 angled matte-black metal legs
    [
      [-0.24, -0.22, -0.06, 0.06],
      [0.24, -0.22, -0.06, -0.06],
      [-0.24, 0.22, 0.06, 0.06],
      [0.24, 0.22, 0.06, -0.06],
    ].forEach(([lx, lz, rx, rz]) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.02, 1.08, 6)), blackMetalMat);
      leg.position.set(lx, 0.54, lz);
      leg.rotation.set(rx, 0, rz);
      leg.castShadow = true;
      stool.add(leg);
    });
    // Footrest crossbar loop
    const fy = 0.36;
    const fb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.03, 0.03)), blackMetalMat);
    fb.position.set(0, fy, -0.23);
    stool.add(fb);
    const bb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.03, 0.03)), blackMetalMat);
    bb.position.set(0, fy, 0.23);
    stool.add(bb);
    [-0.24, 0.24].forEach((fx) => {
      const sb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.03, 0.48)), blackMetalMat);
      sb.position.set(fx, fy, 0);
      stool.add(sb);
    });
    // Slim curved backrest on rear (+Z side so sitter faces -Z mountain valley!)
    [-0.23, 0.23].forEach((bx) => {
      const bp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6)), blackMetalMat);
      bp.position.set(bx, 1.29, 0.24);
      bp.rotation.x = 0.14;
      stool.add(bp);
    });
    const br = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.12, 0.04)), darkWoodMat);
    br.position.set(0, 1.46, 0.27);
    br.rotation.x = 0.14;
    stool.add(br);
    group.add(stool);
  });

  // 4 black-framed mini pagoda post lanterns perched along cliffside edge
  [-11.6, -4.4, 3.8, 11.6].forEach((lx) => {
    const lp = new THREE.Group();
    lp.position.set(lx, TERRACE_Y + 1.6, RAIL_Z - 0.18);
    const stem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.14, 0.08)), blackMetalMat);
    stem.position.y = 0.07;
    lp.add(stem);
    const core = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.28, 0.22)), pagodaGlowMat);
    core.position.y = 0.28;
    lp.add(core);
    // 4 thin corner frame ribs
    [
      [-0.12, -0.12],
      [0.12, -0.12],
      [-0.12, 0.12],
      [0.12, 0.12],
    ].forEach(([rx, rz]) => {
      const rib = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.025, 0.3, 0.025)), blackMetalMat);
      rib.position.set(rx, 0.28, rz);
      lp.add(rib);
    });
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.16, 4)), blackMetalMat);
    cap.position.y = 0.5;
    cap.rotation.y = Math.PI / 4;
    lp.add(cap);
    group.add(lp);
  });

  // ── 8b. Interior Bali-Bogor Wood & Cream Plaster Cafe Hall (z ∈ [4.8, 13.4])
  // Teak columns on stone feet, as high as the roof above them
  const columnFootGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.5, 0.56));
  [-12.4, ...CAFE_HALL_LAYOUT.innerColumnXs, 12.4].forEach((px) => {
    const height = cafeCeilingY(px) - 0.06;
    CAFE_HALL_LAYOUT.columnZs.forEach((pz) => {
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, height, 0.36)), teakMat);
      col.position.set(px, TERRACE_Y + height / 2, pz);
      col.castShadow = true;
      col.receiveShadow = true;
      group.add(col);
      const foot = new THREE.Mesh(columnFootGeo, stoneMat);
      foot.position.set(px, TERRACE_Y + 0.25, pz);
      group.add(foot);
    });
  });

  // Front patio string-light poles along outer edges x = ±12.4
  const frontPoleGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 4.9, 8));
  [-12.4, 12.4].forEach((px) => {
    [-2.4, 2.6].forEach((pz) => {
      const pole = new THREE.Mesh(frontPoleGeo, blackMetalMat);
      pole.position.set(px, TERRACE_Y + 2.45, pz);
      pole.castShadow = true;
      group.add(pole);
    });
  });

  // The ceiling gets some of the light from above, as if it came back up from the floor
  const ceilingMat = trackMat(makeMatte({ map: trackTex(makeBambooWeaveTexture(seedRand(52))) }, true));
  const cafeRoof = buildCafeRoof({ shingle: shingleMat, ceiling: ceilingMat, frame: sideBeamMat }, trackGeo);
  cafeRoof.position.y = TERRACE_Y;
  group.add(cafeRoof);

  // Tall dark-walnut framed glass windows & physical open double-door garden exit on left wall (x = -12.6, z ∈ [8.1, 10.7])
  [-12.6, 12.6].forEach((wx) => {
    const side = wx < 0 ? 1 : -1;
    if (wx > 0) {
      // Right wall: continuous wainscoting + glass windows (z ∈ [4.8, 13.2])
      const lowWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.45, 8.4)), plasterMat);
      lowWall.position.set(wx, TERRACE_Y + 0.725, 9.0);
      group.add(lowWall);
      for (let wz = 5.0; wz <= 13.0; wz += 0.26) {
        const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 1.38, 0.1)), sideBeamMat);
        slat.position.set(wx + side * 0.14, TERRACE_Y + 0.71, wz);
        group.add(slat);
      }
      const sill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.1, 8.5)), sideBeamMat);
      sill.position.set(wx, TERRACE_Y + 1.48, 9.0);
      group.add(sill);
      const header = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.16, 8.5)), sideBeamMat);
      header.position.set(wx, TERRACE_Y + 4.48, 9.0);
      group.add(header);
      const glassPane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 2.95, 8.2)), glassMat);
      glassPane.position.set(wx, TERRACE_Y + 2.98, 9.0);
      group.add(glassPane);
      for (let mz = 4.9; mz <= 13.1; mz += 1.64) {
        const mul = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 3.05, 0.12)), sideBeamMat);
        mul.position.set(wx, TERRACE_Y + 2.98, mz);
        group.add(mul);
      }
    } else {
      // Left wall: split cleanly around walkable 2.6u doorway opening z ∈ [8.1, 10.7]
      const segs: Array<[number, number]> = [
        [4.8, 8.1],
        [10.7, 13.2],
      ];
      segs.forEach(([z0, z1]) => {
        const len = z1 - z0;
        const cz = (z0 + z1) * 0.5;
        const lowWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.45, len)), plasterMat);
        lowWall.position.set(wx, TERRACE_Y + 0.725, cz);
        group.add(lowWall);
        const sill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.1, len + 0.06)), sideBeamMat);
        sill.position.set(wx, TERRACE_Y + 1.48, cz);
        group.add(sill);
        const header = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.16, len + 0.06)), sideBeamMat);
        header.position.set(wx, TERRACE_Y + 4.48, cz);
        group.add(header);
        const glassPane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 2.95, Math.max(0.4, len - 0.14))), glassMat);
        glassPane.position.set(wx, TERRACE_Y + 2.98, cz);
        group.add(glassPane);
      });
      for (let wz = 5.0; wz <= 13.0; wz += 0.26) {
        if (wz >= 8.05 && wz <= 10.75) continue;
        const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 1.38, 0.1)), sideBeamMat);
        slat.position.set(wx + side * 0.14, TERRACE_Y + 0.71, wz);
        group.add(slat);
      }
      for (let mz = 4.9; mz <= 13.1; mz += 1.64) {
        if (mz > 8.1 && mz < 10.7) continue;
        const mul = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 3.05, 0.12)), sideBeamMat);
        mul.position.set(wx, TERRACE_Y + 2.98, mz);
        group.add(mul);
      }

      // Doorway jambs, transom header, threshold plate & ajar outward double doors
      [8.1, 10.7].forEach((jz) => {
        const jamb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 4.56, 0.16)), sideBeamMat);
        jamb.position.set(wx, TERRACE_Y + 2.28, jz);
        jamb.castShadow = true;
        group.add(jamb);
      });
      const transomTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.18, 2.76)), sideBeamMat);
      transomTop.position.set(wx, TERRACE_Y + 4.47, 9.4);
      group.add(transomTop);
      const transomLintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.14, 2.6)), sideBeamMat);
      transomLintel.position.set(wx, TERRACE_Y + 3.55, 9.4);
      group.add(transomLintel);
      const transomGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.84, 2.52)), glassMat);
      transomGlass.position.set(wx, TERRACE_Y + 4.01, 9.4);
      group.add(transomGlass);

      const thresholdPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.04, 2.6)), darkWoodMat);
      thresholdPlate.position.set(wx, TERRACE_Y + 0.02, 9.4);
      thresholdPlate.receiveShadow = true;
      group.add(thresholdPlate);

      // Two ajar glass-and-walnut double doors swung outward (~85 deg) onto the garden steps
      const leafW = 1.22;
      const buildDoorLeaf = (dirZ: 1 | -1, hingeZ: number, swingAngle: number) => {
        const pivot = new THREE.Group();
        pivot.position.set(wx - 0.08, TERRACE_Y, hingeZ);
        pivot.rotation.y = swingAngle;
        const cz = dirZ * (leafW * 0.5);

        const kick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.86, leafW)), sideBeamMat);
        kick.position.set(0, 0.45, cz);
        kick.castShadow = true;
        pivot.add(kick);
        const topRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.14, leafW)), sideBeamMat);
        topRail.position.set(0, 3.4, cz);
        pivot.add(topRail);
        [0.05, leafW - 0.05].forEach((offset) => {
          const stile = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 3.44, 0.1)), sideBeamMat);
          stile.position.set(0, 1.74, dirZ * offset);
          stile.castShadow = true;
          pivot.add(stile);
        });
        const pane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 2.45, leafW - 0.2)), glassMat);
        pane.position.set(0, 2.1, cz);
        pivot.add(pane);
        [-0.07, 0.07].forEach((ox) => {
          const pull = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 6)), chromeMat);
          pull.position.set(ox, 1.72, dirZ * (leafW - 0.16));
          pivot.add(pull);
        });
        group.add(pivot);
      };
      buildDoorLeaf(1, 8.18, -Math.PI * 0.47);
      buildDoorLeaf(-1, 10.62, Math.PI * 0.47);

      // Warm doorway pagoda lantern & directional TAMAN · TRAIL plaque
      const dLantern = new THREE.Group();
      dLantern.position.set(wx - 0.32, TERRACE_Y + 2.45, 7.82);
      const dArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.06, 0.06)), blackMetalMat);
      dArm.position.set(0.14, 0.22, 0);
      dLantern.add(dArm);
      const dCore = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.28, 0.2)), pagodaGlowMat);
      dLantern.add(dCore);
      const dCap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.14, 4)), blackMetalMat);
      dCap.position.y = 0.2;
      dCap.rotation.y = Math.PI / 4;
      dLantern.add(dCap);
      group.add(dLantern);

      const exitTex = trackTex(makeSignTexture('TAMAN · TRAIL', 'GARDEN EXIT ←'));
      const exitMat = trackMat(new THREE.MeshStandardMaterial({ map: exitTex, roughness: 0.78 }));
      const exitPlaque = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.18, 0.36, 0.06)),
        [sideBeamMat, sideBeamMat, sideBeamMat, sideBeamMat, exitMat, exitMat],
      );
      // Level with the lintel, so that nothing of it hangs below the board outside
      exitPlaque.position.set(wx + 0.18, TERRACE_Y + 3.66, 9.4);
      exitPlaque.rotation.y = Math.PI / 2;
      group.add(exitPlaque);

      // 3 broad timber/stone threshold steps (x ∈ [-14.6, -13.0], z ∈ [8.1, 10.7])
      const tSteps = 3;
      const tSpanX = 1.6;
      const tStepD = tSpanX / tSteps;
      const tStepH = (TERRACE_Y - TRAIL_WAYPOINTS[1].y) / tSteps;
      const tStepGeo = trackGeo(new THREE.BoxGeometry(tStepD + 0.08, tStepH + 0.16, 2.66));
      for (let s = 0; s < tSteps; s++) {
        const topY = TERRACE_Y - (s + 1) * tStepH;
        const sx = -13.0 - (s + 0.5) * tStepD;
        const step = new THREE.Mesh(tStepGeo, s % 2 === 0 ? stoneMat : darkWoodMat);
        step.position.set(sx, topY - (tStepH + 0.16) * 0.5, 9.4);
        // The steps overlap: two sides in one plane flicker
        step.scale.z = s % 2 === 0 ? 1 : 0.99;
        step.receiveShadow = true;
        step.castShadow = true;
        group.add(step);
      }
      const tStringerGeo = trackGeo(new THREE.BoxGeometry(1.75, 0.2, 0.14));
      [8.02, 10.78].forEach((sz) => {
        const st = new THREE.Mesh(tStringerGeo, darkWoodMat);
        st.position.set(-13.8, (TERRACE_Y + TRAIL_WAYPOINTS[1].y) * 0.5 - 0.08, sz);
        st.rotation.z = Math.atan2(TERRACE_Y - TRAIL_WAYPOINTS[1].y, tSpanX);
        st.castShadow = true;
        group.add(st);
      });
    }
    // Front exterior side railing (z ∈ [-2.4, 4.8]) leading up to the glass hall
    const topSide = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.14, 7.2)), blackMetalMat);
    topSide.position.set(wx, TERRACE_Y + 1.45, 1.2);
    group.add(topSide);
    const midSide = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.09, 7.2)), blackMetalMat);
    midSide.position.set(wx, TERRACE_Y + 0.72, 1.2);
    group.add(midSide);
    for (let bz = -2.0; bz <= 4.4; bz += 0.9) {
      const bal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 1.4, 0.08)), blackMetalMat);
      bal.position.set(wx, TERRACE_Y + 0.7, bz);
      group.add(bal);
    }
  });

  // Compact curved river-stone garden planter bed tucked upright into rear-left corner (-11.15, 11.75)
  const curvedPlanter = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.95, 1.05, 0.44, 18, 1, false, 0, Math.PI * 2)),
    stoneMat,
  );
  curvedPlanter.position.set(-11.15, TERRACE_Y + 0.22, 11.75);
  curvedPlanter.receiveShadow = true;
  group.add(curvedPlanter);
  const planterSoil = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.86, 0.86, 0.04, 16)),
    hillsideEarthMat,
  );
  planterSoil.position.set(-11.15, TERRACE_Y + 0.43, 11.75);
  group.add(planterSoil);
  for (let i = 0; i < 5; i++) {
    const a = (i / 4) * 1.5 - 0.55;
    const fan = new THREE.Mesh(leafFanGeo, leafMat);
    fan.position.set(-11.15 + Math.cos(a) * 0.36, TERRACE_Y + 0.38, 11.75 + Math.sin(a) * 0.42);
    fan.rotation.y = i * 0.85;
    fan.scale.setScalar(0.84 + (i % 2) * 0.22);
    group.add(fan);
  }

  // Tall indoor Areca/butterfly palm in round ceramic planter in right-rear corner (11.55, 11.95)
  const ceramicMat = trackMat(new THREE.MeshStandardMaterial({ color: '#ece5d6', roughness: 0.42 }));
  const potMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.34, 0.78, 14)), ceramicMat);
  potMesh.position.set(11.55, TERRACE_Y + 0.39, 11.95);
  potMesh.castShadow = true;
  group.add(potMesh);
  const pottedPalm = new THREE.Mesh(trackGeo(makePalmCrownGeometry(POTTED_CROWN)), leafMat);
  pottedPalm.position.set(11.55, TERRACE_Y + 0.74, 11.95);
  group.add(pottedPalm);

  // ── 8b2. What the café shows to the parking lot and the lane ──
  // Windows and boards are pictures on one shared material: a single draw call for all of them
  const outerWallMat = trackMat(
    new THREE.MeshLambertMaterial({
      map: trackTex(makeOuterWallTexture(false)),
      emissive: '#ffffff',
      emissiveMap: trackTex(makeOuterWallTexture(true)),
      emissiveIntensity: initialMood.lampEmissive * OUTER_WALL_GLOW,
    }),
  );
  const outerWallParts: THREE.BufferGeometry[] = [];
  type Picture = readonly [left: number, top: number, width: number, height: number];
  const pastePicture = <T extends THREE.BufferGeometry>([left, top, w, h]: Picture, shape: T): T => {
    const uv = shape.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(
        i,
        (left + uv.getX(i) * w) / OUTER_WALL_PICTURES.width,
        1 - (top + (1 - uv.getY(i)) * h) / OUTER_WALL_PICTURES.height,
      );
    }
    outerWallParts.push(shape);
    return shape;
  };
  const hangPicture = (
    picture: Picture,
    width: number,
    height: number,
    turn: number,
    at: readonly [number, number, number],
  ) => {
    pastePicture(picture, new THREE.PlaneGeometry(width, height)).rotateY(turn).translate(at[0], TERRACE_Y + at[1], at[2]);
  };
  pastePicture(OUTER_WALL_PICTURES.paper, makeLanternGeometry()).translate(0, TERRACE_Y, 0);
  const addTrim = (w: number, h: number, d: number, x: number, y: number, z: number, mat = sideBeamMat) => {
    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
    trim.position.set(x, TERRACE_Y + y, z);
    group.add(trim);
  };

  const riverStoneMat = trackMat(makeMatte({ map: trackTex(makeRiverStoneTexture(seedRand(1937))) }));
  const faceWithStone = (width: number, turn: number, x: number, z: number) => {
    const height = 1.44;
    const face = trackGeo(new THREE.PlaneGeometry(width, height));
    const uv = face.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * width) / 2.6, (uv.getY(i) * height) / 2.6);
    const mesh = new THREE.Mesh(face, riverStoneMat);
    mesh.position.set(x, TERRACE_Y + height / 2, z);
    mesh.rotation.y = turn;
    group.add(mesh);
  };
  faceWithStone(24.8, 0, 0, 13.25);
  faceWithStone(8.4, Math.PI / 2, 12.73, 9);
  faceWithStone(3.3, -Math.PI / 2, -12.73, 6.45);
  faceWithStone(2.5, -Math.PI / 2, -12.73, 11.95);

  // The floor sticks out past the walls, where the light inside would reach it
  addTrim(25.9, 0.11, 0.24, 0, 0.055, 13.35);
  addTrim(0.3, 0.1, 3.32, -12.86, 0.05, 6.44);
  addTrim(0.3, 0.1, 2.72, -12.86, 0.05, 12.06);

  // Back wall: sill and header meet those of the side walls at the corners, a post covers each column
  const backZ = 13.24;
  addTrim(25.54, 0.11, 0.2, 0, 1.48, backZ + 0.06);
  addTrim(25.52, 0.17, 0.16, 0, 4.48, backZ + 0.05);
  const [columnW, columnE] = CAFE_HALL_LAYOUT.innerColumnXs;
  [-12.4, columnW, columnE, 12.4].forEach((x) => {
    const height = cafeCeilingY(x) - 0.04;
    addTrim(0.5, height, 0.14, x, height / 2, backZ + 0.05);
  });
  const hangWindows = (from: number, to: number, order: readonly number[]) => {
    const width = (to - from) / order.length;
    order.forEach((kind, i) => {
      const x = from + (i + 0.5) * width;
      hangPicture(OUTER_WALL_PICTURES.windows[kind], width, 2.88, 0, [x, 2.965, backZ + 0.015]);
      if (i > 0) addTrim(0.1, 2.88, 0.1, x - width / 2, 2.965, backZ + 0.04);
    });
  };
  hangWindows(columnW + 0.25, columnE - 0.25, [1, 0, 3, 2, 1, 0]);
  hangWindows(columnE + 0.25, 12.15, [3, 0, 1]);

  // The name, in the bay next to the parking lot, under two lamps
  const boardX = (columnW - 12.4) / 2;
  addTrim(4.1, 1.5, 0.08, boardX, 3.05, backZ + 0.05);
  hangPicture(OUTER_WALL_PICTURES.board, 3.98, 1.4, 0, [boardX, 3.05, backZ + 0.095]);
  [-1.05, 1.05].forEach((dx) => {
    addTrim(0.035, 0.035, 0.52, boardX + dx, 4.36, backZ + 0.3, blackMetalMat);
    const shade = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.17, 0.17, 10, 1, true)), blackMetalMat);
    shade.position.set(boardX + dx, TERRACE_Y + 4.28, backZ + 0.55);
    group.add(shade);
    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.06, 8, 6)), bulbMat);
    bulb.position.set(boardX + dx, TERRACE_Y + 4.21, backZ + 0.55);
    group.add(bulb);
  });

  // Under the front gable, for who looks up from the paddies
  addTrim(3.5, 1.28, 0.08, 0, 5.66, 6.24);
  hangPicture(OUTER_WALL_PICTURES.board, 3.38, 1.18, Math.PI, [0, 5.66, 6.195]);

  // The same board above the door, for who comes walking up the lane
  addTrim(0.08, 1.06, 2.96, -12.82, 4.04, 9.4);
  hangPicture(OUTER_WALL_PICTURES.board, 2.84, 1.0, -Math.PI / 2, [-12.865, 4.04, 9.4]);
  group.add(new THREE.Mesh(trackGeo(mergeSimpleGeos(outerWallParts)), outerWallMat));

  // ── 8c. Spacious Barista Espresso Counter Pavilion (z = 11.65, counterRig z = -0.10 -> 11.55)
  const cafeBar = new THREE.Group();
  cafeBar.position.set(0, TERRACE_Y, 11.65);
  const backWall = new THREE.Mesh(
    trackGeo(new THREE.ExtrudeGeometry(cafeWallShape(), { depth: 0.28, bevelEnabled: false })),
    plasterMat,
  );
  backWall.position.set(0, 0, 1.31);
  backWall.receiveShadow = true;
  cafeBar.add(backWall);
  // Dark walnut vertical wainscoting along entire rear cafe wall
  const wallBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24.8, 1.45, 0.32)), sideBeamMat);
  wallBase.position.set(0, 0.725, 1.42);
  cafeBar.add(wallBase);
  for (let wx = -12.0; wx <= 12.0; wx += 0.42) {
    const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 1.38, 0.05)), teakMat);
    slat.position.set(wx, 0.725, 1.25);
    cafeBar.add(slat);
  }

  // Wall-mounted white Split AC unit with louvers high on rear wall + compact wall speaker
  const acBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.65, 0.44, 0.36)), ceramicMat);
  acBody.position.set(7.4, 3.85, 1.15);
  acBody.castShadow = true;
  cafeBar.add(acBody);
  const acLouver = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.48, 0.07, 0.04)), blackMetalMat);
  acLouver.position.set(7.4, 3.7, 0.97);
  cafeBar.add(acLouver);
  const speaker = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.48, 0.26)), blackMetalMat);
  speaker.position.set(-7.6, 3.35, 1.18);
  speaker.rotation.x = 0.22;
  cafeBar.add(speaker);

  // Wooden rear wall shelves with coffee bean jars & ceramic mugs
  const jarMat = trackMat(new THREE.MeshStandardMaterial({ color: '#6b4226', roughness: 0.45 }));
  [2.15, 2.85].forEach((sy, sIdx) => {
    [-3.6, 3.6].forEach((sx) => {
      const shelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 0.07, 0.36)), teakMat);
      shelf.position.set(sx, sy, 1.1);
      shelf.castShadow = true;
      cafeBar.add(shelf);
      for (let k = -2; k <= 2; k++) {
        const item = new THREE.Mesh(
          trackGeo(
            sIdx === 0
              ? new THREE.CylinderGeometry(0.085, 0.085, 0.22, 10)
              : new THREE.CylinderGeometry(0.07, 0.06, 0.14, 10),
          ),
          sIdx === 0 ? jarMat : cupMat,
        );
        item.position.set(sx + k * 0.38, sy + (sIdx === 0 ? 0.14 : 0.1), 1.1);
        cafeBar.add(item);
      }
    });
  });

  // Counter sub-group shifted slightly forward (world barCenterZ = 11.55) for generous 0.82u barista aisle
  const counterRig = new THREE.Group();
  counterRig.position.set(0, 0, -0.1);
  cafeBar.add(counterRig);

  // Main Bar Counter (width 7.8, height 1.48 above floor, depth 1.12)
  const counterBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.6, 1.36, 1.02)), sideBeamMat);
  counterBase.position.set(0, 0.68, 0);
  counterBase.castShadow = true;
  counterBase.receiveShadow = true;
  counterRig.add(counterBase);
  const counterTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(CAFE_HALL_LAYOUT.barCounterWidth, 0.12, CAFE_HALL_LAYOUT.barCounterDepth)),
    teakMat,
  );
  counterTop.position.set(0, 1.42, 0);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  counterRig.add(counterTop);
  const slatGeo = trackGeo(new THREE.BoxGeometry(0.07, 1.22, 0.05));
  for (let x = -3.6; x <= 3.6; x += 0.28) {
    const slat = new THREE.Mesh(slatGeo, teakMat);
    slat.position.set(x, 0.68, -0.53);
    counterRig.add(slat);
  }

  // Detailed Espresso Machine + dual portafilters + steam wands + cup warmer + knock box + grinder + V60 + kettle + tamper + milk pitchers + blender
  const espresso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 0.68, 0.62)), machineMat);
  espresso.position.set(-2.15, 1.82, 0.06);
  espresso.castShadow = true;
  counterRig.add(espresso);
  const dripTray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.02, 0.07, 0.28)), chromeMat);
  dripTray.position.set(-2.15, 1.515, -0.25);
  counterRig.add(dripTray);
  // Cup-warmer rail + stacked espresso cups on top of espresso machine
  const warmerRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.0, 0.06, 0.03)), chromeMat);
  warmerRail.position.set(-2.15, 2.2, -0.22);
  counterRig.add(warmerRail);
  [-2.48, -2.26, -2.04, -1.82].forEach((cx) => {
    const topCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.045, 0.09, 10)), cupMat);
    topCup.position.set(cx, 2.2, 0.08);
    counterRig.add(topCup);
  });
  [-2.38, -1.92].forEach((gx) => {
    const groupHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.1, 10)), chromeMat);
    groupHead.position.set(gx, 1.82, -0.25);
    counterRig.add(groupHead);
    const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 8)), sideBeamMat);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(gx, 1.79, -0.39);
    counterRig.add(handle);
    // Steam wand angled downward beside each grouphead
    const wand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6)), chromeMat);
    wand.position.set(gx + (gx < -2.15 ? -0.18 : 0.18), 1.72, -0.24);
    wand.rotation.z = gx < -2.15 ? 0.24 : -0.24;
    counterRig.add(wand);
  });
  // Burr grinder with bean hopper & dosing chute
  const grinder = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.48, 10)), machineMat);
  grinder.position.set(-1.18, 1.72, 0.06);
  counterRig.add(grinder);
  const hopper = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.07, 0.28, 12)), glassMat);
  hopper.position.set(-1.18, 2.08, 0.06);
  counterRig.add(hopper);
  const beansFill = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.06, 0.14, 10)), jarMat);
  beansFill.position.set(-1.18, 2.02, 0.06);
  counterRig.add(beansFill);
  // Knock box + tamper & mat + digital brew scale
  const knockBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.18, 0.28)), blackMetalMat);
  knockBox.position.set(-1.58, 1.57, 0.12);
  counterRig.add(knockBox);
  const knockBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 8)), chromeMat);
  knockBar.rotation.z = Math.PI / 2;
  knockBar.position.set(-1.58, 1.65, 0.12);
  counterRig.add(knockBar);
  const tamperMat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.02, 0.24)), blackMetalMat);
  tamperMat.position.set(-0.76, 1.49, 0.08);
  counterRig.add(tamperMat);
  const tamperBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 10)), chromeMat);
  tamperBase.position.set(-0.82, 1.52, 0.08);
  counterRig.add(tamperBase);
  const tamperKnob = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.02, 0.08, 8)), teakMat);
  tamperKnob.position.set(-0.82, 1.57, 0.08);
  counterRig.add(tamperKnob);
  // 2 stainless milk frothing pitchers
  [-0.58, -0.38].forEach((px, pi) => {
    const pitcher = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055 + pi * 0.01, 0.068 + pi * 0.01, 0.16 + pi * 0.03, 10)), chromeMat);
    pitcher.position.set(px, 1.56 + pi * 0.015, 0.14);
    counterRig.add(pitcher);
  });
  // Gooseneck pour-over kettle + digital scale + V60 dripper on glass server
  const kettle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 0.24, 12)), chromeMat);
  kettle.position.set(-0.08, 1.6, 0.08);
  counterRig.add(kettle);
  const spout = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.018, 0.2, 6)), chromeMat);
  spout.position.set(0.04, 1.62, 0.08);
  spout.rotation.z = -0.82;
  counterRig.add(spout);
  const scalePad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.03, 0.24)), blackMetalMat);
  scalePad.position.set(0.28, 1.495, 0.08);
  counterRig.add(scalePad);
  const server = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.09, 0.18, 12)), glassMat);
  server.position.set(0.28, 1.6, 0.08);
  counterRig.add(server);
  const v60 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.09, 0.12, 12)), ceramicMat);
  v60.rotation.x = Math.PI;
  v60.position.set(0.28, 1.74, 0.08);
  counterRig.add(v60);
  // Ice blender for Es Kopi Gula Aren & Matcha Latte
  const blenderBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.18, 0.26)), blackMetalMat);
  blenderBase.position.set(-3.55, 1.57, 0.1);
  counterRig.add(blenderBase);
  const blenderJar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.085, 0.36, 10)), glassMat);
  blenderJar.position.set(-3.55, 1.84, 0.1);
  counterRig.add(blenderJar);
  const blenderLid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.05, 10)), blackMetalMat);
  blenderLid.position.set(-3.55, 2.04, 0.1);
  counterRig.add(blenderLid);
  // Back-bar under-shelf mini-fridge & sink station along rear wall so barista workspace feels complete
  const backSink = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 1.12, 0.62)), machineMat);
  backSink.position.set(-2.35, 0.56, 1.05);
  backSink.receiveShadow = true;
  cafeBar.add(backSink);
  const sinkBasin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.05, 0.44)), chromeMat);
  sinkBasin.position.set(-2.8, 1.13, 1.05);
  cafeBar.add(sinkBasin);
  const faucet = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.022, 0.36, 8)), chromeMat);
  faucet.position.set(-2.8, 1.3, 1.24);
  cafeBar.add(faucet);
  const backFridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 1.12, 0.62)), chromeMat);
  backFridge.position.set(2.35, 0.56, 1.05);
  cafeBar.add(backFridge);
  const fridgeDoorLine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.96, 0.04)), blackMetalMat);
  fridgeDoorLine.position.set(2.35, 0.56, 0.72);
  cafeBar.add(fridgeDoorLine);

  // Glass pastry display case + miniature pastry blocks
  const pastryMat = trackMat(new THREE.MeshStandardMaterial({ color: '#d49a4c', roughness: 0.78 }));
  const pastryChocMat = trackMat(new THREE.MeshStandardMaterial({ color: '#694028', roughness: 0.75 }));
  const displayCase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 0.54, 0.68)), glassMat);
  displayCase.position.set(1.95, 1.75, -0.04);
  counterRig.add(displayCase);
  const tray1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.32, 0.03, 0.54)), chromeMat);
  tray1.position.set(1.95, 1.52, -0.04);
  counterRig.add(tray1);
  const tray2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.32, 0.03, 0.48)), chromeMat);
  tray2.position.set(1.95, 1.74, -0.02);
  counterRig.add(tray2);
  for (let i = -2; i <= 2; i++) {
    const p1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.09, 0.18)), i % 2 === 0 ? pastryMat : pastryChocMat);
    p1.position.set(1.95 + i * 0.24, 1.58, -0.04);
    counterRig.add(p1);
    const p2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.09, 0.08, 8)), pastryMat);
    p2.position.set(1.95 + i * 0.24, 1.8, -0.02);
    counterRig.add(p2);
  }

  // Ceramic mugs lined up for pour-over
  [0.15, 0.42, 0.69, 0.96].forEach((mx) => {
    const m = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.062, 0.16, 10)), cupMat);
    m.position.set(mx, 1.56, 0.1);
    counterRig.add(m);
  });

  // 4 Bar Stools (world z = 10.38, 0.29u clear of counter overhang, 1.80u lateral spacing)
  const localStoolZ = CAFE_HALL_LAYOUT.barStoolZ - CAFE_HALL_LAYOUT.barCenterZ;
  CAFE_HALL_LAYOUT.barStoolXs.forEach((bx) => {
    const sSeat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.3, 0.08, 14)), teakMat);
    sSeat.position.set(bx, 0.98, localStoolZ);
    sSeat.castShadow = true;
    counterRig.add(sSeat);
    const sPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.07, 0.96, 8)), machineMat);
    sPost.position.set(bx, 0.48, localStoolZ);
    counterRig.add(sPost);
    const sBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 12)), machineMat);
    sBase.position.set(bx, 0.02, localStoolZ);
    counterRig.add(sBase);
  });

  // Rich, complete KOPI TERAS SALAK chalkboard menu facing -Z (material index 5!)
  const menuCanvas = document.createElement('canvas');
  menuCanvas.width = 1024;
  menuCanvas.height = 640;
  const mctx = menuCanvas.getContext('2d');
  if (mctx) {
    mctx.fillStyle = '#16211c';
    mctx.fillRect(0, 0, 1024, 640);
    // Double ornamental border + subtle corner dots
    mctx.strokeStyle = '#eebe54';
    mctx.lineWidth = 12;
    mctx.strokeRect(20, 20, 984, 600);
    mctx.strokeStyle = 'rgba(238, 190, 84, 0.45)';
    mctx.lineWidth = 3;
    mctx.strokeRect(36, 36, 952, 568);

    // Header
    mctx.fillStyle = '#eebe54';
    mctx.font = `800 54px ${FONT_SANS}`;
    mctx.textAlign = 'center';
    mctx.fillText('KOPI TERAS SALAK', 512, 98);
    mctx.fillStyle = '#b9c9be';
    mctx.font = `600 20px ${FONT_MONO}`;
    mctx.fillText('BOGOR 820M · HOUSE ROAST & MANUAL BREW', 512, 132);

    // Divider line
    mctx.strokeStyle = 'rgba(238, 190, 84, 0.55)';
    mctx.lineWidth = 2;
    mctx.beginPath();
    mctx.moveTo(72, 152);
    mctx.lineTo(952, 152);
    mctx.stroke();

    const drawCol = (
      xLeft: number,
      xRight: number,
      startY: number,
      title: string,
      rows: Array<[string, string]>,
    ) => {
      mctx.fillStyle = '#eebe54';
      mctx.font = `800 24px ${FONT_SANS}`;
      mctx.textAlign = 'left';
      mctx.fillText(title, xLeft, startY);
      mctx.font = `600 22px ${FONT_MONO}`;
      rows.forEach(([label, price], idx) => {
        const y = startY + 38 + idx * 38;
        mctx.fillStyle = '#f7f2e5';
        mctx.textAlign = 'left';
        mctx.fillText(label, xLeft, y);
        mctx.fillStyle = '#eebe54';
        mctx.textAlign = 'right';
        mctx.fillText(price, xRight, y);
      });
    };

    drawCol(72, 480, 196, 'ESPRESSO BAR', [
      ['Espresso Single / Dbl', '15k'],
      ['Americano Salak', '18k'],
      ['Es Kopi Gula Aren', '22k'],
      ['Cappuccino', '24k'],
      ['Cafe Latte', '25k'],
    ]);
    drawCol(72, 480, 444, 'MANUAL BREW', [
      ['Kopi Tubruk Salak', '18k'],
      ['V60 Bogor Arabica', '25k'],
      ['Japanese Iced Pour', '28k'],
    ]);

    // Vertical column divider
    mctx.strokeStyle = 'rgba(238, 190, 84, 0.3)';
    mctx.beginPath();
    mctx.moveTo(512, 174);
    mctx.lineTo(512, 575);
    mctx.stroke();

    drawCol(544, 952, 196, 'NON-COFFEE', [
      ['Matcha Latte', '24k'],
      ['Cokelat Hangat Bogor', '22k'],
      ['Teh Jahe Madu', '18k'],
      ['Lemon Squash', '20k'],
      ['Mineral Water', '8k'],
    ]);
    drawCol(544, 952, 444, 'PASTRY & SNACK', [
      ['Croissant Butter', '20k'],
      ['Pisang Goreng Aren', '18k'],
      ['Brownies Cokelat', '22k'],
    ]);

    mctx.fillStyle = 'rgba(238, 190, 84, 0.85)';
    mctx.font = `600 18px ${FONT_MONO}`;
    mctx.textAlign = 'center';
    mctx.fillText('OPEN 07:00 – 22:00  ·  PARKIR MOTOR & OJEK TERSEDIA ←', 512, 588);
  }
  const menuTex = trackTex(new THREE.CanvasTexture(menuCanvas));
  menuTex.colorSpace = THREE.SRGBColorSpace;
  menuTex.anisotropy = 4;
  const menuBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.9, 2.38, 0.1)),
    [sideBeamMat, sideBeamMat, sideBeamMat, sideBeamMat, sideBeamMat, trackMat(new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.86 }))],
  );
  menuBoard.position.set(0, 2.86, 1.25);
  cafeBar.add(menuBoard);

  // Soft warm accent lights on the bar wall so the menu, shelves & pastry case glow warmly
  const barGlow = new THREE.PointLight('#ffca7a', Math.max(2.2, initialMood.lampEmissive * 2.1), 11, 1.5);
  barGlow.position.set(0, 3.65, -0.55);
  cafeBar.add(barGlow);
  // Subtle frame backing around chalkboard menu
  const menuFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.12, 2.58, 0.08)), menuFrameMat);
  menuFrame.position.set(0, 2.86, 1.28);
  cafeBar.add(menuFrame);
  // Shelf brackets, syrup bottles, POS stand, foot rail, framed posters & backsplash
  [2.15, 2.85].forEach((sy) => {
    [-3.6, 3.6].forEach((sx) => {
      [-0.85, 0.85].forEach((bx) => {
        const bracket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.24, 0.28)), blackMetalMat);
        bracket.position.set(sx + bx, sy - 0.14, 1.14);
        cafeBar.add(bracket);
      });
    });
  });
  [-3.25, -3.02, -2.8].forEach((bx, idx) => {
    const bottle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.052, 0.058, 0.34 + (idx % 2) * 0.05, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: idx === 0 ? '#6e3f23' : idx === 1 ? '#d49a4c' : '#4a6b42', roughness: 0.28 })),
    );
    bottle.position.set(bx, 1.66, 0.18);
    counterRig.add(bottle);
  });
  // Countertop cafe register tablet stand
  const posBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.18, 0.22)), blackMetalMat);
  posBase.position.set(3.25, 1.57, 0.05);
  counterRig.add(posBase);
  const posScreen = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.3, 0.03)), blackMetalMat);
  posScreen.position.set(3.25, 1.78, 0.02);
  posScreen.rotation.x = -0.35;
  counterRig.add(posScreen);
  // Subtle espresso machine top rail, cup warmer & POS glowing screen UI
  const posUiCanvas = document.createElement('canvas');
  posUiCanvas.width = 256;
  posUiCanvas.height = 160;
  const pui = posUiCanvas.getContext('2d');
  if (pui) {
    pui.fillStyle = '#182420';
    pui.fillRect(0, 0, 256, 160);
    pui.fillStyle = '#eebe54';
    pui.fillRect(14, 14, 228, 26);
    pui.fillStyle = '#1b2620';
    pui.font = `700 14px ${FONT_MONO}`;
    pui.fillText('ORDER · KOPI TERAS', 24, 32);
    pui.fillStyle = '#dfe9e2';
    for (let r = 0; r < 3; r++) {
      pui.fillRect(18, 56 + r * 28, 148, 16);
      pui.fillStyle = '#eebe54';
      pui.fillRect(182, 56 + r * 28, 56, 16);
      pui.fillStyle = '#dfe9e2';
    }
  }
  const posUiTex = trackTex(new THREE.CanvasTexture(posUiCanvas));
  posUiTex.colorSpace = THREE.SRGBColorSpace;
  const posScreenFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.41, 0.25)),
    trackMat(new THREE.MeshStandardMaterial({ map: posUiTex, emissive: new THREE.Color('#273b33'), emissiveIntensity: 0.45, roughness: 0.35 })),
  );
  // Mount as a child of posScreen so it stays perfectly flush with the tilted bezel
  posScreenFace.position.set(0, 0, -0.017);
  posScreenFace.rotation.y = Math.PI;
  posScreen.add(posScreenFace);

  // Subtle foot rail along front of counter
  const footRail = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 7.2, 10)), chromeMat);
  footRail.rotation.z = Math.PI / 2;
  footRail.position.set(0, 0.26, -0.73);
  counterRig.add(footRail);
  [-3.2, -1.1, 1.1, 3.2].forEach((rx) => {
    const rf = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 8)), chromeMat);
    rf.rotation.x = Math.PI / 2;
    rf.position.set(rx, 0.26, -0.62);
    counterRig.add(rf);
  });
  // Small framed botanical posters flanking the menu
  [-8.6, 8.6].forEach((px, pIdx) => {
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 1.85, 0.07)), sideBeamMat);
    frame.position.set(px, 2.52, 1.28);
    cafeBar.add(frame);
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 256;
    pCanvas.height = 340;
    const pctx = pCanvas.getContext('2d');
    if (pctx) {
      pctx.fillStyle = pIdx === 0 ? '#f0e8d7' : '#e4eadf';
      pctx.fillRect(0, 0, 256, 340);
      pctx.strokeStyle = '#2d4739';
      pctx.lineWidth = 6;
      pctx.strokeRect(18, 18, 220, 304);
      pctx.fillStyle = pIdx === 0 ? '#2f5a3e' : '#7b4f2e';
      pctx.beginPath();
      if (pIdx === 0) {
        pctx.arc(128, 145, 58, 0, Math.PI * 2);
      } else {
        pctx.moveTo(46, 220);
        pctx.lineTo(128, 108);
        pctx.lineTo(210, 220);
        pctx.closePath();
      }
      pctx.fill();
      pctx.fillStyle = '#1e2c24';
      pctx.font = `700 22px ${FONT_SANS}`;
      pctx.textAlign = 'center';
      pctx.fillText(pIdx === 0 ? 'SALAK ROAST' : 'BOGOR 820M', 128, 286);
    }
    const pTex = trackTex(new THREE.CanvasTexture(pCanvas));
    pTex.colorSpace = THREE.SRGBColorSpace;
    const poster = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.24, 1.66)),
      trackMat(new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.9 })),
    );
    poster.rotation.y = Math.PI;
    poster.position.set(px, 2.52, 1.23);
    cafeBar.add(poster);
  });
  // Dark wood backsplash strip flush behind counterTop
  const splash = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(CAFE_HALL_LAYOUT.barCounterWidth, 0.24, 0.06)),
    sideBeamMat,
  );
  splash.position.set(0, 1.58, 0.54);
  counterRig.add(splash);
  const beamTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.5, 0.2, 0.36)), sideBeamMat);
  beamTrim.position.set(0, 4.86, 1.38);
  cafeBar.add(beamTrim);
  // 3 woven rattan dome pendant lamps hanging higher & recessed slightly forward so menu stays unobstructed
  [-2.55, 0, 2.55].forEach((px) => addRattanPendant(cafeBar, px, cafeCeilingY(px), 3.92, -0.35, 0.92));
  group.add(cafeBar);

  // ── 8d. 5 Solid-Slab Teak X-Trestle Dining Tables + Wishbone Chairs + Rattan Pendants
  const pampasMat = trackMat(new THREE.MeshStandardMaterial({ color: '#e6d3ad', roughness: 0.96 }));
  CAFE_HALL_LAYOUT.tables.forEach(({ x: bx, z: bz }, idx) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(bx, TERRACE_Y, bz);

    // Solid-slab honey-teak rectangular tabletop (height = 1.02)
    const bTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.09, 1.15)), teakMat);
    bTop.position.y = 1.02;
    bTop.castShadow = true;
    bTop.receiveShadow = true;
    bGroup.add(bTop);

    // Chunky X-trestle legs + lower stretcher beam
    [-0.62, 0.62].forEach((lx) => {
      [0.62, -0.62].forEach((ang) => {
        const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 1.12, 0.09)), darkWoodMat);
        leg.position.set(lx, 0.5, 0);
        leg.rotation.x = ang;
        leg.castShadow = true;
        bGroup.add(leg);
      });
    });
    const stretcher = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.26, 0.08, 0.1)), darkWoodMat);
    stretcher.position.set(0, 0.28, 0);
    bGroup.add(stretcher);

    // Wooden table-number tent card (T1..T3 on first three, plus bud vase + napkin caddy)
    if (idx < 3) {
      const tentTex = trackTex(makeTableTentTexture(`T${idx + 1}`));
      const tentMat = trackMat(new THREE.MeshStandardMaterial({ map: tentTex, roughness: 0.78 }));
      const tent = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.18, 0.22, 0.05)),
        [teakMat, teakMat, teakMat, teakMat, tentMat, tentMat],
      );
      tent.position.set(-0.56, 1.175, 0.28);
      tent.rotation.y = 0.25;
      bGroup.add(tent);
    }

    // Ceramic bud vase + dried pampas sprigs
    const vase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.085, 0.22, 10)), ceramicMat);
    vase.position.set(0.04, 1.175, 0);
    bGroup.add(vase);
    [-0.2, 0, 0.22].forEach((tilt, ti) => {
      const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.01, 0.34, 5)), pampasMat);
      stem.position.set(0.04 + tilt * 0.12, 1.38, (ti - 1) * 0.04);
      stem.rotation.z = tilt;
      bGroup.add(stem);
      const plume = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 6, 5)), pampasMat);
      plume.scale.set(0.7, 1.6, 0.7);
      plume.position.set(0.04 + tilt * 0.26, 1.54, (ti - 1) * 0.05);
      bGroup.add(plume);
    });

    // Napkin caddy + 2 coffee cups/saucers
    const caddy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.13, 0.12)), darkWoodMat);
    caddy.position.set(0.55, 1.13, -0.24);
    bGroup.add(caddy);
    [-0.32, 0.32].forEach((cx, ci) => {
      const cz = ci === 0 ? -0.24 : 0.24;
      const saucer = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.08, 0.02, 10)), cupMat);
      saucer.position.set(cx, 1.075, cz);
      bGroup.add(saucer);
      const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.052, 0.11, 10)), cupMat);
      cup.position.set(cx, 1.135, cz);
      bGroup.add(cup);
    });

    // 2 sculpted wishbone/curved-back dining chairs with woven cane seats
    addWishboneChair(bGroup, 0, -0.96, 0);
    addWishboneChair(bGroup, 0, 0.96, Math.PI);

    // Woven rattan pendant hanging over every indoor/covered table (z > 4.5), from under the edge of the roof
    if (bz > 4.5) {
      addRattanPendant(bGroup, 0, cafeCeilingY(bx), 3.05, Math.abs(bx) < 6.1 ? 0.5 : 0, 0.92);
    }

    group.add(bGroup);
  });

  // Cozy cushioned wooden lounge sofa + low coffee table on right-rear patio (9.0, 10.6)
  const lounge = new THREE.Group();
  lounge.position.set(9.0, TERRACE_Y, 10.6);
  const sofaBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.48, 1.25)), sideBeamMat);
  sofaBase.position.set(0, 0.24, 0.75);
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  lounge.add(sofaBase);
  const sofaCushion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.96, 0.16, 1.05)), cushionMat);
  sofaCushion.position.set(0, 0.56, 0.7);
  lounge.add(sofaCushion);
  const sofaBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.85, 0.22)), sideBeamMat);
  sofaBack.position.set(0, 0.88, 1.28);
  sofaBack.castShadow = true;
  lounge.add(sofaBack);
  const sofaBackPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.94, 0.55, 0.16)), cushionMat);
  sofaBackPad.position.set(0, 0.9, 1.12);
  lounge.add(sofaBackPad);
  const lowTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.08, 0.95)), teakMat);
  lowTable.position.set(0, 0.62, -0.58);
  lowTable.castShadow = true;
  lounge.add(lowTable);
  [
    [-0.82, -0.95],
    [0.82, -0.95],
    [-0.82, -0.22],
    [0.82, -0.22],
  ].forEach(([lx, lz]) => {
    const ltLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.6, 0.09)), sideBeamMat);
    ltLeg.position.set(lx, 0.3, lz);
    lounge.add(ltLeg);
  });
  addRattanPendant(lounge, 0, cafeCeilingY(9), 3.35, -0.2, 0.95);
  group.add(lounge);

  // Bananas on the hillside around the café, clear of the trail
  // Far enough from the parking lot to keep its leaves out of a visitor's face
  addBananaClump(-16.2, sampleTerrainY(-16.2, 22.4) - 0.12, 22.4, 1.12);
  addBananaClump(15.4, sampleTerrainY(15.4, 8.2) - 0.12, 8.2, 1.18);
  addBananaClump(-13.6, sampleTerrainY(-13.6, 0.2) - 0.12, 0.2, 1);
  addBananaClump(15.4, sampleTerrainY(15.4, -0.4) - 0.12, -0.4, 1.15);

  // ── 8e. Outdoor Hillside Garden Trail Dressing (Pavers, Curbs, Lanterns & Overlook Bench)
  const trailPaverGeo = trackGeo(new THREE.CylinderGeometry(0.56, 0.64, 0.08, 7));
  const trailCurbGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.18, 6));
  const trailPostGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.56, 0.08));
  for (let i = 1; i < TRAIL_WAYPOINTS.length - 1; i++) {
    const a = TRAIL_WAYPOINTS[i];
    const b = TRAIL_WAYPOINTS[i + 1];
    const segLen = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.max(3, Math.round(segLen / 1.05));
    const nx = -(b.z - a.z) / Math.max(0.001, segLen);
    const nz = (b.x - a.x) / Math.max(0.001, segLen);
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const px = THREE.MathUtils.lerp(a.x, b.x, t);
      const pz = THREE.MathUtils.lerp(a.z, b.z, t);
      const py = THREE.MathUtils.lerp(a.y, b.y, t);
      if (Math.hypot(px - FEEDER_BRIDGE.x, pz - FEEDER_BRIDGE.z) >= 0.95) {
        const paver = new THREE.Mesh(trailPaverGeo, s % 2 === 0 ? stoneMat : retainingStoneMat);
        paver.position.set(px + (s % 2 === 0 ? 0.1 : -0.1), py - 0.01, pz);
        paver.rotation.y = i * 0.9 + s * 0.6;
        paver.scale.set(1.12, 1, 0.88);
        paver.receiveShadow = true;
        group.add(paver);
      }

      if (s % 2 === 0) {
        [-1.18, 1.18].forEach((sideOffset) => {
          const cx = px + nx * sideOffset;
          const cz = pz + nz * sideOffset;
          if (isNearFeederCanal(cx, cz, 0.2)) return;
          const curb = new THREE.Mesh(trailCurbGeo, retainingStoneMat);
          curb.position.set(cx, sampleTerrainY(cx, cz) + 0.04, cz);
          curb.rotation.y = s * 0.7;
          curb.scale.set(1.1, 1, 1.35);
          curb.receiveShadow = true;
          group.add(curb);
        });
      }
    }
  }
  // Small stone/concrete bridge slab + low side curbs carrying the trail over the feeder canal at (-18.2, 7.1)
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(FEEDER_BRIDGE.x, sampleGroundHeight(FEEDER_BRIDGE.x, FEEDER_BRIDGE.z), FEEDER_BRIDGE.z);
  bridgeGroup.rotation.y = FEEDER_BRIDGE.turn;
  const bridgeDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.16, 2.3)), stoneMat);
  bridgeDeck.position.y = -0.06;
  bridgeDeck.receiveShadow = true;
  bridgeGroup.add(bridgeDeck);
  const bridgeCurbGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.2, 2.3));
  [-0.88, 0.88].forEach((cx) => {
    const curb = new THREE.Mesh(bridgeCurbGeo, retainingStoneMat);
    curb.position.set(cx, 0.06, 0);
    curb.castShadow = true;
    curb.receiveShadow = true;
    bridgeGroup.add(curb);
  });
  group.add(bridgeGroup);

  // Overlook clearing patio pavers around (-18.6, -5.8)
  [
    [-18.6, -5.8],
    [-17.7, -5.2],
    [-17.8, -6.2],
    [-19.2, -5.0],
    [-18.4, -4.7],
  ].forEach(([ox, oz], idx) => {
    const pad = new THREE.Mesh(trailPaverGeo, idx === 0 ? stoneMat : retainingStoneMat);
    pad.position.set(ox, sampleGroundHeight(ox, oz) - 0.01, oz);
    pad.scale.set(1.35, 1, 1.25);
    pad.rotation.y = idx * 0.8;
    pad.receiveShadow = true;
    group.add(pad);
  });

  // Mini pagoda lanterns along the garden trail, the bank of the canal and the path to the waterfall
  [
    [-15.8, 10.45],
    [-18.7, 6.2],
    [-20.8, 1.6],
    [-19.8, -4.3],
    [-18.95, -12.4],
    [-51.2, 16.7],
    [-55.6, 19.4],
  ].forEach(([lx, lz]) => {
    const lp = new THREE.Group();
    lp.position.set(lx, sampleTerrainY(lx, lz), lz);
    const post = new THREE.Mesh(trailPostGeo, blackMetalMat);
    post.position.y = 0.28;
    post.castShadow = true;
    lp.add(post);
    const core = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.22, 0.18)), pagodaGlowMat);
    core.position.y = 0.64;
    lp.add(core);
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.22, 0.14, 4)), blackMetalMat);
    cap.position.y = 0.8;
    cap.rotation.y = Math.PI / 4;
    lp.add(cap);
    group.add(lp);
  });

  // Timber overlook bench at (-19.6, -6.2) facing +X across sawah toward Gunung Salak
  const overlookBench = new THREE.Group();
  overlookBench.position.set(-19.6, sampleGroundHeight(-19.6, -6.2), -6.2);
  const obSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.09, 1.65)), teakMat);
  obSeat.position.y = 0.56;
  obSeat.castShadow = true;
  obSeat.receiveShadow = true;
  overlookBench.add(obSeat);
  const obBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.42, 1.65)), darkWoodMat);
  obBack.position.set(-0.24, 0.86, 0);
  obBack.rotation.z = 0.12;
  obBack.castShadow = true;
  overlookBench.add(obBack);
  [-0.65, 0.65].forEach((bz) => {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.54, 0.1)), darkWoodMat);
    leg.position.set(0, 0.27, bz);
    leg.castShadow = true;
    overlookBench.add(leg);
  });
  group.add(overlookBench);

  // ── 8f. Motorcycle-Only Parking Area (South of Exit Steps) + 2 Ojek Drivers ──
  const parkW = PARKING_LOT_BOUNDS.maxX - PARKING_LOT_BOUNDS.minX;
  const parkD = PARKING_LOT_BOUNDS.maxZ - PARKING_LOT_BOUNDS.minZ;
  const parkCx = (PARKING_LOT_BOUNDS.minX + PARKING_LOT_BOUNDS.maxX) * 0.5;
  const parkCz = (PARKING_LOT_BOUNDS.minZ + PARKING_LOT_BOUNDS.maxZ) * 0.5;

  const asphaltMat = trackMat(new THREE.MeshStandardMaterial({ color: '#393d42', roughness: 0.94, metalness: 0.04 }));
  const linePaintMat = trackMat(new THREE.MeshStandardMaterial({ color: '#e6dfd0', roughness: 0.85 }));
  const tireMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.92 }));
  const seatLeatherMat = trackMat(new THREE.MeshStandardMaterial({ color: '#262320', roughness: 0.72 }));
  const ojekGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1e7e46', roughness: 0.78 }));
  const ojekJacketDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1c2320', roughness: 0.82 }));
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: '#c8956e', roughness: 0.72 }));
  const jeansMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2f435a', roughness: 0.88 }));

  // Graded asphalt/paving lot + connecting apron to exit steps
  const parkPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(parkW, 0.14, parkD)), asphaltMat);
  parkPad.position.set(parkCx, PARKING_LOT_Y - 0.07, parkCz);
  parkPad.receiveShadow = true;
  group.add(parkPad);
  const parkApron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.12, 2.2)), asphaltMat);
  parkApron.position.set(-16.8, PARKING_LOT_Y - 0.085, 10.1);
  parkApron.receiveShadow = true;
  group.add(parkApron);

  // Subtle concrete wheel-stop curbs around outer edge (leaves north connector & west "jalan tikus" mouth open)
  const curbH = 0.18;
  const curbS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(parkW, curbH, 0.24)), retainingStoneMat);
  curbS.position.set(parkCx, PARKING_LOT_Y + curbH * 0.5, PARKING_LOT_BOUNDS.maxZ - 0.12);
  group.add(curbS);
  // Split west curb cleanly around the 2.2u narrow motorbike lane mouth (z ∈ [14.5, 16.7])
  const curbWN = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, curbH, 3.9)), retainingStoneMat);
  curbWN.position.set(PARKING_LOT_BOUNDS.minX + 0.12, PARKING_LOT_Y + curbH * 0.5, 12.55);
  group.add(curbWN);
  const curbWS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, curbH, 2.9)), retainingStoneMat);
  curbWS.position.set(PARKING_LOT_BOUNDS.minX + 0.12, PARKING_LOT_Y + curbH * 0.5, 18.15);
  group.add(curbWS);
  const curbE = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, curbH, parkD - 1.2)), retainingStoneMat);
  curbE.position.set(PARKING_LOT_BOUNDS.maxX - 0.12, PARKING_LOT_Y + curbH * 0.5, parkCz + 0.6);
  group.add(curbE);

  // Continuous textured curved "jalan tikus" (real worn asphalt & stone conblock ribbon + gravel shoulders, NO blocky segments!)
  const makeRoadTextures = () => {
    const rw = 256;
    const rh = 512;
    const mapC = document.createElement('canvas');
    mapC.width = rw;
    mapC.height = rh;
    const bumpC = document.createElement('canvas');
    bumpC.width = rw;
    bumpC.height = rh;
    const mctx = mapC.getContext('2d');
    const bctx = bumpC.getContext('2d');
    const r = seedRand(7721);
    if (mctx && bctx) {
      // Base weathered dark village asphalt with muddy gravel edges
      mctx.fillStyle = '#474642';
      mctx.fillRect(0, 0, rw, rh);
      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, rw, rh);

      // Earthy mossy shoulder fade along left & right edges
      const edgeL = mctx.createLinearGradient(0, 0, 48, 0);
      edgeL.addColorStop(0, '#5d533d');
      edgeL.addColorStop(0.55, 'rgba(93, 83, 61, 0.45)');
      edgeL.addColorStop(1, 'rgba(93, 83, 61, 0)');
      mctx.fillStyle = edgeL;
      mctx.fillRect(0, 0, 48, rh);
      const edgeR = mctx.createLinearGradient(rw, 0, rw - 48, 0);
      edgeR.addColorStop(0, '#5d533d');
      edgeR.addColorStop(0.55, 'rgba(93, 83, 61, 0.45)');
      edgeR.addColorStop(1, 'rgba(93, 83, 61, 0)');
      mctx.fillStyle = edgeR;
      mctx.fillRect(rw - 48, 0, 48, rh);

      // Subtle worn motorbike tire tracks slightly off center
      [rw * 0.44, rw * 0.56].forEach((tx) => {
        const g = mctx.createLinearGradient(tx - 24, 0, tx + 24, 0);
        g.addColorStop(0, 'rgba(30,30,30,0)');
        g.addColorStop(0.5, 'rgba(26,26,25,0.28)');
        g.addColorStop(1, 'rgba(30,30,30,0)');
        mctx.fillStyle = g;
        mctx.fillRect(tx - 24, 0, 48, rh);
      });

      // Subtle interlocking conblock brick joints across the lane
      mctx.strokeStyle = 'rgba(28, 28, 26, 0.28)';
      mctx.lineWidth = 2;
      bctx.strokeStyle = '#383838';
      bctx.lineWidth = 2;
      const rowH = 32;
      const brickW = 42;
      for (let y = 0; y < rh; y += rowH) {
        mctx.beginPath();
        mctx.moveTo(22, y);
        mctx.lineTo(rw - 22, y);
        mctx.stroke();
        bctx.beginPath();
        bctx.moveTo(22, y);
        bctx.lineTo(rw - 22, y);
        bctx.stroke();
        const offset = ((y / rowH) % 2) * (brickW * 0.5);
        for (let x = 22 + offset; x < rw - 22; x += brickW) {
          mctx.beginPath();
          mctx.moveTo(x, y);
          mctx.lineTo(x, y + rowH);
          mctx.stroke();
          bctx.beginPath();
          bctx.moveTo(x, y);
          bctx.lineTo(x, y + rowH);
          bctx.stroke();
        }
      }

      // Fine asphalt aggregate speckles & loose gravel pebbles near shoulders
      for (let i = 0; i < 2400; i++) {
        const px = r() * rw;
        const py = r() * rh;
        const sz = 1 + r() * 2.6;
        const nearEdge = px < 38 || px > rw - 38;
        const shade = nearEdge ? 90 + Math.floor(r() * 55) : 55 + Math.floor(r() * 48);
        mctx.fillStyle = nearEdge
          ? `rgb(${shade + 12}, ${shade + 4}, ${shade - 14})`
          : `rgb(${shade}, ${shade - 1}, ${shade - 3})`;
        mctx.fillRect(px, py, sz, sz);
        const bs = 90 + Math.floor(r() * 90);
        bctx.fillStyle = `rgb(${bs},${bs},${bs})`;
        bctx.fillRect(px, py, sz, sz);
      }
    }
    const map = trackTex(new THREE.CanvasTexture(mapC));
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.anisotropy = 4;
    const bump = trackTex(new THREE.CanvasTexture(bumpC));
    bump.wrapS = THREE.ClampToEdgeWrapping;
    bump.wrapT = THREE.RepeatWrapping;
    return { map, bump };
  };

  const buildCurvedRibbon = (
    curve: THREE.CatmullRomCurve3,
    halfW: number,
    steps: number,
    yLift: number,
    uvScale: number,
  ): THREE.BufferGeometry => {
    const positions = new Float32Array((steps + 1) * 4 * 3);
    const uvs = new Float32Array((steps + 1) * 4 * 2);
    const indices: number[] = [];
    const totalLen = curve.getLength();
    const lipDrop = 0.14;
    let pOff = 0;
    let uOff = 0;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const nx = -tan.z;
      const nz = tan.x;
      const nLen = Math.hypot(nx, nz) || 1;
      const sx = nx / nLen;
      const sz = nz / nLen;
      const vCoord = t * totalLen * uvScale;

      // 4 cross-section verts: left skirt -> left edge -> right edge -> right skirt (zero floating seams!)
      const lx = pt.x - sx * (halfW + 0.14);
      const lz = pt.z - sz * (halfW + 0.14);
      const ltx = pt.x - sx * halfW;
      const ltz = pt.z - sz * halfW;
      const rtx = pt.x + sx * halfW;
      const rtz = pt.z + sz * halfW;
      const rx = pt.x + sx * (halfW + 0.14);
      const rz = pt.z + sz * (halfW + 0.14);

      const verts: Array<[number, number, number, number]> = [
        [lx, pt.y - lipDrop, lz, 0],
        [ltx, pt.y + yLift, ltz, 0.08],
        [rtx, pt.y + yLift, rtz, 0.92],
        [rx, pt.y - lipDrop, rz, 1],
      ];
      verts.forEach(([vx, vy, vz, uu]) => {
        positions[pOff++] = vx;
        positions[pOff++] = vy;
        positions[pOff++] = vz;
        uvs[uOff++] = uu;
        uvs[uOff++] = vCoord;
      });
      if (i < steps) {
        const b = i * 4;
        for (let q = 0; q < 3; q++) {
          const i0 = b + q;
          const i1 = b + q + 1;
          const i2 = b + 4 + q;
          const i3 = b + 4 + q + 1;
          indices.push(i0, i2, i1, i1, i2, i3);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return trackGeo(geo);
  };

  const jtCurve = new THREE.CatmullRomCurve3(
    JALAN_TIKUS_WAYPOINTS.map((wp) => new THREE.Vector3(wp.x, wp.y, wp.z)),
  );
  const jtRoadTex = makeRoadTextures();
  const jtRoadMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: jtRoadTex.map,
      bumpMap: jtRoadTex.bump,
      bumpScale: 0.035,
      roughness: 0.95,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );
  const jtRoadMesh = new THREE.Mesh(buildCurvedRibbon(jtCurve, 0.94, 56, 0.045, 0.42), jtRoadMat);
  jtRoadMesh.receiveShadow = true;
  group.add(jtRoadMesh);

  // Low mossy stone-edge cobbles scattered organically along both shoulders of the lane
  const cobbleGeo = trackGeo(new THREE.DodecahedronGeometry(0.11, 0));
  const cobbleRand = seedRand(3344);
  for (let i = 1; i < 46; i++) {
    const t = i / 46;
    const pt = jtCurve.getPoint(t);
    const tan = jtCurve.getTangent(t);
    const nLen = Math.hypot(-tan.z, tan.x) || 1;
    const sx = -tan.z / nLen;
    const sz = tan.x / nLen;
    [-1, 1].forEach((side) => {
      if (cobbleRand() > 0.72) return;
      const off = 0.98 + cobbleRand() * 0.28;
      const stone = new THREE.Mesh(cobbleGeo, cobbleRand() > 0.4 ? retainingStoneMat : stoneMat);
      stone.position.set(pt.x + sx * off * side, pt.y - 0.02, pt.z + sz * off * side);
      stone.scale.set(0.9 + cobbleRand() * 1.1, 0.42 + cobbleRand() * 0.35, 0.8 + cobbleRand() * 1.1);
      stone.rotation.set(cobbleRand() * 0.4, cobbleRand() * Math.PI, cobbleRand() * 0.4);
      stone.receiveShadow = true;
      group.add(stone);
    });
  }
  // Low rustic timber fence posts flanking the lane mouth + subtle direction sign (pole stops cleanly under board!)
  [-1.18, 1.18].forEach((dz) => {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.08, 1.05, 7)), darkWoodMat);
    post.position.set(-24.45, PARKING_LOT_Y + 0.52, 15.6 + dz);
    post.castShadow = true;
    group.add(post);
  });
  const jtSignPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 1.72, 0.08)), blackMetalMat);
  jtSignPost.position.set(-24.45, PARKING_LOT_Y + 0.86, 14.38);
  jtSignPost.castShadow = true;
  group.add(jtSignPost);
  const jtSignTex = trackTex(makeSignTexture('JALAN TIKUS', 'MOTOR SAJA →'));
  const jtSignMat = trackMat(new THREE.MeshStandardMaterial({ map: jtSignTex, roughness: 0.78 }));
  const jtSignBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.06, 0.36, 0.05)),
    [blackMetalMat, blackMetalMat, blackMetalMat, blackMetalMat, jtSignMat, jtSignMat],
  );
  jtSignBoard.position.set(-24.45, PARKING_LOT_Y + 1.88, 14.38);
  jtSignBoard.rotation.y = Math.PI * 0.42;
  group.add(jtSignBoard);
  // The way to the waterfall: under the sign of the lane, at the fork outside the café door, and where the lane ends
  const curugSignMat = trackMat(new THREE.MeshStandardMaterial({ map: trackTex(makeSignTexture('CURUG', '← WATERFALL')), roughness: 0.78 }));
  const curugBoardGeo = trackGeo(new THREE.BoxGeometry(1.06, 0.36, 0.05));
  const curugPostGeo = trackGeo(new THREE.BoxGeometry(0.1, 2.1, 0.1));
  CURUG_SIGNS.forEach(({ x, y, z, turn, postY }) => {
    const board = new THREE.Mesh(curugBoardGeo, [blackMetalMat, blackMetalMat, blackMetalMat, blackMetalMat, curugSignMat, blackMetalMat]);
    board.position.set(x + Math.sin(turn) * 0.07, y, z + Math.cos(turn) * 0.07);
    board.rotation.y = turn;
    group.add(board);
    if (postY === undefined) return;
    const post = new THREE.Mesh(curugPostGeo, darkWoodMat);
    post.position.set(x, postY, z);
    post.castShadow = true;
    group.add(post);
  });
  // 2 small solar bollard lights hugging the edge of the narrow lane (never buried in steep banks)
  [
    { t: 0.24, side: 1 },
    { t: 0.62, side: -1 },
  ].forEach(({ t, side }) => {
    const pt = jtCurve.getPoint(t);
    const tan = jtCurve.getTangent(t);
    const nx = -tan.z;
    const nz = tan.x;
    const nLen = Math.hypot(nx, nz) || 1;
    const lx = pt.x + (nx / nLen) * 1.18 * side;
    const lz = pt.z + (nz / nLen) * 1.18 * side;
    const lp = new THREE.Group();
    lp.position.set(lx, pt.y - 0.12, lz);
    const p = new THREE.Mesh(trailPostGeo, blackMetalMat);
    p.position.y = 0.28;
    p.castShadow = true;
    lp.add(p);
    const core = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.18, 0.14)), pagodaGlowMat);
    core.position.y = 0.62;
    lp.add(core);
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.12, 4)), blackMetalMat);
    cap.position.y = 0.76;
    cap.rotation.y = Math.PI / 4;
    lp.add(cap);
    group.add(lp);
  });

  // White motorcycle bay stripes (compact bays sized strictly for motorcycles — zero car stalls)
  for (let i = 0; i < 5; i++) {
    const bz = 11.75 + i * 1.55;
    const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.015, 0.07)), linePaintMat);
    stripe.position.set(-21.5, PARKING_LOT_Y + 0.008, bz);
    group.add(stripe);
  }
  // Small parking sign: PARKIR MOTOR SAJA · P (pole offset slightly behind board so text stays unobstructed)
  const parkSignPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 2.25, 0.1)), blackMetalMat);
  parkSignPost.position.set(-15.2, PARKING_LOT_Y + 1.125, 11.24);
  parkSignPost.castShadow = true;
  group.add(parkSignPost);
  const parkSignTex = trackTex(makeSignTexture('PARKIR MOTOR', 'KHUSUS RODA 2'));
  const parkSignMat = trackMat(new THREE.MeshStandardMaterial({ map: parkSignTex, roughness: 0.72 }));
  const parkSignBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.18, 0.44, 0.06)),
    [blackMetalMat, blackMetalMat, blackMetalMat, blackMetalMat, parkSignMat, parkSignMat],
  );
  parkSignBoard.position.set(-15.2, PARKING_LOT_Y + 2.05, 11.15);
  parkSignBoard.rotation.y = 0.25;
  group.add(parkSignBoard);

  // Warm overhead pole lantern lighting the parking lot at night
  const parkPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.075, 3.6, 8)), blackMetalMat);
  parkPole.position.set(-19.5, PARKING_LOT_Y + 1.8, 19.0);
  group.add(parkPole);
  const parkBulb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.12, 0.22)), pagodaGlowMat);
  parkBulb.position.set(-19.5, PARKING_LOT_Y + 3.55, 18.8);
  group.add(parkBulb);

  // Helper: detailed procedural scooter / motorcycle (zero cars!)
  const addMotorcycle = (x: number, z: number, yaw: number, bodyHex: string, helmetHex?: string) => {
    const bike = new THREE.Group();
    bike.position.set(x, PARKING_LOT_Y, z);
    bike.rotation.y = yaw;
    const bodyMat = trackMat(new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.36, metalness: 0.22 }));

    // Rear & front wheels
    [-0.64, 0.66].forEach((wx) => {
      const tire = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.25, 0.075, 8, 16)), tireMat);
      tire.position.set(wx, 0.32, 0);
      tire.castShadow = true;
      bike.add(tire);
      const rim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 10)), chromeMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(wx, 0.32, 0);
      bike.add(rim);
    });
    // Floorboard + rear body fairing + long seat
    const floorboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.1, 0.38)), blackMetalMat);
    floorboard.position.set(-0.04, 0.32, 0);
    bike.add(floorboard);
    const rearBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.82, 0.36, 0.42)), bodyMat);
    rearBody.position.set(-0.42, 0.56, 0);
    rearBody.castShadow = true;
    bike.add(rearBody);
    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.12, 0.36)), seatLeatherMat);
    seat.position.set(-0.32, 0.78, 0);
    bike.add(seat);
    // Exhaust pipe
    const exhaust = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.62, 8)), chromeMat);
    exhaust.rotation.z = Math.PI / 2 + 0.1;
    exhaust.position.set(-0.48, 0.36, 0.24);
    bike.add(exhaust);
    // Front leg shield + fork + headlight + handlebar + mirrors
    const shield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.78, 0.4)), bodyMat);
    shield.position.set(0.46, 0.72, 0);
    shield.rotation.z = 0.22;
    shield.castShadow = true;
    bike.add(shield);
    [-0.1, 0.1].forEach((fz) => {
      const fork = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 6)), chromeMat);
      fork.position.set(0.58, 0.58, fz);
      fork.rotation.z = 0.24;
      bike.add(fork);
    });
    const headlamp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.14, 0.2)), pagodaGlowMat);
    headlamp.position.set(0.58, 0.96, 0);
    bike.add(headlamp);
    const hBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 8)), blackMetalMat);
    hBar.rotation.x = Math.PI / 2;
    hBar.position.set(0.36, 1.12, 0);
    bike.add(hBar);
    [-0.28, 0.28].forEach((mz) => {
      const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 5)), blackMetalMat);
      stem.position.set(0.36, 1.21, mz);
      bike.add(stem);
      const mirror = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.07, 0.1)), blackMetalMat);
      mirror.position.set(0.36, 1.3, mz * 1.12);
      bike.add(mirror);
    });
    // Kickstand
    const stand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 5)), blackMetalMat);
    stand.position.set(-0.08, 0.16, 0.2);
    stand.rotation.x = -0.35;
    bike.add(stand);
    // Optional helmet resting on seat/mirror
    if (helmetHex) {
      const hMat = trackMat(new THREE.MeshStandardMaterial({ color: helmetHex, roughness: 0.32 }));
      const helmet = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 12, 10)), hMat);
      helmet.position.set(-0.28, 0.96, 0);
      bike.add(helmet);
      const visor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.08, 0.18)), blackMetalMat);
      visor.position.set(-0.17, 0.96, 0);
      bike.add(visor);
    }
    group.add(bike);
  };

  // 4 parked motorcycles: 1 green ojek, 1 red, cream, dark matte (old red slot cleared)
  addMotorcycle(-21.5, 12.52, 0.04, '#1e7e46', '#1e7e46'); // Ojek green scooter
  addMotorcycle(-21.5, 14.07, -0.05, '#b8322a', '#22262b'); // Red scooter
  addMotorcycle(-21.5, 17.17, -0.04, '#e6e0d2', '#d49a4c'); // Visitor cream scooter
  addMotorcycle(-16.3, 16.92, Math.PI - 0.12, '#2d3748', '#2d3748'); // Visitor dark matte scooter

  // Helper: standing ojek driver waiting beside the scooters (exactly 2 drivers)
  const addOjekDriver = (x: number, z: number, facingYaw: number, withHelmet: boolean) => {
    const person = new THREE.Group();
    person.position.set(x, PARKING_LOT_Y, z);
    person.rotation.y = facingYaw;
    // Legs
    [-0.1, 0.1].forEach((lz) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.072, 0.82, 8)), jeansMat);
      leg.position.set(0, 0.44, lz);
      leg.castShadow = true;
      person.add(leg);
      const shoe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.08, 0.12)), blackMetalMat);
      shoe.position.set(0.04, 0.04, lz);
      person.add(shoe);
    });
    // Green-and-black ojek jacket torso
    const torso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.56, 0.42)), ojekGreenMat);
    torso.position.set(0, 1.12, 0);
    torso.castShadow = true;
    person.add(torso);
    const chestStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.275, 0.2, 0.43)), ojekJacketDarkMat);
    chestStripe.position.set(0, 1.28, 0);
    person.add(chestStripe);
    // Arms
    [-0.26, 0.26].forEach((az) => {
      const arm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.048, 0.5, 7)), ojekJacketDarkMat);
      arm.position.set(0.02, 1.08, az);
      arm.rotation.x = az < 0 ? 0.12 : -0.12;
      person.add(arm);
    });
    // Head + optional green ojek helmet
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.135, 12, 10)), skinMat);
    head.position.set(0, 1.56, 0);
    head.castShadow = true;
    person.add(head);
    if (withHelmet) {
      const helm = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.155, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62)), ojekGreenMat);
      helm.position.set(0, 1.58, 0);
      person.add(helm);
      const visor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.08, 0.18)), blackMetalMat);
      visor.position.set(0.11, 1.56, 0);
      person.add(visor);
    } else {
      const hair = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.142, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52)), blackMetalMat);
      hair.position.set(0, 1.59, 0);
      person.add(hair);
    }
    group.add(person);
  };
  addOjekDriver(-19.2, 13.3, -2.5, true);
  addOjekDriver(-19.1, 14.6, 2.6, false);

  // High Cafe String Lights across open front patio (y = 3.25..3.65, world Y = 4.4..4.8 above floor!)
  const bulbPoints: THREE.Vector3[] = [];

  [-2.4, 2.6, 7.2].forEach((sz) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-12.4, 3.65, sz),
      new THREE.Vector3(-5.8, 3.36, sz),
      new THREE.Vector3(0, 3.25, sz),
      new THREE.Vector3(5.8, 3.36, sz),
      new THREE.Vector3(12.4, 3.65, sz),
    ]);
    const cable = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 28, 0.016, 5, false)), cableMat);
    group.add(cable);

    const bulbCount = 13;
    for (let i = 1; i <= bulbCount; i++) {
      bulbPoints.push(curve.getPoint(i / (bulbCount + 1)));
    }
  });

  // Both parts hang from the cable, so they share one set of transforms
  const bulbs = new THREE.InstancedMesh(
    trackGeo(new THREE.SphereGeometry(0.075, 10, 8).translate(0, -0.12, 0)),
    bulbMat,
    bulbPoints.length,
  );
  const sockets = new THREE.InstancedMesh(
    trackGeo(new THREE.CylinderGeometry(0.028, 0.036, 0.085, 6).translate(0, -0.04, 0)),
    socketMat,
    bulbPoints.length,
  );
  sockets.instanceMatrix = bulbs.instanceMatrix;
  const swingBulbs = (elapsed: number) => {
    bulbPoints.forEach((point, i) => {
      dummy.position.copy(point);
      dummy.rotation.set(0, 0, Math.sin(elapsed * 0.8 + i * 0.7) * 0.04);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);
    });
    bulbs.instanceMatrix.needsUpdate = true;
  };
  swingBulbs(0);
  group.add(bulbs, sockets);

  // Warm doorway, saung & trail PointLights so night exploration feels cozy and navigable (never pitch-black)
  const trailGlowLights: THREE.PointLight[] = [];
  [
    [-13.8, TERRACE_Y + 2.3, 9.4, 12],
    [-18.6, 0.2, 6.2, 11],
    [-20.6, 0.2, 1.6, 11],
    [-18.6, 0.2, -5.8, 12],
    [-18.6, -1.2, -12.4, 12],
    [-51.2, 2.2, 17, 12],
    [-55.4, 3.4, 20.4, 18],
    [SAUNG_CENTER.x, SAUNG_FLOOR_Y + 2.6, SAUNG_CENTER.z, 14],
  ].forEach(([lx, ly, lz, dist]) => {
    const pl = new THREE.PointLight('#ffbd6b', Math.max(0.15, initialMood.lampEmissive * 1.65), dist, 1.5);
    pl.position.set(lx, ly, lz);
    group.add(pl);
    trailGlowLights.push(pl);
  });
  // Soft cool moonlit bounce over the waterfall pool & cliff face (lit via lamp pool, zero extra lights)
  const curugPoolBounce = new THREE.PointLight('#7fd8e0', initialMood.lampEmissive > 0.45 ? initialMood.lampEmissive * 2.2 : 0.85, 22, 1.35);
  curugPoolBounce.position.set(-55.4, 5.2, 29.8);
  group.add(curugPoolBounce);
  const parkGlow = new THREE.PointLight('#ffca7a', Math.max(0.2, initialMood.lampEmissive * 1.9), 14, 1.4);
  parkGlow.position.set(-19.5, PARKING_LOT_Y + 3.3, 16.5);
  group.add(parkGlow);
  trailGlowLights.push(parkGlow);
  // Warm paper lantern hanging under saung ridge
  const saungLantern = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.34, 0.26)), pagodaGlowMat);
  saungLantern.position.set(SAUNG_CENTER.x, SAUNG_FLOOR_Y + 2.35, SAUNG_CENTER.z);
  group.add(saungLantern);
  const saungCord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 1.15, 6)), blackMetalMat);
  saungCord.position.set(SAUNG_CENTER.x, SAUNG_FLOOR_Y + 3.05, SAUNG_CENTER.z);
  group.add(saungCord);

  // Soft warm ambient bounce when string lights & rattan pendants glow at dusk/night
  const stringGlow = new THREE.PointLight('#ffb75c', initialMood.lampEmissive * 1.4, 22, 1.4);
  stringGlow.position.set(0, 3.1, 4.5);
  group.add(stringGlow);
  // The café as seen from the garden, the parking lot and the lane
  const hallGlow = new THREE.PointLight('#ffb866', 0, 22, 1);
  hallGlow.position.set(-5, TERRACE_Y + 3.8, 8.4);
  group.add(hallGlow);

  // ── 9. Valley Mist Sprites over Tier 3 before Gunung Salak ─────────────────
  const mistMat = trackMat(
    new THREE.SpriteMaterial({
      map: dotTex,
      color: initialMood.mistColor.clone(),
      transparent: true,
      opacity: initialMood.mistOpacity * 0.6,
      depthWrite: false,
    }),
  );
  const mistSprites: Array<{ sprite: THREE.Sprite; baseX: number; speed: number; phase: number }> = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(mistMat);
    const bx = -9 + i * 3.6;
    sp.position.set(bx, TIER3_Y + 1.05 + (i % 2) * 0.35, -16.4 - (i % 2) * 0.8);
    sp.scale.set(7.5, 2.4, 1);
    group.add(sp);
    mistSprites.push({ sprite: sp, baseX: bx, speed: 0.14 + (i % 3) * 0.05, phase: i * 1.1 });
  }

  // ── 10. Four Interactive Wooden Signposts + Chair Seat Interactable ───────
  const interactables: BogorWorldHandle['interactables'] = [
    {
      id: 'seat-chair',
      position: new THREE.Vector3(0, TERRACE_Y + 0.85, 2.82),
      radius: 2.8,
      target: { kind: 'seat', labelId: 'Duduk di Meja', labelEn: 'Sit at Desk' },
      mesh: chairGroup,
    },
  ];

  // Small wooden stand & glowing pickup flashlight inside the left doorway toward jalan tikus & curug
  const flX = FLASHLIGHT_SPOT.x;
  const flZ = FLASHLIGHT_SPOT.z;
  const flStand = new THREE.Group();
  flStand.position.set(flX, TERRACE_Y, flZ);
  const flTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.06, 0.46)), teakMat);
  flTop.position.y = 0.78;
  flTop.castShadow = true;
  flTop.receiveShadow = true;
  flStand.add(flTop);
  const flLegGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.76, 0.06));
  [
    [-0.17, -0.17],
    [0.17, -0.17],
    [-0.17, 0.17],
    [0.17, 0.17],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(flLegGeo, darkWoodMat);
    leg.position.set(lx, 0.38, lz);
    flStand.add(leg);
  });
  group.add(flStand);

  const flBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1f2328', roughness: 0.38, metalness: 0.72 }));
  const flRingMat = trackMat(new THREE.MeshStandardMaterial({ color: '#d4a33a', roughness: 0.32, metalness: 0.78 }));
  const flLensMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#fff6d8',
      emissive: new THREE.Color('#ffe9a8'),
      emissiveIntensity: 0.85,
      roughness: 0.18,
    }),
  );
  const flashlightGroup = new THREE.Group();
  flashlightGroup.name = 'pickup-flashlight';
  const flBaseY = TERRACE_Y + 0.94;
  flashlightGroup.position.set(flX, flBaseY, flZ);
  const flBarrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.04, 0.28, 10)), flBodyMat);
  flBarrel.rotation.z = Math.PI / 2;
  flashlightGroup.add(flBarrel);
  const flHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.072, 0.048, 0.11, 10)), flRingMat);
  flHead.rotation.z = Math.PI / 2;
  flHead.position.x = -0.17;
  flashlightGroup.add(flHead);
  const flGrip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10)), flRingMat);
  flGrip.rotation.z = Math.PI / 2;
  flGrip.position.x = 0.06;
  flashlightGroup.add(flGrip);
  const flLens = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.064, 10)), flLensMat);
  flLens.rotation.y = -Math.PI / 2;
  flLens.position.x = -0.228;
  flashlightGroup.add(flLens);
  group.add(flashlightGroup);

  let flashlightTaken = false;
  const setFlashlightTaken = (taken: boolean) => {
    flashlightTaken = taken;
    flashlightGroup.visible = !taken;
  };
  interactables.push({
    id: 'pickup-flashlight',
    position: new THREE.Vector3(flX, TERRACE_Y + 0.9, flZ),
    radius: 2.6,
    target: { kind: 'flashlight', labelId: 'Ambil Senter', labelEn: 'Take Flashlight' },
    mesh: flashlightGroup,
  });

  const pinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#eebe54',
      emissive: new THREE.Color('#c99220'),
      emissiveIntensity: 0.45,
      roughness: 0.4,
    }),
  );
  const pinGeo = trackGeo(new THREE.OctahedronGeometry(0.11, 0));
  const animatedPins: Array<{ mesh: THREE.Mesh; x: number; z: number; baseY: number; phase: number }> = [];

  SECTIONS.forEach(({ id: tab, labelId, labelEn }, idx) => {
    const { x, z, turn } = SIGN_POSTS[tab];
    const y = sampleGroundHeight(x, z);
    const postGroup = new THREE.Group();
    postGroup.position.set(x, y, z);
    postGroup.rotation.y = turn;

    const pole = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.32, 0.14)), darkWoodMat);
    pole.position.y = 1.16;
    pole.castShadow = true;
    postGroup.add(pole);

    const signTex = trackTex(makeSignTexture(labelId.toUpperCase(), labelEn.toUpperCase()));
    const plaqueMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.82 }));
    const plaque = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.24, 0.48, 0.08)),
      [darkWoodMat, darkWoodMat, darkWoodMat, darkWoodMat, plaqueMat, plaqueMat],
    );
    plaque.position.set(0, 2.05, 0.11);
    plaque.castShadow = true;
    postGroup.add(plaque);

    const pin = new THREE.Mesh(pinGeo, pinMat);
    pin.position.y = 2.52;
    postGroup.add(pin);
    animatedPins.push({ mesh: pin, x, z, baseY: 2.52, phase: idx * 1.4 });

    group.add(postGroup);
    interactables.push({
      id: `sign-${tab}`,
      position: new THREE.Vector3(x, y + 1.5, z),
      radius: 2.8,
      target: { kind: 'workspace', tab, labelId, labelEn },
      mesh: postGroup,
    });
  });

  // ── Ground height & collision helpers (delegating directly to exported contracts)
  const getGroundHeight = sampleGroundHeight;
  const clampPlayerPosition = clampExplorePosition;

  // Scratch color to avoid per-frame allocations
  const tmpWater1 = new THREE.Color();
  const tmpWater2 = new THREE.Color();
  let curLampEmissive = initialMood.lampEmissive;

  const update = (elapsed: number, dt: number, mood: TerraceWorldMood, reducedMotion: boolean, viewer: THREE.Vector3) => {
    // With reduced motion a change is drawn in a single frame, so it has to be complete in that frame
    const smooth = reducedMotion ? 1 : 1 - Math.exp(-3.2 * Math.min(dt, 0.1));

    // Warm string lights & pagoda lanterns glow up smoothly at dusk/night
    curLampEmissive += (mood.lampEmissive - curLampEmissive) * smooth;
    bulbMat.emissiveIntensity = curLampEmissive;
    pagodaGlowMat.emissiveIntensity = Math.max(0.18, curLampEmissive * 0.95);
    outerWallMat.emissiveIntensity = curLampEmissive * OUTER_WALL_GLOW;
    rattanMat.emissiveIntensity = curLampEmissive * RATTAN_GLOW;
    const outside = outsideCafe(viewer.x, viewer.z);
    hallGlow.intensity = curLampEmissive * outside * 9;
    glassMat.emissiveIntensity = curLampEmissive * outside * 0.1;
    stringGlow.intensity = Math.max(0, curLampEmissive * 1.45);
    barGlow.intensity = Math.max(1.2, curLampEmissive * 2.1);
    const trailInt = curLampEmissive > 0.45 ? curLampEmissive * 1.65 : 0;
    for (const pl of trailGlowLights) {
      pl.intensity = trailInt;
    }
    curugPoolBounce.intensity = curLampEmissive > 0.45 ? curLampEmissive * 2.4 : 0.9;
    curugPoolBounce.color.copy(mood.horizon).lerp(new THREE.Color('#7fd8e0'), 0.45);

    // Water tint reflects current sky/horizon & sun color
    tmpWater1.copy(mood.horizon).lerp(new THREE.Color('#346a64'), 0.58);
    tmpWater2.copy(mood.sunColor).lerp(new THREE.Color('#477b6f'), 0.52);
    waterMat1.color.lerp(tmpWater1, smooth);
    waterMat2.color.lerp(tmpWater2, smooth);

    // Valley mist
    mistMat.color.lerp(mood.mistColor, smooth);
    mistMat.opacity = mood.mistOpacity * 0.58;

    for (const pin of animatedPins) {
      const scale = signPinScale(Math.hypot(viewer.x - pin.x, viewer.z - pin.z));
      pin.mesh.visible = scale > 0.01;
      pin.mesh.scale.setScalar(scale);
    }

    if (reducedMotion) {
      windUniforms.uWindAmp.value = 0;
      return;
    }

    windUniforms.uWindAmp.value = 0.095;
    windUniforms.uTime.value = elapsed;

    // Subtle water shimmer pulse
    waterMat1.opacity = 0.56 + Math.sin(elapsed * 0.9) * 0.07;
    waterMat2.opacity = 0.66 + Math.cos(elapsed * 1.15) * 0.08;

    swingBulbs(elapsed);

    // Floating signpost pins & uncollected flashlight bob/turn
    animatedPins.forEach((p) => {
      p.mesh.position.y = p.baseY + Math.sin(elapsed * 2.1 + p.phase) * 0.06;
      p.mesh.rotation.y = elapsed * 1.2 + p.phase;
    });
    if (!flashlightTaken) {
      flashlightGroup.position.y = flBaseY + Math.sin(elapsed * 2.2) * 0.04;
      flashlightGroup.rotation.y = elapsed * 0.9;
    }

    // Slow drifting valley mist
    mistSprites.forEach((m) => {
      m.sprite.position.x = m.baseX + Math.sin(elapsed * m.speed + m.phase) * 1.15;
    });
  };

  const keepMoving = new Set<THREE.Object3D>(animatedPins.map((pin) => pin.mesh));
  flashlightGroup.traverse((child) => keepMoving.add(child));
  mergeStaticMeshes(group, keepMoving).forEach((mesh) => {
    trackGeo(mesh.geometry);
    trackMat(mesh.material as THREE.Material);
  });
  splitInstancesByArea(group);

  const dispose = () => {
    group.traverse((object) => {
      if (object instanceof THREE.InstancedMesh) object.dispose();
    });
    ownedGeos.forEach((g) => g.dispose());
    ownedMats.forEach((m) => m.dispose());
    ownedTexs.forEach((t) => t.dispose());
  };

  return { group, interactables, update, getGroundHeight, clampPlayerPosition, setFlashlightTaken, hillside: hillsideTex.map, dispose };
}
