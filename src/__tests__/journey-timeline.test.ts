import { describe, expect, it } from 'vitest';
import { isOngoing, sortJourney, topTechnologies } from '@/lib/journey';

const ids = (entries: { id: string; year?: string }[]) => sortJourney(entries).map((e) => e.id);

describe('sortJourney', () => {
  const smp = { id: 'smp', year: '2022-2025' };
  const smk = { id: 'smk', year: '2025-NOW' };

  it('puts the oldest start year first', () => {
    expect(ids([smk, smp])).toEqual(['smp', 'smk']);
    expect(ids([smp, smk])).toEqual(['smp', 'smk']);
  });

  it('puts what ended earlier first when both start in the same year', () => {
    const course = { id: 'course', year: '2025' };
    const club = { id: 'club', year: '2025 - 2026' };
    expect(ids([smk, club, course])).toEqual(['course', 'club', 'smk']);
  });

  it('puts entries without a year last', () => {
    expect(ids([{ id: 'none' }, { id: 'blank', year: '' }, smk, smp])).toEqual(['smp', 'smk', 'none', 'blank']);
    expect(ids([{ id: 'only-now', year: 'Sekarang' }, smp])).toEqual(['smp', 'only-now']);
  });

  it('keeps the given order for equal periods', () => {
    expect(ids([{ id: 'a', year: '2024-2025' }, { id: 'b', year: '2024 - 2025' }])).toEqual(['a', 'b']);
  });

  it('returns a new list and leaves its input alone', () => {
    const input = [smk, smp];
    expect(sortJourney(input)).not.toBe(input);
    expect(input).toEqual([smk, smp]);
    expect(sortJourney([])).toEqual([]);
  });
});

describe('isOngoing', () => {
  it.each(['2025-NOW', '2025 - sekarang', '2025 - Present', '2025 - kini'])('is true for %s', (year) => {
    expect(isOngoing(year)).toBe(true);
  });

  it.each(['2022-2025', '2025', '', undefined])('is false for %s', (year) => {
    expect(isOngoing(year)).toBe(false);
  });

  it('does not match a longer word that contains one of them', () => {
    expect(isOngoing('2024 (presentasi)')).toBe(false);
  });
});

describe('topTechnologies', () => {
  const projects = [
    { technologies: ['React', 'TypeScript'] },
    { technologies: ['TypeScript', 'CSS'] },
    { technologies: ['TypeScript', 'React', 'Firebase'] },
  ];

  it('lists the most used first and sorts ties by name', () => {
    expect(topTechnologies(projects, 12)).toEqual([
      ['TypeScript', 3],
      ['React', 2],
      ['CSS', 1],
      ['Firebase', 1],
    ]);
  });

  it('stops at the limit', () => {
    expect(topTechnologies(projects, 2)).toEqual([['TypeScript', 3], ['React', 2]]);
  });

  it('trims names and skips empty ones', () => {
    expect(topTechnologies([{ technologies: [' React ', '', '   '] }, { technologies: ['React'] }], 12)).toEqual([['React', 2]]);
  });

  it('counts projects, so a name repeated inside one project counts once', () => {
    expect(topTechnologies([{ technologies: ['React', 'React '] }], 12)).toEqual([['React', 1]]);
  });

  it('accepts projects without technologies', () => {
    expect(topTechnologies([{}, { technologies: [] }], 12)).toEqual([]);
    expect(topTechnologies([], 12)).toEqual([]);
  });
});
