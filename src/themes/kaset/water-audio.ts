/**
 * Procedural spatial Web Audio ambience for the waterfall (curug) and irrigation canal (got).
 * Zero audio assets: shaped pink/white noise loops attenuated by viewer distance.
 */
import { CURUG, CURUG_VIEW } from './curug-map';
import { CANAL, CANAL_REACHES, closestOnFeederCanal } from './canal-map';

export interface WaterAudioHandle {
  update: (viewerX: number, viewerZ: number, enabled: boolean, dt: number) => void;
  dispose: () => void;
}

const FALLS_MAX_DIST = 42;
const CANAL_MAX_DIST = 18;
const CURUG_SOUND_X = CURUG.x;
const CURUG_SOUND_Z = (CURUG.z + CURUG_VIEW.z) * 0.5 + 3.2;

function createNoiseBuffer(ctx: AudioContext, seconds: number, pink: boolean): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  if (!pink) {
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }
  // Paul Kellet's 3-pole pinking approximation for rich, non-harsh waterfall rumble
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.02904;
    b1 = 0.985 * b1 + white * 0.03253;
    b2 = 0.950 * b2 + white * 0.04806;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.1848) * 1.65));
  }
  return buffer;
}

function distanceAttenuation(dist: number, refDist: number, maxDist: number): number {
  if (dist >= maxDist) return 0;
  if (dist <= refDist) return 1;
  const t = (dist - refDist) / (maxDist - refDist);
  return (1 - t) * (1 - t);
}

/** Distance from the viewer to the closest running water in the main canal or feeder canal. */
export function distanceToGotWater(x: number, z: number): { dist: number; weirBoost: number } {
  const mainZ = Math.max(CANAL.end, Math.min(CANAL.start, z));
  const mainDist = Math.hypot(x - CANAL.x, z - mainZ);
  const feeder = closestOnFeederCanal(x, z);
  const dist = Math.min(mainDist, feeder.dist);

  // Small extra splash near the stepped weirs of the main canal
  let weirDist = Infinity;
  for (let i = 0; i < CANAL_REACHES.length - 1; i++) {
    weirDist = Math.min(weirDist, Math.hypot(x - CANAL.x, z - CANAL_REACHES[i].to));
  }
  const weirBoost = distanceAttenuation(weirDist, 1.5, 9) * 0.45;
  return { dist, weirBoost };
}

/** Distance from the viewer to the waterfall curtain & pool. */
export function distanceToWaterfall(x: number, z: number): number {
  return Math.hypot(x - CURUG_SOUND_X, z - CURUG_SOUND_Z);
}

/** Computes target gain levels for both water beds (pure function for easy testing). */
export function computeWaterVolumes(x: number, z: number): { falls: number; got: number } {
  const falls = distanceAttenuation(distanceToWaterfall(x, z), 5, FALLS_MAX_DIST);
  const { dist, weirBoost } = distanceToGotWater(x, z);
  const got = Math.min(1, distanceAttenuation(dist, 1.6, CANAL_MAX_DIST) * (1 + weirBoost));
  return { falls, got };
}

/**
 * Creates a lazily-unlocked Web Audio synthesizer for the waterfall and canal water sounds.
 * AudioContext is only created after the first user gesture so browsers never warn about autoplay.
 */
