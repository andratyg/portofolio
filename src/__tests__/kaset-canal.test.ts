import * as THREE from 'three';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { GATE_HOUSE, buildCanal, buildFeederCanal } from '@/themes/kaset/canal';
import {
  CANAL,
  CANAL_REACHES,
  FEEDER_CANAL_POINTS,
  FEEDER_HALF,
  FEEDER_WALL,
  canalReachAt,
  closestOnFeederCanal,
} from '@/themes/kaset/canal-map';
import { FALLING } from '@/themes/kaset/water-parts';
import { HORIZON, corners, stubCanvas, watchDisposal } from './kaset-garden';

describe('Irrigation canal: concrete and water', () => {
  let canal: ReturnType<typeof buildCanal>;
  const part = (name: string) => canal.group.getObjectByName(name) as THREE.Mesh;

  beforeAll(() => {
    stubCanvas();
    canal = buildCanal(HORIZON);
    canal.group.updateMatrixWorld(true);
  });
  afterAll(() => vi.unstubAllGlobals());

  it('has water between its walls everywhere, and it falls at every weir', () => {
    const water = part('canal-water');
    const { color } = water.geometry.attributes;
    const spots = corners(water);
    for (const { x, y, z } of spots) {
      expect(Math.abs(x - CANAL.x)).toBeLessThanOrEqual(CANAL.half + 1e-3);
      expect(y).toBeLessThan(canalReachAt(z).top + 0.8);
    }
    const falling = spots.filter((_, i) => Math.abs(color.getY(i) - FALLING) < 1e-3);
    for (const { from } of CANAL_REACHES.slice(1)) {
      expect(falling.some(({ z }) => Math.abs(z - from) < 0.6), `weir at ${from}`).toBe(true);
    }
  });

  it('ends under the gate house', () => {
    expect(GATE_HOUSE.z).toBeLessThan(CANAL.end);
    const lowest = Math.min(...corners(part('canal-water')).map(({ z }) => z));
    expect(lowest).toBeLessThan(CANAL.end);
    expect(lowest).toBeGreaterThan(GATE_HOUSE.z - GATE_HOUSE.depth / 2);
  });

  it('has stones and dead leaves in the water, none of them in a wall', () => {
    const stuck = corners(part('canal-fittings')).filter(({ y, z }) => z < CANAL.start - 0.1 && z > CANAL.end && y < canalReachAt(z).top);
    expect(stuck.length).toBeGreaterThan(100);
    for (const { x, y, z } of stuck) {
      expect(Math.abs(x - CANAL.x), `${z.toFixed(1)}`).toBeLessThan(CANAL.half);
      expect(y).toBeLessThan(canalReachAt(z).water + 0.3);
    }
  });

  it('is light: three meshes and few triangles', () => {
    const meshes = canal.group.children as THREE.Mesh[];
    expect(meshes.map(({ name }) => name).sort()).toEqual(['canal-fittings', 'canal-walls', 'canal-water']);
    expect(meshes.reduce((sum, { geometry }) => sum + geometry.index!.count / 3, 0)).toBeLessThan(1800);
  });

  it('flows, stands still for who asked for less motion, and takes the colour of the sky', () => {
    const waterMat = part('canal-water').material as THREE.MeshBasicMaterial;
    const wallsMat = part('canal-walls').material as THREE.MeshLambertMaterial;
    const waterShader = { uniforms: {} as Record<string, { value: number }>, vertexShader: '', fragmentShader: '' };
    waterMat.onBeforeCompile(waterShader as never, null as never);
    canal.update(4, { horizon: HORIZON });
    expect(waterShader.uniforms.uTime.value).toBe(4);
    // The stage passes 0 for less motion
    canal.update(0, { horizon: new THREE.Color('#ff0000') });
    expect(waterShader.uniforms.uTime.value).toBe(0);
    expect(waterMat.color.getHexString()).toBe('ff0000');
    expect((wallsMat.userData.skyColor as THREE.Color).getHexString()).toBe('ff0000');
  });

  it('lets go of everything it made', () => {
    const { all, gone } = watchDisposal(canal.group);
    expect(all).toBeGreaterThanOrEqual(7);
    canal.dispose();
    expect(gone()).toBe(all);
  });
});

