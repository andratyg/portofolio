/** The concrete irrigation canal beside the paddies and its feeder from the waterfall: walls, weirs, gate house, and flowing water. */
import * as THREE from 'three';
import {
  CANAL,
  CANAL_OUTER,
  CANAL_REACHES,
  FEEDER_CANAL_POINTS,
  FEEDER_HALF,
  FEEDER_WALL,
  canalReachAt,
} from './canal-map';
import { makeMatte } from './terrace-world';
import {
  FALLING,
  Sheet,
  makeNoiseTexture,
  makeSculptedSurfaceMaterial,
  makeWaterMaterial,
  noise2,
  paintTexture,
  placeAt,
  waterAt,
  type SheetPoint,
} from './water-parts';

const { clamp, lerp, smoothstep } = THREE.MathUtils;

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

/** Old poured concrete: sharp formwork seams, seepage stains, rust, and dark wet moss along the waterline. */
function paintConcrete(ctx: CanvasRenderingContext2D, rand: () => number) {
  ctx.fillStyle = '#aba79a';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5600; i++) {
    const v = 122 + rand() * 96;
    ctx.fillStyle = `rgba(${v},${v - 4},${v - 15},0.17)`;
    ctx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 5, 1 + rand() * 3);
  }
  // Horizontal formwork board impressions
  for (let y = 44; y < 480; y += 64) {
    ctx.fillStyle = 'rgba(54,52,44,0.22)';
    ctx.fillRect(0, y, 512, 2);
    ctx.fillStyle = 'rgba(218,214,202,0.16)';
    ctx.fillRect(0, y + 2, 512, 1.5);
  }
  // Vertical pour seams with bevel edge
  for (const sx of [128, 256, 384]) {
    ctx.fillStyle = 'rgba(48,46,40,0.48)';
    ctx.fillRect(sx - 1, 0, 3, 512);
    ctx.fillStyle = 'rgba(220,216,206,0.22)';
    ctx.fillRect(sx + 2, 0, 2, 512);
  }
  for (let i = 0; i < 32; i++) {
    const x = rand() * 512;
    const width = 18 + rand() * 84;
    const height = 100 + rand() * 340;
    const stain = ctx.createLinearGradient(0, 0, 0, height);
    stain.addColorStop(0, `rgba(46,44,38,${0.08 + rand() * 0.24})`);
    stain.addColorStop(0.55, `rgba(54,52,44,${0.04 + rand() * 0.1})`);
    stain.addColorStop(1, 'rgba(52,50,44,0)');
    ctx.fillStyle = stain;
    ctx.fillRect(x, 0, width, height);
  }
  for (let i = 0; i < 28; i++) {
    const x = rand() * 512;
    const y = 210 + rand() * 270;
    const radius = 12 + rand() * 38;
    const rust = ctx.createRadialGradient(x, y, 1, x, y, radius);
    rust.addColorStop(0, 'rgba(132,76,40,0.46)');
    rust.addColorStop(1, 'rgba(132,76,40,0)');
    ctx.fillStyle = rust;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  const algae = ctx.createLinearGradient(0, 310, 0, 512);
  algae.addColorStop(0, 'rgba(48,62,30,0)');
  algae.addColorStop(0.45, 'rgba(44,58,28,0.42)');
  algae.addColorStop(1, 'rgba(34,46,22,0.78)');
  ctx.fillStyle = algae;
  ctx.fillRect(0, 310, 512, 202);
  for (let i = 0; i < 420; i++) {
    const y = 328 + rand() * 180;
    const g = 52 + rand() * 34;
    ctx.fillStyle = `rgba(${g - 14},${g + 12},${g - 26},0.28)`;
    ctx.fillRect(rand() * 512, y, 2 + rand() * 7, 2 + rand() * 4);
  }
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

/** Roof frame, sluice rails & wheel, openings, and stranded stones with leaves and moss: painted, without a texture. */
function buildFittings(): THREE.BufferGeometry {
  const sheet = new Sheet();
  const { z, y, depth } = GATE_HOUSE;
  const front = z + depth / 2;
  sheet.add(new THREE.CircleGeometry(0.44, 20), '#15140f', placeAt(CANAL.x, -1.86, CANAL.start - 0.006, [0, Math.PI, 0]));
  sheet.add(new THREE.PlaneGeometry(CANAL.half * 2, 0.95), '#14130f', placeAt(CANAL.x, y + 0.1, front + 0.006));
  sheet.add(new THREE.PlaneGeometry(0.62, 0.46), '#23241f', placeAt(CANAL.x + 0.82, y + 1.35, front + 0.008));
  // Iron sluice guide rails, gate leaf, threaded lift stem and wheel shaft
  for (const side of [-1, 1]) {
    sheet.add(new THREE.BoxGeometry(0.08, 1.36, 0.09), '#363a38', placeAt(CANAL.x + side * (CANAL.half + 0.02), y + 0.56, front + 0.04));
  }
  sheet.add(new THREE.BoxGeometry(CANAL.half * 1.92, 0.34, 0.05), '#354840', placeAt(CANAL.x, y + 0.3, front + 0.04));
  sheet.add(new THREE.BoxGeometry(1.7, 0.1, 0.12), '#3d5a4a', placeAt(CANAL.x, y + 0.62, front + 0.07));
  sheet.add(new THREE.CylinderGeometry(0.032, 0.032, 1.02, 6), '#525654', placeAt(CANAL.x, y + 0.86, front + 0.07));
  sheet.add(new THREE.BoxGeometry(0.32, 0.11, 0.12), '#464d4a', placeAt(CANAL.x, y + 1.36, front + 0.06));
  sheet.add(new THREE.TorusGeometry(0.2, 0.03, 6, 14), '#a8412f', placeAt(CANAL.x - 0.95, y + 1.1, front + 0.09));
  sheet.add(new THREE.BoxGeometry(0.36, 0.035, 0.035), '#8c3526', placeAt(CANAL.x - 0.95, y + 1.1, front + 0.09));
  sheet.add(new THREE.BoxGeometry(0.035, 0.36, 0.035), '#8c3526', placeAt(CANAL.x - 0.95, y + 1.1, front + 0.09));
  sheet.add(new THREE.BoxGeometry(0.07, 0.07, 0.14), '#454845', placeAt(CANAL.x - 0.95, y + 1.1, front + 0.04));
  // Corrugated iron roof with ridge cap and purlin eave beams
  sheet.add(new THREE.BoxGeometry(0.16, 0.06, 2.94), '#747773', placeAt(CANAL.x, y + 2.81, z));
  for (const side of [-1, 1]) {
    sheet.add(new THREE.BoxGeometry(0.08, 0.09, 2.92), '#524231', placeAt(CANAL.x + side * 1.48, y + 1.88, z));
    const iron = new THREE.PlaneGeometry(1.86, 2.9, 1, 34);
    const { position } = iron.attributes;
    for (let i = 0; i < position.count; i++) position.setZ(i, Math.sin(position.getY(i) * 24) * 0.028);
    const lie = placeAt(CANAL.x + side * 0.83, y + 2.36, z, [-Math.PI / 2, 0, 0]);
    sheet.add(iron, '#8d8f8c', lie.multiply(new THREE.Matrix4().makeRotationY(side * 0.52)));
  }
  STRANDED.forEach(([at, across, size], i) => {
    const { water } = canalReachAt(at);
    sheet.add(new THREE.SphereGeometry(0.2, 6, 4), '#6d675a', placeAt(CANAL.x + across, water - 0.02, at, [0, i, 0], [size * 1.3, size * 0.7, size]));
    // Wet green moss patch perched on top of the stone, well inside CANAL.half
    const mossShift = across > 0 ? -0.07 * size : 0.07 * size;
    sheet.add(
      new THREE.SphereGeometry(0.085, 5, 3),
      '#47632d',
      placeAt(CANAL.x + across + mossShift, water + 0.06 * size, at + 0.04, [0.2, i * 0.9, 0.1], [size * 1.15, size * 0.55, size * 0.9]),
    );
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
      const baseFoam = n === 0 ? 0.82 * (1 - smoothstep(down, 0, 2.1)) : 0.7 * (1 - smoothstep(down, 0.2, 2.2));
      return [-1, 0, 1].map((s) => ({
        x: CANAL.x + s * CANAL.half,
        y: reach.water,
        z,
        u: s * 0.4,
        v: z * 0.42,
        c: waterAt(n === 0 && s !== 0 ? baseFoam * 0.78 : baseFoam, 1, 0),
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
  const wallsMat = makeSculptedSurfaceMaterial(
    { map: concrete, vertexColors: true },
    { wetLevel: -2.35, wetBand: 1.2, wetSheen: 0.34, bumpStrength: 0.24, bumpScale: 0.45, horizon },
  );
  const skyColor = wallsMat.userData.skyColor as THREE.Color;
  const water = makeWaterMaterial({ deep: '#4d3826', horizon, noise, time, shine: 0.28, waves: 0.9 });

  const parts = [
    new THREE.Mesh(buildConcrete(), wallsMat),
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
      skyColor.copy(mood.horizon);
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

interface FeederStation {
  x: number;
  z: number;
  waterY: number;
  arc: number;
  lx: number;
  lz: number;
  wallTop: number;
}

function sampleFeederStations(): FeederStation[] {
  const segDirs = FEEDER_CANAL_POINTS.slice(0, -1).map((a, i) => {
    const b = FEEDER_CANAL_POINTS[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    return { tx: (b.x - a.x) / len, tz: (b.z - a.z) / len, len };
  });
  const cornerLeft = (idx: number): [number, number] => {
    if (idx === 0) return [segDirs[0].tz, -segDirs[0].tx];
    if (idx === FEEDER_CANAL_POINTS.length - 1) {
      const last = segDirs[segDirs.length - 1];
      return [last.tz, -last.tx];
    }
    const a = segDirs[idx - 1];
    const b = segDirs[idx];
    const lx = a.tz + b.tz;
    const lz = -(a.tx + b.tx);
    const mag = Math.hypot(lx, lz) || 1;
    const nx = lx / mag;
    const nz = lz / mag;
    const scale = Math.min(1 / Math.max(nx * a.tz - nz * a.tx, 0.68), 1.38);
    return [nx * scale, nz * scale];
  };

  const stations: FeederStation[] = [];
  let arc = 0;
  for (let i = 0; i < segDirs.length; i++) {
    const a = FEEDER_CANAL_POINTS[i];
    const b = FEEDER_CANAL_POINTS[i + 1];
    const { tx, tz, len } = segDirs[i];
    const steps = Math.max(2, Math.ceil(len / 2.2));
    const [laX, laZ] = cornerLeft(i);
    const [lbX, lbZ] = cornerLeft(i + 1);
    const startIdx = i === 0 ? 0 : 1;
    for (let s = startIdx; s <= steps; s++) {
      const u = s / steps;
      const x = lerp(a.x, b.x, u);
      const z = lerp(a.z, b.z, u);
      const waterY = lerp(a.y, b.y, u);
      const [lx, lz] = s === 0 ? [laX, laZ] : s === steps ? [lbX, lbZ] : [tz, -tx];
      // Lower walls under jalan tikus culvert (-43.6, 15.3) and trail bridge (-17.4, 8.2) so road surfaces stay clear
      const nearRoad = Math.hypot(x + 43.6, z - 15.3) < 1.85;
      const nearBridge = Math.hypot(x + 17.4, z - 8.2) < 1.65;
      const clearance = nearRoad || nearBridge ? 0.22 : 0.34;
      stations.push({ x, z, waterY, arc: arc + u * len, lx, lz, wallTop: waterY + clearance });
    }
    arc += len;
  }
  return stations;
}

function buildFeederConcrete(stations: readonly FeederStation[]): THREE.BufferGeometry {
  const sheet = new Sheet();
  const outer = FEEDER_HALF + FEEDER_WALL;
  const rows = stations.map(({ x, z, waterY, arc, lx, lz, wallTop }) => {
    const floorY = waterY - 0.34;
    const footY = waterY - 0.56;
    const at = (across: number, y: number, down: number, c: THREE.Color): SheetPoint => ({
      x: x + lx * across,
      y,
      z: z + lz * across,
      u: arc / 3.2,
      v: 1 - down,
      c,
    });
    return [
      at(-outer, footY, 0.98, DAMP),
      at(-outer, wallTop - 0.02, 0.25, FACE),
      at(-(outer - 0.04), wallTop, 0.03, TOP),
      at(-(FEEDER_HALF + 0.02), wallTop, 0.12, TOP),
      at(-FEEDER_HALF, wallTop - 0.03, 0.2, FACE),
      at(-FEEDER_HALF, floorY, 0.98, DAMP),
      at(FEEDER_HALF, floorY, 0.98, DAMP),
      at(FEEDER_HALF, wallTop - 0.03, 0.2, FACE),
      at(FEEDER_HALF + 0.02, wallTop, 0.12, TOP),
      at(outer - 0.04, wallTop, 0.03, TOP),
      at(outer, wallTop - 0.02, 0.25, FACE),
      at(outer, footY, 0.98, DAMP),
    ];
  });
  sheet.skin(rows, false);
  return sheet.toGeometry();
}

function buildFeederWater(stations: readonly FeederStation[]): THREE.BufferGeometry {
  const sheet = new Sheet();
  const totalArc = stations[stations.length - 1].arc || 1;
  const rows = stations.map(({ x, z, waterY, arc, lx, lz }) => {
    const t = arc / totalArc;
    // Foam at the waterfall pool overflow, the steep drop into the culvert, and the entry into the main canal
    const overflowFoam = 0.56 * (1 - smoothstep(t, 0.02, 0.12));
    const cascadeFoam = 0.42 * smoothstep(t, 0.08, 0.16) * (1 - smoothstep(t, 0.24, 0.34));
    const mouthFoam = 0.48 * smoothstep(t, 0.88, 0.98);
    const foam = clamp(Math.max(overflowFoam, cascadeFoam, mouthFoam), 0, 0.85);
    return [-1, 0, 1].map((s): SheetPoint => ({
      x: x + lx * (s * FEEDER_HALF),
      y: waterY,
      z: z + lz * (s * FEEDER_HALF),
      u: s * 0.4,
      v: -arc * 0.42,
      c: waterAt(s === 0 ? foam : foam * 0.72, 0.85, 0),
    }));
  });
  sheet.skin(rows, false);
  return sheet.toGeometry();
}

/** Feeder concrete channel connecting the waterfall pool's eastern overflow to the main canal head. */
export function buildFeederCanal(horizon: THREE.Color): CanalHandle {
  const group = new THREE.Group();
  group.name = 'feeder-canal';
  const flowTime = { value: 0 };
  const noise = makeNoiseTexture();
  const concrete = paintTexture(512, 512, 79, paintConcrete);
  const wallsMat = makeSculptedSurfaceMaterial(
    { map: concrete, vertexColors: true },
    { wetLevel: -1.1, wetBand: 1.5, wetSheen: 0.34, bumpStrength: 0.24, bumpScale: 0.45, horizon },
  );
  const skyColor = wallsMat.userData.skyColor as THREE.Color;
  const water = makeWaterMaterial({ deep: '#4d3826', horizon, noise, time: flowTime, shine: 0.28, waves: 0.9 });
  const stations = sampleFeederStations();

  const parts = [
    new THREE.Mesh(buildFeederConcrete(stations), wallsMat),
    new THREE.Mesh(buildFeederWater(stations), water),
  ];
  parts[0].name = 'feeder-walls';
  parts[0].receiveShadow = true;
  parts[1].name = 'feeder-water';
  parts[1].renderOrder = 6;
  group.add(...parts);

  return {
    group,
    update(elapsed, mood) {
      flowTime.value = elapsed;
      water.color.copy(mood.horizon);
      skyColor.copy(mood.horizon);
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
