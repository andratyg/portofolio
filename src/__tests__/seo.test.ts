import { describe, expect, it } from 'vitest';
import { metaDescription } from '@/lib/seo';

describe('metaDescription', () => {
  it('keeps short text as it is, with spaces tidied', () => {
    expect(metaDescription('  Halo   dunia  ')).toBe('Halo dunia');
  });

  it('cuts long text at a word and stays within the limit', () => {
    const long = 'Kata '.repeat(60);
    const out = metaDescription(long, 155);
    expect(out.length).toBeLessThanOrEqual(155);
    expect(out.endsWith('…')).toBe(true);
    expect(out).not.toMatch(/Kat…$/);
  });

  it('drops trailing punctuation before the ellipsis', () => {
    const out = metaDescription(`${'a'.repeat(100)}, ${'b'.repeat(80)}`, 110);
    expect(out).toBe(`${'a'.repeat(100)}…`);
  });
});
