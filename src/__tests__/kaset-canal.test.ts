import * as THREE from 'three';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { GATE_HOUSE, buildCanal } from '@/themes/kaset/canal';
import { CANAL, CANAL_REACHES, canalReachAt } from '@/themes/kaset/canal-map';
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
    const material = part('canal-water').material as THREE.MeshBasicMaterial;
    const shader = { uniforms: {} as Record<string, { value: number }>, vertexShader: '', fragmentShader: '' };
    material.onBeforeCompile(shader as never, null as never);
    canal.update(4, { horizon: HORIZON });
    expect(shader.uniforms.uTime.value).toBe(4);
    // The stage passes 0 for less motion
    canal.update(0, { horizon: new THREE.Color('#ff0000') });
    expect(shader.uniforms.uTime.value).toBe(0);
    expect(material.color.getHexString()).toBe('ff0000');
  });

  it('lets go of everything it made', () => {
    const { all, gone } = watchDisposal(canal.group);
    expect(all).toBeGreaterThanOrEqual(7);
    canal.dispose();
    expect(gone()).toBe(all);
  });
});
