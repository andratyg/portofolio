import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { QUALITY, makeResolutionGovernor, pickPixelRatio, pickQuality } from '@/themes/kaset/quality';
import {
  makeLampPool,
  makeSharedPaint,
  mergeStaticMeshes,
  sliceAcross,
  splitInstancesByArea,
} from '@/themes/kaset/scene-optimize';

describe('pickQuality', () => {
  it('gives phones, tablets and small laptops the light scene', () => {
    expect(pickQuality({ touch: true, memory: 8, cores: 8 })).toBe('light');
    expect(pickQuality({ touch: false, memory: 4, cores: 8 })).toBe('light');
    expect(pickQuality({ touch: false, memory: 8, cores: 4 })).toBe('light');
  });

  it('gives other computers the full scene, also when the browser tells nothing', () => {
    expect(pickQuality({ touch: false, memory: 8, cores: 12 })).toBe('full');
    expect(pickQuality({ touch: false })).toBe('full');
  });
});

describe('pickPixelRatio', () => {
  it('never draws more pixels than the screen has', () => {
    expect(pickPixelRatio('full', 1366, 768, 1)).toBe(1);
    expect(pickPixelRatio('light', 390, 844, 1)).toBe(1);
  });

  it('stays within the limits of the quality level', () => {
    expect(pickPixelRatio('full', 1920, 1080, 2)).toBe(QUALITY.full.maxPixelRatio);
    expect(pickPixelRatio('light', 390, 844, 3)).toBe(QUALITY.light.maxPixelRatio);
    const tablet = pickPixelRatio('light', 1024, 1366, 2);
    expect(1024 * 1366 * tablet ** 2).toBeCloseTo(QUALITY.light.maxPixels, 0);
  });
});

describe('makeResolutionGovernor', () => {
  /** Feeds frames until the scale changes, and says how many times it did. */
  const run = (governor: ReturnType<typeof makeResolutionGovernor>, ms: () => number, frames = 600) => {
    let changes = 0;
    for (let i = 0; i < frames; i++) if (governor.sample(ms())) changes++;
    return changes;
  };

  it('leaves a scene that keeps up alone', () => {
    const governor = makeResolutionGovernor();
    expect(run(governor, () => 16.7)).toBe(0);
    expect(governor.scale).toBe(1);
  });

  it('goes down while every step makes the scene faster', () => {
    const governor = makeResolutionGovernor();
    run(governor, () => 40 * governor.scale ** 2);
    expect(governor.scale).toBe(0.7);
  });

  it('goes back and stops when a lower resolution does not help', () => {
    const governor = makeResolutionGovernor();
    expect(run(governor, () => 40)).toBe(2);
    expect(governor.scale).toBe(1);
  });

  it('does not count a pause, such as a tab in the background, as a slow frame', () => {
    const governor = makeResolutionGovernor();
    expect(run(governor, () => 4000)).toBe(0);
  });
});

const box = (material: THREE.Material, x: number, z = 0) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
  mesh.position.set(x, 0, z);
  return mesh;
};

const triangles = (root: THREE.Object3D) => {
  let count = 0;
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const perCopy = (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
    count += perCopy * (o instanceof THREE.InstancedMesh ? o.count : 1);
  });
  return count;
};

