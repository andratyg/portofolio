import * as THREE from 'three';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { CURUG } from '@/themes/kaset/curug-map';
import { QUALITY } from '@/themes/kaset/quality';
import { JALAN_TIKUS_WAYPOINTS } from '@/themes/kaset/terrace-world';
import { FALLS, buildWaterfall } from '@/themes/kaset/waterfall';
import { HORIZON, stubCanvas, watchDisposal } from './kaset-garden';

describe('Waterfall: cliff, falls, pool and plants', () => {
  let texture: THREE.CanvasTexture;
  let curug: ReturnType<typeof buildWaterfall>;
  const part = (name: string, of = curug) => of.group.getObjectByName(`waterfall-${name}`) as THREE.Mesh;

  beforeAll(() => {
    texture = stubCanvas();
    curug = buildWaterfall(texture, HORIZON);
    curug.group.updateMatrixWorld(true);
  });
  afterAll(() => vi.unstubAllGlobals());

  it('falls three times, from behind the edge of the cliff to under the water', () => {
    expect(FALLS.map(({ width }) => width > 2)).toEqual([true, true, false]);
    const { position, color } = part('falls').geometry.attributes;
    FALLS.forEach(({ width, lip }) => {
      const heights = Array.from({ length: position.count }, (_, i) => i)
        .filter((i) => Math.abs(color.getX(i) - width / 4) < 1e-6)
        .map((i) => position.getY(i));
      expect(Math.max(...heights)).toBeGreaterThan(lip);
      expect(Math.min(...heights)).toBeLessThan(CURUG.pool);
    });
  });

  it('is light, and lighter still on weak devices with the same cliff', () => {
    const light = buildWaterfall(texture, HORIZON, QUALITY.light.plants);
    const triangles = (handle: typeof curug) => handle.group.children.reduce((sum, child) => {
      const mesh = child as THREE.Mesh;
      const { index, attributes } = mesh.geometry;
      return sum + ((index ?? attributes.position).count / 3) * (mesh instanceof THREE.InstancedMesh ? mesh.count : 1);
    }, 0);
    expect(curug.group.children.map(({ name }) => name.replace('waterfall-', '')).sort()).toEqual(
      ['cliff', 'falls', 'ferns', 'leaves', 'mist', 'moss', 'path', 'pool', 'stones', 'visitor'],
    );
    expect(triangles(curug)).toBeLessThan(34_000);
    expect(triangles(light)).toBeLessThan(triangles(curug) * 0.8);
    for (const name of ['cliff', 'pool', 'falls']) {
      expect(part(name, light).geometry.index!.count).toBe(part(name).geometry.index!.count);
    }
    expect((part('moss', light) as THREE.InstancedMesh).count).toBe((part('moss') as THREE.InstancedMesh).count);
    light.dispose();
  });

  it('begins the path under the end of the lane, so that no grass shows between them', () => {
    const lane = new THREE.CatmullRomCurve3(JALAN_TIKUS_WAYPOINTS.map(({ x, y, z }) => new THREE.Vector3(x, y, z)));
    const [end, along] = [lane.getPoint(1), lane.getTangent(1)];
    const down = new THREE.Vector3(0, -1, 0);
    for (const across of [-0.94, -0.5, 0, 0.5, 0.94]) {
      // Just before the lane ends, at its last edge, and just after it
      for (const ahead of [-0.3, 0, 0.12]) {
        const from = new THREE.Vector3(end.x + along.x * ahead - along.z * across, 9, end.z + along.z * ahead + along.x * across);
        const [soil] = new THREE.Raycaster(from, down).intersectObject(part('path'));
        const below = end.y + along.y * ahead + 0.045 - soil?.point.y;
        expect(below, `${across} across, ${ahead} ahead`).toBeGreaterThan(ahead < 0 ? 0.01 : -0.05);
        expect(below, `${across} across, ${ahead} ahead`).toBeLessThan(0.12);
      }
    }
  });

  it('flows, stands still for who asked for less motion, and takes the colour of the sky', () => {
    const times = ['pool', 'falls'].map((name) => {
      const shader = { uniforms: {} as Record<string, { value: number }>, vertexShader: '', fragmentShader: '' };
      (part(name).material as THREE.Material).onBeforeCompile(shader as never, null as never);
      return shader.uniforms.uTime;
    });
    curug.update(4, { horizon: HORIZON });
    expect(times.map(({ value }) => value)).toEqual([4, 4]);
    curug.update(0, { horizon: new THREE.Color('#ff0000') });
    expect(times.map(({ value }) => value)).toEqual([0, 0]);
    expect((part('pool').material as THREE.MeshBasicMaterial).color.getHexString()).toBe('ff0000');
    const mist = (part('mist').material as THREE.MeshBasicMaterial).color;
    expect(mist.r).toBeGreaterThan(mist.b);
  });

  it('draws what can be seen through after everything solid', () => {
    const order = (name: string) => part(name).renderOrder;
    expect(Math.max(...['cliff', 'moss', 'stones', 'path', 'ferns', 'leaves', 'visitor'].map(order))).toBeLessThan(order('pool'));
    expect(order('pool')).toBeLessThan(order('falls'));
    expect(order('falls')).toBeLessThan(order('mist'));
  });

  it('lets go of everything it made, but not of the ground texture it borrowed', () => {
    const { all, gone } = watchDisposal(curug.group);
    curug.dispose();
    // The path wears the texture of the hillside, which belongs to the garden
    expect(gone()).toBe(all - 1);
  });
});
