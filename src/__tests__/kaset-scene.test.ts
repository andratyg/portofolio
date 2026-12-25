import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CAFE_HALL_LAYOUT,
  JALAN_TIKUS_WAYPOINTS,
  OVERLOOK_CLEARING,
  PARKING_LOT_BOUNDS,
  SIGN_POSTS,
  TRAIL_HALF_WIDTH,
  TRAIL_WAYPOINTS,
  buildBogorOutdoorWorld,
  clampExplorePosition,
  isInJalanTikus,
  isInMountainVistaCorridor,
  isInParkingArea,
  isInTrailCorridor,
  outsideCafe,
  plantBackHills,
  sampleGroundHeight,
  sampleTerrainY,
  signPinScale,
  type Aabb2D,
  type Circle2D,
} from '@/themes/kaset/terrace-world';
import { heldRotation } from '@/themes/kaset/held-pose';
import { QUALITY } from '@/themes/kaset/quality';

const KASET_DIR = resolve(process.cwd(), 'src/themes/kaset');

function circleIntersectsAabb(circle: Circle2D, box: Aabb2D, pad = 0): boolean {
  const closestX = Math.max(box.minX, Math.min(circle.x, box.maxX));
  const closestZ = Math.max(box.minZ, Math.min(circle.z, box.maxZ));
  const dx = circle.x - closestX;
  const dz = circle.z - closestZ;
  const r = circle.radius + pad;
  return dx * dx + dz * dz < r * r;
}

function circlesOverlap(a: Circle2D, b: Circle2D, pad = 0): boolean {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  const minDist = a.radius + b.radius + pad;
  return dx * dx + dz * dz < minDist * minDist;
}

function isInsideAabb(x: number, z: number, box: Aabb2D, eps = 1e-4): boolean {
  return (
    x > box.minX + eps &&
    x < box.maxX - eps &&
    z > box.minZ + eps &&
    z < box.maxZ - eps
  );
}

function isInsideCircle(x: number, z: number, circle: Circle2D, eps = 1e-4): boolean {
  const dx = x - circle.x;
  const dz = z - circle.z;
  const r = Math.max(0, circle.radius - eps);
  return dx * dx + dz * dz < r * r;
}

