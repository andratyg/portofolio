import * as THREE from 'three';

/**
 * Ways to draw the same scene with less work, so the building code can stay readable
 * (one mesh per plank, cup and lantern) without paying for it every frame.
 */

type Part = {
  geometry: THREE.BufferGeometry;
  matrix: THREE.Matrix4;
  start: number;
  count: number;
  /** The paint to carry over to the vertices, when the bucket mixes several. */
  paint: THREE.MeshStandardMaterial | null;
};
type Bucket = {
  /** Same for buckets that only differ in area. */
  look: string;
  material: THREE.Material;
  castShadow: boolean;
  receiveShadow: boolean;
  renderOrder: number;
  parts: Part[];
  sources: Set<THREE.Mesh>;
};

/** Triangles. Areas with fewer than this are drawn together, wherever they are. */
const SMALL_AREA = 600;

const TEXTURE_SLOTS = ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'aoMap'] as const;

const usesUv = (material: THREE.Material) =>
  TEXTURE_SLOTS.some((slot) => Boolean((material as unknown as Record<string, unknown>)[slot]));

const usesColor = (material: THREE.Material) => material.vertexColors;

/** One colour all over: no texture, no glow, nothing to see through and no shader of its own. */
function isPaint(material: THREE.Material): material is THREE.MeshStandardMaterial {
  if (material.type !== 'MeshStandardMaterial' || Object.hasOwn(material, 'onBeforeCompile')) return false;
  const { emissive, flatShading, wireframe } = material as THREE.MeshStandardMaterial;
  return !usesUv(material) && !material.transparent && !flatShading && !wireframe && emissive.getHex() === 0;
}

/**
 * Draws any number of paints at once: colour, roughness and metalness come with each vertex
 * instead of with the material. It looks the same as drawing them one by one.
 */
export function makeSharedPaint(side: THREE.Side): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, side });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 finish;\nvarying vec2 vFinish;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish = finish;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vFinish;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFinish.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.y;');
  };
  return material;
}

function canMerge(mesh: THREE.Mesh, materials: THREE.Material[]): boolean {
  if (mesh.children.length > 0 || mesh instanceof THREE.InstancedMesh || mesh instanceof THREE.SkinnedMesh) return false;
  const { attributes, morphAttributes } = mesh.geometry;
  if (!attributes.position || !attributes.normal || Object.keys(morphAttributes).length > 0) return false;
  // See-through objects are sorted back to front one by one, so each has to stay its own object.
  return materials.every((m) => !m.transparent && (!usesColor(m) || Boolean(attributes.color)));
}

