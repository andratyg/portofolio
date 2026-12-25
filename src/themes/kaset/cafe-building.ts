import * as THREE from 'three';

/**
 * The café's roof, after the Sundanese "julang ngapak": from the front it looks like a bird with
 * its wings spread. Steep in the middle, flatter to both sides, with crossed boards on the ridge.
 * Heights count from the café floor, and the left half mirrors the right.
 */

type Line = ReadonlyArray<readonly [x: number, y: number]>;
type Spot = readonly [x: number, y: number, z: number];

const CROWN: Line = [
  [0, 10.7],
  [3.3, 8.5],
  [7.1, 6.72],
];
const WING: Line = [
  [6.1, 6.4],
  [8.8, 5.6],
  [11.6, 4.98],
  [14.5, 4.55],
];
/** Front and back edge. The crown stays behind the desk chair, whose camera can rise to the height of the roof. */
const CROWN_ENDS = [5.8, 14.3] as const;
const WING_ENDS = [4.4, 14] as const;
const THICKNESS = 0.16;

/** Where the gables start, and the planes they stand in: one over the terrace, one on the back wall. */
const GABLE_FOOT = 6.46;
const GABLES = [6.4, 13.2] as const;
const OUTER_WALL_X = 12.4;

function heightAlong(line: Line, x: number): number {
  const next = Math.max(1, line.findIndex(([at]) => at >= x));
  const [[x0, y0], [x1, y1]] = [line[next - 1], line[next]];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}

/** What hangs over a place in the café, `x` to the side of the middle. */
export function cafeCeilingY(x: number): number {
  const side = Math.min(Math.abs(x), WING[WING.length - 1][0]);
  return heightAlong(side < WING[0][0] ? CROWN : WING, side);
}

/** The back wall: up to the roof at the sides, and a little past the foot of the gable in the middle. */
export function cafeWallShape(): THREE.Shape {
  const slope = WING.filter(([x]) => x < OUTER_WALL_X).reverse();
  const right = [
    [OUTER_WALL_X, 0],
    [OUTER_WALL_X, cafeCeilingY(OUTER_WALL_X)],
    ...slope,
    [WING[0][0], GABLE_FOOT + 0.04],
  ];
  const left = right.map(([x, y]) => [-x, y]).reverse();
  return new THREE.Shape([...right, ...left].map(([x, y]) => new THREE.Vector2(x, y)));
}

/** A sheet bent along `line`, on both halves of the roof. The texture repeats every `tile` units. */
function bendSheet(line: Line, [front, back]: readonly [number, number], lift: number, faceUp: boolean, tile: number) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  for (const side of [1, -1]) {
    const first = positions.length / 3;
    let down = 0;
    line.forEach(([x, y], i) => {
      if (i > 0) down += Math.hypot(x - line[i - 1][0], y - line[i - 1][1]);
      positions.push(side * x, y + lift, front, side * x, y + lift, back);
      uvs.push(front / tile, -down / tile, back / tile, -down / tile);
      if (i === 0) return;
      const at = first + i * 2;
      const corners = [at - 2, at - 1, at, at - 1, at + 1, at];
      index.push(...(side > 0 === faceUp ? corners : corners.reverse()));
    });
  }
  const sheet = new THREE.BufferGeometry();
  sheet.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  sheet.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  sheet.setIndex(index);
  sheet.computeVertexNormals();
  return sheet;
}

/**
 * The paper behind the slats of both gables and in the gap between the roofs, which glows like a
 * lantern after dark. In its picture, the middle of the gable is at the bottom left.
 */