describe('mergeStaticMeshes', () => {
  it('joins meshes that share a material without moving or losing anything', () => {
    const root = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial();
    const shelf = new THREE.Group();
    shelf.position.set(2, 3, 0);
    shelf.add(box(wood, 1));
    root.add(box(wood, 0), shelf);
    const before = { triangles: triangles(root), bounds: new THREE.Box3().setFromObject(root) };

    const merged = mergeStaticMeshes(root);

    expect(merged).toHaveLength(1);
    expect(triangles(root)).toBe(before.triangles);
    expect(new THREE.Box3().setFromObject(root).equals(before.bounds)).toBe(true);
  });

  it('leaves moving and see-through objects as they are', () => {
    const root = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial();
    const glass = new THREE.MeshStandardMaterial({ transparent: true });
    const moving = box(wood, 0);
    const pane = box(glass, 1);
    root.add(moving, pane, box(wood, 2), box(wood, 3));

    expect(mergeStaticMeshes(root, new Set([moving]))).toHaveLength(1);
    expect(moving.parent).toBe(root);
    expect(pane.parent).toBe(root);
  });

  it('keeps far apart areas separate, so the one behind the camera can be skipped', () => {
    const root = new THREE.Group();
    const leaf = new THREE.MeshStandardMaterial();
    for (const x of [0, 1, 60, 61]) {
      const tree = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), leaf);
      tree.position.x = x;
      root.add(tree);
    }
    expect(mergeStaticMeshes(root, new Set(), 16)).toHaveLength(2);
  });

  it('does not spend a draw call on a few boxes far away', () => {
    const root = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial();
    root.add(box(wood, 0), box(wood, 1), box(wood, 60), box(wood, 61));
    const before = triangles(root);
    expect(mergeStaticMeshes(root, new Set(), 16)).toHaveLength(1);
    expect(triangles(root)).toBe(before);
  });

  it('draws plain paints together and keeps the look of each', () => {
    const root = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: '#c4ccd4', roughness: 0.25, metalness: 0.82 });
    const clay = new THREE.MeshStandardMaterial({ color: '#b56343', roughness: 0.88, metalness: 0.02 });
    root.add(box(steel, 0), box(clay, 5));

    const merged = mergeStaticMeshes(root);

    expect(merged).toHaveLength(1);
    const { position, color, finish } = merged[0].geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const own = position.getX(i) < 2 ? steel : clay;
      expect([color.getX(i), color.getY(i), color.getZ(i)]).toEqual(own.color.toArray().map(Math.fround));
      expect([finish.getX(i), finish.getY(i)]).toEqual([own.roughness, own.metalness].map(Math.fround));
    }
  });

  it('leaves out what is more than a plain paint', () => {
    const root = new THREE.Group();
    const plain = new THREE.MeshStandardMaterial();
    const printed = new THREE.MeshStandardMaterial({ map: new THREE.Texture() });
    const glowing = new THREE.MeshStandardMaterial({ emissive: '#ffaa3d' });
    const swaying = new THREE.MeshStandardMaterial();
    swaying.onBeforeCompile = () => {};
    const others = [printed, glowing, swaying];
    root.add(box(plain, 0), ...others.map((material, i) => box(material, i + 1)));

    const merged = mergeStaticMeshes(root);
    const materials = merged.map((mesh) => mesh.material);

    expect(materials).toHaveLength(4);
    for (const material of others) expect(materials).toContain(material);
    // three.js draws the lowest first
    const [first] = [...merged].sort((a, b) => a.renderOrder - b.renderOrder);
    expect(first.geometry.attributes.finish).toBeDefined();
  });

  it('does not turn a mirrored object inside out', () => {
    const root = new THREE.Group();
    const mirrored = box(new THREE.MeshStandardMaterial(), 0);
    mirrored.scale.x = -1;
    root.add(mirrored);
    const [mesh] = mergeStaticMeshes(root);

    const { position, normal } = mesh.geometry.attributes;
    const index = mesh.geometry.index!;
    const [a, b, c, n] = Array.from({ length: 4 }, () => new THREE.Vector3());
    for (let i = 0; i < index.count; i += 3) {
      a.fromBufferAttribute(position, index.getX(i));
      b.fromBufferAttribute(position, index.getX(i + 1));
      c.fromBufferAttribute(position, index.getX(i + 2));
      n.fromBufferAttribute(normal, index.getX(i));
      expect(b.sub(a).cross(c.sub(a)).dot(n)).toBeGreaterThan(0);
    }
  });
});

describe('splitInstancesByArea', () => {
  it('keeps every plant in its place', () => {
    const root = new THREE.Group();
    const forest = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial(), 40);
    for (let i = 0; i < 40; i++) forest.setMatrixAt(i, new THREE.Matrix4().makeTranslation(i * 5, 0, 0));
    root.add(forest);

    splitInstancesByArea(root, 32);

    const spots = root.children.flatMap((part) => {
      const { count, instanceMatrix } = part as THREE.InstancedMesh;
      return Array.from({ length: count }, (_, i) => instanceMatrix.array[i * 16 + 12]);
    });
    expect(root.children.length).toBeGreaterThan(1);
    expect(spots.sort((a, b) => a - b)).toEqual(Array.from({ length: 40 }, (_, i) => i * 5));
  });
});

describe('sliceAcross', () => {
  // As large and as far away as the middle mountain range
  const surface = new THREE.PlaneGeometry(480, 170, 48, 10).rotateX(-Math.PI / 2).translate(0, 0, -154);
  const slices = sliceAcross(surface, 3);

  it('keeps every triangle, once', () => {
    const corners = (geometry: THREE.BufferGeometry) =>
      Array.from({ length: geometry.index!.count / 3 }, (_, i) =>
        [0, 1, 2].map((c) => geometry.index!.getX(i * 3 + c)).join(),
      );
    expect(slices.flatMap(corners).sort()).toEqual(corners(surface).sort());
  });

  it('lets the camera skip what is behind it or far to the side', () => {
    const seen = (yaw: number, geometries: THREE.BufferGeometry[]) => {
      const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 800);
      camera.rotation.y = yaw;
      camera.updateMatrixWorld();
      const view = new THREE.Frustum().setFromProjectionMatrix(
        new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      );
      return geometries.filter((geometry) => view.intersectsSphere(geometry.boundingSphere!)).length;
    };
    surface.computeBoundingSphere();
    expect(seen(Math.PI, [surface])).toBe(1);
    expect(seen(Math.PI, slices)).toBe(0);
    expect(seen(Math.PI / 2, slices)).toBeLessThan(3);
    expect(seen(0, slices)).toBe(3);
  });
});

