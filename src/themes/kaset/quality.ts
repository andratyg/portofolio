/**
 * How much scene a device gets. Phones, tablets and small laptops get a thinner garden
 * and fewer lights; everything else gets all of it and only loses sharpness when it lags.
 */

export type SceneQuality = 'full' | 'light';

export interface DeviceInfo {
  /** The main pointer is a finger. */
  touch: boolean;
  /** `navigator.deviceMemory`, in GB. Safari and Firefox leave it out. */
  memory?: number;
  cores?: number;
}

export const QUALITY = {
  full: { maxPixelRatio: 1.35, maxPixels: Infinity, shadowMap: 1024, lamps: 4, plants: 1, ridgeDetail: 1, reliefWidth: 2048 },
  light: { maxPixelRatio: 1.5, maxPixels: 1_100_000, shadowMap: 512, lamps: 2, plants: 0.55, ridgeDetail: 0.6, reliefWidth: 1024 },
} as const;

export function pickQuality({ touch, memory, cores }: DeviceInfo): SceneQuality {
  if (touch) return 'light';
  if (memory !== undefined && memory <= 4) return 'light';
  if (cores !== undefined && cores <= 4) return 'light';
  return 'full';
}

/** Canvas pixels per CSS pixel: sharp enough for the screen, within what the quality level can draw. */
export function pickPixelRatio(quality: SceneQuality, width: number, height: number, devicePixelRatio: number): number {
  const { maxPixelRatio, maxPixels } = QUALITY[quality];
  return Math.min(devicePixelRatio || 1, maxPixelRatio, Math.sqrt(maxPixels / Math.max(1, width * height)));
}

const STEPS = [1, 0.85, 0.7];
/** Slower than about 45 frames per second. */
const LATE_MS = 22;
const WINDOW = 45;
/** Frames ignored at the start and after every change, while buffers and textures settle. */
const WARMUP = 20;

/**
 * Lowers the resolution one step when frames keep arriving late. When a step buys nothing,
 * something else is slow: it goes back one step and stops trying.
 */
export function makeResolutionGovernor() {
  let step = 0;
  let skip = WARMUP;
  let frames = 0;
  let total = 0;
  let averageBefore = 0;
  let done = false;

  const change = (to: number) => {
    step = to;
    skip = WARMUP;
    return true;
  };

  return {
    get scale() {
      return STEPS[step];
    },
    /** Feed the time between two consecutive frames. Returns true when `scale` changed. */
    sample(ms: number): boolean {
      if (done || ms > 250) return false;
      if (skip > 0) {
        skip--;
        return false;
      }
      total += ms;
      if (++frames < WINDOW) return false;
      const average = total / frames;
      frames = 0;
      total = 0;

      const gained = averageBefore === 0 || average < averageBefore * 0.92;
      averageBefore = 0;
      if (!gained) {
        done = true;
        return change(step - 1);
      }
      if (average < LATE_MS || step === STEPS.length - 1) return false;
      averageBefore = average;
      return change(step + 1);
    },
  };
}