describe('Feeder canal: smooth spline from waterfall overflow to main canal', () => {
  let feeder: ReturnType<typeof buildFeederCanal>;
  const part = (name: string) => feeder.group.getObjectByName(name) as THREE.Mesh;

  beforeAll(() => {
    stubCanvas();
    feeder = buildFeederCanal(HORIZON);
    feeder.group.updateMatrixWorld(true);
  });
  afterAll(() => vi.unstubAllGlobals());

  it('curves smoothly from the waterfall eastern overflow (-47.8, 24.4) into the main canal head (-15.4, 6.7)', () => {
    const water = part('feeder-water');
    const spots = corners(water);
    const first = FEEDER_CANAL_POINTS[0];
    const last = FEEDER_CANAL_POINTS[FEEDER_CANAL_POINTS.length - 1];
    expect(spots.some((p) => Math.hypot(p.x - first.x, p.z - first.z) < 0.85 && Math.abs(p.y - first.y) < 0.05)).toBe(true);
    expect(spots.some((p) => Math.hypot(p.x - last.x, p.z - last.z) < 0.7 && Math.abs(p.y - last.y) < 0.05)).toBe(true);
    // Smooth Catmull-Rom curve produces >= 40 station rows (3 vertices per row)
    expect(spots.length).toBeGreaterThanOrEqual(120);

    for (const { x, y, z } of spots) {
      const near = closestOnFeederCanal(x, z);
      expect(near.dist).toBeLessThanOrEqual(FEEDER_HALF + 0.8);
      expect(Math.abs(y - near.y)).toBeLessThan(0.18);
    }

    const normals = water.geometry.attributes.normal;
    for (let i = 0; i < normals.count; i++) {
      expect(normals.getY(i)).toBeGreaterThan(0.9);
    }
  });

  it('keeps walls around the curve and low beneath the road culvert (-43.6, 15.3) and trail bridge (-18.2, 7.1)', () => {
    const walls = corners(part('feeder-walls'));
    for (const { x, y, z } of walls) {
      const near = closestOnFeederCanal(x, z);
      expect(near.dist).toBeLessThanOrEqual(FEEDER_HALF + FEEDER_WALL + 0.95);
      if (Math.hypot(x + 43.6, z - 15.3) < 1.25) expect(y).toBeLessThan(-0.4);
      if (Math.hypot(x + 18.2, z - 7.1) < 1.25) expect(y).toBeLessThan(-1.55);
    }
  });

  it('is light: two meshes and modest triangles', () => {
    const meshes = feeder.group.children as THREE.Mesh[];
    expect(meshes.map(({ name }) => name).sort()).toEqual(['feeder-walls', 'feeder-water']);
    expect(meshes.reduce((sum, { geometry }) => sum + geometry.index!.count / 3, 0)).toBeLessThan(1600);
  });

  it('flows, stands still for less motion, and syncs sky colour on both water and walls', () => {
    const waterMat = part('feeder-water').material as THREE.MeshBasicMaterial;
    const wallsMat = part('feeder-walls').material as THREE.MeshLambertMaterial;
    const waterShader = { uniforms: {} as Record<string, { value: number }>, vertexShader: '', fragmentShader: '' };
    waterMat.onBeforeCompile(waterShader as never, null as never);
    feeder.update(3.5, { horizon: HORIZON });
    expect(waterShader.uniforms.uTime.value).toBe(3.5);
    feeder.update(0, { horizon: new THREE.Color('#00ff88') });
    expect(waterShader.uniforms.uTime.value).toBe(0);
    expect(waterMat.color.getHexString()).toBe('00ff88');
    expect((wallsMat.userData.skyColor as THREE.Color).getHexString()).toBe('00ff88');
  });

  it('lets go of everything it made', () => {
    const { all, gone } = watchDisposal(feeder.group);
    expect(all).toBeGreaterThanOrEqual(5);
    feeder.dispose();
    expect(gone()).toBe(all);
  });
});
