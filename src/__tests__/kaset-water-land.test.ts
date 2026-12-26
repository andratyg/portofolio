import * as THREE from 'three';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  CANAL,
  CANAL_OUTER,
  CANAL_WALK,
  CANAL_WALK_HALF,
  FEEDER_CANAL_POINTS,
  FEEDER_HALF,
  canalReachAt,
  closestOnCanalWalk,
  closestOnFeederCanal,
  isAtCanal,
  isNearFeederCanal,
} from '@/themes/kaset/canal-map';
import { CURUG, CURUG_PATH, CURUG_PATH_HALF, CURUG_VIEW, closestOnCurugPath, isAtCurug } from '@/themes/kaset/curug-map';
import {
  COCONUT_PALMS,
  CURUG_SIGNS,
  PARKING_ENTRY_WAYPOINT,
  TRAIL_WAYPOINTS,
  clampExplorePosition,
  sampleGroundHeight,
  sampleTerrainY,
} from '@/themes/kaset/terrace-world';
import { buildGarden, corners, groundOf, jumpsFrom, stubCanvas, walkedPlaces } from './kaset-garden';

const along = (from: number, to: number, step = 0.4) =>
  Array.from({ length: Math.floor((from - to) / step) + 1 }, (_, i) => from - i * step);

let garden: ReturnType<typeof buildGarden>;
let groundAt: ReturnType<typeof groundOf>;
beforeAll(() => {
  garden = buildGarden(stubCanvas());
  groundAt = groundOf(garden);
});
afterAll(() => {
  garden.dispose();
  vi.unstubAllGlobals();
});

