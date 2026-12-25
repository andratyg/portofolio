import * as THREE from 'three';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { buildCafeRoof, cafeCeilingY, cafeWallShape } from '@/themes/kaset/cafe-building';
import { QUALITY } from '@/themes/kaset/quality';
import { FAR_SLOPE, NEAR_SLOPE, buildRiceValley, traceTerraces } from '@/themes/kaset/rice-valley';
import {
  buildBogorOutdoorWorld,
  clampExplorePosition,
  isOnPaddySlope,
  sampleGroundHeight,
} from '@/themes/kaset/terrace-world';

/** Where the camera of the desk chair stands. It looks away from the café, at the paddies and the mountains. */
const CHAIR = new THREE.Vector3(0.1, 2.15, 5.6);
/** How high a visitor's eyes are above the ground. */
const EYES = 2.65;

/** Everywhere a mesh has a corner, also of every copy of an instanced one. */
function corners(mesh: THREE.Mesh): THREE.Vector3[] {
  const { position } = mesh.geometry.attributes;
  const copies = mesh instanceof THREE.InstancedMesh ? mesh.count : 1;
  const spots: THREE.Vector3[] = [];
  const place = new THREE.Matrix4();
  for (let copy = 0; copy < copies; copy++) {
    if (mesh instanceof THREE.InstancedMesh) mesh.getMatrixAt(copy, place);
    for (let i = 0; i < position.count; i++) {
      spots.push(new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(place).applyMatrix4(mesh.matrixWorld));
    }
  }
  return spots;
}

describe('Café roof', () => {
  const plain = new THREE.MeshBasicMaterial();
  const roof = buildCafeRoof({ shingle: plain, ceiling: plain, frame: plain }, (geometry) => geometry);
  roof.updateMatrixWorld(true);
  const faces = (roof.children as THREE.Mesh[]).flatMap((part) => {
    const flat = new THREE.Mesh(part.geometry.toNonIndexed());
    flat.matrixWorld.copy(part.matrixWorld);
    const spots = corners(flat);
    return Array.from({ length: spots.length / 3 }, (_, i) => new THREE.Box3().setFromPoints(spots.slice(i * 3, i * 3 + 3)));
  });

  it('comes down the same way on both sides, and stays above the glass walls', () => {
    for (let x = 0.5; x <= 14.5; x += 0.5) {
      expect(cafeCeilingY(-x)).toBe(cafeCeilingY(x));
      expect(cafeCeilingY(x), `at ${x}`).toBeLessThan(cafeCeilingY(x - 0.5));
    }
    expect(cafeCeilingY(12.6)).toBeGreaterThan(4.56);
  });

  it('hangs well above the head of who walks below it', () => {
    // Eyes are 2.65 above the floor
    expect(Math.min(...faces.map(({ min }) => min.y))).toBeGreaterThan(3.4);
  });

  it('stays behind the desk chair, so nobody at the desk looks at a roof', () => {
    const aboveDesk = faces.filter(({ min, max }) => min.x < 5.5 && max.x > -5.5);
    expect(aboveDesk.length).toBeGreaterThan(0);
    expect(Math.min(...aboveDesk.map(({ min }) => min.z))).toBeGreaterThan(CHAIR.z);
  });

  it('shows no line of sky between its two parts to who looks across the hall', () => {
    const ray = new THREE.Raycaster();
    const open: string[] = [];
    for (const side of [1, -1]) {
      for (let x = 6; x <= 12; x += 2) {
        for (const z of [6.9, 9.3, 11.9]) {
          const eye = new THREE.Vector3(-side * x, EYES, z);
          for (let y = 6; y <= 7.2; y += 0.01) {
            ray.set(eye, new THREE.Vector3(side * 7.1, y, z).sub(eye).normalize());
            if (!ray.intersectObject(roof).length) open.push(`${side * 7.1}, ${y.toFixed(2)}, ${z} from ${eye.x}`);
          }
        }
      }
    }
    expect(open).toEqual([]);
  });

  it('is not pierced by the back wall', () => {
    const thickness = 0.16;
    for (const { x, y } of cafeWallShape().getPoints()) {
      expect(y, `at ${x}`).toBeLessThan(cafeCeilingY(x) + thickness);
    }
  });
});

