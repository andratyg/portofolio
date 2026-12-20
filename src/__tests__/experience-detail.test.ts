import { describe, expect, it } from 'vitest';
import { getExperienceActivities, safeExperienceImageUrl } from '@/components/site/experience-dialog';
import type { Experience } from '@/lib/types';

const baseExperience: Experience = {
  id: 'exp-1',
  year: '2024',
  titleId: 'Siswa PPLG',
  titleEn: 'Software Engineering Student',
  company: 'SMK Wikrama Bogor',
  descriptionId: 'Belajar web development.',
  descriptionEn: 'Learning web development.',
};

describe('safeExperienceImageUrl', () => {
  it('accepts https, single-slash relative, and base64 raster data URIs', () => {
    expect(safeExperienceImageUrl('  https://example.com/photo.jpg  ')).toBe(
      'https://example.com/photo.jpg',
    );
    expect(safeExperienceImageUrl('/images/wikrama.webp')).toBe('/images/wikrama.webp');
    expect(safeExperienceImageUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(
      'data:image/png;base64,iVBORw0KGgo=',
    );
    expect(safeExperienceImageUrl('data:image/jpeg;base64,/9j/4AAQ')).toBe(
      'data:image/jpeg;base64,/9j/4AAQ',
    );
    expect(safeExperienceImageUrl('data:image/webp;base64,UklGRg==')).toBe(
      'data:image/webp;base64,UklGRg==',
    );
    expect(safeExperienceImageUrl('data:image/avif;base64,AAAA')).toBe(
      'data:image/avif;base64,AAAA',
    );
    expect(safeExperienceImageUrl('data:image/gif;base64,R0lGODlh')).toBe(
      'data:image/gif;base64,R0lGODlh',
    );
  });

  it('rejects unsafe, malformed, empty, or SVG URLs', () => {
    expect(safeExperienceImageUrl(undefined)).toBeUndefined();
    expect(safeExperienceImageUrl('')).toBeUndefined();
    expect(safeExperienceImageUrl('   ')).toBeUndefined();
    expect(safeExperienceImageUrl('https://')).toBeUndefined();
    expect(safeExperienceImageUrl('http://example.com/photo.jpg')).toBeUndefined();
    expect(safeExperienceImageUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeExperienceImageUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBeUndefined();
    expect(safeExperienceImageUrl('data:image/png;base64,')).toBeUndefined();
    expect(safeExperienceImageUrl('//evil.example/photo.png')).toBeUndefined();
    expect(safeExperienceImageUrl('https://example.com/my photo.jpg')).toBeUndefined();
    expect(safeExperienceImageUrl('/images/photo\n.jpg')).toBeUndefined();
  });
});

describe('getExperienceActivities', () => {
  it('prefers the active language, trims entries, and drops blank lines', () => {
    const exp: Experience = {
      ...baseExperience,
      activitiesId: ['  Membangun aplikasi kasir  ', '', '   ', 'Juara lomba web'],
      activitiesEn: ['Built a POS app', '   ', 'Web competition winner'],
    };

    expect(getExperienceActivities(exp, 'id')).toEqual([
      'Membangun aplikasi kasir',
      'Juara lomba web',
    ]);
    expect(getExperienceActivities(exp, 'en')).toEqual([
      'Built a POS app',
      'Web competition winner',
    ]);
  });

  it('falls back to the other language when the active list is empty or blank', () => {
    const onlyEn: Experience = {
      ...baseExperience,
      activitiesId: ['   ', ''],
      activitiesEn: [' Led frontend sprint '],
    };
    expect(getExperienceActivities(onlyEn, 'id')).toEqual(['Led frontend sprint']);

    const onlyId: Experience = {
      ...baseExperience,
      activitiesId: [' Merancang UI dashboard '],
    };
    expect(getExperienceActivities(onlyId, 'en')).toEqual(['Merancang UI dashboard']);
  });

  it('returns an empty array when both activity lists are undefined', () => {
    expect(getExperienceActivities(baseExperience, 'id')).toEqual([]);
    expect(getExperienceActivities(baseExperience, 'en')).toEqual([]);
  });
});