describe('Standard shader of three.js', () => {
  it('still has every line that the shared paint replaces', () => {
    const { vertexShader, fragmentShader } = THREE.ShaderLib.standard;
    const shader = { vertexShader, fragmentShader, uniforms: {} };
    makeSharedPaint(THREE.FrontSide).onBeforeCompile(shader as never, null as never);

    expect(shader.vertexShader).toContain('attribute vec2 finish;');
    expect(shader.vertexShader).toContain('vFinish = finish;');
    expect(shader.fragmentShader).toContain('varying vec2 vFinish;');
    expect(shader.fragmentShader).toContain('float roughnessFactor = vFinish.x;');
    expect(shader.fragmentShader).toContain('float metalnessFactor = vFinish.y;');
    expect(shader.fragmentShader).not.toMatch(/#include <(roughness|metalness)map_fragment>/);
  });
});

describe('Lambert shader of three.js', () => {
  it('still has the line that makeMatte() adds the sheen and the light through leaves to', () => {
    const { fragmentShader } = THREE.ShaderLib.lambert;
    const steps = ['color_fragment', 'normal_fragment_begin', 'lights_lambert_fragment'].map((name) =>
      fragmentShader.indexOf(`#include <${name}>`),
    );
    expect(Math.min(...steps)).toBeGreaterThan(0);
    expect([...steps].sort((a, b) => a - b)).toEqual(steps);
  });
});

describe('makeLampPool', () => {
  const ROW: Array<[x: number, z: number, strength?: number, reach?: number]> = [0, 10, 20, 30, 40, 50].map((x) => [x, 0]);
  const setUp = (lamps = ROW) => {
    const scene = new THREE.Scene();
    for (const [x, z, strength = 2, reach = 8] of lamps) {
      const lamp = new THREE.PointLight('#ffcc88', strength, reach);
      lamp.position.set(x, 0, z);
      scene.add(lamp);
    }
    const update = makeLampPool(scene, 2);
    const lit = () => scene.children.filter((o): o is THREE.PointLight => o instanceof THREE.PointLight && o.visible);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
    /** Looks along -z, or as many radians to the left of it as `turn` says */
    const stand = (x: number, z = 6, turn = 0) => {
      camera.position.set(x, 0, z);
      camera.rotation.y = turn;
      camera.updateMatrixWorld();
      camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    };
    return { update, lit, camera, stand };
  };

  it('lights the lamps closest to the camera with a fixed number of lights', () => {
    const { update, lit, camera, stand } = setUp();
    stand(0);
    update(camera, 0.016, true);
    expect(lit()).toHaveLength(2);
    expect(lit().map((l) => l.position.x).sort((a, b) => a - b)).toEqual([0, 10]);

    stand(50);
    for (let i = 0; i < 200; i++) update(camera, 0.016, false);
    expect(lit()).toHaveLength(2);
    expect(lit().map((l) => l.position.x).sort((a, b) => a - b)).toEqual([40, 50]);
    expect(lit().every((l) => l.intensity === 2)).toBe(true);
  });

  it('fades a lamp out before its light moves on, instead of jumping', () => {
    const { update, lit, camera, stand } = setUp([[0, 0], [2, 0], [9, 0], [11, 0]]);
    // Wide enough to keep all four in view on the way from the first two to the last two
    camera.fov = 90;
    camera.updateProjectionMatrix();
    stand(0, 14);
    update(camera, 0.016, true);
    stand(11, 14);
    update(camera, 0.016, false);
    expect(lit().map((l) => l.position.x).sort((a, b) => a - b)).toEqual([0, 2]);
    expect(lit().every((l) => l.intensity < 2 && l.intensity > 1.8)).toBe(true);
  });

  it('has the lamps lit already for who turns around', () => {
    const { update, lit, camera, stand } = setUp([[0, 0], [10, 0], [0, 24], [10, 24]]);
    stand(5, 12, Math.PI);
    update(camera, 0.016, true);
    expect(lit().map((l) => l.position.z)).toEqual([24, 24]);

    stand(5, 12);
    update(camera, 0.016, false);
    expect(lit().map((l) => l.position.z)).toEqual([0, 0]);
    expect(lit().every((l) => l.intensity === 2)).toBe(true);
  });

  it('does not let a strong lamp beside the view take a light from the lanterns in it, when there are only two', () => {
    const { update, lit, camera, stand } = setUp([[-3, 10], [3, 10], [22, 0, 40, 22]]);
    stand(0, 20);
    update(camera, 0.016, true);
    expect(lit().map((l) => l.position.x).sort((a, b) => a - b)).toEqual([-3, 3]);

    stand(0, 20, -Math.atan2(22, 20));
    update(camera, 0.016, true);
    expect(lit().map((l) => l.position.x)).toContain(22);
  });

  it('takes the light of a lantern right behind the visitor for what is in view', () => {
    const { update, lit, camera, stand } = setUp([[0, 15], [1.5, 22.5], [0, 0, 14, 22]]);
    stand(0, 20, Math.PI);
    update(camera, 0.016, true);
    expect(lit().map((l) => l.position.z)).toContain(22.5);

    stand(0, 20);
    for (let i = 0; i < 200; i++) update(camera, 0.016, false);
    expect(lit().map((l) => l.position.z).sort((a, b) => a - b)).toEqual([0, 15]);
  });
});