describe('Rice terraces below the café', () => {
  const slopes = [NEAR_SLOPE, FAR_SLOPE].map(traceTerraces);
  const mood = { horizon: new THREE.Color('#bcd8ea') };
  const texture = new THREE.CanvasTexture({} as HTMLCanvasElement);
  let valley: ReturnType<typeof buildRiceValley>;
  let valleyOnPhone: ReturnType<typeof buildRiceValley>;
  let world: ReturnType<typeof buildBogorOutdoorWorld>;

  beforeAll(() => {
    // The scene paints its own textures; here the canvas only has to accept the calls
    const pen: object = new Proxy({}, { get: () => () => ({ addColorStop: () => {}, data: [] }), set: () => true });
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => pen }) });
    valley = buildRiceValley(texture, mood.horizon, QUALITY.full.plants);
    valleyOnPhone = buildRiceValley(texture, mood.horizon, QUALITY.light.plants);
    const white = new THREE.Color('#ffffff');
    const day = { ...mood, mistColor: white, mistOpacity: 0.5, lampEmissive: 0.1, sunColor: white };
    world = buildBogorOutdoorWorld(texture, texture, day, QUALITY.full.plants);
    valley.group.updateMatrixWorld(true);
    world.group.updateMatrixWorld(true);
  });
  afterAll(() => {
    valley.dispose();
    valleyOnPhone.dispose();
    world.dispose();
    vi.unstubAllGlobals();
  });

  it('follow each other down the slope without crossing', () => {
    for (const { slope, count, line } of slopes) {
      expect(count).toBeGreaterThanOrEqual(10);
      for (let x = -slope.halfWidth; x <= slope.halfWidth; x += 1.3) {
        for (let k = 1; k < count; k++) expect(line(k, x)).toBeLessThanOrEqual(line(k - 1, x));
      }
    }
  });

  it('lie on top of the ground', () => {
    // The ground is a grid of 192 by 144 squares, each cut in two from corner to corner
    let ground: THREE.BufferAttribute | undefined;
    world.group.traverse((part) => {
      if (part instanceof THREE.Mesh && part.geometry.attributes.position.count === 193 * 145) {
        ground = part.geometry.attributes.position;
      }
    });
    const groundAt = (x: number, z: number) => {
      const [across, down] = [((x + 80) / 160) * 192, ((z + 66) / 120) * 144];
      const [column, row] = [Math.floor(across), Math.floor(down)];
      const [u, v] = [across - column, down - row];
      const corner = (i: number, j: number) => ground!.getY((row + j) * 193 + column + i);
      return u + v < 1
        ? corner(0, 0) * (1 - u - v) + corner(1, 0) * u + corner(0, 1) * v
        : corner(1, 1) * (u + v - 1) + corner(0, 1) * (1 - u) + corner(1, 0) * (1 - v);
    };
    const buried: string[] = [];
    let fields = 0;
    for (let x = -14; x <= 14; x += 0.35) {
      for (let z = -19; z >= -48; z -= 0.35) {
        const field = slopes[0].heightAt(x, z);
        // Along the sides the terraces run into the hill
        if (field === null || !isOnPaddySlope(x + Math.sign(x) * 0.5, z)) continue;
        fields++;
        const above = groundAt(x, z) - field;
        if (above >= 0) buried.push(`${x.toFixed(2)}, ${z.toFixed(2)} by ${above.toFixed(2)}`);
      }
    }
    expect(fields).toBeGreaterThan(4000);
    expect(buried).toEqual([]);
  });

  /** The four corners of everything that is laid out as a sheet: fields, bunds, and the sides of the terraces. */
  const sheet = (mesh: THREE.Mesh) => {
    const spots = corners(mesh);
    return Array.from({ length: spots.length / 4 }, (_, i) => spots.slice(i * 4, i * 4 + 4));
  };

  it('have every field face the sky, also where they run out into the hill', () => {
    const sheets = (valley.group.children as THREE.Mesh[]).filter((part) => part.name === 'land' || part.name === 'water');
    expect(sheets).toHaveLength(4);
    const turned = sheets.flatMap(sheet).filter(([a, b, c, d]) => {
      if (a.y !== b.y || a.y !== c.y) return false;
      const up = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3) =>
        q.clone().sub(p).cross(r.clone().sub(p)).y;
      return Math.min(up(a, b, c), up(a, c, d), up(a, b, d)) < -1e-4;
    });
    expect(turned.map(([a]) => a.toArray().map((v) => +v.toFixed(1)).join(', '))).toEqual([]);
  });

  it('have no side without a field behind it', () => {
    const far = valley.group.children.filter((part) => part.name === 'land')[1] as THREE.Mesh;
    const bare = sheet(far).filter(([a, , c, d]) => {
      const isSide = c.y === d.y && c.y - a.y > 0.4;
      return isSide && Math.max(c.z - FAR_SLOPE.to(c.x), d.z - FAR_SLOPE.to(d.x)) < 0.05;
    });
    expect(bare.map(([a]) => a.toArray().map((v) => +v.toFixed(1)).join(', '))).toEqual([]);
  });

  it('never rise to the eyes of who sits at the desk, where the mountains begin', () => {
    const highest = Math.max(...(valley.group.children as THREE.Mesh[]).flatMap(corners).map(({ y }) => y));
    expect(highest).toBeLessThan(CHAIR.y);
  });

  it('have nothing from the hills growing in them, and nobody walks there', () => {
    const strays: string[] = [];
    world.group.traverse((mesh) => {
      if (!(mesh instanceof THREE.InstancedMesh)) return;
      const place = new THREE.Matrix4();
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, place);
        const { x, z } = new THREE.Vector3().setFromMatrixPosition(place.premultiply(mesh.matrixWorld));
        // The crown of a tree beside the terraces may reach over them
        if (isOnPaddySlope(x + Math.sign(x) * 1.2, z)) strays.push(`${x.toFixed(1)}, ${z.toFixed(1)}`);
      }
    });
    expect(strays).toEqual([]);

    for (const x of [-12, -4, 0, 6, 12]) {
      const visitor = new THREE.Vector3(x, 0, -30);
      clampExplorePosition(visitor);
      expect(isOnPaddySlope(visitor.x, visitor.z)).toBe(false);
    }
  });

  it('share the garden with plants that keep their leaves out of the face of who walks by', () => {
    const inTheFace = new Set<string>();
    let leaves = 0;
    world.group.traverse((plant) => {
      if (!(plant instanceof THREE.Mesh) || plant instanceof THREE.InstancedMesh) return;
      const { side, vertexColors } = plant.material as THREE.Material;
      if (side !== THREE.DoubleSide || !vertexColors) return;
      for (const { x, y, z } of corners(plant)) {
        leaves++;
        const visitor = new THREE.Vector3(x, 0, z);
        clampExplorePosition(visitor);
        const away = Math.hypot(visitor.x - x, visitor.z - z);
        const aboveEyes = y - sampleGroundHeight(visitor.x, visitor.z) - EYES;
        if (away < 0.7 && Math.abs(aboveEyes) < 0.6) inTheFace.add(`${Math.round(x)}, ${Math.round(z)}`);
      }
    });
    expect(leaves).toBeGreaterThan(10_000);
    expect([...inTheFace]).toEqual([]);
  });

  it('keep the same fields on a phone, with less rice in them', () => {
    const [full, light] = [valley, valleyOnPhone].map(({ group }) => group.children as THREE.Mesh[]);
    const rice = (parts: THREE.Mesh[]) =>
      parts.reduce((sum, part) => sum + (part instanceof THREE.InstancedMesh ? part.count : 0), 0);
    expect(rice(light)).toBeLessThan(rice(full) * 0.65);
    full.forEach((part, i) => {
      if (part instanceof THREE.InstancedMesh) return;
      expect(light[i].geometry.attributes.position.array).toEqual(part.geometry.attributes.position.array);
    });
  });

  it('stand still for who asked for less motion', () => {
    const shader = { uniforms: {} as Record<string, { value: number }>, vertexShader: '', fragmentShader: '' };
    const rice = valley.group.children.find((part) => part instanceof THREE.InstancedMesh) as THREE.InstancedMesh;
    (rice.material as THREE.Material).onBeforeCompile(shader as never, null as never);
    valley.update(3, 0.016, mood, false);
    expect(shader.uniforms.uSway.value).toBeGreaterThan(0);
    valley.update(3, 0.016, mood, true);
    expect(shader.uniforms.uSway.value).toBe(0);
  });
});
