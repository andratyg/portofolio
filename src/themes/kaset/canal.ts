/** The concrete irrigation canal beside the paddies: walls, weirs, gate house, and the water in it. */
import * as THREE from 'three';
import { CANAL, CANAL_OUTER, CANAL_REACHES, canalReachAt } from './canal-map';
import { makeMatte } from './terrace-world';
import {
  FALLING,
  Sheet,
  makeNoiseTexture,
  makeWaterMaterial,
  noise2,
  paintTexture,
  placeAt,
  waterAt,
  type SheetPoint,
} from './water-parts';

const { lerp, smoothstep } = THREE.MathUtils;

export interface CanalHandle {
  group: THREE.Group;
  /** `elapsed` stays 0 for visitors who asked for less motion. */
  update: (elapsed: number, mood: { horizon: THREE.Color }) => void;
  dispose: () => void;
}

/** At the lower end, over the water. `y` is its floor. */
export const GATE_HOUSE = { z: CANAL.end - 1.3, y: -3.05, width: 2.9, height: 1.95, depth: 2.3 } as const;

/** Stones with dead banana leaves caught on them: where along the canal, how far from its middle, and how big. */
const STRANDED = [
  [2.6, 0.2, 1], [-0.7, -0.3, 0.8], [-3.4, 0.15, 1.2], [-6.3, -0.3, 0.7], [-12.3, 0.25, 1], [-16.4, -0.3, 0.9],
] as const;

const TOP = new THREE.Color('#ffffff');
const FACE = new THREE.Color('#d9d6cc');
const DAMP = new THREE.Color('#8f8a78');

/** Old concrete: stains that run down from the top edge, rust, and algae where the water stood. */
function paintConcrete(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.fillStyle = '#b1ada0';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const v = 130 + rand() * 90;
    ctx.fillStyle = `rgba(${v},${v - 3},${v - 14},0.16)`;
    ctx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 5, 1 + rand() * 3);
  }
  for (let i = 0; i < 26; i++) {
    const x = rand() * 512;
    const width = 26 + rand() * 90;
    const height = 90 + rand() * 330;
    const stain = ctx.createLinearGradient(0, 0, 0, height);
    stain.addColorStop(0, `rgba(52,50,44,${0.05 + rand() * 0.2})`);
    stain.addColorStop(1, 'rgba(52,50,44,0)');
    ctx.fillStyle = stain;
    ctx.fillRect(x, 0, width, height);
  }
  for (let i = 0; i < 26; i++) {
    const x = rand() * 512;
    const y = 250 + rand() * 240;
    const radius = 14 + rand() * 40;
    const rust = ctx.createRadialGradient(x, y, 1, x, y, radius);
    rust.addColorStop(0, 'rgba(128,80,46,0.42)');
    rust.addColorStop(1, 'rgba(128,80,46,0)');
    ctx.fillStyle = rust;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  const algae = ctx.createLinearGradient(0, 330, 0, 512);
  algae.addColorStop(0, 'rgba(62,66,40,0)');
  algae.addColorStop(1, 'rgba(54,56,36,0.62)');
  ctx.fillStyle = algae;
  ctx.fillRect(0, 330, 512, 182);
  // Where two pours meet
  ctx.fillStyle = 'rgba(60,58,50,0.5)';
  ctx.fillRect(254, 0, 3, 512);
}

