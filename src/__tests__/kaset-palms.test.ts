import * as THREE from 'three';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { cafeCeilingY } from '@/themes/kaset/cafe-building';
import {
  COCONUT_PALMS,
  buildBogorOutdoorWorld,
  sampleGroundHeight,
  sampleTerrainY,
} from '@/themes/kaset/terrace-world';

/** The palm inside the café stands in a corner: glass on one side, the back wall on the other. */
const POT = { x: 11.55, z: 11.95 };
const WALLS = { x: 12.5, z: 12.95 };
/** What the roof covers: this far to both sides, and from front to back. */
const ROOF = { x: 14.5, front: 4.4, back: 14.3 };

/** How far a plant reaches in each of eight directions. */
function reachPerSide(leaves: THREE.Vector3[], middle: { x: number; z: number }): number[] {
  const reach = Array<number>(8).fill(0);
  for (const { x, z } of leaves) {
    const turn = (Math.atan2(x - middle.x, z - middle.z) / (Math.PI * 2) + 1) % 1;
    const side = Math.floor(turn * reach.length);
    reach[side] = Math.max(reach[side], Math.hypot(x - middle.x, z - middle.z));
  }
  return reach;
}

describe('Palms', () => {
  const crowns = COCONUT_PALMS.map(({ x, z, height, lean, paddy }) => ({
    x: x + lean[0],
    y: (paddy ?? sampleTerrainY(x, z) - 0.1) + height,
    z: z + lean[1],
    leaves: [] as THREE.Vector3[],
  }));
  const potted: THREE.Vector3[] = [];
  const [feet, tops]: THREE.Vector3[][] = [[], []];
  let world: ReturnType<typeof buildBogorOutdoorWorld>;

  beforeAll(() => {
    // The scene paints its own textures; here the canvas only has to accept the calls
    const pen: object = new Proxy({}, { get: () => () => ({ addColorStop: () => {}, data: [] }), set: () => true });
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => pen }) });
    const texture = new THREE.CanvasTexture({} as HTMLCanvasElement);
    const white = new THREE.Color('#ffffff');
    const day = { horizon: white, mistColor: white, mistOpacity: 0.5, lampEmissive: 0.1, sunColor: white };
    world = buildBogorOutdoorWorld(texture, texture, day);
    world.group.updateMatrixWorld(true);

    world.group.traverse((plant) => {
      if (!(plant instanceof THREE.Mesh) || plant instanceof THREE.InstancedMesh) return;
      const { side, vertexColors, name } = plant.material as THREE.Material;
      const isTrunk = name === 'palm trunk';
      if (!isTrunk && (side !== THREE.DoubleSide || !vertexColors)) return;
      const { position, uv } = plant.geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        const spot = new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(plant.matrixWorld);
        if (isTrunk) {
          if (uv.getY(i) === 0) feet.push(spot);
          if (uv.getY(i) === 1) tops.push(spot);
          continue;
        }
        const away = ({ x, z }: { x: number; z: number }) => Math.hypot(spot.x - x, spot.z - z);
        if (away(POT) < 2.5) potted.push(spot);
        const crown = crowns.reduce((nearest, other) => (away(other) < away(nearest) ? other : nearest));
        // Bananas grow below some of them
        if (away(crown) < 4.5 && spot.y > crown.y - 2.4) crown.leaves.push(spot);
      }
    });
  });
  afterAll(() => {
    world.dispose();
    vi.unstubAllGlobals();
  });

  it('stand in the ground with all of their foot, and carry their crown', () => {
    COCONUT_PALMS.forEach((palm, i) => {
      const foot = feet.filter(({ x, z }) => Math.hypot(x - palm.x, z - palm.z) < 0.6);
      expect(foot.length, `${palm.x}, ${palm.z}`).toBeGreaterThan(7);
      const above = foot.map(({ x, y, z }) => y - (palm.paddy ?? sampleTerrainY(x, z)));
      expect(Math.max(...above), `${palm.x}, ${palm.z}`).toBeLessThan(0);
      const { x, y, z } = crowns[i];
      const gap = Math.min(...tops.map((top) => Math.hypot(top.x - x, top.y - y, top.z - z)));
      expect(gap, `${palm.x}, ${palm.z}`).toBeLessThan(0.3);
    });
  });

  it('spread their leaves to every side', () => {
    for (const crown of crowns) {
      const reach = reachPerSide(crown.leaves, crown);
      expect(Math.min(...reach), `${crown.x}, ${crown.z}`).toBeGreaterThan(Math.max(...reach) * 0.6);
    }
  });

  it('let their oldest leaves hang down along the trunk', () => {
    for (const crown of crowns) {
      const lowest = Math.min(...crown.leaves.map(({ y }) => y)) - crown.y;
      expect(lowest, `${crown.x}, ${crown.z}`).toBeLessThan(-2);
    }
  });

  it('keep their leaves out of the roof of the café', () => {
    const floor = sampleGroundHeight(0, 8);
    const inTheRoof = crowns.flatMap(({ leaves }) =>
      leaves.filter(
        ({ x, y, z }) =>
          Math.abs(x) < ROOF.x && z > ROOF.front && z < ROOF.back && y - floor < cafeCeilingY(x) + 0.3,
      ),
    );
    expect(inTheRoof.map(({ x, z }) => `${Math.round(x)}, ${Math.round(z)}`)).toEqual([]);
  });

  it('fill the corner of the café without growing through its walls', () => {
    const reach = reachPerSide(potted, POT);
    expect(Math.min(...reach)).toBeGreaterThan(Math.max(...reach) * 0.6);
    expect(Math.max(...potted.map(({ x }) => x))).toBeLessThan(WALLS.x);
    expect(Math.max(...potted.map(({ z }) => z))).toBeLessThan(WALLS.z);
  });
});
