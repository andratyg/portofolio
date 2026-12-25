import { base64ToBytes, bytesToBase64 } from '@/lib/cv-storage';

/** Every visitor downloads the stored logos with the public data, so one may take at most this many characters. */
export const MAX_STORED_PICTURE = 60_000;

const LONGEST_SIDE = 512;
const QUALITIES = [0.85, 0.7, 0.55];
/** The kinds `safeExperienceImageUrl` lets the site show. */
const SHOWN_AS_IS = ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif'];

type Encode = (side: number, type: 'image/webp' | 'image/jpeg', quality: number) => string;

/**
 * Picks the size and quality for a picture: less quality first, then fewer pixels, until it fits.
 * `encode` gives the picture with that longest side as a data URI.
 */
export function fitPicture(longestSide: number, encode: Encode): string {
  for (let side = Math.min(longestSide, LONGEST_SIDE); side >= 1; side = Math.floor(side * 0.75)) {
    for (const quality of QUALITIES) {
      let picture = encode(side, 'image/webp', quality);
      // A browser that cannot write WebP gives back a PNG, whatever the quality.
      if (picture.length > MAX_STORED_PICTURE && picture.startsWith('data:image/png')) {
        picture = encode(side, 'image/jpeg', quality);
      }
      if (picture.length <= MAX_STORED_PICTURE) return picture;
    }
  }
  throw new Error('Gambar ini tidak bisa dikecilkan. Coba gambar lain.');
}

const drawing = (bitmap: ImageBitmap): Encode => (side, type, quality) => {
  const scale = side / Math.max(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Browser ini tidak bisa mengecilkan gambar.');
  if (type === 'image/jpeg') {
    // JPEG has no transparency, and the site shows these pictures on white.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(type, quality);
};

/** Makes an uploaded picture small enough to store with the data, as a data URI. Throws when it cannot be read as a picture. */
export async function shrinkPicture(picture: Blob): Promise<string> {
  const bitmap = await createImageBitmap(picture).catch(() => {
    throw new Error('Berkas ini tidak bisa dibaca sebagai gambar. Pakai PNG, JPG, WebP, AVIF, atau GIF.');
  });
  try {
    const start = `data:${picture.type};base64,`;
    // Base64 writes every three bytes as four characters.
    const fits = start.length + Math.ceil(picture.size / 3) * 4 <= MAX_STORED_PICTURE;
    if (fits && SHOWN_AS_IS.includes(picture.type)) {
      return start + bytesToBase64(new Uint8Array(await picture.arrayBuffer()));
    }
    return fitPicture(Math.max(bitmap.width, bitmap.height), drawing(bitmap));
  } finally {
    bitmap.close();
  }
}

/** The same for a picture that is already stored as text. A link, or one that is small enough, comes back unchanged. */
export async function shrinkStoredPicture(imageUrl: string): Promise<string> {
  if (!imageUrl.startsWith('data:') || imageUrl.length <= MAX_STORED_PICTURE) return imageUrl;
  const type = imageUrl.slice('data:'.length, imageUrl.indexOf(';'));
  // Not with fetch(): the site's security policy may block that for a data: address.
  const bytes = base64ToBytes(imageUrl.slice(imageUrl.indexOf(',') + 1));
  return shrinkPicture(new Blob([new Uint8Array(bytes)], { type }));
}
