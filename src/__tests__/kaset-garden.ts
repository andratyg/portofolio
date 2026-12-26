/** What the tests of the garden share: the garden itself, its ground, and a visitor who walks through it. */
import * as THREE from 'three';
import { vi } from 'vitest';
import { QUALITY } from '@/themes/kaset/quality';
import { buildBogorOutdoorWorld, clampExplorePosition } from '@/themes/kaset/terrace-world';

export const HORIZON = new THREE.Color('#bcd8ea');
/** How high a visitor's eyes are above the ground. */
export const EYES = 2.65;

/** The scene paints its own textures; here the canvas only has to accept the calls. Undo with `vi.unstubAllGlobals()`. */
export function stubCanvas(): THREE.CanvasTexture {
  const pen: object = new Proxy({}, { get: () => () => ({ addColorStop: () => {}, data: [] }), set: () => true });
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => pen }) });
  return new THREE.CanvasTexture({} as HTMLCanvasElement);
}

export function buildGarden(texture: THREE.CanvasTexture, plants: number = QUALITY.full.plants) {
  const white = new THREE.Color('#ffffff');
  const day = { horizon: HORIZON, mistColor: white, mistOpacity: 0.5, lampEmissive: 0.1, sunColor: white };
  const world = buildBogorOutdoorWorld(texture, texture, day, plants);
  world.group.updateMatrixWorld(true);
  return world;
}

/** How high the ground lies as it is drawn: a grid of 192 by 144 squares, each cut in two from corner to corner. */
export function groundOf(world: { group: THREE.Group }): (x: number, z: number) => number {
  let ground: THREE.BufferAttribute | undefined;
  world.group.traverse((part) => {
    if (part instanceof THREE.Mesh && part.geometry.attributes.position.count === 193 * 145) {
      ground = part.geometry.attributes.position;
    }
  });
  if (!ground) throw new Error('The garden has no ground');
  const heights = ground;
  return (x, z) => {
    const [across, down] = [((x + 80) / 160) * 192, ((z + 66) / 120) * 144];
    const [column, row] = [Math.floor(across), Math.floor(down)];
    const [u, v] = [across - column, down - row];
    const corner = (i: number, j: number) => heights.getY((row + j) * 193 + column + i);
    return u + v < 1
      ? corner(0, 0) * (1 - u - v) + corner(1, 0) * u + corner(0, 1) * v
      : corner(1, 1) * (u + v - 1) + corner(0, 1) * (1 - u) + corner(1, 0) * (1 - v);
  };
}

/** Everywhere a mesh has a corner, also of every copy of an instanced one. */
export function corners(mesh: THREE.Mesh): THREE.Vector3[] {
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

const STEP = 0.25;
const DIRECTIONS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
const stepFrom = (from: THREE.Vector3, angle: number) => {
  const next = new THREE.Vector3(from.x + Math.cos(angle) * STEP, 0, from.z + Math.sin(angle) * STEP);
  clampExplorePosition(next);
  return next;
};

let reached: THREE.Vector3[] | undefined;
/** Everywhere one can walk to from the desk, a quarter of a unit apart. */
export function walkedPlaces(): THREE.Vector3[] {
  if (reached) return reached;
  const key = (p: THREE.Vector3) => `${Math.round(p.x * 4)},${Math.round(p.z * 4)}`;
  const start = new THREE.Vector3(5.4, 0, 3.3);
  const seen = new Map([[key(start), start]]);
  const queue = [start];
  for (let from = queue.shift(); from; from = queue.shift()) {
    for (const angle of DIRECTIONS) {
      const next = stepFrom(from, angle);
      // A step that is thrown far away is a jump, not walking
      if (next.distanceTo(from) > 0.6 || seen.has(key(next))) continue;
      seen.set(key(next), next);
      queue.push(next);
    }
  }
  reached = [...seen.values()];
  return reached;
}

/** The places among `spots` from which some step throws the visitor somewhere else. */
export function jumpsFrom(spots: THREE.Vector3[]): string[] {
  return spots.flatMap((from) => DIRECTIONS.map((angle) => stepFrom(from, angle))
    .filter((next) => next.distanceTo(from) > 0.7)
    .map((next) => `${from.x.toFixed(1)}, ${from.z.toFixed(1)} to ${next.x.toFixed(1)}, ${next.z.toFixed(1)}`));
}

/** Leaves within reach of a walker's face, one entry per square metre. */
export function leavesInTheFace(plants: Iterable<THREE.Mesh>, groundAt: (x: number, z: number) => number): string[] {
  const found = new Set<string>();
  for (const plant of plants) {
    for (const { x, y, z } of corners(plant)) {
      const visitor = new THREE.Vector3(x, 0, z);
      clampExplorePosition(visitor);
      const aboveEyes = y - groundAt(visitor.x, visitor.z) - EYES;
      if (Math.hypot(visitor.x - x, visitor.z - z) < 0.7 && Math.abs(aboveEyes) < 0.6) {
        found.add(`${plant.name} at ${Math.round(x)}, ${Math.round(z)}`);
      }
    }
  }
  return [...found];
}

/** Counts how many of the geometries, materials and textures under `group` were let go of, and how many there are. */
export function watchDisposal(group: THREE.Group): { all: number; gone: () => number } {
  const kept = new Set<THREE.EventDispatcher<{ dispose: object }>>();
  group.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    const material = part.material as THREE.Material & { map?: THREE.Texture | null };
    kept.add(part.geometry).add(material);
    if (material.map) kept.add(material.map);
  });
  let gone = 0;
  kept.forEach((thing) => thing.addEventListener('dispose', () => { gone++; }));
  return { all: kept.size, gone: () => gone };
}
