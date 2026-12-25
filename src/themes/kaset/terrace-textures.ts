import * as THREE from 'three';
import type { InspectableId, TerraceData } from './scene-types';

const PALETTE = {
  woodLight: '#b58356',
  woodMid: '#9f7047',
  woodDark: '#8f623d',
  woodDeep: '#6c472b',
  forest: '#284c3d',
  forestDark: '#1c352b',
  forestInk: '#13221c',
  cream: '#f7f2e5',
  creamWarm: '#f0e7d0',
  creamShade: '#e3d8be',
  ink: '#17191c',
  inkMuted: '#4e5558',
  mustard: '#eebe54',
  mustardDark: '#c9972e',
  terracotta: '#c96d42',
  slate: '#56737c',
  rule: '#d8cfba',
} as const;

const FONT_SANS = '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif';
const FONT_MONO = '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, monospace';

/** What is written on the props follows the visitor's language, like the rest of the page. */
const say = (data: TerraceData, id: string, en: string) => (data.language === 'id' ? id : en);

/** The props, by the name on their button. */
const PROPS: readonly { id: InspectableId; labelId: string; labelEn: string }[] = [
  { id: 'nametag', labelId: 'ID Card', labelEn: 'ID Card' },
  { id: 'notebook', labelId: 'Jurnal', labelEn: 'Journal' },
  { id: 'sketch', labelId: 'Sketsa', labelEn: 'Sketch' },
  { id: 'mug', labelId: 'Kopi', labelEn: 'Coffee' },
];

function propName(data: TerraceData, id: InspectableId): string {
  const prop = PROPS.find((p) => p.id === id);
  return prop ? say(data, prop.labelId, prop.labelEn) : '';
}

function makeCanvas(width: number, height: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D canvas context');
  return { canvas, ctx };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  colorSpace: THREE.ColorSpace = THREE.SRGBColorSpace,
  repeat = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = colorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

function seedRand(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawSpeckle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  count: number,
  seed: number,
  darkAlpha = 0.04,
  lightAlpha = 0.035,
): void {
  const rand = seedRand(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.6 + rand() * 1.3;
    ctx.fillStyle = rand() > 0.5
      ? `rgba(23, 25, 28, ${darkAlpha * (0.4 + rand() * 0.8)})`
      : `rgba(255, 252, 240, ${lightAlpha * (0.4 + rand() * 0.8)})`;
    ctx.fillRect(x, y, r, r);
  }
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    bg: string;
    fg: string;
    border?: string;
    font?: string;
    padX?: number;
    height?: number;
    radius?: number;
  },
): number {
  const font = opts.font ?? `700 18px ${FONT_MONO}`;
  const padX = opts.padX ?? 14;
  const height = opts.height ?? 34;
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + padX * 2;
  roundRect(ctx, x, y, w, height, opts.radius ?? 8);
  ctx.fillStyle = opts.bg;
  ctx.fill();
  if (opts.border) {
    ctx.strokeStyle = opts.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.fillStyle = opts.fg;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(text, x + padX, y + height / 2 + 1);
  return w;
}

function breakLongWord(ctx: CanvasRenderingContext2D, word: string, maxWidth: number): string[] {
  const parts: string[] = [];
  let chunk = '';
  for (const ch of word) {
    if (chunk && ctx.measureText(chunk + ch).width > maxWidth) {
      parts.push(chunk);
      chunk = ch;
    } else {
      chunk += ch;
    }
  }
  if (chunk) parts.push(chunk);
  return parts;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4,
): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const words = cleaned.split(' ').flatMap((word) =>
    ctx.measureText(word).width > maxWidth ? breakLongWord(ctx, word, maxWidth) : [word],
  );
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);

  if (lines.length === maxLines) {
    const consumed = lines.join(' ').replace(/\s+/g, '');
    const full = cleaned.replace(/\s+/g, '');
    if (consumed.length < full.length) {
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4,
): number {
  const lines = wrapText(ctx, text, maxWidth, maxLines);
  ctx.textBaseline = 'top';
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return lines.length;
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NAT';
  return parts.slice(0, 3).map((p) => p[0].toUpperCase()).join('');
}

function drawPaperBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
  bg: string = PALETTE.cream,
): void {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  drawSpeckle(ctx, w, h, Math.floor((w * h) / 480), seed, 0.032, 0.03);
}

export function makeWoodTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const color = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const cCtx = color.ctx;
  const bCtx = bump.ctx;
  const rand = seedRand(104729);

  cCtx.fillStyle = PALETTE.woodLight;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const plankCount = 4;
  const plankH = size / plankCount;
  const plankTones = ['#b8875a', '#ac7a4f', '#b38155', '#a5744a'];

  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    cCtx.fillStyle = plankTones[p];
    cCtx.fillRect(0, y0, size, plankH);

    // Subtle lengthwise grain streaks
    for (let i = 0; i < 90; i++) {
      const gy = y0 + rand() * plankH;
      const amp = 1.2 + rand() * 3.4;
      const freq = 0.012 + rand() * 0.02;
      const phase = rand() * Math.PI * 2;
      const dark = rand() > 0.3;

      cCtx.beginPath();
      bCtx.beginPath();
      for (let x = 0; x <= size; x += 16) {
        const yy = Math.max(y0 + 1, Math.min(y0 + plankH - 1, gy + Math.sin(x * freq + phase) * amp));
        if (x === 0) {
          cCtx.moveTo(x, yy);
          bCtx.moveTo(x, yy);
        } else {
          cCtx.lineTo(x, yy);
          bCtx.lineTo(x, yy);
        }
      }
      cCtx.strokeStyle = dark
        ? `rgba(108, 71, 43, ${0.12 + rand() * 0.18})`
        : `rgba(218, 178, 134, ${0.1 + rand() * 0.12})`;
      cCtx.lineWidth = 0.8 + rand() * 2.2;
      cCtx.stroke();

      const shade = dark ? 95 + Math.floor(rand() * 25) : 138 + Math.floor(rand() * 20);
      bCtx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.lineWidth = cCtx.lineWidth;
      bCtx.stroke();
    }

    // One occasional small wood knot per plank
    if (rand() > 0.35) {
      const kx = 80 + rand() * (size - 160);
      const ky = y0 + 26 + rand() * (plankH - 52);
      const rx = 12 + rand() * 14;
      const ry = 4 + rand() * 5;
      for (let ring = 3; ring >= 1; ring--) {
        cCtx.beginPath();
        cCtx.ellipse(kx, ky, rx * (ring / 3), ry * (ring / 3), 0, 0, Math.PI * 2);
        cCtx.strokeStyle = `rgba(92, 58, 34, ${0.22 - ring * 0.04})`;
        cCtx.lineWidth = 1.4;
        cCtx.stroke();
      }
    }

    // Plank seam
    cCtx.fillStyle = 'rgba(72, 46, 26, 0.55)';
    cCtx.fillRect(0, y0, size, 2.5);
    cCtx.fillStyle = 'rgba(229, 194, 152, 0.2)';
    cCtx.fillRect(0, y0 + 2.5, size, 1.5);

    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, y0, size, 3);
  }

  drawSpeckle(cCtx, size, size, 900, 44, 0.04, 0.025);

  return {
    map: finalizeTexture(color.canvas, THREE.SRGBColorSpace, true),
    bumpMap: finalizeTexture(bump.canvas, THREE.NoColorSpace, true),
  };
}