describe('R1: Taman Nara cafe bar & hall clearance', () => {
  it('places all 5 bistro tables with zero overlap against colliders, doorway approach, or each other', () => {
    const {
      tables,
      barCollider,
      desk,
      lounge,
      planter,
      innerColumnColliders,
      arecaPalmCollider,
    } = CAFE_HALL_LAYOUT;

    expect(tables).toHaveLength(5);

    const doorwayApproach: Aabb2D = {
      minX: -12.6,
      maxX: -10.5,
      minZ: 7.8,
      maxZ: 11.0,
    };

    const aabbObstacles: Array<[string, Aabb2D]> = [
      ['barCollider', barCollider],
      ['desk', desk],
      ['lounge', lounge],
      ['planter', planter],
      ['doorwayApproach', doorwayApproach],
      ...innerColumnColliders.map((col, idx): [string, Aabb2D] => [`innerColumn[${idx}]`, col]),
    ];

    tables.forEach((table, i) => {
      for (const [label, box] of aabbObstacles) {
        expect(
          circleIntersectsAabb(table, box),
          `table[${i}] (${table.x}, ${table.z}, r=${table.radius}) should not overlap ${label}`,
        ).toBe(false);
      }
      expect(
        circlesOverlap(table, arecaPalmCollider),
        `table[${i}] should not overlap arecaPalmCollider`,
      ).toBe(false);

      for (let j = i + 1; j < tables.length; j++) {
        expect(
          circlesOverlap(table, tables[j]!),
          `table[${i}] should not overlap table[${j}]`,
        ).toBe(false);
      }
    });

    // Lounge & planter must also stay clear of the doorway approach zone.
    expect(lounge.minX).toBeGreaterThanOrEqual(doorwayApproach.maxX);
    expect(planter.minZ).toBeGreaterThanOrEqual(10.65);
  });

  it('maintains >= 2.0u bar flank clearance, unobstructed central plaza, and valid stool spacing', () => {
    const {
      barCounterWidth,
      barCounterDepth,
      barCenterZ,
      barBackWallZ,
      barStoolZ,
      barStoolXs,
      innerColumnXs,
      innerColumnColliders,
      tables,
    } = CAFE_HALL_LAYOUT;

    expect(barCounterWidth).toBe(7.8);
    expect(innerColumnXs).toEqual([-6.4, 6.4]);

    const counterHalfW = barCounterWidth / 2;
    const leftColMaxX = Math.max(
      ...innerColumnColliders.filter((c) => c.maxX < 0).map((c) => c.maxX),
    );
    const rightColMinX = Math.min(
      ...innerColumnColliders.filter((c) => c.minX > 0).map((c) => c.minX),
    );

    expect(-counterHalfW - leftColMaxX).toBeGreaterThanOrEqual(2.0);
    expect(rightColMinX - counterHalfW).toBeGreaterThanOrEqual(2.0);

    // Bar stools sit in front of counter overhang with comfortable legroom and barista aisle behind.
    expect(barStoolXs).toHaveLength(4);
    const counterFrontZ = barCenterZ - barCounterDepth / 2;
    const counterBackZ = barCenterZ + barCounterDepth / 2;
    expect(counterFrontZ - barStoolZ).toBeGreaterThanOrEqual(0.5);
    expect(barBackWallZ - counterBackZ).toBeGreaterThanOrEqual(0.8);

    const centralPlaza: Aabb2D = { minX: -3.5, maxX: 3.5, minZ: 3.2, maxZ: 9.8 };
    for (const table of tables) {
      expect(circleIntersectsAabb(table, centralPlaza)).toBe(false);
    }
  });

  it('allows walking up to bar stools (z = 9.95) and bar flanks (z = 12.0) while pushing out from hall colliders', () => {
    // Player can approach bar stools directly at z = 9.95 without being stopped at 9.7.
    const stoolApproach = new THREE.Vector3(0, 0, 9.95);
    clampExplorePosition(stoolApproach);
    expect(stoolApproach.z).toBeCloseTo(9.95, 2);
    expect(stoolApproach.x).toBeCloseTo(0, 2);

    // Player can walk past both bar flanks up to z = 12.0.
    for (const flankX of [-5.0, 5.0]) {
      const flank = new THREE.Vector3(flankX, 0, 12.0);
      clampExplorePosition(flank);
      expect(flank.x).toBeCloseTo(flankX, 2);
      expect(flank.z).toBeCloseTo(12.0, 2);
    }

    // Push-out checks for every hall obstacle.
    const probes: Array<{ label: string; point: [number, number]; check: (x: number, z: number) => boolean }> = [
      {
        label: 'barCollider',
        point: [0, 11.5],
        check: (x, z) => isInsideAabb(x, z, CAFE_HALL_LAYOUT.barCollider),
      },
      {
        label: 'lounge',
        point: [
          (CAFE_HALL_LAYOUT.lounge.minX + CAFE_HALL_LAYOUT.lounge.maxX) / 2,
          (CAFE_HALL_LAYOUT.lounge.minZ + CAFE_HALL_LAYOUT.lounge.maxZ) / 2,
        ],
        check: (x, z) => isInsideAabb(x, z, CAFE_HALL_LAYOUT.lounge),
      },
      {
        label: 'planter',
        point: [
          (CAFE_HALL_LAYOUT.planter.minX + CAFE_HALL_LAYOUT.planter.maxX) / 2,
          (CAFE_HALL_LAYOUT.planter.minZ + CAFE_HALL_LAYOUT.planter.maxZ) / 2,
        ],
        check: (x, z) => isInsideAabb(x, z, CAFE_HALL_LAYOUT.planter),
      },
      {
        label: 'arecaPalmCollider',
        point: [CAFE_HALL_LAYOUT.arecaPalmCollider.x, CAFE_HALL_LAYOUT.arecaPalmCollider.z],
        check: (x, z) => isInsideCircle(x, z, CAFE_HALL_LAYOUT.arecaPalmCollider),
      },
      ...CAFE_HALL_LAYOUT.innerColumnColliders.map((col, idx) => ({
        label: `innerColumnColliders[${idx}]`,
        point: [(col.minX + col.maxX) / 2, (col.minZ + col.maxZ) / 2] as [number, number],
        check: (x: number, z: number) => isInsideAabb(x, z, col),
      })),
      ...CAFE_HALL_LAYOUT.tables.map((t, idx) => ({
        label: `tables[${idx}]`,
        point: [t.x, t.z] as [number, number],
        check: (x: number, z: number) => isInsideCircle(x, z, t),
      })),
    ];

    for (const probe of probes) {
      const p = new THREE.Vector3(probe.point[0], 0, probe.point[1]);
      clampExplorePosition(p);
      expect(probe.check(p.x, p.z), `${probe.label} should push player out`).toBe(false);
    }
  });

  it('keeps lounge and arecaPalmCollider disjoint and converges inside wall bounds (<= 12.0)', () => {
    const { lounge, arecaPalmCollider } = CAFE_HALL_LAYOUT;

    const closestX = Math.max(lounge.minX, Math.min(arecaPalmCollider.x, lounge.maxX));
    const closestZ = Math.max(lounge.minZ, Math.min(arecaPalmCollider.z, lounge.maxZ));
    const dist = Math.hypot(arecaPalmCollider.x - closestX, arecaPalmCollider.z - closestZ);
    expect(dist).toBeGreaterThanOrEqual(arecaPalmCollider.radius);
    expect(circleIntersectsAabb(arecaPalmCollider, lounge)).toBe(false);

    const cornerSamples: Array<[number, number]> = [
      [10.9, 11.35],
      [11.95, 11.5],
      [11.95, 11.75],
      [11.95, 12.0],
    ];
    for (const [x, z] of cornerSamples) {
      const p = new THREE.Vector3(x, 0, z);
      clampExplorePosition(p);
      expect(p.x).toBeLessThanOrEqual(12.0);
      expect(p.z).toBeLessThanOrEqual(12.0);
      expect(isInsideAabb(p.x, p.z, lounge)).toBe(false);
      expect(isInsideCircle(p.x, p.z, arecaPalmCollider)).toBe(false);

      const firstX = p.x;
      const firstZ = p.z;
      clampExplorePosition(p);
      expect(Math.hypot(p.x - firstX, p.z - firstZ)).toBeLessThan(1e-4);
      expect(p.x).toBeLessThanOrEqual(12.0);
      expect(p.z).toBeLessThanOrEqual(12.0);
    }
  });

  it('allows walking behind the espresso bar (barista aisle) and entering the motorcycle-only parking lot', () => {
    // Barista aisle behind counter is now walkable from both flanks (e.g., x = -4.5 -> 0 at z = 12.4)
    const behindBar = new THREE.Vector3(0, 0, 12.4);
    clampExplorePosition(behindBar);
    expect(behindBar.x).toBeCloseTo(0, 2);
    expect(behindBar.z).toBeCloseTo(12.4, 2);

    // Motorcycle parking lot bounds are recognized and walkable
    const parkCenter = new THREE.Vector3(-18.2, 0, 14.0);
    expect(isInParkingArea(parkCenter.x, parkCenter.z)).toBe(true);
    clampExplorePosition(parkCenter);
    expect(parkCenter.x).toBeGreaterThanOrEqual(PARKING_LOT_BOUNDS.minX);
    expect(parkCenter.x).toBeLessThanOrEqual(PARKING_LOT_BOUNDS.maxX);
    expect(parkCenter.z).toBeGreaterThanOrEqual(PARKING_LOT_BOUNDS.minZ);
    expect(parkCenter.z).toBeLessThanOrEqual(PARKING_LOT_BOUNDS.maxZ);
    expect(sampleGroundHeight(-18.2, 14.0)).toBeCloseTo(-1.62, 2);

    // Narrow winding jalan tikus departing west from parking lot is cleared & walkable
    expect(JALAN_TIKUS_WAYPOINTS.length).toBeGreaterThanOrEqual(5);
    const jtMid = JALAN_TIKUS_WAYPOINTS[2]!;
    expect(isInJalanTikus(jtMid.x, jtMid.z)).toBe(true);
    const jtProbe = new THREE.Vector3(jtMid.x, 0, jtMid.z);
    clampExplorePosition(jtProbe);
    expect(Math.hypot(jtProbe.x - jtMid.x, jtProbe.z - jtMid.z)).toBeLessThan(0.05);
    expect(sampleGroundHeight(jtMid.x, jtMid.z)).toBeCloseTo(jtMid.y, 2);
  });
});

