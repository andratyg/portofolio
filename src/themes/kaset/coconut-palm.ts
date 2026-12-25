import * as THREE from 'three';

/**
 * Palms: the coconuts around the café, and the small one in a pot inside it. A crown is one
 * geometry whose leaves go around the trunk in a spiral, the way they grow: the youngest stands
 * up in the middle, the oldest hangs down below the nuts.
 */

const { lerp, smoothstep } = THREE.MathUtils;

export interface Palm {
  x: number;
  z: number;
  height: number;
  /** Where the trunk ends up, seen from its foot. */
  lean: readonly [x: number, z: number];
  scale: number;
  /** Height of the paddy it stands in, for the ones that don't grow on the hill. */
  paddy?: number;
}

export interface CrownShape {
  leaves: number;
  length: number;
  /** Leaflets on each side of a leaf, and how wide they are for its length. */
  pairs: number;
  leaflet: number;
  /** Angle above the horizon at which the youngest and the oldest leaf leave the trunk. */
  rise: readonly [young: number, old: number];
  /** How far each of them bends down on the way to its tip. */
  bend: readonly [young: number, old: number];
  nuts: number;
}

export const COCONUT_CROWN: CrownShape = {
  leaves: 19,
  length: 2.9,
  pairs: 16,
  leaflet: 0.019,
  rise: [1.45, -0.35],
  bend: [0.6, 1.25],
  nuts: 7,
};
/** Low enough to stay below the eyes of who walks past the pot. */
export const POTTED_CROWN: CrownShape = {
  leaves: 16,
  length: 1.3,
  pairs: 10,
  leaflet: 0.028,
  rise: [1.5, 1.3],
  bend: [0.35, 1],
  nuts: 0,
};

/** Every leaf grows this far around the trunk from the one before it, so none hides another. */
const SPIRAL = 2.4;
const SEGMENTS = 6;
const UP = new THREE.Vector3(0, 1, 0);

const YOUNG = new THREE.Color('#98ba4a');
const GROWN = new THREE.Color('#377a35');
const OLD = new THREE.Color('#83903f');
const DRY = new THREE.Color('#8a6b40');
const STALK = new THREE.Color('#93a052');