function addWalls(sheet: Sheet) {
  CANAL_REACHES.forEach((reach, n) => {
    const steps = Math.ceil((reach.from - reach.to) / 1.6);
    for (const side of [-1, 1]) {
      // The wall on the side of the rice stands a little higher
      const top = reach.top + (side > 0 ? 0.16 : 0);
      const rows = Array.from({ length: steps + 1 }, (_, i): SheetPoint[] => {
        const z = lerp(reach.from, reach.to, i / steps) - (i === steps ? 0.18 : 0);
        const uneven = (noise2(z * 0.7, side * 5 + n) - 0.5) * 0.05;
        const at = (across: number, y: number, down: number, c: THREE.Color) => ({
          x: CANAL.x + side * across, y, z, u: z / 3.2, v: 1 - down, c,
        });
        return [
          at(CANAL_OUTER, reach.floor - 0.3, 0.98, DAMP),
          at(CANAL_OUTER + uneven, top - 0.02, 0.25, FACE),
          at(CANAL_OUTER - 0.04 + uneven, top, 0.03, TOP),
          at(CANAL.half + 0.03, top, 0.12, TOP),
          at(CANAL.half, top - 0.03, 0.2, FACE),
          at(CANAL.half, reach.floor, 0.98, DAMP),
        ];
      });
      sheet.skin(rows, side < 0);
      // The end that shows above the next, lower wall
      const end = rows[steps].map((point) => sheet.point({ ...point, u: point.x * 0.4, c: FACE }));
      for (let i = 1; i + 1 < end.length; i++) {
        if (side < 0) sheet.triangles(end[0], end[i], end[i + 1]);
        else sheet.triangles(end[0], end[i + 1], end[i]);
      }
    }
  });
}

function buildConcrete(): THREE.BufferGeometry {
  const sheet = new Sheet();
  addWalls(sheet);
  // The weirs the water falls over
  CANAL_REACHES.slice(1).forEach((lower, i) => {
    const crest = CANAL_REACHES[i].water - 0.05;
    sheet.block(CANAL.x, (crest + lower.floor) / 2, lower.from, CANAL.half * 2, crest - lower.floor, 0.3, FACE);
  });
  // The head wall of the pipe it comes from
  sheet.block(CANAL.x, -1.72, CANAL.start + 0.4, CANAL_OUTER * 2 + 0.5, 1.7, 0.8, TOP);

  const { z, y, width, height, depth } = GATE_HOUSE;
  sheet.block(CANAL.x, y + height / 2 - 0.025, z, width, height, depth, TOP);
  sheet.block(CANAL.x, y - 0.75, z, width + 0.4, 1.5, depth + 0.3, DAMP);
  const gable = [-width / 2, width / 2].map((x) =>
    sheet.point({ x: CANAL.x + x, y: y + height - 0.03, z: z + depth / 2 + 0.001, u: x * 0.3, v: 0.8, c: TOP }));
  sheet.triangles(...gable, sheet.point({ x: CANAL.x, y: y + 2.75, z: z + depth / 2 + 0.001, u: 0, v: 0.99, c: TOP }));
  return sheet.toGeometry();
}

/** Roof, openings, the sluice gate and what got stuck in the water: painted, without a texture. */
function buildFittings(): THREE.BufferGeometry {
  const sheet = new Sheet();
  const { z, y, depth } = GATE_HOUSE;
  const front = z + depth / 2;
  sheet.add(new THREE.CircleGeometry(0.44, 20), '#15140f', placeAt(CANAL.x, -1.86, CANAL.start - 0.006, [0, Math.PI, 0]));
  sheet.add(new THREE.PlaneGeometry(CANAL.half * 2, 0.95), '#14130f', placeAt(CANAL.x, y + 0.1, front + 0.006));
  sheet.add(new THREE.PlaneGeometry(0.62, 0.46), '#23241f', placeAt(CANAL.x + 0.82, y + 1.35, front + 0.008));
  sheet.add(new THREE.BoxGeometry(1.7, 0.1, 0.12), '#3d5a4a', placeAt(CANAL.x, y + 0.62, front + 0.07));
  sheet.add(new THREE.TorusGeometry(0.2, 0.03, 6, 14), '#a8412f', placeAt(CANAL.x - 0.95, y + 1.1, front + 0.09));
  for (const side of [-1, 1]) {
    const iron = new THREE.PlaneGeometry(1.86, 2.9, 1, 34);
    const { position } = iron.attributes;
    for (let i = 0; i < position.count; i++) position.setZ(i, Math.sin(position.getY(i) * 24) * 0.028);
    const lie = placeAt(CANAL.x + side * 0.83, y + 2.36, z, [-Math.PI / 2, 0, 0]);
    sheet.add(iron, '#8d8f8c', lie.multiply(new THREE.Matrix4().makeRotationY(side * 0.52)));
  }
  STRANDED.forEach(([at, across, size], i) => {
    const { water } = canalReachAt(at);
    sheet.add(new THREE.SphereGeometry(0.2, 6, 4), '#6d675a', placeAt(CANAL.x + across, water - 0.02, at, [0, i, 0], [size * 1.3, size * 0.7, size]));
    ['#5d4a34', '#44341f'].forEach((dead, n) => {
      const leaf = new THREE.PlaneGeometry(0.24, 1, 1, 6);
      const { position } = leaf.attributes;
      for (let k = 0; k < position.count; k++) {
        const along = position.getY(k) * 2;
        position.setX(k, position.getX(k) * (1.05 - along * along));
        position.setZ(k, 0.13 - along * along * 0.17);
      }
      sheet.add(leaf, dead, placeAt(CANAL.x + across, water + 0.03, at, [-Math.PI / 2, 0, i * 1.3 + n * 1.9], [size, size, size]));
    });
  });
  return sheet.toGeometry();
}

