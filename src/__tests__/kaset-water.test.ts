import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  CANAL,
  CANAL_EDGE,
  CANAL_OUTER,
  CANAL_REACHES,
  CANAL_WALK,
  CANAL_WALK_HALF,
  FEEDER_CANAL_POINTS,
  FEEDER_HALF,
  FEEDER_WALL,
  canalReachAt,
  carveFeederCanal,
  closestOnCanalWalk,
  closestOnFeederCanal,
  isAtCanal,
  isNearFeederCanal,
} from '@/themes/kaset/canal-map';
import {
  CURUG,
  CURUG_PATH,
  CURUG_PATH_HALF,
  CURUG_VIEW,
  clampToCurug,
  closestOnCurugPath,
  isAtCurug,
  outsideCurug,
} from '@/themes/kaset/curug-map';
import {
  FALLING,
  Sheet,
  makeSculptedSurfaceMaterial,
  makeWaterMaterial,
  waterAt,
} from '@/themes/kaset/water-parts';
import { HORIZON } from './kaset-garden';

describe('Map of the canal', () => {
  it('runs down in one piece, one step lower at every weir', () => {
    expect(CANAL_REACHES[0].from).toBe(CANAL.start);
    expect(CANAL_REACHES[CANAL_REACHES.length - 1].to).toBe(CANAL.end);
    CANAL_REACHES.forEach(({ from, to, top, water, floor }, i) => {
      expect(to).toBeLessThan(from);
      expect(water).toBeLessThan(top - 0.25);
      expect(floor).toBeLessThan(water - 0.3);
      expect(canalReachAt((from + to) / 2)).toBe(CANAL_REACHES[i]);
      const next = CANAL_REACHES[i + 1];
      if (!next) return;
      expect(next.from).toBe(to);
      expect(next.top).toBeLessThan(top - 0.5);
      expect(next.water).toBeLessThan(water - 0.5);
    });
  });

  it('has a walk beside its wall, not on top of its water', () => {
    expect(CANAL_EDGE).toBeLessThan(CANAL.x - CANAL.half);
    for (const { x, z } of CANAL_WALK) {
      expect(x + CANAL_WALK_HALF, `${x}, ${z}`).toBeLessThan(CANAL.x - CANAL_OUTER);
      expect(closestOnCanalWalk(x, z).dist).toBeCloseTo(0, 6);
      expect(isAtCanal(x, z)).toBe(true);
    }
    expect(isAtCanal(CANAL.x, 0)).toBe(true);
    expect(isAtCanal(-10, 0)).toBe(false);
    expect(isAtCanal(CANAL.x, CANAL.start + 3)).toBe(false);
  });
});

describe('Map of the waterfall', () => {
  it('has a path that climbs from the end of the lane to the view', () => {
    CURUG_PATH.forEach(({ x, y, z }, i) => {
      const here = closestOnCurugPath(x, z);
      expect(here.dist).toBeCloseTo(0, 6);
      expect(here.y).toBeCloseTo(y, 6);
      if (i > 0) expect(y).toBeGreaterThan(CURUG_PATH[i - 1].y);
    });
    const { x, z, y } = CURUG_PATH[CURUG_PATH.length - 1];
    expect([x, z, y]).toEqual([CURUG_VIEW.x, CURUG_VIEW.z, CURUG_VIEW.y]);
  });

  it('keeps the visitor on the path and at the view', () => {
    for (const [x, z] of [[-60, 27], [-50, 25], [-47, 12], [-56, 18], [CURUG.x, CURUG.z]]) {
      const visitor = new THREE.Vector3(x, 0, z);
      clampToCurug(visitor);
      const onPath = closestOnCurugPath(visitor.x, visitor.z).dist <= CURUG_PATH_HALF + 1e-6;
      const atView = Math.hypot(visitor.x - CURUG_VIEW.x, visitor.z - CURUG_VIEW.z) <= CURUG_VIEW.radius + 1e-6;
      expect(onPath || atView, `${x}, ${z}`).toBe(true);
    }
    const already = new THREE.Vector3(CURUG_VIEW.x + 1, 0, CURUG_VIEW.z);
    clampToCurug(already);
    expect(already.toArray()).toEqual([CURUG_VIEW.x + 1, 0, CURUG_VIEW.z]);
  });

  it('moves what stood in the bowl over its rim, and nothing else', () => {
    for (const x of [CURUG.x - 4, CURUG.x + 1, CURUG.x + 6]) {
      const moved = outsideCurug(x, CURUG.z);
      expect(isAtCurug(moved.x, moved.z, 3), `${x}`).toBe(false);
      expect(moved.z).toBe(CURUG.z);
    }
    expect(outsideCurug(0, 0)).toEqual({ x: 0, z: 0 });
  });
});