function buildMerged(bucket: Bucket): THREE.BufferGeometry {
  const uvNeeded = usesUv(bucket.material);
  const colorNeeded = usesColor(bucket.material);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const finishes: number[] = [];
  const indices: number[] = [];
  const point = new THREE.Vector3();
  const tint = new THREE.Color();
  const normalMatrix = new THREE.Matrix3();

  for (const { geometry, matrix, start, count, paint } of bucket.parts) {
    const { position, normal, uv, color } = geometry.attributes;
    const index = geometry.index;
    const remap = new Map<number, number>();
    // A mirrored object turns inside out once its transform is baked in.
    const mirrored = matrix.determinant() < 0;
    normalMatrix.getNormalMatrix(matrix);

    const vertex = (at: number) => {
      const source = index ? index.getX(at) : at;
      const known = remap.get(source);
      if (known !== undefined) return known;
      const next = positions.length / 3;
      remap.set(source, next);
      point.fromBufferAttribute(position, source).applyMatrix4(matrix);
      positions.push(point.x, point.y, point.z);
      point.fromBufferAttribute(normal, source).applyMatrix3(normalMatrix).normalize();
      normals.push(point.x, point.y, point.z);
      if (uvNeeded) uvs.push(uv ? uv.getX(source) : 0, uv ? uv.getY(source) : 0);
      if (paint) {
        tint.set('#ffffff');
        if (usesColor(paint)) tint.fromBufferAttribute(color as THREE.BufferAttribute, source);
        tint.multiply(paint.color);
        colors.push(tint.r, tint.g, tint.b);
        finishes.push(paint.roughness, paint.metalness);
      } else if (colorNeeded) {
        colors.push(color.getX(source), color.getY(source), color.getZ(source));
      }
      return next;
    };

    for (let i = start; i + 2 < start + count; i += 3) {
      const a = vertex(i);
      const b = vertex(i + 1);
      const c = vertex(i + 2);
      if (mirrored) indices.push(a, c, b);
      else indices.push(a, b, c);
    }
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  if (uvNeeded) merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if (colorNeeded) merged.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  if (finishes.length > 0) merged.setAttribute('finish', new THREE.Float32BufferAttribute(finishes, 2));
  merged.setIndex(indices);
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Join every still mesh under `root` that shares a material into one mesh per area of
 * `cellSize` units, so areas behind the camera are still skipped. Plain paints count as one
 * material. Anything in `moving` (and everything below it) is left alone. Returns the new meshes.
 */
export function mergeStaticMeshes(
  root: THREE.Object3D,
  moving: ReadonlySet<THREE.Object3D> = new Set(),
  cellSize = 16,
): THREE.Mesh[] {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const buckets = new Map<string, Bucket>();
  const sphere = new THREE.Sphere();
  const sharedPaints = new Map<THREE.Side, THREE.MeshStandardMaterial>();
  const shared = (paint: THREE.MeshStandardMaterial) => {
    const known = sharedPaints.get(paint.side) ?? makeSharedPaint(paint.side);
    sharedPaints.set(paint.side, known);
    return known;
  };

  const visit = (object: THREE.Object3D) => {
    if (moving.has(object) || !object.visible) return;
    if (object instanceof THREE.Mesh) {
      const mesh = object as THREE.Mesh;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (canMerge(mesh, materials)) {
        const { geometry } = mesh;
        const matrix = new THREE.Matrix4().multiplyMatrices(toRoot, mesh.matrixWorld);
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();
        sphere.copy(geometry.boundingSphere!).applyMatrix4(matrix);
        const cell =
          sphere.radius > cellSize
            ? 'wide'
            : `${Math.round(sphere.center.x / cellSize)}:${Math.round(sphere.center.z / cellSize)}`;
        const total = geometry.index ? geometry.index.count : geometry.attributes.position.count;
        const ranges = Array.isArray(mesh.material)
          ? geometry.groups.map((g) => ({ start: g.start, count: g.count, material: materials[g.materialIndex ?? 0] }))
          : [{ start: 0, count: total, material: materials[0] }];

        for (const { start, count, material: own } of ranges) {
          if (!own) continue;
          const paint = isPaint(own) ? own : null;
          const material = paint ? shared(paint) : own;
          const look = [material.uuid, mesh.castShadow, mesh.receiveShadow, mesh.renderOrder].join('|');
          let bucket = buckets.get(`${look}|${cell}`);
          if (!bucket) {
            bucket = {
              look,
              material,
              castShadow: mesh.castShadow,
              receiveShadow: mesh.receiveShadow,
              renderOrder: mesh.renderOrder,
              parts: [],
              sources: new Set(),
            };
            buckets.set(`${look}|${cell}`, bucket);
          }
          bucket.parts.push({ geometry, matrix, start, count, paint });
          bucket.sources.add(mesh);
        }
        return;
      }
    }
    object.children.forEach(visit);
  };
  root.children.forEach(visit);

  // Skipping a few boxes behind the camera saves less than the extra draw call costs
  const small = new Map<string, Bucket>();
  for (const [key, bucket] of buckets) {
    if (bucket.parts.reduce((sum, part) => sum + part.count, 0) > SMALL_AREA * 3) continue;
    const first = small.get(bucket.look);
    if (!first) {
      small.set(bucket.look, bucket);
      continue;
    }
    first.parts.push(...bucket.parts);
    bucket.sources.forEach((mesh) => first.sources.add(mesh));
    buckets.delete(key);
  }

  const merged = [...buckets.values()].map((bucket) => {
    const mesh = new THREE.Mesh(buildMerged(bucket), bucket.material);
    mesh.name = 'still';
    mesh.castShadow = bucket.castShadow;
    mesh.receiveShadow = bucket.receiveShadow;
    // Plain paint goes first: it covers a lot, and what it covers is not worked out again
    mesh.renderOrder = bucket.renderOrder - (bucket.parts[0].paint ? 0.5 : 0);
    mesh.matrixAutoUpdate = false;
    root.add(mesh);
    return mesh;
  });
  for (const bucket of buckets.values()) bucket.sources.forEach((mesh) => mesh.removeFromParent());
  return merged;
}

/** Cut wide instanced meshes (forest, ferns) into areas, so the ones out of view are not drawn. */
export function splitInstancesByArea(root: THREE.Object3D, cellSize = 32): void {
  const wide = root.children.filter((o): o is THREE.InstancedMesh => {
    if (!(o instanceof THREE.InstancedMesh)) return false;
    o.computeBoundingSphere();
    return o.boundingSphere!.radius > cellSize;
  });

  for (const mesh of wide) {
    const areas = new Map<string, number[]>();
    const matrices = mesh.instanceMatrix.array;
    for (let i = 0; i < mesh.count; i++) {
      const key = `${Math.round(matrices[i * 16 + 12] / cellSize)}:${Math.round(matrices[i * 16 + 14] / cellSize)}`;
      const area = areas.get(key);
      if (area) area.push(i);
      else areas.set(key, [i]);
    }

    const matrix = new THREE.Matrix4();
    const color = new THREE.Color();
    for (const members of areas.values()) {
      const part = new THREE.InstancedMesh(mesh.geometry, mesh.material, members.length);
      part.castShadow = mesh.castShadow;
      part.receiveShadow = mesh.receiveShadow;
      members.forEach((from, to) => {
        mesh.getMatrixAt(from, matrix);
        part.setMatrixAt(to, matrix);
        if (mesh.instanceColor) {
          mesh.getColorAt(from, color);
          part.setColorAt(to, color);
        }
      });
      part.computeBoundingSphere();
      root.add(part);
    }
    mesh.removeFromParent();
    mesh.dispose();
  }
}

/**
 * Cut a wide surface into columns from left to right, which share its points. three.js skips
 * what is out of view by the sphere around it, and the sphere around a whole mountain range
 * also holds the visitor: the range was drawn even behind their back.
 */
export function sliceAcross(surface: THREE.BufferGeometry, columns: number): THREE.BufferGeometry[] {
  const { position } = surface.attributes;
  const index = surface.index!;
  surface.computeBoundingBox();
  const { min, max } = surface.boundingBox!;
  const width = (max.x - min.x) / columns;

  const corners: number[][] = Array.from({ length: columns }, () => []);
  for (let i = 0; i < index.count; i += 3) {
    const triangle = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    const middle = triangle.reduce((sum, at) => sum + position.getX(at), 0) / 3;
    corners[Math.min(columns - 1, Math.floor((middle - min.x) / width))].push(...triangle);
  }

  const point = new THREE.Vector3();
  return corners.map((own) => {
    const slice = new THREE.BufferGeometry();
    Object.entries(surface.attributes).forEach(([name, attribute]) => slice.setAttribute(name, attribute));
    slice.setIndex(own);
    // Around its own points only; three.js would measure all the shared ones
    slice.boundingBox = new THREE.Box3();
    own.forEach((at) => slice.boundingBox!.expandByPoint(point.fromBufferAttribute(position, at)));
    slice.boundingSphere = slice.boundingBox.getBoundingSphere(new THREE.Sphere());
    return slice;
  });
}

type Lamp = { light: THREE.PointLight; position: THREE.Vector3; worth: number; seen: boolean; arrived: boolean };

/**
 * A lamp costs time on every lit pixel, however far away it is. This switches the scene's
 * own lamps off and lends `size` real lights to the ones that matter most from where the
 * camera stands. The number of lights never changes, so no material has to be recompiled.
 */
export function makeLampPool(scene: THREE.Scene, size: number) {
  scene.updateMatrixWorld(true);
  const lamps: Lamp[] = [];
  scene.traverse((object) => {
    if (object instanceof THREE.PointLight) {
      const position = object.getWorldPosition(new THREE.Vector3());
      lamps.push({ light: object, position, worth: 0, seen: false, arrived: false });
    }
  });
  lamps.forEach(({ light }) => {
    light.visible = false;
  });

  const slots = Array.from({ length: size }, () => {
    const light = new THREE.PointLight('#ffffff', 0);
    scene.add(light);
    return { light, lamp: null as Lamp | null, level: 0 };
  });
  const view = new THREE.Frustum();
  const viewMatrix = new THREE.Matrix4();
  const reach = new THREE.Sphere();
  // How much of a lamp's glow counts as the lamp being in view. With two lights to lend, a strong
  // lamp beside the view must not take one from the lanterns in it.
  const share = size < 4 ? 0.25 : 0.45;

  return function update(camera: THREE.Camera, dt: number, instant: boolean): void {
    view.setFromProjectionMatrix(viewMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const lamp of lamps) {
      const away = camera.position.distanceToSquared(lamp.position);
      const inView = view.intersectsSphere(reach.set(lamp.position, lamp.light.distance * share));
      const inGlow = away < (lamp.light.distance * 0.45) ** 2;
      lamp.arrived = inView && !lamp.seen;
      lamp.seen = inView || inGlow;
      const held = slots.some((slot) => slot.lamp === lamp);
      const matters = inView ? 1 : inGlow ? 0.6 : 0.1;
      lamp.worth = (lamp.light.intensity / (1 + away * 0.02)) * matters * (held ? 1.25 : 1);
    }
    lamps.sort((a, b) => b.worth - a.worth);
    const chosen = lamps.slice(0, size);

    for (const slot of slots) {
      const wanted = slot.lamp !== null && chosen.includes(slot.lamp);
      const next = wanted ? null : (chosen.find((lamp) => slots.every((other) => other.lamp !== lamp)) ?? null);
      // Whoever turns around finds the lamps there lit already: nobody sees the light leave the old one
      const atOnce = instant || (next !== null && next.arrived && !slot.lamp?.seen);
      const change = atOnce ? 1 : dt * 3;
      slot.level = THREE.MathUtils.clamp(slot.level + (wanted ? change : -change), 0, 1);
      if (!wanted && slot.level === 0) {
        slot.lamp = next;
        if (slot.lamp) {
          slot.light.position.copy(slot.lamp.position);
          slot.light.color.copy(slot.lamp.light.color);
          slot.light.distance = slot.lamp.light.distance;
          slot.light.decay = slot.lamp.light.decay;
          if (atOnce) slot.level = 1;
        }
      }
      slot.light.intensity = slot.lamp ? slot.lamp.light.intensity * slot.level : 0;
    }
  };
}