describe('R2: Procedural tropical forest, terrain grading & Gunung Salak vista corridor', () => {
  it('keeps the central Gunung Salak sightline open and excludes side flanks', () => {
    expect(isInMountainVistaCorridor(0, -17.5)).toBe(true);
    expect(isInMountainVistaCorridor(0, -24)).toBe(true);
    expect(isInMountainVistaCorridor(6, -24)).toBe(true);
    expect(isInMountainVistaCorridor(-6, -24)).toBe(true);

    expect(isInMountainVistaCorridor(0, -12)).toBe(false);
    expect(isInMountainVistaCorridor(0, 0)).toBe(false);
    expect(isInMountainVistaCorridor(-16, -20)).toBe(false);
    expect(isInMountainVistaCorridor(16, -20)).toBe(false);
    expect(isInMountainVistaCorridor(-22, -24)).toBe(false);
    expect(isInMountainVistaCorridor(22, -24)).toBe(false);
  });

  it('covers all trail waypoints and overlook clearing in isInTrailCorridor', () => {
    expect(TRAIL_WAYPOINTS.length).toBeGreaterThanOrEqual(6);
    expect(TRAIL_HALF_WIDTH).toBeGreaterThan(0.8);

    for (const wp of TRAIL_WAYPOINTS) {
      expect(isInTrailCorridor(wp.x, wp.z)).toBe(true);
    }
    for (let i = 0; i < TRAIL_WAYPOINTS.length - 1; i++) {
      const a = TRAIL_WAYPOINTS[i]!;
      const b = TRAIL_WAYPOINTS[i + 1]!;
      expect(isInTrailCorridor((a.x + b.x) / 2, (a.z + b.z) / 2)).toBe(true);
    }

    expect(isInTrailCorridor(OVERLOOK_CLEARING.x, OVERLOOK_CLEARING.z)).toBe(true);
    expect(isInTrailCorridor(OVERLOOK_CLEARING.x + 1.5, OVERLOOK_CLEARING.z)).toBe(true);
    expect(isInTrailCorridor(0, 0)).toBe(false);
    expect(isInTrailCorridor(10, -5)).toBe(false);

    // Extra margin widens corridor around W3.
    const w3 = TRAIL_WAYPOINTS[3]!;
    expect(isInTrailCorridor(w3.x - (TRAIL_HALF_WIDTH + 0.5), w3.z, 0)).toBe(false);
    expect(isInTrailCorridor(w3.x - (TRAIL_HALF_WIDTH + 0.5), w3.z, 1.0)).toBe(true);
  });

  it('keeps sampleTerrainY finite, <= -1.42 under deck/steps, and graded along outdoor trail W1..W5', () => {
    const underDeckSamples: Array<[number, number]> = [
      [0, 0],
      [0, 8],
      [-12.6, 9.4],
      [-13.2, 9.4],
      [-13.8, 9.4],
      [6.0, 2.0],
    ];
    for (const [x, z] of underDeckSamples) {
      const y = sampleTerrainY(x, z);
      expect(Number.isFinite(y)).toBe(true);
      expect(y).toBeLessThanOrEqual(-1.42);
    }

    for (let i = 1; i < TRAIL_WAYPOINTS.length; i++) {
      const wp = TRAIL_WAYPOINTS[i]!;
      const ty = sampleTerrainY(wp.x, wp.z);
      expect(Number.isFinite(ty)).toBe(true);
      expect(Math.abs(ty - (wp.y - 0.04))).toBeLessThan(0.18);
    }

    const clearingTerrainY = sampleTerrainY(OVERLOOK_CLEARING.x, OVERLOOK_CLEARING.z);
    expect(Number.isFinite(clearingTerrainY)).toBe(true);
    expect(Math.abs(clearingTerrainY - (-1.35 - 0.04))).toBeLessThan(0.18);
  });

  it('enforces R2/R4 source invariants (no makeGardenSilhouettes, UV-preserving merge, zero external URLs)', () => {
    const stageSource = readFileSync(resolve(KASET_DIR, 'taman-stage.tsx'), 'utf8');
    const worldSource = readFileSync(resolve(KASET_DIR, 'terrace-world.ts'), 'utf8');

    expect(stageSource).not.toContain('makeGardenSilhouettes');
    expect(worldSource).toMatch(/function\s+mergeSimpleGeos[\s\S]*?\buv\b/);

    for (const file of readdirSync(KASET_DIR)) {
      const content = readFileSync(resolve(KASET_DIR, file), 'utf8');
      const urls = content.match(/https?:\/\/[^\s"'`)]+/g) ?? [];
      const disallowed =
        file === 'garden-hero.tsx'
          ? urls.filter((u) => !u.startsWith('https://open.spotify.com/track/'))
          : urls;
      expect(disallowed, `${file} must not contain new external URLs`).toEqual([]);
    }
  });
});

describe('R3: Walkable cafe exit doorway, threshold steps & overlook trail', () => {
  it('allows continuous step-by-step walking from cafe interior through doorway to OVERLOOK_CLEARING', () => {
    const route: Array<[number, number]> = [
      [0, 9.4],
      [-11.5, 9.4],
      [-12.6, 9.4],
      [-13.8, 9.4],
      ...TRAIL_WAYPOINTS.slice(1).map((wp): [number, number] => [wp.x, wp.z]),
      [OVERLOOK_CLEARING.x, OVERLOOK_CLEARING.z],
    ];

    const pos = new THREE.Vector3(route[0]![0], 0, route[0]![1]);
    for (const [tx, tz] of route.slice(1)) {
      const dx = tx - pos.x;
      const dz = tz - pos.z;
      const dist = Math.hypot(dx, dz);
      const steps = Math.max(1, Math.ceil(dist / 0.3));
      for (let s = 1; s <= steps; s++) {
        pos.x += (dx / steps);
        pos.z += (dz / steps);
        clampExplorePosition(pos);
        const gh = sampleGroundHeight(pos.x, pos.z);
        expect(Number.isFinite(gh)).toBe(true);
      }
      expect(Math.hypot(pos.x - tx, pos.z - tz)).toBeLessThan(0.15);
    }
  });

  it('clamps solid left cafe wall without teleporting Z and keeps overlook clearing from snapping to sawah', () => {
    const wallHit = new THREE.Vector3(-12.1, 0, 2.0);
    clampExplorePosition(wallHit);
    expect(wallHit.x).toBeCloseTo(-12.0, 2);
    expect(Math.abs(wallHit.z - 2.0)).toBeLessThan(0.05);

    const overlookCenter = new THREE.Vector3(OVERLOOK_CLEARING.x, 0, OVERLOOK_CLEARING.z);
    clampExplorePosition(overlookCenter);
    expect(overlookCenter.x).toBeLessThan(-16.0);
    expect(Math.hypot(overlookCenter.x - OVERLOOK_CLEARING.x, overlookCenter.z - OVERLOOK_CLEARING.z)).toBeLessThan(0.25);

    const overlookRim = new THREE.Vector3(OVERLOOK_CLEARING.x + 1.4, 0, OVERLOOK_CLEARING.z + 1.0);
    clampExplorePosition(overlookRim);
    expect(overlookRim.x).toBeLessThan(-15.5);
  });

  it('transitions sampleGroundHeight smoothly and monotonically down the threshold steps', () => {
    const xs = [-13.0, -13.2, -13.4, -13.6, -13.8, -14.0, -14.2, -14.4, -14.6, -15.0];
    const heights = xs.map((x) => sampleGroundHeight(x, 9.4));

    for (const h of heights) {
      expect(Number.isFinite(h)).toBe(true);
    }
    expect(heights[0]!).toBeCloseTo(-1.15, 2);
    expect(heights[heights.length - 1]!).toBeCloseTo(-1.65, 2);

    for (let i = 1; i < heights.length; i++) {
      expect(heights[i]!).toBeLessThanOrEqual(heights[i - 1]! + 1e-5);
      expect(heights[i - 1]! - heights[i]!).toBeLessThanOrEqual(0.15);
    }
  });
});

describe('heldRotation', () => {
  // On the desk the front of a sheet points up and its top edge points away from the visitor
  const front = new THREE.Vector3(0, 1, 0);
  const topEdge = new THREE.Vector3(0, 0, -1);
  const pose = (turn: number) => heldRotation(new THREE.Quaternion(), new THREE.Euler(), true, turn, 0);

  it('holds a sheet from the desk upright, with its front to the visitor', () => {
    expect(front.clone().applyQuaternion(pose(0)).z).toBeCloseTo(1);
    expect(topEdge.clone().applyQuaternion(pose(0)).y).toBeCloseTo(1);
  });

  it('shows the back when flipped, not the front upside down', () => {
    expect(front.clone().applyQuaternion(pose(Math.PI)).z).toBeCloseTo(-1);
    expect(topEdge.clone().applyQuaternion(pose(Math.PI)).y).toBeCloseTo(1);
  });

  it('turns a prop that already stands the same way', () => {
    const q = heldRotation(new THREE.Quaternion(), new THREE.Euler(), false, Math.PI, 0);
    expect(new THREE.Vector3(0, 0, 1).applyQuaternion(q).z).toBeCloseTo(-1);
    expect(new THREE.Vector3(0, 1, 0).applyQuaternion(q).y).toBeCloseTo(1);
  });
});

describe('Signposts', () => {
  it('stops the visitor in front of every sign, from any side', () => {
    for (const [tab, sign] of Object.entries(SIGN_POSTS)) {
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
        const pos = new THREE.Vector3(sign.x + Math.cos(angle) * 0.2, 0, sign.z + Math.sin(angle) * 0.2);
        clampExplorePosition(pos);
        expect(Math.hypot(pos.x - sign.x, pos.z - sign.z), tab).toBeGreaterThan(0.49);
      }
    }
  });

  it('has room to stand and read every sign, and stops whoever walks on from there', () => {
    for (const [tab, { x, z, approach }] of Object.entries(SIGN_POSTS)) {
      const front = { x: Math.sin(approach), z: Math.cos(approach) };
      const arrival = new THREE.Vector3(x + front.x * 2.6, 0, z + front.z * 2.6);
      const allowed = arrival.clone();
      clampExplorePosition(allowed);
      expect(allowed.distanceTo(arrival), tab).toBeLessThan(0.2);

      for (const offset of [0, 0.3, -0.3]) {
        // Not quite in the middle, and then straight ahead for four units
        const pos = new THREE.Vector3(arrival.x + front.z * offset, 0, arrival.z - front.x * offset);
        for (let step = 0; step < 40; step += 1) {
          pos.x -= front.x * 0.1;
          pos.z -= front.z * 0.1;
          clampExplorePosition(pos);
        }
        expect((pos.x - x) * front.x + (pos.z - z) * front.z, `${tab} ${offset}`).toBeGreaterThan(1.6);
      }
    }
  });

  it('can all be reached on foot from the desk', () => {
    const key = (p: THREE.Vector3) => `${Math.round(p.x * 4)},${Math.round(p.z * 4)}`;
    const start = new THREE.Vector3(5.4, 0, 3.3);
    const seen = new Map([[key(start), start]]);
    const queue = [start];
    for (let from = queue.shift(); from; from = queue.shift()) {
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
        const next = new THREE.Vector3(from.x + Math.cos(angle) * 0.25, 0, from.z + Math.sin(angle) * 0.25);
        clampExplorePosition(next);
        // A step that is thrown far away is a jump, not walking
        if (next.distanceTo(from) > 0.6 || seen.has(key(next))) continue;
        seen.set(key(next), next);
        queue.push(next);
      }
    }
    for (const [tab, { x, z, approach }] of Object.entries(SIGN_POSTS)) {
      const spot = new THREE.Vector3(x + Math.sin(approach) * 2.6, 0, z + Math.cos(approach) * 2.6);
      const nearest = Math.min(...[...seen.values()].map((p) => p.distanceTo(spot)));
      expect(nearest, tab).toBeLessThan(0.4);
    }
  });

  it('leaves the stairs beside the Work sign open', () => {
    const pos = new THREE.Vector3(7.2, 0, -1.4);
    clampExplorePosition(pos);
    expect(pos.x).toBeCloseTo(7.2);
    expect(pos.z).toBeCloseTo(-1.4);
  });

  it('takes the marker away when the visitor stands at the sign, so it cannot fill the view', () => {
    expect(signPinScale(2.6)).toBe(1);
    expect(signPinScale(1.6)).toBeGreaterThan(0);
    expect(signPinScale(1.6)).toBeLessThan(1);
    expect(signPinScale(0.5)).toBe(0);
  });
});

