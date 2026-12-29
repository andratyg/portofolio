import { describe, expect, it } from 'vitest';
import { CURUG, CURUG_VIEW } from '@/themes/kaset/curug-map';
import { CANAL, CANAL_REACHES } from '@/themes/kaset/canal-map';
import { computeWaterVolumes, distanceToGotWater, distanceToWaterfall } from '@/themes/kaset/water-audio';

describe('Water audio spatial attenuation', () => {
  it('plays waterfall loudly at the curug viewpoint and fades to silence by the desk', () => {
    const atView = computeWaterVolumes(CURUG_VIEW.x, CURUG_VIEW.z);
    const atPool = computeWaterVolumes(CURUG.x, CURUG.z);
    const atDesk = computeWaterVolumes(0.1, 5.6);

    expect(atView.falls).toBeGreaterThan(0.8);
    expect(atPool.falls).toBeCloseTo(1, 3);
    expect(atDesk.falls).toBe(0);
    expect(distanceToWaterfall(CURUG_VIEW.x, CURUG_VIEW.z)).toBeLessThan(12);
  });

  it('plays canal water along both the main got and the feeder canal, peaking at stepped weirs', () => {
    const midMain = computeWaterVolumes(CANAL.x - 1.2, -5);
    const nearWeir = computeWaterVolumes(CANAL.x - 1.2, CANAL_REACHES[0].to);
    const alongFeeder = computeWaterVolumes(-31.5, 11.4);
    const atDesk = computeWaterVolumes(0.1, 5.6);

    expect(midMain.got).toBeGreaterThan(0.8);
    expect(nearWeir.got).toBeGreaterThanOrEqual(midMain.got);
    expect(alongFeeder.got).toBeGreaterThan(0.9);
    expect(distanceToGotWater(0.1, 5.6).dist).toBeGreaterThan(14);
    expect(atDesk.got).toBeLessThan(0.06);
  });

  it('keeps volumes clamped within [0, 1] across the map', () => {
    for (const [x, z] of [
      [CURUG.x, CURUG.z],
      [CURUG_VIEW.x, CURUG_VIEW.z],
      [CANAL.x, -10.1],
      [-45, 22],
      [0, 0],
      [100, -100],
    ]) {
      const { falls, got } = computeWaterVolumes(x, z);
      expect(falls).toBeGreaterThanOrEqual(0);
      expect(falls).toBeLessThanOrEqual(1);
      expect(got).toBeGreaterThanOrEqual(0);
      expect(got).toBeLessThanOrEqual(1);
    }
  });
});