describe('Two waters in one garden', () => {
  it('differ only in their uniforms, because three.js draws both with the same program', () => {
    const [muddy, clear] = [
      { deep: '#4b3027', shine: 0.24, waves: 0.75 },
      { deep: '#057f83', shine: 0.17, waves: 1 },
    ].map((look) => {
      const material = makeWaterMaterial({ ...look, horizon: HORIZON, noise: new THREE.Texture(), time: { value: 0 } });
      const shader = {
        uniforms: {} as Record<string, { value: unknown }>,
        vertexShader: '#include <common>\n#include <project_vertex>',
        fragmentShader: '#include <common>\n#include <color_fragment>',
      };
      material.onBeforeCompile(shader as never, null as never);
      return { key: material.customProgramCacheKey(), shader };
    });
    expect(clear.key).toBe(muddy.key);
    expect(clear.shader.fragmentShader).toBe(muddy.shader.fragmentShader);
    expect(clear.shader.uniforms.uShine.value).not.toBe(muddy.shader.uniforms.uShine.value);
    expect(clear.shader.uniforms.uWaves.value).not.toBe(muddy.shader.uniforms.uWaves.value);
    expect(clear.shader.uniforms.uDeep.value).not.toEqual(muddy.shader.uniforms.uDeep.value);
  });

  it('carry foam, depth and stillness in the colour of a corner', () => {
    expect(waterAt(0.5, 1, 0).toArray()).toEqual([0.5, 1, 0]);
    expect(waterAt(0, FALLING, 1).toArray()).toEqual([0, FALLING, 1]);
  });

  it('are made of sheets that face the side they are told to', () => {
    const c = new THREE.Color('#ffffff');
    const rows = [0, 1].map((z) => [0, 1].map((x) => ({ x, y: 0, z, u: x, v: z, c })));
    const facing = (flip: boolean) => {
      const sheet = new Sheet();
      sheet.skin(rows, flip);
      return sheet.toGeometry().attributes.normal.getY(0);
    };
    expect(facing(false)).toBeCloseTo(1, 6);
    expect(facing(true)).toBeCloseTo(-1, 6);
  });
});

describe('Feeder canal from the waterfall to the main canal', () => {
  it('runs downhill monotonically from the eastern pool overflow into the canal head', () => {
    const first = FEEDER_CANAL_POINTS[0];
    const last = FEEDER_CANAL_POINTS[FEEDER_CANAL_POINTS.length - 1];
    expect(first).toEqual({ x: -47.8, z: 24.4, y: -0.02 });
    expect(last).toEqual({ x: CANAL.x, z: CANAL.start, y: CANAL_REACHES[0].water });
    expect(FEEDER_HALF).toBe(0.56);
    expect(FEEDER_WALL).toBe(0.32);

    FEEDER_CANAL_POINTS.forEach((pt, i) => {
      const nearest = closestOnFeederCanal(pt.x, pt.z);
      expect(nearest.dist).toBeCloseTo(0, 6);
      expect(nearest.y).toBeCloseTo(pt.y, 6);
      expect(Math.hypot(nearest.tx, nearest.tz)).toBeCloseTo(1, 6);
      expect(isNearFeederCanal(pt.x, pt.z)).toBe(true);
      if (i > 0) expect(pt.y).toBeLessThan(FEEDER_CANAL_POINTS[i - 1].y);
    });
    expect(isNearFeederCanal(0, 0)).toBe(false);
  });

  it('carves an open trench without disturbing jalan tikus, trail bridges, or reference hills', () => {
    const mid = FEEDER_CANAL_POINTS[5];
    expect(carveFeederCanal(mid.x, mid.z, 0.5, 3.2, 10)).toBeLessThan(mid.y - 0.1);
    expect(carveFeederCanal(mid.x, mid.z, 0.5, 1.2, 10)).toBe(0.5);
    expect(carveFeederCanal(-18.2, 7.1, -1.5, 10, 0.4)).toBe(-1.5);
    expect(closestOnFeederCanal(-20.5, 9.7).dist).toBeGreaterThan(2.0);
    expect(closestOnFeederCanal(-24.2, 10.6).dist).toBeGreaterThan(2.0);
    for (const [x, z, y] of [[-32, 14.8, -1.412], [-40, 4, 0.773], [-30, 24, 0.883]]) {
      expect(carveFeederCanal(x, z, y, 0.28, 10)).toBe(y);
    }
  });
});

describe('Sculpted wet surface material', () => {
  it('adds procedural micro-bump and wet sheen via uniforms while sharing its shader program', () => {
    const [rockMat, concreteMat] = [
      makeSculptedSurfaceMaterial({ vertexColors: true }, { wetLevel: 0.2, wetSheen: 0.55, splashZone: [-55, 0, 30, 7] }),
      makeSculptedSurfaceMaterial({ vertexColors: true }, { wetLevel: -2.0, wetSheen: 0.35 }),
    ];
    const compile = (mat: THREE.MeshLambertMaterial) => {
      const shader = {
        uniforms: {} as Record<string, { value: unknown }>,
        vertexShader: '#include <common>\n#include <worldpos_vertex>',
        fragmentShader: '#include <common>\n#include <normal_fragment_begin>\n#include <lights_fragment_end>',
      };
      mat.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    const rockShader = compile(rockMat);
    const concreteShader = compile(concreteMat);
    expect(rockShader.fragmentShader).toBe(concreteShader.fragmentShader);
    expect(rockShader.vertexShader).toContain('USE_INSTANCING');
    expect(rockShader.uniforms.uWetLevel.value).toBe(0.2);
    expect(concreteShader.uniforms.uWetLevel.value).toBe(-2.0);
    expect(rockShader.uniforms.uWetSheen.value).not.toBe(concreteShader.uniforms.uWetSheen.value);
    rockMat.dispose();
    concreteMat.dispose();
  });
});