export function makeDeskMatTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 640;
  const { canvas, ctx } = makeCanvas(w, h);

  ctx.fillStyle = PALETTE.forest;
  ctx.fillRect(0, 0, w, h);

  // Subtle woven felt cross-hatch
  ctx.strokeStyle = 'rgba(240, 231, 208, 0.025)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  drawSpeckle(ctx, w, h, 3600, 771, 0.06, 0.03);

  // Subtle edge vignette shading for tactile thickness
  ctx.strokeStyle = 'rgba(18, 36, 28, 0.45)';
  ctx.lineWidth = 22;
  ctx.strokeRect(0, 0, w, h);

  // Cream dashed stitch border
  ctx.save();
  roundRect(ctx, 28, 28, w - 56, h - 56, 22);
  ctx.strokeStyle = PALETTE.creamWarm;
  ctx.globalAlpha = 0.78;
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 9]);
  ctx.stroke();
  ctx.restore();

  // Inner faint alignment hairlines
  ctx.strokeStyle = 'rgba(240, 231, 208, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, 58);
  ctx.lineTo(104, 58);
  ctx.moveTo(w - 104, 58);
  ctx.lineTo(w - 64, 58);
  ctx.stroke();

  // Small debossed corner stamp
  ctx.fillStyle = 'rgba(240, 231, 208, 0.46)';
  ctx.font = `600 16px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText('TERAS NARA · BOGOR', w - 56, h - 48);

  return finalizeTexture(canvas);
}

export function makeRulerTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 160;
  const { canvas, ctx } = makeCanvas(w, h);

  drawPaperBase(ctx, w, h, 314, '#efe5cb');

  // Subtle brass edge along bottom scale
  ctx.fillStyle = PALETTE.mustardDark;
  ctx.fillRect(0, h - 10, w, 10);
  ctx.fillStyle = PALETTE.mustard;
  ctx.fillRect(0, h - 14, w, 4);

  const padX = 48;
  const span = w - padX * 2;
  const maxCm = 20;

  ctx.strokeStyle = PALETTE.ink;
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  for (let i = 0; i <= maxCm * 10; i++) {
    const x = padX + (i / (maxCm * 10)) * span;
    const isCm = i % 10 === 0;
    const isHalf = i % 5 === 0 && !isCm;
    const tickH = isCm ? 50 : isHalf ? 34 : 20;
    ctx.lineWidth = isCm ? 3 : isHalf ? 2 : 1.25;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, tickH);
    ctx.stroke();

    if (isCm) {
      ctx.font = `700 26px ${FONT_MONO}`;
      ctx.fillText(String(i / 10), x, 58);
    }
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.forest;
  ctx.font = `700 18px ${FONT_MONO}`;
  ctx.fillText('PPLG · SKALA 1:1', padX, 112);

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillText('BOGOR CM', w - padX, 112);

  return finalizeTexture(canvas);
}

export function makeStickyTexture(
  title: string,
  lines: string[],
  bg: string,
  ink: string = PALETTE.ink,
): THREE.CanvasTexture {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);

  drawPaperBase(ctx, size, size, hashString(title + bg), bg);

  // Subtle adhesive top strip shading
  ctx.fillStyle = 'rgba(23, 25, 28, 0.06)';
  ctx.fillRect(0, 0, size, 66);

  // Faint border frame
  ctx.strokeStyle = 'rgba(23, 25, 28, 0.08)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, size - 4, size - 4);

  // Title
  ctx.fillStyle = ink;
  ctx.font = `800 34px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const titleLines = drawWrappedText(ctx, title.toUpperCase(), 40, 86, size - 80, 40, 2);

  let y = 86 + titleLines * 40 + 18;
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(40, y, size - 80, 3);
  ctx.globalAlpha = 1;
  y += 26;

  ctx.font = `600 28px ${FONT_SANS}`;
  for (const raw of lines) {
    if (y > size - 56) break;
    const drawn = drawWrappedText(ctx, raw, 40, y, size - 80, 36, 2);
    y += drawn * 36 + 10;
  }

  // Bottom corner dog-ear hint
  ctx.fillStyle = 'rgba(23, 25, 28, 0.08)';
  ctx.beginPath();
  ctx.moveTo(size, size - 36);
  ctx.lineTo(size - 36, size);
  ctx.lineTo(size, size);
  ctx.closePath();
  ctx.fill();

  return finalizeTexture(canvas);
}