export function createWaterAudio(): WaterAudioHandle {
  let ctx: AudioContext | null = null;
  let fallsGain: GainNode | null = null;
  let fallsRumbleGain: GainNode | null = null;
  let fallsSprayFilter: BiquadFilterNode | null = null;
  let gotGain: GainNode | null = null;
  let gotTrickleGain: GainNode | null = null;
  let gotTrickleFilter: BiquadFilterNode | null = null;
  let lfo: OscillatorNode | null = null;
  const sources: AudioBufferSourceNode[] = [];
  let unlocked = false;
  let disposed = false;
  let lastFalls = 0;
  let lastGot = 0;

  const ensureGraph = () => {
    if (ctx || disposed || !unlocked || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      ctx = new AudioCtx();
    } catch {
      return;
    }

    const pinkBuf = createNoiseBuffer(ctx, 3.0, true);
    const whiteBuf = createNoiseBuffer(ctx, 2.5, false);

    // 1. Waterfall (curug): deep plunging rumble + airy spray hiss
    fallsGain = ctx.createGain();
    fallsGain.gain.value = 0;
    fallsGain.connect(ctx.destination);

    const rumbleSrc = ctx.createBufferSource();
    rumbleSrc.buffer = pinkBuf;
    rumbleSrc.loop = true;
    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 260;
    rumbleFilter.Q.value = 0.7;
    fallsRumbleGain = ctx.createGain();
    fallsRumbleGain.gain.value = 0.24;
    rumbleSrc.connect(rumbleFilter).connect(fallsRumbleGain).connect(fallsGain);
    rumbleSrc.start();
    sources.push(rumbleSrc);

    const spraySrc = ctx.createBufferSource();
    spraySrc.buffer = whiteBuf;
    spraySrc.loop = true;
    fallsSprayFilter = ctx.createBiquadFilter();
    fallsSprayFilter.type = 'bandpass';
    fallsSprayFilter.frequency.value = 1150;
    fallsSprayFilter.Q.value = 0.45;
    const sprayGain = ctx.createGain();
    sprayGain.gain.value = 0.085;
    spraySrc.connect(fallsSprayFilter).connect(sprayGain).connect(fallsGain);
    spraySrc.start();
    sources.push(spraySrc);

    // 2. Irrigation canal (got): brighter flowing stream + gentle bubbling modulation
    gotGain = ctx.createGain();
    gotGain.gain.value = 0;
    gotGain.connect(ctx.destination);

    const streamSrc = ctx.createBufferSource();
    streamSrc.buffer = pinkBuf;
    streamSrc.loop = true;
    const streamFilter = ctx.createBiquadFilter();
    streamFilter.type = 'bandpass';
    streamFilter.frequency.value = 780;
    streamFilter.Q.value = 0.9;
    const streamGain = ctx.createGain();
    streamGain.gain.value = 0.14;
    streamSrc.connect(streamFilter).connect(streamGain).connect(gotGain);
    streamSrc.start();
    sources.push(streamSrc);

    const trickleSrc = ctx.createBufferSource();
    trickleSrc.buffer = whiteBuf;
    trickleSrc.loop = true;
    gotTrickleFilter = ctx.createBiquadFilter();
    gotTrickleFilter.type = 'bandpass';
    gotTrickleFilter.frequency.value = 2100;
    gotTrickleFilter.Q.value = 2.6;
    gotTrickleGain = ctx.createGain();
    gotTrickleGain.gain.value = 0.045;
    trickleSrc.connect(gotTrickleFilter).connect(gotTrickleGain).connect(gotGain);
    trickleSrc.start();
    sources.push(trickleSrc);

    // Subtle organic shimmer for both the spray and canal trickle
    lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.42;
    const lfoSpray = ctx.createGain();
    lfoSpray.gain.value = 220;
    const lfoTrickle = ctx.createGain();
    lfoTrickle.gain.value = 520;
    lfo.connect(lfoSpray).connect(fallsSprayFilter.frequency);
    lfo.connect(lfoTrickle).connect(gotTrickleFilter.frequency);
    lfo.start();
  };

  const onUnlock = () => {
    unlocked = true;
    ensureGraph();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('pointerdown', onUnlock, { passive: true });
    window.addEventListener('keydown', onUnlock, { passive: true });
    window.addEventListener('touchstart', onUnlock, { passive: true });
  }

  const update = (viewerX: number, viewerZ: number, enabled: boolean, dt: number) => {
    if (disposed) return;
    if (!enabled) {
      lastFalls = 0;
      lastGot = 0;
      if (ctx && fallsGain && gotGain) {
        fallsGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        gotGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      }
      return;
    }

    ensureGraph();
    if (!ctx || !fallsGain || !gotGain || !fallsRumbleGain || !fallsSprayFilter || !gotTrickleGain || !gotTrickleFilter) {
      return;
    }
    if (ctx.state === 'suspended') return;

    const target = computeWaterVolumes(viewerX, viewerZ);
    const alpha = 1 - Math.exp(-5.0 * Math.min(dt, 0.1));
    lastFalls += (target.falls - lastFalls) * alpha;
    lastGot += (target.got - lastGot) * alpha;

    const now = ctx.currentTime;
    // Slight distance low-pass rolloff so faraway waterfall sounds muffled like real air
    fallsSprayFilter.frequency.setTargetAtTime(520 + lastFalls * 950, now, 0.12);
    fallsRumbleGain.gain.setTargetAtTime(0.18 + lastFalls * 0.14, now, 0.12);
    gotTrickleFilter.frequency.setTargetAtTime(1450 + lastGot * 1050, now, 0.1);
    gotTrickleGain.gain.setTargetAtTime(0.02 + lastGot * 0.045, now, 0.1);

    fallsGain.gain.setTargetAtTime(lastFalls, now, 0.08);
    gotGain.gain.setTargetAtTime(lastGot, now, 0.08);
  };

  const dispose = () => {
    disposed = true;
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerdown', onUnlock);
      window.removeEventListener('keydown', onUnlock);
      window.removeEventListener('touchstart', onUnlock);
    }
    sources.forEach((s) => {
      try { s.stop(); } catch {}
    });
    sources.length = 0;
    if (lfo) {
      try { lfo.stop(); } catch {}
      lfo = null;
    }
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
    }
    fallsGain = null;
    fallsRumbleGain = null;
    fallsSprayFilter = null;
    gotGain = null;
    gotTrickleGain = null;
    gotTrickleFilter = null;
  };

  return { update, dispose };
}
