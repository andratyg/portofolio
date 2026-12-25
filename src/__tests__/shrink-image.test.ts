import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { safeExperienceImageUrl } from '@/components/site/experience-dialog';
import { MAX_STORED_PICTURE, fitPicture, shrinkPicture, shrinkStoredPicture } from '@/lib/shrink-image';

/**
 * Encodes like a canvas would: more pixels and more quality take more room. Without WebP it
 * answers with a PNG, which has no quality setting and is larger.
 */
function encoder({ perPixel, webp = true }: { perPixel: number; webp?: boolean }) {
  return (pixels: number, type: string, quality: number) => {
    const png = type === 'image/webp' && !webp;
    const length = Math.round(pixels * perPixel * (png ? 3 : quality));
    return `data:${png ? 'image/png' : type};base64,${'A'.repeat(length)}`;
  };
}

describe('choosing the size and the quality', () => {
  /** Lets it choose for a square picture, and gives back what it took and everything it tried. */
  function choose(longestSide: number, room: Parameters<typeof encoder>[0]) {
    const tried: { side: number; type: string; quality: number }[] = [];
    const encode = encoder(room);
    const picture = fitPicture(longestSide, (side, type, quality) => {
      tried.push({ side, type, quality });
      return encode(side * side, type, quality);
    });
    return { picture, tried, last: tried[tried.length - 1] };
  }

  it.each([
    [4000, 512],
    [512, 512],
    [48, 48],
    [1, 1],
  ])('draws a picture of %i px at %i px', (longestSide, side) => {
    const { picture, tried } = choose(longestSide, { perPixel: 0.1 });
    expect(tried).toEqual([{ side, type: 'image/webp', quality: 0.85 }]);
    expect(picture).toMatch(/^data:image\/webp;base64,/);
  });

  it('gives up some quality before it gives up pixels', () => {
    const { picture, last } = choose(4000, { perPixel: 0.3 });
    expect(picture.length).toBeLessThanOrEqual(MAX_STORED_PICTURE);
    expect(last.side).toBe(512);
    expect(last.quality).toBeLessThan(0.85);
  });

  it('gives up pixels when lower quality is not enough', () => {
    const { picture, tried, last } = choose(4000, { perPixel: 1 });
    expect(picture.length).toBeLessThanOrEqual(MAX_STORED_PICTURE);
    expect(last.side).toBeLessThan(512);
    expect(Math.min(...tried.map(({ quality }) => quality))).toBeGreaterThanOrEqual(0.5);
  });

  it('keeps the PNG of a browser without WebP when that fits', () => {
    const { picture, last } = choose(4000, { perPixel: 0.05, webp: false });
    expect(picture).toMatch(/^data:image\/png;base64,/);
    expect(last.side).toBe(512);
  });

  it('uses JPEG in a browser without WebP when the PNG is too large', () => {
    const { picture, last } = choose(4000, { perPixel: 0.1, webp: false });
    expect(picture).toMatch(/^data:image\/jpeg;base64,/);
    expect(picture.length).toBeLessThanOrEqual(MAX_STORED_PICTURE);
    expect(last).toEqual({ side: 512, type: 'image/jpeg', quality: 0.85 });
  });

  it('stops when nothing gets small enough', () => {
    expect(() => fitPicture(4000, () => 'A'.repeat(MAX_STORED_PICTURE + 1))).toThrow(/tidak bisa dikecilkan/);
  });
});