export function makeLanternGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const normals: number[] = [];
  const index: number[] = [];
  const span = CROWN[CROWN.length - 1][0];
  const rise = CROWN[0][1] - GABLE_FOOT;

  const panel = (corners: ReadonlyArray<readonly [...Spot, u: number, v: number]>, facing: Spot, flip: boolean) => {
    const first = positions.length / 3;
    corners.forEach(([x, y, z, u, v]) => {
      positions.push(x, y, z);
      normals.push(...facing);
      uvs.push(u, v);
    });
    const [b, c] = flip ? [2, 1] : [1, 2];
    index.push(first, first + b, first + c, first, first + b + 1, first + c + 1);
  };

  for (const z of GABLES) {
    for (const side of [1, -1]) {
      for (let i = 1; i < CROWN.length; i++) {
        const corners = [
          [CROWN[i - 1][0], GABLE_FOOT],
          [CROWN[i][0], GABLE_FOOT],
          [CROWN[i][0], Math.max(GABLE_FOOT, CROWN[i][1])],
          [CROWN[i - 1][0], CROWN[i - 1][1]],
        ].map(([x, y]) => [side * x, y, z, x / span, (y - GABLE_FOOT) / rise] as const);
        panel(corners, [0, 0, 1], side < 0);
        panel(corners.map(([x, y, , u, v]) => [x, y, z - 0.02, u, v] as const), [0, 0, -1], side > 0);
      }
    }
  }
  const [low, high] = [heightAlong(WING, 6.3) + THICKNESS, heightAlong(CROWN, 6.3)];
  for (const side of [1, -1]) {
    const corners = [
      [GABLES[0], low, 0.75, 0],
      [GABLES[1], low, 0.25, 0],
      [GABLES[1], high, 0.25, 0.16],
      [GABLES[0], high, 0.75, 0.16],
    ].map(([z, y, u, v]) => [side * 6.3, y, z, u, v] as const);
    panel(corners, [side, 0, 0], side > 0);
  }

  const paper = new THREE.BufferGeometry();
  paper.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  paper.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  paper.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  paper.setIndex(index);
  return paper;
}