function safeAvatarSrc(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || /\s/.test(trimmed) || trimmed.startsWith('//')) return null;
  const isRelative = trimmed.startsWith('/');
  const isHttps = /^https:\/\//i.test(trimmed);
  if (!isRelative && !isHttps) return null;
  const pathOnly = trimmed.split(/[?#]/)[0].toLowerCase();
  if (pathOnly.endsWith('.svg')) return null;
  return trimmed;
}

export function makeNametagFrontTexture(
  data: TerraceData,
  onImageReady?: () => void,
): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const { canvas, ctx } = makeCanvas(w, h);

  drawPaperBase(ctx, w, h, 2026);

  // Outer trim
  ctx.strokeStyle = PALETTE.rule;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  // Forest-green header bar
  ctx.fillStyle = PALETTE.forest;
  ctx.fillRect(0, 0, w, 148);

  // Lanyard slot cutout graphic
  roundRect(ctx, w / 2 - 48, 22, 96, 22, 11);
  ctx.fillStyle = PALETTE.forestInk;
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 231, 208, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.mustard;
  ctx.font = `800 21px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(say(data, 'KARTU DEV · PPLG', 'DEV CARD · PPLG'), w / 2, 92);

  ctx.fillStyle = 'rgba(247, 242, 229, 0.72)';
  ctx.font = `600 15px ${FONT_MONO}`;
  ctx.fillText('TERAS NARA · ID PASS', w / 2, 122);

  // Geometric avatar badge drawn immediately on frame 1 so the card is never blank
  const cx = w / 2;
  const cy = 262;
  roundRect(ctx, cx - 74, cy - 74, 148, 148, 28);
  ctx.fillStyle = PALETTE.slate;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PALETTE.creamWarm;
  ctx.stroke();

  // Subtle mountain silhouette inside avatar
  ctx.save();
  roundRect(ctx, cx - 68, cy - 68, 136, 136, 24);
  ctx.clip();
  ctx.fillStyle = 'rgba(40, 76, 61, 0.7)';
  ctx.beginPath();
  ctx.moveTo(cx - 72, cy + 72);
  ctx.lineTo(cx - 22, cy + 16);
  ctx.lineTo(cx + 22, cy + 44);
  ctx.lineTo(cx + 58, cy + 12);
  ctx.lineTo(cx + 80, cy + 72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.mustard;
  ctx.beginPath();
  ctx.arc(cx + 34, cy - 34, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = PALETTE.cream;
  ctx.font = `800 54px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initialsFromName(data.ownerName), cx, cy + 2);

  // Name & role
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 38px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  const nameLines = drawWrappedText(ctx, data.ownerName, w / 2, 366, w - 76, 44, 2);

  let y = 366 + nameLines * 44 + 8;
  ctx.fillStyle = PALETTE.terracotta;
  ctx.font = `700 22px ${FONT_SANS}`;
  const roleLines = drawWrappedText(ctx, data.roleLine, w / 2, y, w - 80, 28, 2);
  y += roleLines * 28 + 10;

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 19px ${FONT_MONO}`;
  drawWrappedText(ctx, data.schoolLine, w / 2, y, w - 80, 24, 2);

  // Mustard accent strip
  ctx.fillStyle = PALETTE.mustard;
  ctx.fillRect(46, 548, w - 92, 6);

  // Compact stats row
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 15px ${FONT_MONO}`;
  ctx.fillText(say(data, 'KARYA', 'PROJECTS'), 54, 574);
  ctx.fillText(say(data, 'SERTIFIKAT', 'CERTIFICATES'), 220, 574);

  ctx.fillStyle = PALETTE.forest;
  ctx.font = `800 30px ${FONT_MONO}`;
  ctx.fillText(String(data.projectCount).padStart(2, '0'), 54, 598);
  ctx.fillText(String(data.certCount).padStart(2, '0'), 220, 598);

  // Bottom barcode
  const rand = seedRand(hashString(data.ownerName));
  const barY = 656;
  const barH = 54;
  let bx = 46;
  ctx.fillStyle = PALETTE.ink;
  while (bx < w - 50) {
    const bw = 2 + Math.floor(rand() * 6);
    if (rand() > 0.34 && bx + bw < w - 46) {
      ctx.fillRect(bx, barY, bw, barH);
    }
    bx += bw + 2 + Math.floor(rand() * 4);
  }

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `700 16px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(say(data, 'BOGOR · JAWA BARAT', 'BOGOR · WEST JAVA'), w / 2, h - 24);

  const texture = finalizeTexture(canvas);

  if (typeof Image !== 'undefined') {
    const primarySrc = safeAvatarSrc(data.avatarUrl) ?? '/nara-andra-tyaga.jpg';
    const fallbackSrc = safeAvatarSrc(data.fallbackAvatarUrl) ?? '/profile-fallback.jpg';
    let usedFallback = primarySrc === fallbackSrc;

    const loadPhoto = (src: string) => {
      const img = new Image();
      if (/^https?:/i.test(src)) {
        img.crossOrigin = 'anonymous';
      }
      const tryFallback = () => {
        if (!usedFallback) {
          usedFallback = true;
          loadPhoto(fallbackSrc);
        }
      };
      img.onload = () => {
        if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
          tryFallback();
          return;
        }
        try {
          const frameX = cx - 68;
          const frameY = cy - 68;
          const frameSize = 136;
          const scale = Math.max(frameSize / img.naturalWidth, frameSize / img.naturalHeight);
          const drawW = img.naturalWidth * scale;
          const drawH = img.naturalHeight * scale;
          const drawX = cx - drawW / 2;
          const drawY = cy - drawH / 2;

          ctx.save();
          roundRect(ctx, frameX, frameY, frameSize, frameSize, 24);
          ctx.clip();
          ctx.fillStyle = PALETTE.creamWarm;
          ctx.fillRect(frameX, frameY, frameSize, frameSize);
          ctx.drawImage(img, drawX, drawY, drawW, drawH);
          ctx.restore();

          roundRect(ctx, frameX, frameY, frameSize, frameSize, 24);
          ctx.lineWidth = 6;
          ctx.strokeStyle = PALETTE.creamWarm;
          ctx.stroke();

          // Small mustard corner pin
          ctx.fillStyle = PALETTE.mustard;
          ctx.beginPath();
          ctx.arc(frameX + frameSize - 10, frameY + 10, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = PALETTE.ink;
          ctx.stroke();

          texture.needsUpdate = true;
          onImageReady?.();
        } catch {
          tryFallback();
        }
      };
      img.onerror = tryFallback;
      img.src = src;
    };

    loadPhoto(primarySrc);
  }

  return texture;
}

function drawQrPattern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seed: number,
): void {
  const cells = 11;
  const cell = size / cells;
  const rand = seedRand(seed);

  roundRect(ctx, x - 10, y - 10, size + 20, size + 20, 12);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.strokeStyle = PALETTE.rule;
  ctx.lineWidth = 2;
  ctx.stroke();

  const drawFinder = (gx: number, gy: number) => {
    ctx.fillStyle = PALETTE.forestInk;
    ctx.fillRect(x + gx * cell, y + gy * cell, cell * 3, cell * 3);
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(x + (gx + 0.6) * cell, y + (gy + 0.6) * cell, cell * 1.8, cell * 1.8);
    ctx.fillStyle = PALETTE.forestInk;
    ctx.fillRect(x + (gx + 1) * cell, y + (gy + 1) * cell, cell, cell);
  };

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inFinder = (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);
      if (!inFinder && rand() > 0.45) {
        ctx.fillStyle = PALETTE.ink;
        ctx.fillRect(x + c * cell + 0.5, y + r * cell + 0.5, cell - 1, cell - 1);
      }
    }
  }
  drawFinder(0, 0);
  drawFinder(cells - 3, 0);
  drawFinder(0, cells - 3);
}

export function makeNametagBackTexture(data: TerraceData): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const { canvas, ctx } = makeCanvas(w, h);

  drawPaperBase(ctx, w, h, 2027);
  ctx.strokeStyle = PALETTE.rule;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  // Magnetic stripe
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 54, w, 72);
  ctx.fillStyle = PALETTE.mustard;
  ctx.fillRect(0, 126, w, 6);

  ctx.fillStyle = PALETTE.forest;
  ctx.font = `800 18px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('TECH STACK', 40, 168);

  // Wrapped tech chips
  const techs = data.topTechs.length > 0 ? data.topTechs : ['TypeScript', 'Next.js', 'Three.js', 'Firebase'];
  let cx = 40;
  let cy = 208;
  const maxX = w - 40;
  for (const tech of techs.slice(0, 10)) {
    const label = tech.length > 18 ? `${tech.slice(0, 17)}…` : tech;
    ctx.font = `700 18px ${FONT_MONO}`;
    const chipW = Math.ceil(ctx.measureText(label).width) + 28;
    if (cx + chipW > maxX && cx > 40) {
      cx = 40;
      cy += 46;
    }
    if (cy > 380) break;
    drawPill(ctx, label, cx, cy, {
      bg: PALETTE.creamWarm,
      fg: PALETTE.forestDark,
      border: PALETTE.slate,
      font: `700 18px ${FONT_MONO}`,
      padX: 14,
      height: 36,
      radius: 8,
    });
    cx += chipW + 10;
  }

  // Contact email
  let nextY = Math.max(cy + 68, 390);
  if (data.email) {
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `700 15px ${FONT_MONO}`;
    ctx.fillText(say(data, 'KONTAK', 'CONTACT'), 40, nextY);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 20px ${FONT_MONO}`;
    drawWrappedText(ctx, data.email, 40, nextY + 26, w - 80, 26, 2);
  }

  // Deterministic QR-like stamp
  drawQrPattern(ctx, w / 2 - 74, 512, 148, hashString(data.ownerName + (data.email ?? 'bogor')));

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 17px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(say(data, 'Balik lagi · Teras Nara', 'Flip back · Teras Nara'), w / 2, h - 34);

  return finalizeTexture(canvas);
}

export function makeNotebookCoverTexture(data: TerraceData): THREE.CanvasTexture {
  const w = 640;
  const h = 860;
  const { canvas, ctx } = makeCanvas(w, h);

  // Textured sage/forest cloth cover
  ctx.fillStyle = PALETTE.forest;
  ctx.fillRect(0, 0, w, h);

  // Subtle cloth weave + dot grid
  ctx.strokeStyle = 'rgba(247, 242, 229, 0.035)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 6) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(247, 242, 229, 0.075)';
  for (let y = 40; y < h; y += 36) {
    for (let x = 110; x < w - 30; x += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawSpeckle(ctx, w, h, 2600, 901, 0.06, 0.035);

  // Binding strip
  ctx.fillStyle = PALETTE.forestDark;
  ctx.fillRect(0, 0, 74, h);
  ctx.strokeStyle = 'rgba(240, 231, 208, 0.35)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(86, 20);
  ctx.lineTo(86, h - 20);
  ctx.stroke();
  ctx.setLineDash([]);

  // Cream vertical spine label
  ctx.save();
  roundRect(ctx, 18, 120, 38, 420, 6);
  ctx.fillStyle = PALETTE.cream;
  ctx.fill();
  ctx.translate(37, 330);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = PALETTE.forestInk;
  ctx.font = `800 18px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(say(data, 'JURNAL PROYEK // 01', 'PROJECT JOURNAL // 01'), 0, 0);
  ctx.restore();

  // Tiny mustard sticky square tab
  ctx.save();
  ctx.translate(w - 118, 72);
  ctx.rotate(0.08);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(4, 6, 68, 68);
  ctx.fillStyle = PALETTE.mustard;
  ctx.fillRect(0, 0, 68, 68);
  ctx.fillStyle = PALETTE.forestInk;
  ctx.font = `800 18px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VOL.1', 34, 35);
  ctx.restore();

  // Cover title plate
  roundRect(ctx, 128, 250, w - 180, 286, 16);
  ctx.fillStyle = PALETTE.cream;
  ctx.fill();
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(128, 250, 14, 286);

  ctx.fillStyle = PALETTE.forest;
  ctx.font = `700 18px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(say(data, 'CATATAN · BOGOR', 'NOTES · BOGOR'), 168, 288);

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 58px ${FONT_SANS}`;
  ctx.fillText('Teras Nara', 168, 330);

  ctx.fillStyle = PALETTE.mustardDark;
  ctx.fillRect(168, 408, 120, 6);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `700 22px ${FONT_SANS}`;
  drawWrappedText(ctx, data.schoolLine || 'SMK Wikrama Bogor', 168, 434, w - 246, 30, 2);

  // Subtle bottom mark
  ctx.fillStyle = 'rgba(247, 242, 229, 0.72)';
  ctx.font = `600 18px ${FONT_MONO}`;
  ctx.fillText(data.ownerName.toUpperCase(), 132, h - 76);

  return finalizeTexture(canvas);
}

function drawRuledPage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
  spineSide: 'left' | 'right',
): void {
  drawPaperBase(ctx, w, h, seed);

  // Ruled horizontal lines
  ctx.strokeStyle = PALETTE.rule;
  ctx.lineWidth = 1.6;
  for (let y = 118; y < h - 42; y += 44) {
    ctx.beginPath();
    ctx.moveTo(36, y);
    ctx.lineTo(w - 36, y);
    ctx.stroke();
  }

  // Spine crease shadow
  const grad = spineSide === 'right'
    ? ctx.createLinearGradient(w - 42, 0, w, 0)
    : ctx.createLinearGradient(0, 0, 42, 0);
  if (spineSide === 'right') {
    grad.addColorStop(0, 'rgba(23, 25, 28, 0)');
    grad.addColorStop(1, 'rgba(23, 25, 28, 0.14)');
    ctx.fillStyle = grad;
    ctx.fillRect(w - 42, 0, 42, h);
  } else {
    grad.addColorStop(0, 'rgba(23, 25, 28, 0.14)');
    grad.addColorStop(1, 'rgba(23, 25, 28, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 42, h);
  }
}

export function makeNotebookLeftPageTexture(data: TerraceData): THREE.CanvasTexture {
  const w = 640;
  const h = 860;
  const { canvas, ctx } = makeCanvas(w, h);

  drawRuledPage(ctx, w, h, 404, 'right');

  // Terracotta margin rule
  ctx.strokeStyle = 'rgba(201, 109, 66, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 0);
  ctx.lineTo(76, h);
  ctx.stroke();

  ctx.fillStyle = PALETTE.forest;
  ctx.font = `800 20px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(say(data, 'CATATAN BOGOR', 'BOGOR NOTES'), 94, 48);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 16px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText('01', w - 58, 50);

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 30px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(say(data, 'Riwayat & Perjalanan', 'School and experience'), 94, 80);

  const items = data.experiences.slice(0, 4);
  let y = 148;
  if (items.length === 0) {
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `600 22px ${FONT_SANS}`;
    drawWrappedText(ctx, say(data, 'Belum ada catatan pengalaman tercatat.', 'No experience noted yet.'), 94, y, w - 164, 30, 2);
    y += 120;
  } else {
    for (const exp of items) {
      if (y > 610) break;
      ctx.fillStyle = PALETTE.terracotta;
      ctx.beginPath();
      ctx.arc(106, y + 14, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.ink;
      ctx.font = `700 22px ${FONT_SANS}`;
      const tLines = drawWrappedText(ctx, exp.title, 126, y, w - 210, 28, 2);
      y += tLines * 28 + 4;

      const meta = [exp.org, exp.year].filter(Boolean).join(' · ');
      if (meta) {
        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = `600 17px ${FONT_MONO}`;
        const mLines = drawWrappedText(ctx, meta, 126, y, w - 210, 22, 1);
        y += mLines * 22 + 24;
      } else {
        y += 24;
      }
    }
  }

  // Recent certificate highlight box
  if (data.recentCert) {
    const boxY = Math.max(y + 12, 626);
    roundRect(ctx, 94, boxY, w - 158, 162, 12);
    ctx.fillStyle = PALETTE.creamWarm;
    ctx.fill();
    ctx.strokeStyle = PALETTE.forest;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.forest;
    ctx.font = `800 16px ${FONT_MONO}`;
    ctx.fillText(say(data, 'SERTIFIKAT TERBARU', 'NEWEST CERTIFICATE'), 118, boxY + 22);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = `800 23px ${FONT_SANS}`;
    const cLines = drawWrappedText(ctx, data.recentCert.title, 118, boxY + 52, w - 208, 29, 2);

    const certMeta = [data.recentCert.issuer, data.recentCert.year].filter(Boolean).join(' · ');
    if (certMeta) {
      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = `600 17px ${FONT_MONO}`;
      drawWrappedText(ctx, certMeta, 118, boxY + 58 + cLines * 29, w - 208, 22, 1);
    }
  }

  return finalizeTexture(canvas);
}

export function makeNotebookRightPageTexture(
  data: TerraceData,
  inspected: Record<InspectableId, boolean>,
): THREE.CanvasTexture {
  const w = 640;
  const h = 860;
  const { canvas, ctx } = makeCanvas(w, h);

  drawRuledPage(ctx, w, h, 405, 'left');

  const doneCount = PROPS.filter((item) => inspected[item.id]).length;

  ctx.fillStyle = PALETTE.forest;
  ctx.font = `800 20px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(say(data, 'CEKLIS MEJA', 'DESK CHECKLIST'), 68, 48);

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillText(`${doneCount}/${PROPS.length} · 02`, w - 48, 50);

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 30px ${FONT_SANS}`;
  ctx.fillText(say(data, 'Objek yang Dicek', 'Things you looked at'), 68, 80);

  let y = 160;
  for (const item of PROPS) {
    const checked = Boolean(inspected[item.id]);
    // Checkbox
    roundRect(ctx, 72, y, 36, 36, 8);
    ctx.fillStyle = checked ? PALETTE.forest : '#fffdf7';
    ctx.fill();
    ctx.strokeStyle = checked ? PALETTE.forest : PALETTE.slate;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = checked ? PALETTE.mustard : PALETTE.inkMuted;
    ctx.font = `800 22px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(checked ? 'x' : ' ', 90, y + 18);

    ctx.textAlign = 'left';
    ctx.fillStyle = checked ? PALETTE.forestDark : PALETTE.ink;
    ctx.font = `700 26px ${FONT_SANS}`;
    ctx.fillText(`[${checked ? 'x' : ' '}]  ${propName(data, item.id)}`, 128, y + 19);
    y += 72;
  }

  // Mini stats note
  roundRect(ctx, 68, 482, w - 116, 110, 12);
  ctx.fillStyle = PALETTE.creamWarm;
  ctx.fill();
  ctx.strokeStyle = PALETTE.rule;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `700 17px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(say(data, 'RINGKASAN ARSIP', 'IN THE ARCHIVE'), 94, 504);

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 24px ${FONT_SANS}`;
  ctx.fillText(
    say(
      data,
      `${data.projectCount} proyek · ${data.certCount} sertifikat`,
      `${data.projectCount} projects · ${data.certCount} certificates`,
    ),
    94,
    538,
  );

  // Bold mustard callout box
  roundRect(ctx, 68, 632, w - 116, 134, 14);
  ctx.fillStyle = PALETTE.mustard;
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(68, 632, w - 116, 8);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 17px ${FONT_MONO}`;
  ctx.fillText(say(data, 'LANJUT EKSPLORASI', 'KEEP EXPLORING'), 96, 658);

  ctx.font = `800 26px ${FONT_MONO}`;
  drawWrappedText(ctx, say(data, 'KLIK DI SINI: SEMUA KARYA', 'CLICK HERE: ALL MY WORK'), 96, 694, w - 168, 32, 2);

  return finalizeTexture(canvas);
}

function drawDraftingGrid(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  drawPaperBase(ctx, w, h, seed);

  const step = 28;
  for (let x = 0; x <= w; x += step) {
    const major = x % (step * 5) === 0;
    ctx.strokeStyle = major ? 'rgba(86, 115, 124, 0.24)' : 'rgba(86, 115, 124, 0.1)';
    ctx.lineWidth = major ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += step) {
    const major = y % (step * 5) === 0;
    ctx.strokeStyle = major ? 'rgba(86, 115, 124, 0.24)' : 'rgba(86, 115, 124, 0.1)';
    ctx.lineWidth = major ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.strokeStyle = PALETTE.slate;
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, w - 44, h - 44);
}

export function makeSketchTexture(data: TerraceData): THREE.CanvasTexture {
  const w = 768;
  const h = 560;
  const { canvas, ctx } = makeCanvas(w, h);

  drawDraftingGrid(ctx, w, h, 606);

  const project = data.topProject ?? {
    title: 'Teras Nara Portfolio',
    type: 'WEB APP',
    desc: say(
      data,
      'Antarmuka interaktif dengan detail meja kayu dan sistem tema bilingual.',
      'An interactive desk in 3D, with themes in two languages.',
    ),
    techs: data.topTechs.slice(0, 4),
  };

  // Header metadata
  drawPill(ctx, project.type.toUpperCase(), 44, 44, {
    bg: PALETTE.forest,
    fg: PALETTE.cream,
    font: `800 16px ${FONT_MONO}`,
    padX: 14,
    height: 32,
  });

  ctx.fillStyle = PALETTE.slate;
  ctx.font = `700 16px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(say(data, 'LEMBAR SKETSA // 01', 'SKETCH SHEET // 01'), w - 44, 60);

  // Title
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 34px ${FONT_SANS}`;
  const titleLines = drawWrappedText(ctx, project.title, 44, 96, w - 88, 40, 2);

  // Wireframe mockup box
  const boxY = 96 + titleLines * 40 + 18;
  const boxW = 360;
  const boxH = 200;
  roundRect(ctx, 44, boxY, boxW, boxH, 10);
  ctx.fillStyle = '#fffdf8';
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Wireframe window bar
  ctx.fillStyle = PALETTE.creamWarm;
  ctx.fillRect(45, boxY + 1, boxW - 2, 30);
  ctx.beginPath();
  ctx.moveTo(44, boxY + 31);
  ctx.lineTo(44 + boxW, boxY + 31);
  ctx.stroke();
  [PALETTE.terracotta, PALETTE.mustard, PALETTE.forest].forEach((dot, i) => {
    ctx.fillStyle = dot;
    ctx.beginPath();
    ctx.arc(64 + i * 18, boxY + 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Wireframe layout internals
  ctx.strokeStyle = PALETTE.slate;
  ctx.lineWidth = 2;
  ctx.strokeRect(62, boxY + 48, 86, 134);
  ctx.fillStyle = 'rgba(40, 76, 61, 0.14)';
  ctx.fillRect(164, boxY + 48, 222, 62);
  ctx.strokeRect(164, boxY + 48, 222, 62);
  ctx.strokeRect(164, boxY + 124, 104, 58);
  ctx.strokeRect(282, boxY + 124, 104, 58);
  ctx.beginPath();
  ctx.moveTo(164, boxY + 48);
  ctx.lineTo(386, boxY + 110);
  ctx.moveTo(386, boxY + 48);
  ctx.lineTo(164, boxY + 110);
  ctx.strokeStyle = 'rgba(86, 115, 124, 0.45)';
  ctx.stroke();

  // Right column description
  ctx.fillStyle = PALETTE.forest;
  ctx.font = `800 15px ${FONT_MONO}`;
  ctx.fillText(say(data, 'RINGKASAN KONSEP', 'CONCEPT SUMMARY'), 432, boxY + 4);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 20px ${FONT_SANS}`;
  drawWrappedText(ctx, project.desc, 432, boxY + 30, w - 476, 27, 6);

  // Tech pills row at bottom
  let px = 44;
  const py = Math.max(boxY + boxH + 26, h - 90);
  for (const tech of project.techs.slice(0, 5)) {
    const label = tech.length > 16 ? `${tech.slice(0, 15)}…` : tech;
    ctx.font = `700 16px ${FONT_MONO}`;
    const pw = Math.ceil(ctx.measureText(label).width) + 24;
    if (px + pw > w - 44) break;
    drawPill(ctx, label, px, py, {
      bg: PALETTE.creamWarm,
      fg: PALETTE.ink,
      border: PALETTE.slate,
      font: `700 16px ${FONT_MONO}`,
      padX: 12,
      height: 32,
    });
    px += pw + 10;
  }

  return finalizeTexture(canvas);
}

export function makeSketchBackTexture(data: TerraceData): THREE.CanvasTexture {
  const w = 768;
  const h = 560;
  const { canvas, ctx } = makeCanvas(w, h);

  drawDraftingGrid(ctx, w, h, 607);

  ctx.fillStyle = PALETTE.forest;
  ctx.font = `800 22px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(say(data, 'ALUR ARSITEKTUR', 'ARCHITECTURE FLOW'), 46, 46);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 16px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText('REV. 02 · BOGOR', w - 46, 50);

  const drawNode = (x: number, y: number, nw: number, nh: number, title: string, sub: string, fill: string, fg: string) => {
    roundRect(ctx, x, y, nw, nh, 12);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 21px ${FONT_MONO}`;
    ctx.fillText(title, x + nw / 2, y + nh / 2 - 12);
    ctx.font = `600 15px ${FONT_SANS}`;
    drawWrappedText(ctx, sub, x + nw / 2, y + nh / 2 + 10, nw - 22, 18, 1);
  };

  const drawArrow = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const angle = Math.atan2(y2 - y1, x2 - x1);
    const len = 12;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - len * Math.cos(angle - 0.5), y2 - len * Math.sin(angle - 0.5));
    ctx.lineTo(x2 - len * Math.cos(angle + 0.5), y2 - len * Math.sin(angle + 0.5));
    ctx.closePath();
    ctx.fillStyle = PALETTE.ink;
    ctx.fill();
  };

  const mainTech = data.topTechs.slice(0, 2).join(' + ') || 'Next.js + TS';
  drawNode(56, 178, 184, 106, '01 · DATA', say(data, 'Firestore / Konten', 'Firestore / Content'), PALETTE.creamWarm, PALETTE.ink);
  drawNode(292, 178, 184, 106, '02 · UI/WEB', mainTech, PALETTE.forest, PALETTE.cream);
  drawNode(528, 178, 184, 106, '03 · DEPLOY', 'Edge & Caching', PALETTE.mustard, PALETTE.ink);
  drawNode(292, 358, 184, 96, 'AUTH & GUARD', say(data, 'Validasi · Rate Limit', 'Validation · Rate Limit'), PALETTE.terracotta, PALETTE.cream);

  drawArrow(240, 231, 290, 231);
  drawArrow(476, 231, 526, 231);
  drawArrow(384, 358, 384, 286);

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `600 16px ${FONT_MONO}`;
  const school = data.schoolLine || 'SMK Wikrama Bogor';
  const note = say(
    data,
    `CATATAN: ${data.projectCount} proyek aktif · ${school}`,
    `NOTE: ${data.projectCount} active projects · ${school}`,
  );
  drawWrappedText(ctx, note, 46, h - 66, w - 92, 22, 1);

  return finalizeTexture(canvas);
}

export function makeMugLabelTexture(ownerName: string): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const { canvas, ctx } = makeCanvas(w, h);

  drawPaperBase(ctx, w, h, 808, '#f5efe1');

  // Crisp terracotta + forest-green wrap bands
  ctx.fillStyle = PALETTE.forest;
  ctx.fillRect(0, 74, w, 46);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(0, 120, w, 18);
  ctx.fillStyle = PALETTE.forest;
  ctx.fillRect(0, 292, w, 18);

  const shortName = ownerName.trim().split(/\s+/)[0]?.toUpperCase() || 'NARA';
  const label = `KOPI BOGOR · ${shortName.slice(0, 10)}`;

  const drawStamp = (cx: number) => {
    // Minimal Gunung Salak line emblem
    ctx.strokeStyle = PALETTE.forest;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 46, 200);
    ctx.lineTo(cx - 12, 166);
    ctx.lineTo(cx + 12, 186);
    ctx.lineTo(cx + 30, 170);
    ctx.lineTo(cx + 48, 200);
    ctx.stroke();

    ctx.fillStyle = PALETTE.ink;
    ctx.font = `800 34px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, 232);

    ctx.fillStyle = PALETTE.terracotta;
    ctx.font = `700 16px ${FONT_MONO}`;
    ctx.fillText('SEDUHAN PAGI · SALAK', cx, 266);
  };

  // Duplicate on front/back quadrants so label stays visible from any angle
  drawStamp(w * 0.25);
  drawStamp(w * 0.75);

  return finalizeTexture(canvas);
}

export function makeLaptopScreenController(data: TerraceData, initialTimeLabel: string): {
  texture: THREE.CanvasTexture;
  update: (
    elapsed: number,
    hovered: InspectableId | 'laptop' | null,
    inspected: InspectableId | null,
    timeLabel: string,
  ) => void;
  dispose: () => void;
} {
  const w = 1024;
  const h = 640;
  const { canvas, ctx } = makeCanvas(w, h);
  const texture = finalizeTexture(canvas);

  let lastDraw = -1;
  let lastKey = '';

  const render = (
    elapsed: number,
    hovered: InspectableId | 'laptop' | null,
    inspected: InspectableId | null,
    timeLabel: string,
  ) => {
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(0, 0, w, h);

    // Subtle dot grid backdrop
    ctx.fillStyle = 'rgba(40, 76, 61, 0.08)';
    for (let y = 78; y < h; y += 28) {
      for (let x = 28; x < w; x += 28) {
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Header chrome bar
    ctx.fillStyle = PALETTE.forest;
    ctx.fillRect(0, 0, w, 54);
    [PALETTE.terracotta, PALETTE.mustard, '#6da388'].forEach((color, idx) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(28 + idx * 24, 27, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    roundRect(ctx, 130, 12, 460, 30, 8);
    ctx.fillStyle = PALETTE.forestInk;
    ctx.fill();
    ctx.fillStyle = PALETTE.creamWarm;
    ctx.font = `600 16px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('teras-nara.local // bogor', 148, 27);

    // Active time badge
    const badgeLabel = timeLabel.toUpperCase();
    ctx.font = `800 16px ${FONT_MONO}`;
    const bw = Math.ceil(ctx.measureText(badgeLabel).width) + 28;
    roundRect(ctx, w - bw - 22, 12, bw, 30, 8);
    ctx.fillStyle = PALETTE.mustard;
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.fillText(badgeLabel, w - 22 - bw / 2, 27);

    // Headline
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = PALETTE.forest;
    ctx.font = `800 46px ${FONT_SANS}`;
    ctx.fillText('TERAS NARA · BOGOR', 44, 82);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `700 22px ${FONT_SANS}`;
    drawWrappedText(ctx, `${data.ownerName} · ${data.roleLine}`, 44, 140, w - 88, 28, 1);

    // Status line
    const clickLaptop = say(data, 'KLIK LAPTOP · BUKA KARYA & KONTAK', 'CLICK THE LAPTOP · WORK & CONTACT');
    const statusText = inspected
      ? `${say(data, 'INSPEKSI', 'IN HAND')} // ${propName(data, inspected).toUpperCase()}`
      : hovered === 'laptop'
        ? clickLaptop
        : hovered
          ? `${say(data, 'SOROT', 'POINTING AT')} // ${propName(data, hovered).toUpperCase()}`
          : say(data, 'STANDBY // KLIK OBJEK ATAU LAPTOP', 'STANDBY // CLICK AN OBJECT OR THE LAPTOP');

    roundRect(ctx, 44, 188, w - 88, 52, 10);
    ctx.fillStyle = inspected || hovered === 'laptop' ? PALETTE.mustard : hovered ? PALETTE.creamWarm : '#eae2cd';
    ctx.fill();
    ctx.strokeStyle = inspected || hovered === 'laptop' ? PALETTE.ink : PALETTE.forest;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = inspected || hovered === 'laptop' ? PALETTE.ink : PALETTE.forestDark;
    ctx.font = `800 21px ${FONT_MONO}`;
    ctx.textBaseline = 'middle';
    ctx.fillText(statusText, 68, 214);

    // Mustard progress bar (projectCount + certCount)
    const total = data.projectCount + data.certCount;
    const target = Math.max(12, total);
    const fillRatio = Math.min(1, total / target);

    ctx.textBaseline = 'top';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `800 17px ${FONT_MONO}`;
    ctx.fillText(
      say(
        data,
        `ARSIP PORTOFOLIO  ·  ${data.projectCount} KARYA + ${data.certCount} SERTIFIKAT`,
        `PORTFOLIO ARCHIVE  ·  ${data.projectCount} PROJECTS + ${data.certCount} CERTIFICATES`,
      ),
      44,
      268,
    );

    roundRect(ctx, 44, 298, w - 88, 26, 8);
    ctx.fillStyle = '#ddd4bd';
    ctx.fill();
    if (fillRatio > 0) {
      roundRect(ctx, 44, 298, Math.max(24, (w - 88) * fillRatio), 26, 8);
      ctx.fillStyle = PALETTE.mustard;
      ctx.fill();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Dark forest-ink live-typing terminal
    const termY = 352;
    const termH = 248;
    roundRect(ctx, 44, termY, w - 88, termH, 14);
    ctx.fillStyle = PALETTE.forestInk;
    ctx.fill();
    ctx.strokeStyle = PALETTE.forest;
    ctx.lineWidth = 3;
    ctx.stroke();

    const termLines = [
      '$ nara --status ready',
      say(data, 'lokasi: Bogor // Salak view', 'location: Bogor // Salak view'),
      say(
        data,
        `karya: ${data.projectCount} | sertifikat: ${data.certCount}`,
        `projects: ${data.projectCount} | certificates: ${data.certCount}`,
      ),
      `${say(data, 'waktu', 'time')}: ${timeLabel}`,
      hovered === 'laptop'
        ? clickLaptop.toLowerCase()
        : hovered
          ? `${say(data, 'fokus', 'focus')}: ${propName(data, hovered).toLowerCase()} (${say(data, 'klik untuk detail', 'click for details')})`
          : inspected
            ? `${say(data, 'aktif', 'open')}: ${propName(data, inspected).toLowerCase()}`
            : clickLaptop,
    ];

    const charRate = 26;
    const typedCount = Math.floor(elapsed * charRate);
    let budget = Math.max(24, typedCount % (termLines.join('').length + 90));
    const cursorOn = Math.floor(elapsed * 2) % 2 === 0;

    ctx.font = `600 22px ${FONT_MONO}`;
    ctx.textBaseline = 'top';
    let ty = termY + 30;
    let cursorPos: { x: number; y: number } | null = null;

    termLines.forEach((line, idx) => {
      const visible = idx < 2 ? line : line.slice(0, Math.max(0, budget));
      if (idx >= 2) budget -= line.length;
      ctx.fillStyle = idx === 0 ? PALETTE.mustard : idx === 4 ? '#9fd0b4' : PALETTE.creamWarm;
      ctx.fillText(visible, 74, ty);
      if (idx >= 2 && !cursorPos && visible.length < line.length) {
        cursorPos = { x: 74 + ctx.measureText(visible).width + 4, y: ty };
      }
      ty += 38;
    });

    if (cursorOn) {
      const pos = cursorPos ?? { x: 74 + ctx.measureText(termLines[termLines.length - 1]).width + 4, y: ty - 38 };
      ctx.fillStyle = PALETTE.mustard;
      ctx.fillRect(pos.x, pos.y + 2, 13, 22);
    }

    texture.needsUpdate = true;
  };

  render(0, null, null, initialTimeLabel);

  return {
    texture,
    update(elapsed, hovered, inspected, timeLabel) {
      const stateKey = `${hovered ?? ''}|${inspected ?? ''}|${timeLabel}`;
      const stateChanged = stateKey !== lastKey;
      // ponytail: throttle ambient terminal redraws to ~12fps; upgrade to offscreen layer if laptop fills viewport
      if (!stateChanged && lastDraw >= 0 && elapsed - lastDraw < 1 / 12) return;
      lastKey = stateKey;
      lastDraw = elapsed;
      render(elapsed, hovered, inspected, timeLabel);
    },
    dispose() {
      texture.dispose();
    },
  };
}

export function makeSoftDotTexture(): THREE.CanvasTexture {
  const size = 128;
  const { canvas, ctx } = makeCanvas(size, size);
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 248, 224, 1)');
  grad.addColorStop(0.35, 'rgba(247, 236, 198, 0.72)');
  grad.addColorStop(0.7, 'rgba(238, 190, 84, 0.18)');
  grad.addColorStop(1, 'rgba(238, 190, 84, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(canvas);
}