describe('a picture in the browser', () => {
  /** The picture in the file, and whether this browser can write WebP. */
  const browser = { width: 0, height: 0, webp: true };
  /** What was drawn on each canvas, in order. */
  let canvases: { width: number; height: number; drawn: string[] }[] = [];
  /** The files the browser was asked to read as a picture. */
  let read: Blob[] = [];

  beforeEach(() => {
    Object.assign(browser, { width: 2000, height: 1000, webp: true });
    canvases = [];
    read = [];
    vi.stubGlobal('createImageBitmap', async (file: Blob) => {
      read.push(file);
      if ((await file.text()).startsWith('Halo')) throw new DOMException('The source image could not be decoded.');
      return { width: browser.width, height: browser.height, close: () => {} };
    });
    vi.stubGlobal('document', {
      createElement: () => {
        const canvas = {
          width: 300,
          height: 150,
          drawn: [] as string[],
          getContext: () => ({
            fillStyle: '#000000',
            fillRect(...area: number[]) {
              canvas.drawn.push(`${this.fillStyle} on ${area}`);
            },
            drawImage(_picture: unknown, ...area: number[]) {
              canvas.drawn.push(`the picture on ${area}`);
            },
          }),
          toDataURL: (type: string, quality: number) =>
            encoder({ perPixel: 0.2, webp: browser.webp })(canvas.width * canvas.height, type, quality),
        };
        canvases.push(canvas);
        return canvas;
      },
    });
    // The site's security policy may stop this for a data: address.
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('Failed to fetch');
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  const file = (bytes: number, type: string) => new Blob([new Uint8Array(bytes).fill(7)], { type });

  it.each(['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif'])('keeps a small %s as it is', async (type) => {
    const stored = await shrinkPicture(new Blob([new Uint8Array([1, 2, 3])], { type }));
    expect(stored).toBe(`data:${type};base64,AQID`);
    expect(safeExperienceImageUrl(stored)).toBe(stored);
  });

  it('keeps one that just fits, and shrinks one that is a byte too large', async () => {
    const fits = Math.floor((MAX_STORED_PICTURE - 'data:image/png;base64,'.length) / 4) * 3;
    const kept = await shrinkPicture(file(fits, 'image/png'));
    expect(kept).toMatch(/^data:image\/png;base64,BwcH/);
    expect(kept.length).toBeLessThanOrEqual(MAX_STORED_PICTURE);
    expect(canvases).toEqual([]);

    const shrunk = await shrinkPicture(file(fits + 1, 'image/png'));
    expect(shrunk).toMatch(/^data:image\/webp;base64,/);
    expect(shrunk.length).toBeLessThanOrEqual(MAX_STORED_PICTURE);
    expect(safeExperienceImageUrl(shrunk)).toBe(shrunk);
  });

  it('turns a kind the site does not show into one it does, however small', async () => {
    const stored = await shrinkPicture(file(3, 'image/bmp'));
    expect(safeExperienceImageUrl(stored)).toBe(stored);
  });

  it.each([
    ['wide', 2000, 1000, 512, 256],
    ['tall', 1000, 3000, 171, 512],
    ['small', 300, 200, 300, 200],
    ['very thin', 3000, 2, 512, 1],
  ])('draws a %s picture whole and never larger than it is', async (_, width, height, drawnWidth, drawnHeight) => {
    Object.assign(browser, { width, height });
    await shrinkPicture(file(90_000, 'image/png'));
    expect(canvases[0]).toMatchObject({
      width: drawnWidth,
      height: drawnHeight,
      drawn: [`the picture on 0,0,${drawnWidth},${drawnHeight}`],
    });
  });

  it('puts white behind a JPEG, which has no transparency', async () => {
    Object.assign(browser, { width: 1000, height: 1000, webp: false });
    const stored = await shrinkPicture(file(90_000, 'image/png'));
    expect(stored).toMatch(/^data:image\/jpeg;base64,/);
    expect(canvases.at(-1)?.drawn).toEqual(['#ffffff on 0,0,512,512', 'the picture on 0,0,512,512']);
  });

  it('refuses a file that is not a picture, also when it is small', async () => {
    await expect(shrinkPicture(new Blob(['Halo'], { type: 'image/png' }))).rejects.toThrow(/tidak bisa dibaca sebagai gambar/);
  });

  it.each([
    ['nothing', ''],
    ['a file of the site', '/logo.png'],
    ['a long link', `https://example.com/${'a'.repeat(MAX_STORED_PICTURE)}`],
    ['a small stored picture', 'data:image/png;base64,AQID'],
  ])('leaves %s alone', async (_, imageUrl) => {
    expect(await shrinkStoredPicture(imageUrl)).toBe(imageUrl);
    expect(read).toEqual([]);
  });

  it('shrinks a large picture that is already stored', async () => {
    const logo = Buffer.from(new Uint8Array(180_000).map((_, i) => i));
    const stored = await shrinkStoredPicture(`data:image/png;base64,${logo.toString('base64')}`);
    expect(stored.length).toBeLessThanOrEqual(MAX_STORED_PICTURE);
    expect(safeExperienceImageUrl(stored)).toBe(stored);
    expect(read[0].type).toBe('image/png');
    expect(logo.equals(Buffer.from(await read[0].arrayBuffer()))).toBe(true);
  });
});