describe('Ground and walk along the canal', () => {
  it('has a trench, and the grass meets the outside of its walls', () => {
    const wrong: string[] = [];
    for (const z of along(CANAL.start - 0.2, CANAL.end + 0.4)) {
      const { top, water, floor } = canalReachAt(z);
      for (const x of [-CANAL.half, -0.4, 0, 0.4, CANAL.half]) {
        if (groundAt(CANAL.x + x, z) > water - 0.05) wrong.push(`grass in the water at ${x}, ${z.toFixed(1)}`);
      }
      for (const side of [-1, 1]) {
        const ground = groundAt(CANAL.x + side * (CANAL_OUTER + 0.06), z);
        if (ground > top + 0.2) wrong.push(`wall buried at ${side}, ${z.toFixed(1)} by ${(ground - top).toFixed(2)}`);
        if (ground < floor - 0.25) wrong.push(`gap under the wall at ${side}, ${z.toFixed(1)}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('leaves the paddies, the terrace and the valley where they were', () => {
    for (const [x, z, y] of [
      [0, -4, -2.35], [-13.8, -4, -2.35], [-13.8, -8, -2.9], [-13.8, -12, -3.4], [-13.8, -17, -4.07], [4, -16, -4.07],
      [-13.8, 5, -1.77], [0, -30, -6.194], [-12, -26, -4.772], [12, -8, -2.9], [22, -8, -2.662], [-24, 0, -1.27], [-30, -10, -2.377],
    ]) {
      expect(sampleTerrainY(x, z), `${x}, ${z}`).toBeCloseTo(y, 2);
    }
  });

  it('can be followed on foot from the desk to the gate house, without a jump', () => {
    const end = CANAL_WALK[CANAL_WALK.length - 1];
    const places = walkedPlaces();
    expect(Math.min(...places.map(({ x, z }) => Math.hypot(x - end.x, z - end.z)))).toBeLessThan(0.4);
    const bank = places.filter(({ x, z }) => x < -15 && z < -5);
    expect(bank.length).toBeGreaterThan(150);
    expect(jumpsFrom(bank)).toEqual([]);
  });

  it('never lets the visitor out over the water', () => {
    const wet: string[] = [];
    for (const z of along(CANAL.start, CANAL.end - 2, 0.3)) {
      for (let x = CANAL.x - 3; x <= CANAL.x + 2; x += 0.2) {
        const visitor = new THREE.Vector3(x, 0, z);
        clampExplorePosition(visitor);
        const across = Math.abs(visitor.x - CANAL.x);
        if (across < CANAL.half + 0.05 && visitor.z < CANAL.start) wet.push(`${visitor.x.toFixed(1)}, ${visitor.z.toFixed(1)}`);
      }
    }
    expect(wet).toEqual([]);
  });

  it('has a bank the visitor stands on, neither above nor in the grass', () => {
    for (const { x, z } of walkedPlaces().filter((p) => closestOnCanalWalk(p.x, p.z).dist < CANAL_WALK_HALF && p.z < -8.4)) {
      const above = sampleGroundHeight(x, z) - groundAt(x, z);
      expect(above, `${x.toFixed(1)}, ${z.toFixed(1)}`).toBeGreaterThan(-0.15);
      expect(above, `${x.toFixed(1)}, ${z.toFixed(1)}`).toBeLessThan(0.3);
    }
  });

  it('has nothing growing in the water or in the walls', () => {
    const strays = new Set<string>();
    garden.group.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh) || mesh.geometry.attributes.position.count === 193 * 145) return;
      const isLeaf = mesh.material.side === THREE.DoubleSide;
      for (const { x, y, z } of corners(mesh)) {
        const across = Math.abs(x - CANAL.x);
        if (z > CANAL.start || z < CANAL.end || across > CANAL_OUTER - 0.05) continue;
        const { top, water } = canalReachAt(z);
        // Leaves may hang over the wall, not into the water and not through the concrete
        const inWater = across < CANAL.half && y > water && y < water + 0.12;
        const inWall = isLeaf && across > CANAL.half + 0.05 && y < top - 0.05 && y > top - 0.5;
        if (inWater || inWall) strays.add(`${mesh.name || 'mesh'} at ${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)}`);
      }
      if (!(mesh instanceof THREE.InstancedMesh)) return;
      const place = new THREE.Matrix4();
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, place);
        const { x, y, z } = new THREE.Vector3().setFromMatrixPosition(place);
        const standsLow = y < canalReachAt(z).top + 0.5;
        if (standsLow && isAtCanal(x, z) && Math.abs(x - CANAL.x) < CANAL_OUTER) strays.add(`copy ${i} at ${x.toFixed(1)}, ${z.toFixed(1)}`);
      }
    });
    COCONUT_PALMS.filter(({ x, z }) => isAtCanal(x, z, 0.3)).forEach(({ x, z }) => strays.add(`palm at ${x}, ${z}`));
    expect([...strays]).toEqual([]);
  });
});

describe('Ground and walk to the waterfall', () => {
  it('can be reached on foot from the desk', () => {
    const toView = walkedPlaces().map(({ x, z }) => Math.hypot(x - CURUG_VIEW.x, z - CURUG_VIEW.z));
    expect(Math.min(...toView)).toBeLessThan(0.3);
    // Not further than the round place: behind it is the water
    const west = walkedPlaces().filter(({ x }) => x < CURUG_PATH[0].x);
    const beyond = west.filter(({ x, z }) => !isAtCurug(x, z, 0.02) || z > CURUG_VIEW.z + CURUG_VIEW.radius + 0.02);
    expect(beyond).toEqual([]);
  });

  it('is on a walk that never throws the visitor somewhere else', () => {
    expect(jumpsFrom(walkedPlaces())).toEqual([]);
  });

  it('has a lane and a path that lie on the ground, not under it and not above it', () => {
    const wrong = walkedPlaces()
      .filter(({ x }) => x < -28)
      .map(({ x, z }) => ({ at: `${x.toFixed(1)}, ${z.toFixed(1)}`, above: sampleGroundHeight(x, z) - groundAt(x, z) }))
      .filter(({ above }) => above < -0.02 || above > 0.45);
    expect(wrong).toEqual([]);
  });

  it('has no tree of the forest on the path or in the pool', () => {
    const strays: string[] = [];
    const place = new THREE.Matrix4();
    garden.group.traverse((mesh) => {
      if (!(mesh instanceof THREE.InstancedMesh)) return;
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, place);
        const { x, z } = new THREE.Vector3().setFromMatrixPosition(place);
        if (x > CURUG_PATH[0].x) continue;
        const toWalk = Math.min(
          closestOnCurugPath(x, z).dist - CURUG_PATH_HALF,
          Math.hypot(x - CURUG_VIEW.x, z - CURUG_VIEW.z) - CURUG_VIEW.radius,
        );
        if (toWalk < 0.4 || (isAtCurug(x, z) && groundAt(x, z) < CURUG.pool)) strays.push(`${x.toFixed(1)}, ${z.toFixed(1)}`);
      }
    });
    expect(strays).toEqual([]);
  });

  it('leaves the hills around it as they were', () => {
    for (const [x, z, y] of [[-32, 14.8, -1.412], [-40, 4, 0.773], [-30, 24, 0.883], [0, 30, 1.834], [30, 20, 0.133]]) {
      expect(sampleTerrainY(x, z), `${x}, ${z}`).toBeCloseTo(y, 2);
    }
  });

  it('has three signs beside the way', () => {
    expect(CURUG_SIGNS.length).toBe(3);
    for (const { x, z } of CURUG_SIGNS) {
      const visitor = new THREE.Vector3(x, 0, z);
      clampExplorePosition(visitor);
      const beside = Math.hypot(visitor.x - x, visitor.z - z);
      expect(beside, `${x}, ${z}`).toBeGreaterThan(0.2);
      expect(beside, `${x}, ${z}`).toBeLessThan(2.5);
    }
  });
});

describe('Feeder canal ground, bridge and plants', () => {
  it('carves the open feeder trench below water while keeping road and trail crossings above it', () => {
    const buried: string[] = [];
    for (const { x, z, y } of [
      FEEDER_CANAL_POINTS[3],
      FEEDER_CANAL_POINTS[4],
      FEEDER_CANAL_POINTS[5],
      FEEDER_CANAL_POINTS[6],
      FEEDER_CANAL_POINTS[7],
    ]) {
      const ground = groundAt(x, z);
      if (ground >= y) buried.push(`${x}, ${z}: ground ${ground.toFixed(2)} >= water ${y.toFixed(2)}`);
    }
    expect(buried).toEqual([]);

    for (const [x, z] of [[-18.2, 7.1], [-43.6, 15.6]]) {
      const waterY = closestOnFeederCanal(x, z).y;
      expect(sampleGroundHeight(x, z), `${x}, ${z}`).toBeGreaterThan(waterY + 0.15);
    }
  });

  it('walks smoothly across the feeder bridge without jumps and stays out of open feeder water', () => {
    const walkRoute = (pts: ReadonlyArray<{ x: number; z: number }>) => {
      const pos = new THREE.Vector3(pts[0].x, 0, pts[0].z);
      for (const target of pts.slice(1)) {
        const dx = target.x - pos.x;
        const dz = target.z - pos.z;
        const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.25));
        for (let s = 1; s <= steps; s++) {
          pos.x += dx / steps;
          pos.z += dz / steps;
          const prev = pos.clone();
          clampExplorePosition(pos);
          expect(pos.distanceTo(prev)).toBeLessThan(0.5);
        }
        expect(Math.hypot(pos.x - target.x, pos.z - target.z)).toBeLessThan(0.3);
      }
    };

    walkRoute([TRAIL_WAYPOINTS[1], TRAIL_WAYPOINTS[2], { x: -18.2, z: 7.1 }, TRAIL_WAYPOINTS[3]]);
    walkRoute([PARKING_ENTRY_WAYPOINT, TRAIL_WAYPOINTS[2], { x: -18.2, z: 7.1 }, TRAIL_WAYPOINTS[3]]);
    expect(jumpsFrom(walkedPlaces())).toEqual([]);

    const wet: string[] = [];
    for (const [x, z] of [[-19.8, 7.2], [-16.4, 7.0], [-24.0, 8.0], [-31.5, 11.4], [-36.5, 12.8]]) {
      const v = new THREE.Vector3(x, 0, z);
      clampExplorePosition(v);
      const f = closestOnFeederCanal(v.x, v.z);
      if (f.dist < FEEDER_HALF) wet.push(`${x}, ${z} -> ${v.x.toFixed(2)}, ${v.z.toFixed(2)} (dist ${f.dist.toFixed(2)})`);
    }
    expect(wet).toEqual([]);
    expect(isNearFeederCanal(-20.5, 9.7, 0.5)).toBe(false);
  });

  it('keeps trees, undergrowth and palms out of the feeder canal', () => {
    const strays: string[] = [];
    const place = new THREE.Matrix4();
    garden.group.traverse((mesh) => {
      if (!(mesh instanceof THREE.InstancedMesh)) return;
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, place);
        const { x, y, z } = new THREE.Vector3().setFromMatrixPosition(place);
        if (!isNearFeederCanal(x, z, 0.55)) continue;
        if (y < closestOnFeederCanal(x, z).y + 0.9) strays.push(`instance ${i} at ${x.toFixed(1)}, ${z.toFixed(1)}`);
      }
    });
    COCONUT_PALMS.filter(({ x, z }) => isNearFeederCanal(x, z, 0.55)).forEach(({ x, z }) => strays.push(`palm at ${x}, ${z}`));
    expect(strays).toEqual([]);
  });
});