function buildWater(): THREE.BufferGeometry {
  const sheet = new Sheet();
  CANAL_REACHES.forEach((reach, n) => {
    const next = CANAL_REACHES[n + 1];
    const steps = Math.ceil((reach.from - reach.to) / 0.8);
    const edge = next ? reach.to - 0.16 : reach.to - 0.4;
    sheet.skin(Array.from({ length: steps + 1 }, (_, i): SheetPoint[] => {
      const z = lerp(reach.from + 0.2, edge, i / steps);
      const down = reach.from - z;
      const foam = n === 0 ? 0.5 * (1 - smoothstep(down, 0, 1.4)) : 0.7 * (1 - smoothstep(down, 0.2, 2.2));
      return [-1, 0, 1].map((s) => ({
        x: CANAL.x + s * CANAL.half, y: reach.water, z, u: s * 0.4, v: z * 0.42, c: waterAt(foam, 1, 0),
      }));
    }), true);
    if (!next) return;
    sheet.skin([0, 0.35, 1].map((t): SheetPoint[] => [-1, 1].map((s) => ({
      x: CANAL.x + s * CANAL.half,
      y: lerp(reach.water, next.water - 0.02, t),
      z: edge - Math.sqrt(t) * 0.24,
      u: s * 0.4,
      v: -t * 0.9,
      c: waterAt(0.56, FALLING, 0),
    }))), true);
  });
  return sheet.toGeometry();
}

export function buildCanal(horizon: THREE.Color): CanalHandle {
  const group = new THREE.Group();
  group.name = 'canal';
  const time = { value: 0 };
  const noise = makeNoiseTexture();
  const concrete = paintTexture(512, 512, 77, paintConcrete);
  const water = makeWaterMaterial({ deep: '#4b3027', horizon, noise, time, shine: 0.24, waves: 0.75 });

  const parts = [
    new THREE.Mesh(buildConcrete(), makeMatte({ map: concrete, vertexColors: true })),
    new THREE.Mesh(buildFittings(), makeMatte({ vertexColors: true, side: THREE.DoubleSide })),
    new THREE.Mesh(buildWater(), water),
  ];
  parts[0].name = 'canal-walls';
  parts[0].receiveShadow = true;
  parts[1].name = 'canal-fittings';
  parts[2].name = 'canal-water';
  parts[2].renderOrder = 6;
  group.add(...parts);

  return {
    group,
    update(elapsed, mood) {
      time.value = elapsed;
      water.color.copy(mood.horizon);
    },
    dispose() {
      parts.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
      noise.dispose();
      concrete.dispose();
    },
  };
}
