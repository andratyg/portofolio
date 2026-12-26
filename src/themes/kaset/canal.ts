/** The concrete irrigation canal beside the paddies and its curved feeder from the waterfall: walls, weirs, culverts, gate house, and flowing water. */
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
const CULVERT_DARK = new THREE.Color('#1a1914');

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

/** Roof frame, sluice rails & wheel, pipe collar, openings, and stranded stones with leaves and moss. */
function buildFittings(): THREE.BufferGeometry {
  const sheet = new Sheet();
  const { z, y, depth } = GATE_HOUSE;
  const front = z + depth / 2;
  // Inlet culvert pipe opening, concrete/iron rim collar, and splash apron into CANAL.start
  sheet.add(new THREE.CircleGeometry(0.44, 18), '#15140f', placeAt(CANAL.x, -1.86, CANAL.start - 0.006, [0, Math.PI, 0]));
  sheet.add(new THREE.TorusGeometry(0.45, 0.045, 4, 12), '#5b5c56', placeAt(CANAL.x, -1.86, CANAL.start - 0.02));
  sheet.add(new THREE.BoxGeometry(1.06, 0.12, 0.24), '#69685e', placeAt(CANAL.x, -2.02, CANAL.start - 0.1));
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
      const baseFoam = n === 0 ? 0.86 * (1 - smoothstep(down, 0, 2.3)) : 0.7 * (1 - smoothstep(down, 0.2, 2.2));
      const mouthLift = n === 0 && z > reach.from - 0.15 ? 0.04 * (1 - smoothstep(reach.from - z, -0.2, 0.15)) : 0;
      return [-1, 0, 1].map((s) => ({
        x: CANAL.x + s * CANAL.half,
        y: reach.water + (s === 0 ? mouthLift : mouthLift * 0.4),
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
  innerHalf: number;
  outerHalf: number;
  wallTop: number;
  roadSpan: number;
  bridgeSpan: number;
}

const FEEDER_CURVE_STEPS = 46;

function sampleFeederStations(): FeederStation[] {
  const curve = new THREE.CatmullRomCurve3(
    FEEDER_CANAL_POINTS.map((p) => new THREE.Vector3(p.x, p.y, p.z)),
    false,
    'centripetal',
    0.45,
  );
  const stations: FeederStation[] = [];
  let arc = 0;
  let prevY = FEEDER_CANAL_POINTS[0].y;
  for (let i = 0; i <= FEEDER_CURVE_STEPS; i++) {
    const u = i / FEEDER_CURVE_STEPS;
    const pt = curve.getPointAt(u);
    const tan = curve.getTangentAt(u);
    const lenXZ = Math.hypot(tan.x, tan.z) || 1;
    const tx = tan.x / lenXZ;
    const tz = tan.z / lenXZ;
    const lx = tz;
    const lz = -tx;
    if (i > 0) arc += Math.hypot(pt.x - stations[i - 1].x, pt.z - stations[i - 1].z);
    const waterY = i === FEEDER_CURVE_STEPS ? FEEDER_CANAL_POINTS[FEEDER_CANAL_POINTS.length - 1].y : Math.min(prevY, pt.y);
    prevY = waterY;

    const roadDist = Math.hypot(pt.x + 43.6, pt.z - 15.3);
    const bridgeDist = Math.hypot(pt.x + 18.2, pt.z - 7.1);
    // Smooth culvert clearance under jalan tikus (-43.6, 15.3) and trail bridge (-18.2, 7.1)
    const roadClear = 1 - smoothstep(roadDist, 1.15, 2.35);
    const bridgeClear = 1 - smoothstep(bridgeDist, 1.15, 2.25);
    const mouthApron = 1 - smoothstep(arc, 0.2, 2.3);
    const wingFlare = Math.max(roadClear, bridgeClear);
    const innerHalf = FEEDER_HALF * (1 + mouthApron * 0.36);
    const outerHalf = innerHalf + FEEDER_WALL + wingFlare * 0.16;
    const wallTop = waterY + lerp(0.34, 0.21, wingFlare) - mouthApron * 0.14;

    stations.push({
      x: pt.x,
      z: pt.z,
      waterY,
      arc,
      lx,
      lz,
      innerHalf,
      outerHalf,
      wallTop,
      roadSpan: roadDist,
      bridgeSpan: bridgeDist,
    });
  }
  return stations;
}

/** Adds sloped culvert headwall collar + dark recessed tunnel faces at a road/bridge crossing inside `feeder-walls`. */
function addCulvertCap(sheet: Sheet, stations: readonly FeederStation[], fromIdx: number, toIdx: number) {
  if (toIdx <= fromIdx) return;
  const span = stations.slice(fromIdx, toIdx + 1);
  const roofRows = span.map(({ x, z, waterY, arc, lx, lz, outerHalf, wallTop }) => {
    const capY = wallTop + 0.02;
    return [-outerHalf, outerHalf].map((across): SheetPoint => ({
      x: x + lx * across,
      y: capY,
      z: z + lz * across,
      u: arc / 3.2,
      v: 0.1,
      c: across < 0 ? FACE : TOP,
    }));
  });
  sheet.skin(roofRows, false);
  // Dark culvert tunnel mouth faces at both ends of the crossing
  for (const [idx, flip] of [[fromIdx, false], [toIdx, true]] as const) {
    const { x, z, waterY, arc, lx, lz, innerHalf, wallTop } = stations[idx];
    const mouth = [waterY - 0.04, wallTop + 0.01].map((y) =>
      [-innerHalf, innerHalf].map((across): SheetPoint => ({
        x: x + lx * across,
        y,
        z: z + lz * across,
        u: arc / 3.2,
        v: 0.6,
        c: CULVERT_DARK,
      })),
    );
    sheet.skin(mouth, flip);
  }
}

function buildFeederConcrete(stations: readonly FeederStation[]): THREE.BufferGeometry {
  const sheet = new Sheet();
  const rows = stations.map(({ x, z, waterY, arc, lx, lz, innerHalf, outerHalf, wallTop }) => {
    const floorY = waterY - 0.34;
    const footY = waterY - 0.58;
    const at = (across: number, y: number, down: number, c: THREE.Color): SheetPoint => ({
      x: x + lx * across,
      y,
      z: z + lz * across,
      u: arc / 3.2,
      v: 1 - down,
      c,
    });
    return [
      at(-outerHalf, footY, 0.98, DAMP),
      at(-outerHalf, wallTop - 0.02, 0.25, FACE),
      at(-(outerHalf - 0.04), wallTop, 0.03, TOP),
      at(-(innerHalf + 0.02), wallTop, 0.12, TOP),
      at(-innerHalf, wallTop - 0.03, 0.2, FACE),
      at(-innerHalf, floorY, 0.98, DAMP),
      at(innerHalf, floorY, 0.98, DAMP),
      at(innerHalf, wallTop - 0.03, 0.2, FACE),
      at(innerHalf + 0.02, wallTop, 0.12, TOP),
      at(outerHalf - 0.04, wallTop, 0.03, TOP),
      at(outerHalf, wallTop - 0.02, 0.25, FACE),
      at(outerHalf, footY, 0.98, DAMP),
    ];
  });
  sheet.skin(rows, false);

  const roadIndices = stations.map((s, i) => (s.roadSpan < 1.35 ? i : -1)).filter((i) => i >= 0);
  if (roadIndices.length >= 2) addCulvertCap(sheet, stations, roadIndices[0], roadIndices[roadIndices.length - 1]);
  const bridgeIndices = stations.map((s, i) => (s.bridgeSpan < 1.3 ? i : -1)).filter((i) => i >= 0);
  if (bridgeIndices.length >= 2) addCulvertCap(sheet, stations, bridgeIndices[0], bridgeIndices[bridgeIndices.length - 1]);

  return sheet.toGeometry();
}

function buildFeederWater(stations: readonly FeederStation[]): THREE.BufferGeometry {
  const sheet = new Sheet();
  const totalArc = stations[stations.length - 1].arc || 1;
  const rows = stations.map(({ x, z, waterY, arc, lx, lz, innerHalf }) => {
    const t = arc / totalArc;
    // Foam at the waterfall pool overflow apron, the steep drop into the culvert, and the entry into CANAL.start
    const overflowFoam = 0.56 * (1 - smoothstep(t, 0.02, 0.12));
    const cascadeFoam = 0.42 * smoothstep(t, 0.08, 0.16) * (1 - smoothstep(t, 0.24, 0.34));
    const mouthFoam = 0.52 * smoothstep(t, 0.88, 0.99);
    const foam = clamp(Math.max(overflowFoam, cascadeFoam, mouthFoam), 0, 0.85);
    return [-1, 0, 1].map((s): SheetPoint => ({
      x: x + lx * (s * innerHalf),
      y: waterY,
      z: z + lz * (s * innerHalf),
      u: s * 0.4,
      v: -arc * 0.42,
      c: waterAt(s === 0 ? foam : foam * 0.72, 0.85, 0),
    }));
  });
  sheet.skin(rows, false);
  return sheet.toGeometry();
}

/** Curved feeder concrete channel connecting the waterfall pool's eastern overflow to the main canal head. */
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