describe('Café from outside', () => {
  it('is lit up for who stands outside, and as it was for who sits or walks inside', () => {
    for (const [x, z] of [[0, 4.6], [-12, 0], [12, 12], [0, 12.4], [5.4, -2.4]]) {
      expect(outsideCafe(x, z), `inside at ${x}, ${z}`).toBe(0);
    }
    const { minX, maxX, minZ, maxZ } = PARKING_LOT_BOUNDS;
    const laneEnd = JALAN_TIKUS_WAYPOINTS[JALAN_TIKUS_WAYPOINTS.length - 1];
    const parking = { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 };
    for (const { x, z } of [parking, laneEnd, OVERLOOK_CLEARING, { x: 2, z: -11 }]) {
      expect(outsideCafe(x, z), `outside at ${x}, ${z}`).toBeGreaterThan(0.8);
    }
  });
});

describe('Time of day with reduced motion', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows at once, because the scene draws a single frame after the change', () => {
    // The world paints its own textures; here the canvas only has to accept the calls
    const pen: object = new Proxy({}, { get: () => () => ({ addColorStop: () => {}, data: [] }), set: () => true });
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => pen }) });

    const mood = (lampEmissive: number, sky: string) => ({
      mistColor: new THREE.Color(sky),
      mistOpacity: 0.5,
      lampEmissive,
      sunColor: new THREE.Color(sky),
      horizon: new THREE.Color(sky),
    });
    const texture = new THREE.CanvasTexture({} as HTMLCanvasElement);
    const world = buildBogorOutdoorWorld(texture, texture, mood(0.1, '#ffffff'), QUALITY.light.plants);
    const look = () => {
      const seen: number[] = [];
      world.group.traverse((object) => {
        if (object instanceof THREE.PointLight) seen.push(object.intensity);
        if (!(object instanceof THREE.Mesh)) return;
        for (const material of [object.material].flat()) {
          if (material.color) seen.push(material.color.getHex());
          if (material.emissive) seen.push(material.emissiveIntensity);
        }
      });
      return seen;
    };
    const lane = new THREE.Vector3(-30, 2, 20);
    world.update(0, 0.016, mood(0.1, '#ffffff'), true, lane);
    const day = look();

    const night = mood(1.4, '#1c2a6b');
    world.update(0, 0.016, night, true, lane);
    const firstFrame = look();
    for (let i = 0; i < 300; i++) world.update(0, 0.016, night, true, lane);

    expect(firstFrame).not.toEqual(day);
    expect(firstFrame).toEqual(look());
    world.dispose();
  });
});