/** A picture of `size` pixels that repeats in both directions. */
function makeTile(size: number, paint: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) paint(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** River stones set in mortar, for the foot of the walls. */
export function makeRiverStoneTexture(rand: () => number): THREE.CanvasTexture {
  const [size, across] = [256, 7];
  return makeTile(size, (ctx) => {
    const cell = size / across;
    const stones = Array.from({ length: across * across }, (_, i) => ({
      x: ((i % across) + 0.15 + rand() * 0.7) * cell,
      y: (Math.floor(i / across) + 0.15 + rand() * 0.7) * cell,
      tone: 0.78 + rand() * 0.42,
      brown: rand(),
    }));
    const image = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // The two stones closest by: the mortar runs where they are equally far away
        let first = Infinity;
        let second = Infinity;
        let down = 0;
        let stone = stones[0];
        const middle = Math.floor(x / cell);
        const level = Math.floor(y / cell);
        for (let line = level - 1; line <= level + 1; line++) {
          for (let column = middle - 1; column <= middle + 1; column++) {
            const near = stones[((line + across) % across) * across + ((column + across) % across)];
            const dx = x - near.x - Math.floor(column / across) * size;
            const dy = y - near.y - Math.floor(line / across) * size;
            const away = dx * dx + dy * dy;
            if (away < first) {
              second = first;
              first = away;
              down = dy / cell;
              stone = near;
            } else if (away < second) second = away;
          }
        }
        const face = THREE.MathUtils.smoothstep(Math.sqrt(second) - Math.sqrt(first), 1.5, 7);
        const light = stone.tone * (1 - down * 0.35);
        const at = (y * size + x) * 4;
        image.data[at] = THREE.MathUtils.lerp(62, (142 + stone.brown * 20) * light, face);
        image.data[at + 1] = THREE.MathUtils.lerp(56, (137 - stone.brown * 2) * light, face);
        image.data[at + 2] = THREE.MathUtils.lerp(48, (127 - stone.brown * 26) * light, face);
        image.data[at + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  });
}

/** Woven bamboo ("bilik"), over two strips and under two. */
export function makeBambooWeaveTexture(rand: () => number): THREE.CanvasTexture {
  const [size, strip] = [128, 16];
  return makeTile(size, (ctx) => {
    for (let x = 0; x < size; x += strip) {
      for (let y = 0; y < size; y += strip) {
        const level = ((x + y) / strip) % 4 < 2;
        const tone = 0.88 + rand() * 0.2;
        ctx.fillStyle = `rgb(${216 * tone}, ${176 * tone}, ${116 * tone})`;
        ctx.fillRect(x, y, strip, strip);
        ctx.fillStyle = 'rgba(92, 58, 24, 0.5)';
        if (level) ctx.fillRect(x, y + strip - 2, strip, 2);
        else ctx.fillRect(x + strip - 2, y, 2, strip);
        ctx.fillStyle = 'rgba(255, 236, 196, 0.35)';
        if (level) ctx.fillRect(x, y + 3, strip, 2);
        else ctx.fillRect(x + 3, y, 2, strip);
      }
    }
  });
}

/** Rows of wooden shingles, each a little different from the next. */
export function makeShingleTexture(rand: () => number): THREE.CanvasTexture {
  const size = 256;
  return makeTile(size, (ctx) => {
    const row = 32;
    const tones = ['#8c4f34', '#7d432c', '#9a5c3e', '#734032', '#86563a', '#a06a49', '#6f4a36'];
    for (let y = 0; y < size; y += row) {
      const offset = rand() * 24;
      for (let x = -offset; x < size; ) {
        const width = Math.min(18 + rand() * 16, size - x + 1);
        ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
        ctx.fillRect(x, y, width, row);
        // Grain, the edge that throws a shadow, and the shadow of the row above
        ctx.fillStyle = 'rgba(40,18,10,0.16)';
        for (let i = 0; i < 3; i++) ctx.fillRect(x + rand() * width, y, 1, row);
        ctx.fillStyle = 'rgba(255,214,170,0.16)';
        ctx.fillRect(x, y + row - 6, width, 3);
        ctx.fillStyle = 'rgba(28,12,8,0.62)';
        ctx.fillRect(x + width - 1.5, y, 1.5, row);
        x += width;
      }
      const shade = ctx.createLinearGradient(0, y, 0, y + row);
      shade.addColorStop(0, 'rgba(24,10,6,0.6)');
      shade.addColorStop(0.35, 'rgba(24,10,6,0.12)');
      shade.addColorStop(1, 'rgba(24,10,6,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, y, size, row);
      ctx.fillStyle = 'rgba(24,10,6,0.7)';
      ctx.fillRect(0, y + row - 2, size, 2);
    }
  });
}

const UP = new THREE.Vector3(0, 1, 0);

/** The roof with everything that carries it, except the columns. Nothing in it moves. */
export function buildCafeRoof(
  { shingle, ceiling, frame }: { shingle: THREE.Material; ceiling: THREE.Material; frame: THREE.Material },
  own: <T extends THREE.BufferGeometry>(geometry: T) => T,
): THREE.Group {
  const roof = new THREE.Group();
  /** A length of timber. `width` lies in the plane of the gable, unless it runs from front to back. */
  const timber = (from: Spot, to: Spot, width: number, depth: number) => {
    const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const mesh = new THREE.Mesh(own(new THREE.BoxGeometry(width, a.distanceTo(b), depth)), frame);
    mesh.position.lerpVectors(a, b, 0.5);
    mesh.quaternion.setFromUnitVectors(UP, b.sub(a).normalize());
    roof.add(mesh);
  };
  const bothSides = (draw: (side: 1 | -1) => void) => ([1, -1] as const).forEach(draw);

  const sheets: Array<[Line, readonly [number, number]]> = [
    [CROWN, CROWN_ENDS],
    [WING, WING_ENDS],
  ];
  for (const [line, ends] of sheets) {
    roof.add(new THREE.Mesh(own(bendSheet(line, ends, THICKNESS, true, 2.6)), shingle));
    roof.add(new THREE.Mesh(own(bendSheet(line, ends, 0, false, 1.6)), ceiling));

    const [front, back] = ends;
    const rafters = 8;
    bothSides((side) => {
      for (let i = 1; i < line.length; i++) {
        const [[x0, y0], [x1, y1]] = [line[i - 1], line[i]];
        for (let r = 0; r < rafters; r++) {
          const z = THREE.MathUtils.lerp(front + 0.45, back - 0.45, r / (rafters - 1));
          timber([side * x0, y0 - 0.07, z], [side * x1, y1 - 0.07, z], 0.14, 0.1);
        }
        // Boards that close the edge towards the terrace and towards the lane
        for (const z of [front - 0.03, back + 0.03]) {
          timber([side * x0, y0 + 0.05, z], [side * (x1 + 0.04), y1 + 0.04, z], 0.36, 0.1);
        }
      }
      const [x, y] = line[line.length - 1];
      timber([side * (x + 0.03), y + 0.06, front], [side * (x + 0.03), y + 0.06, back], 0.08, 0.24);
    });
  }

  // The boards run on over the ridge and cross there: "capit gunting"
  const [, [x1, y1]] = CROWN;
  const ridge = CROWN[0][1];
  const steepness = (ridge - y1) / x1;
  for (const z of [CROWN_ENDS[0] - 0.06, CROWN_ENDS[1] + 0.06]) {
    bothSides((side) => timber([side * 0.2, ridge + 0.05 - steepness * 0.2, z], [-side * 0.95, ridge + 0.05 + steepness * 0.95, z], 0.26, 0.09));
  }
  timber([0, ridge + 0.17, CROWN_ENDS[0]], [0, ridge + 0.17, CROWN_ENDS[1]], 0.34, 0.12);

  // What the rafters lie on
  timber([0, ridge - 0.3, CROWN_ENDS[0] + 0.2], [0, ridge - 0.3, CROWN_ENDS[1] - 0.2], 0.16, 0.3);
  bothSides((side) => {
    timber([side * 3.3, 8.25, CROWN_ENDS[0] + 0.2], [side * 3.3, 8.25, CROWN_ENDS[1] - 0.2], 0.16, 0.24);
    timber([side * 6.3, 6.22, WING_ENDS[0] + 0.2], [side * 6.3, 6.22, CROWN_ENDS[1] - 0.2], 0.26, 0.3);
    // Stands on the edge of the wing, so that nobody sees the sky between the two roofs
    timber([side * 6.1, 6.46, WING_ENDS[0]], [side * 6.1, 6.46, WING_ENDS[1]], 0.08, 0.3);
    timber([side * 12.6, 4.69, WING_ENDS[0]], [side * 12.6, 4.69, WING_ENDS[1]], 0.26, 0.24);
  });
  for (const z of [GABLES[0], 7.8, 10.5, GABLES[1]]) timber([-6.4, 6.3, z], [6.4, 6.3, z], 0.3, 0.2);
  for (const z of [7.8, 10.5]) {
    timber([0, 6.3, z], [0, ridge - 0.3, z], 0.18, 0.18);
    bothSides((side) => timber([side * 0.1, 6.55, z], [side * 3.2, 8.2, z], 0.13, 0.13));
  }

  // The columns branch out like trees, well above everyone's head
  bothSides((side) => {
    timber([side * 6.4, 4.3, 7.8], [side * 6.3, 6.1, 5.5], 0.15, 0.15);
    timber([side * 6.4, 4.3, 7.8], [side * 6.3, 6.1, 10.1], 0.15, 0.15);
    timber([side * 6.4, 4.5, 7.8], [side * 4.7, 6.2, 7.8], 0.15, 0.15);
    timber([side * 6.4, 4.2, 7.8], [side * 8.2, 5.7, 7.8], 0.15, 0.15);
    timber([side * 12.4, 3.6, 7.8], [side * 10.9, 5.08, 7.8], 0.15, 0.15);
    // And the eaves rest on brackets
    for (const z of [4.95, 7.45, 11.35, 13.1]) timber([side * 12.72, 3.7, z], [side * 13.95, 4.6, z], 0.1, 0.1);
  });

  // A rising sun of slats in each gable, on both sides of the paper, and posts in the gap between the roofs
  const rays = 14;
  const [inner, outer] = [1.15, 2.7];
  for (const z of GABLES) {
    const at = (angle: number, away: number): Spot => [Math.cos(angle) * away, GABLE_FOOT + Math.sin(angle) * away, z];
    for (let i = 0; i <= rays; i++) {
      const angle = Math.PI * (0.05 + (i / rays) * 0.9);
      let reach = inner;
      for (; reach < 7; reach += 0.05) {
        const [x, y] = at(angle, reach);
        if (y > heightAlong(CROWN, Math.min(Math.abs(x), 7)) - 0.05) break;
      }
      timber(at(angle, inner), at(angle, reach), 0.1, 0.2);
    }
    for (const away of [inner, outer]) {
      const bends = 12;
      for (let i = 0; i < bends; i++) {
        timber(at((Math.PI * i) / bends, away), at((Math.PI * (i + 1)) / bends, away), 0.1, 0.22);
      }
    }
  }
  bothSides((side) => {
    for (let z = GABLES[0]; z <= GABLES[1]; z += 1.06) timber([side * 6.34, 6.45, z], [side * 6.34, 7.1, z], 0.1, 0.1);
  });

  return roof;
}
