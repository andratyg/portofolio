import * as THREE from 'three';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { CURUG, CURUG_ARRIVAL, CURUG_PATH_HALF, CURUG_VIEW, closestOnCurugPath } from '@/themes/kaset/curug-map';
import { DESTINATIONS } from '@/themes/kaset/scene-types';
import { clampExplorePosition, sampleGroundHeight } from '@/themes/kaset/terrace-world';
import { FALLS, buildWaterfall } from '@/themes/kaset/waterfall';
import { EYES, HORIZON, buildGarden, corners, groundOf, leavesInTheFace, stubCanvas } from './kaset-garden';

/** How far (x, z) lies from where one walks: less than 0 on the path and at the view. */
const toWalk = (x: number, z: number) => Math.min(
  closestOnCurugPath(x, z).dist - CURUG_PATH_HALF,
  Math.hypot(x - CURUG_VIEW.x, z - CURUG_VIEW.z) - CURUG_VIEW.radius,
);

describe('What the visitor sees at the waterfall', () => {
  let curug: ReturnType<typeof buildWaterfall>;
  let garden: ReturnType<typeof buildGarden>;
  let groundAt: ReturnType<typeof groundOf>;
  const part = (name: string) => curug.group.getObjectByName(`waterfall-${name}`) as THREE.Mesh;

  beforeAll(() => {
    const texture = stubCanvas();
    curug = buildWaterfall(texture, HORIZON);
    curug.group.updateMatrixWorld(true);
    garden = buildGarden(texture);
    groundAt = groundOf(garden);
  });
  afterAll(() => {
    curug.dispose();
    garden.dispose();
    vi.unstubAllGlobals();
  });

  it('is where the menu puts them, facing the falls', () => {
    const { x, z, lookX, lookZ } = CURUG_ARRIVAL;
    const visitor = new THREE.Vector3(x, 0, z);
    clampExplorePosition(visitor);
    expect(visitor.distanceTo(new THREE.Vector3(x, 0, z))).toBeLessThan(0.01);
    const [toLook, toFalls] = [Math.atan2(lookX - x, lookZ - z), Math.atan2(CURUG.x - x, CURUG.z + CURUG.rz - z)];
    expect(Math.abs(toLook - toFalls)).toBeLessThan(0.15);
    expect(DESTINATIONS.map(({ id }) => id)).toEqual(['portfolio', 'journey', 'certificates', 'contact', 'curug']);
    expect(DESTINATIONS[4]).toMatchObject({ labelId: 'Curug', labelEn: 'Waterfall' });
  });

  it('shows both broad falls from top to bottom, with nothing in front of them', () => {
    const solid = [garden.group, part('cliff'), part('moss'), part('stones'), part('ferns'), part('leaves')];
    const hidden: string[] = [];
    for (const [x, z] of [[CURUG_VIEW.x, CURUG_VIEW.z], [CURUG_ARRIVAL.x, CURUG_ARRIVAL.z]]) {
      const eyes = new THREE.Vector3(x, sampleGroundHeight(x, z) + EYES, z);
      for (const { angle, lip } of FALLS.slice(0, 2)) {
        for (const y of [0.9, lip / 2, lip - 0.6]) {
          const point = new THREE.Vector3(CURUG.x + CURUG.rx * Math.sin(angle) * 0.78, y, CURUG.z + CURUG.rz * Math.cos(angle) * 0.78);
          const ray = new THREE.Raycaster(eyes, point.clone().sub(eyes).normalize(), 0, point.distanceTo(eyes) - 0.6);
          ray.camera = new THREE.PerspectiveCamera();
          const [first] = ray.intersectObjects(solid);
          if (first) hidden.push(`fall ${angle} at ${y.toFixed(1)} from ${x}, ${z}: ${first.object.name || 'garden'} at ${first.point.x.toFixed(1)}, ${first.point.y.toFixed(1)}, ${first.point.z.toFixed(1)}`);
        }
      }
    }
    expect(hidden).toEqual([]);
  });

  it('has falls that end in the pool, not on the ground', () => {
    const { position } = part('falls').geometry.attributes;
    const feet = Array.from({ length: position.count }, (_, i) => i).filter((i) => position.getY(i) < CURUG.pool);
    expect(feet.length).toBeGreaterThan(30);
    for (const i of feet) {
      expect(groundAt(position.getX(i), position.getZ(i))).toBeLessThan(CURUG.pool - 0.1);
    }
  });

  it('has a pool without a visible edge: all around it goes into the ground', () => {
    const rim = corners(part('pool')).filter(({ x, z }) => Math.hypot((x - CURUG.x) / 8.2, (z - 30.4) / 7.4) > 1.11);
    expect(rim.length).toBeGreaterThan(30);
    expect(rim.filter(({ x, z }) => groundAt(x, z) < CURUG.pool + 0.05).map(({ x, z }) => `${x.toFixed(1)}, ${z.toFixed(1)}`)).toEqual([]);
    expect(groundAt(CURUG.x, 30)).toBeLessThan(CURUG.pool - 0.8);
  });

  it('keeps plants and stones off the path, and leaves out of the face', () => {
    const [stones, ferns, leaves] = [part('stones'), part('ferns'), part('leaves')] as THREE.InstancedMesh[];
    expect(leavesInTheFace([ferns, leaves, part('moss')], groundAt)).toEqual([]);
    const place = new THREE.Matrix4();
    const stems = [ferns, leaves].flatMap((mesh) => Array.from({ length: mesh.count }, (_, i) => {
      mesh.getMatrixAt(i, place);
      return new THREE.Vector3().setFromMatrixPosition(place);
    }));
    const inTheWay = [
      ...stems.filter(({ x, z }) => toWalk(x, z) < 0.2),
      ...corners(stones).filter(({ x, y, z }) => toWalk(x, z) < -0.1 && y > sampleGroundHeight(x, z) + 0.12),
    ];
    expect(inTheWay.map(({ x, z }) => `${x.toFixed(1)}, ${z.toFixed(1)}`)).toEqual([]);
  });
});