describe('Hills behind the café', () => {
  const full = plantBackHills(QUALITY.full.plants);
  const light = plantBackHills(QUALITY.light.plants);

  it('keeps trees and bushes off the walk, the parking lot and the café', () => {
    for (const { trees, bushes } of [full, light]) {
      for (const { x, z } of [...trees, ...bushes]) {
        expect(isInTrailCorridor(x, z, 2.9), `on the walk at ${x}, ${z}`).toBe(false);
        expect(Math.abs(x) < 16 && z < 18, `in the café at ${x}, ${z}`).toBe(false);
        // The ground is 160 by 120
        expect(Math.abs(x) < 80 && z > -66 && z < 54, `off the ground at ${x}, ${z}`).toBe(true);
      }
    }
  });

  it('leaves room for the trees that were already there', () => {
    const taken = full.trees.filter((_, i) => i % 3 === 0);
    for (const tree of plantBackHills(QUALITY.full.plants, taken).trees) {
      expect(Math.min(...taken.map(({ x, z }) => Math.hypot(tree.x - x, tree.z - z)))).toBeGreaterThanOrEqual(1.6);
    }
  });

  it('closes off the horizon to the south, the west and the east, also on a phone', () => {
    const widestGap = (at: number[]) => {
      const sorted = [...at].sort((a, b) => a - b);
      return Math.max(...sorted.slice(1).map((v, i) => v - sorted[i]));
    };
    for (const { trees, bushes } of [full, light]) {
      const crest = [...trees, ...bushes];
      const south = crest.filter(({ z }) => z > 40).map(({ x }) => x);
      const west = crest.filter(({ x }) => x < -59).map(({ z }) => z);
      const east = crest.filter(({ x }) => x > 56).map(({ z }) => z);
      // About as wide as the crown of one tree
      expect(widestGap(south)).toBeLessThan(4);
      expect(widestGap(west)).toBeLessThan(4);
      expect(widestGap(east)).toBeLessThan(4);
      expect(Math.min(...east)).toBeLessThan(-16);
      expect([Math.min(...south), Math.max(...south)].map(Math.abs).every((x) => x > 60)).toBe(true);
    }
    expect(light.bushes).toHaveLength(full.bushes.length);
    expect(light.trees.length).toBeLessThan(full.trees.length);
  });
});