export function makePalmCrownGeometry(shape: CrownShape): THREE.BufferGeometry {
  const { leaves, length, pairs, leaflet, rise, bend, nuts } = shape;
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];

  const [ab, ac, normal] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  /** The front faces the sky, which is how the leaf material knows the side in the shade. */
  const triangle = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, paint: THREE.Color) => {
    normal.crossVectors(ab.subVectors(b, a), ac.subVectors(c, a)).normalize();
    const facesSky = normal.y >= 0;
    if (!facesSky) normal.negate();
    for (const corner of facesSky ? [a, b, c] : [a, c, b]) {
      positions.push(...corner.toArray());
      normals.push(...normal.toArray());
      colors.push(...paint.toArray());
    }
  };
  const add = (part: THREE.BufferGeometry, paint: THREE.Color) => {
    const { position, normal: facing } = part.toNonIndexed().attributes;
    positions.push(...position.array);
    normals.push(...facing.array);
    for (let i = 0; i < position.count; i++) colors.push(...paint.toArray());
  };

  const [paint, tint] = [new THREE.Color(), new THREE.Color()];
  for (let i = 0; i < leaves; i++) {
    const age = i / (leaves - 1);
    const turn = i * SPIRAL;
    const out = new THREE.Vector3(Math.sin(turn), 0, Math.cos(turn));
    const side = new THREE.Vector3(out.z, 0, -out.x);
    const size = length * lerp(0.74, 1, smoothstep(age, 0, 0.35)) * (1 + Math.sin(i * 1.7) * 0.07);
    const start = lerp(rise[0], rise[1], age ** 0.85) + Math.sin(i * 2.9) * 0.07;
    const curl = lerp(bend[0], bend[1], age);
    const angle = (t: number) => start - curl * t ** 1.4;
    const ahead = (t: number) => out.clone().multiplyScalar(Math.cos(angle(t))).addScaledVector(UP, Math.sin(angle(t)));
    const above = (t: number) => UP.clone().multiplyScalar(Math.cos(angle(t))).addScaledVector(out, -Math.sin(angle(t)));

    const spine = [new THREE.Vector3(0, -0.1 * length * age, 0).addScaledVector(out, 0.05)];
    for (let s = 0; s < SEGMENTS; s++) {
      spine.push(spine[s].clone().addScaledVector(ahead((s + 0.5) / SEGMENTS), size / SEGMENTS));
    }
    const at = (t: number) => {
      const s = Math.min(SEGMENTS - 1, Math.floor(t * SEGMENTS));
      return spine[s].clone().lerp(spine[s + 1], t * SEGMENTS - s);
    };

    paint.copy(YOUNG).lerp(GROWN, smoothstep(age, 0, 0.3)).lerp(OLD, smoothstep(age, 0.72, 0.95) * 0.7);
    // A coconut keeps a few dead leaves below its nuts
    const isDry = nuts > 0 && i >= leaves - 2;
    if (isDry) paint.copy(DRY);

    // The stalk is folded, so it shows from below as well as from the side
    for (const hand of [-1, 1]) {
      const edge = (s: number) => {
        const width = length * lerp(0.019, 0.004, s / SEGMENTS);
        return spine[s].clone().addScaledVector(side, hand * width).addScaledVector(above(s / SEGMENTS), -width);
      };
      for (let s = 0; s < SEGMENTS; s++) {
        tint.copy(isDry ? DRY : STALK).lerp(paint, s / SEGMENTS);
        triangle(spine[s], edge(s), edge(s + 1), tint);
        triangle(spine[s], edge(s + 1), spine[s + 1], tint);
      }
    }

    for (let p = 0; p < pairs * 2; p++) {
      const hand = p % 2 ? 1 : -1;
      const t = 0.13 + (0.86 * p) / (pairs * 2);
      const splay = lerp(1.2, 0.45, t);
      const reach = size * Math.sin(Math.PI * (0.2 + 0.68 * t));
      const first = side.clone().multiplyScalar(hand * Math.sin(splay));
      first.addScaledVector(ahead(t), Math.cos(splay)).addScaledVector(above(t), 0.3).normalize();
      const then = first.clone().addScaledVector(UP, -lerp(0.35, 1.3, age)).normalize();
      const root = at(t);
      const knee = root.clone().addScaledVector(first, reach * 0.11);
      const tip = knee.clone().addScaledVector(then, reach * 0.15);
      const broad = ahead(t);
      broad.addScaledVector(first, -broad.dot(first)).setLength(length * leaflet * lerp(1, 0.55, t));
      const [left, right] = [knee.clone().sub(broad), knee.clone().add(broad)];
      triangle(root, left, right, tint.copy(paint).multiplyScalar(0.82));
      triangle(left, tip, right, tint.copy(paint).lerp(isDry ? DRY : YOUNG, 0.15));
    }
  }

  if (nuts > 0) {
    // What is left of older leaves, wrapped around the top of the trunk
    add(new THREE.CylinderGeometry(0.17, 0.1, 0.5, 7, 1, true).translate(0, -0.18, 0), tint.set('#7c6a4b'));
    for (let i = 0; i < nuts; i++) {
      const turn = (i % 2) * Math.PI + i * 0.42;
      const nut = new THREE.SphereGeometry(0.115, 6, 4).scale(1, 1.2, 1);
      nut.translate(Math.sin(turn) * 0.25, -0.24 - (i % 3) * 0.12, Math.cos(turn) * 0.25);
      add(nut, tint.set(i % 3 === 2 ? '#c79a45' : '#9bb04a'));
    }
  }

  const crown = new THREE.BufferGeometry();
  crown.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  crown.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  crown.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return crown;
}

/** Slender, thick at the foot, leaning first and then growing up. It starts below the ground, which may slope. */
export function makePalmTrunkGeometry({ height, lean: [leanX, leanZ], scale }: Palm): THREE.BufferGeometry {
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.35, 0),
    new THREE.Vector3(leanX * 0.62, height * 0.4, leanZ * 0.62),
    new THREE.Vector3(leanX, height, leanZ),
  ]);
  const trunk = new THREE.TubeGeometry(path, 14, 1, 8, false);
  const { position, uv } = trunk.attributes;
  const [spot, middle] = [new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < position.count; i++) {
    const up = uv.getX(i);
    const radius = scale * (lerp(0.15, 0.1, up) + 0.12 * (1 - smoothstep(up, 0, 0.12)));
    path.getPointAt(up, middle);
    spot.fromBufferAttribute(position, i).sub(middle).multiplyScalar(radius).add(middle);
    position.setXYZ(i, spot.x, spot.y, spot.z);
    // The rings of the bark go around it
    uv.setXY(i, uv.getY(i), up);
  }
  return trunk;
}