describe('R4: Lifecycle pauses, disposal & Turnstile safety', () => {
  it('preserves TurnstileField integration and honeypot guard in garden-contact.tsx', () => {
    const contactSource = readFileSync(resolve(KASET_DIR, 'garden-contact.tsx'), 'utf8');
    expect(contactSource).toContain('TurnstileField');
    expect(contactSource).toContain('isTurnstileClientEnabled');
    expect(contactSource).toContain('turnstileToken');
    expect(contactSource).toContain('name="_honey"');
  });

  it('preserves reduced-motion, visibility, IntersectionObserver, workspaceOpen pauses and dispose() in taman-stage.tsx & terrace-world.ts', () => {
    const stageSource = readFileSync(resolve(KASET_DIR, 'taman-stage.tsx'), 'utf8');
    const worldSource = readFileSync(resolve(KASET_DIR, 'terrace-world.ts'), 'utf8');

    expect(stageSource).toContain('prefers-reduced-motion');
    expect(stageSource).toContain('IntersectionObserver');
    expect(stageSource).toContain('document.hidden');
    expect(stageSource).toContain('workspaceOpen');
    expect(stageSource).toContain('worldHandle.dispose()');
    expect(stageSource).toContain('renderer.dispose()');

    expect(worldSource).toContain('trackGeo');
    expect(worldSource).toContain('trackMat');
    expect(worldSource).toContain('trackTex');
    expect(worldSource).toContain('dispose()');
  });
});
