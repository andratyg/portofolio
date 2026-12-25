import { describe, expect, it } from 'vitest';
import { certificateDate, certificateIssuer, certificateTime } from '@/lib/certificate';
import type { Certificate } from '@/lib/types';

/** Every way the dates are really typed in the admin form today. */
const TYPED: [raw: string, time: number, id: string, en: string][] = [
  ['Jan 9, 2026', 20260109, '9 Jan 2026', 'Jan 9, 2026'],
  ['16 APRIL 2026', 20260416, '16 Apr 2026', 'Apr 16, 2026'],
  ['MEI-2026', 20260500, 'Mei 2026', 'May 2026'],
  ['22 jul 2026', 20260722, '22 Jul 2026', 'Jul 22, 2026'],
  ['9 September 2026', 20260909, '9 Sep 2026', 'Sep 9, 2026'],
  ['11 Mei 2026', 20260511, '11 Mei 2026', 'May 11, 2026'],
  ['Sep 26, 2025', 20250926, '26 Sep 2025', 'Sep 26, 2025'],
  ['2026', 20260000, '2026', '2026'],
  ['2025', 20250000, '2025', '2025'],
];

const MONTHS: [id: string, en: string, time: number, spellings: string[]][] = [
  ['3 Jan 2026', 'Jan 3, 2026', 20260103, ['Januari', 'January', 'Jan']],
  ['3 Feb 2026', 'Feb 3, 2026', 20260203, ['Februari', 'February', 'Feb', 'Pebruari']],
  ['3 Mar 2026', 'Mar 3, 2026', 20260303, ['Maret', 'March', 'Mar']],
  ['3 Apr 2026', 'Apr 3, 2026', 20260403, ['April', 'Apr']],
  ['3 Mei 2026', 'May 3, 2026', 20260503, ['Mei', 'May']],
  ['3 Jun 2026', 'Jun 3, 2026', 20260603, ['Juni', 'June', 'Jun']],
  ['3 Jul 2026', 'Jul 3, 2026', 20260703, ['Juli', 'July', 'Jul']],
  ['3 Agu 2026', 'Aug 3, 2026', 20260803, ['Agustus', 'August', 'Agu', 'Aug', 'Agt', 'Ags']],
  ['3 Sep 2026', 'Sep 3, 2026', 20260903, ['September', 'Sep', 'Sept']],
  ['3 Okt 2026', 'Oct 3, 2026', 20261003, ['Oktober', 'October', 'Okt', 'Oct']],
  ['3 Nov 2026', 'Nov 3, 2026', 20261103, ['November', 'Nov', 'Nopember']],
  ['3 Des 2026', 'Dec 3, 2026', 20261203, ['Desember', 'December', 'Des', 'Dec']],
];

describe('certificate dates', () => {
  it.each(TYPED)('reads "%s"', (raw, time, id, en) => {
    expect(certificateTime(raw)).toBe(time);
    expect(certificateDate(raw, 'id')).toBe(id);
    expect(certificateDate(raw, 'en')).toBe(en);
  });

  it.each(MONTHS)('reads every spelling of "%s", in any case', (id, en, time, spellings) => {
    for (const month of spellings) {
      for (const raw of [`3 ${month} 2026`, `${month.toUpperCase()} 3, 2026`, `3-${month.toLowerCase()}-2026`]) {
        expect(certificateTime(raw), raw).toBe(time);
        expect(certificateDate(raw, 'id'), raw).toBe(id);
        expect(certificateDate(raw, 'en'), raw).toBe(en);
      }
    }
  });

  it('puts the newest first when sorted', () => {
    const newestFirst = TYPED.map(([raw]) => raw).sort((a, b) => certificateTime(b) - certificateTime(a));
    expect(newestFirst).toEqual([
      '9 September 2026',
      '22 jul 2026',
      '11 Mei 2026',
      'MEI-2026',
      '16 APRIL 2026',
      'Jan 9, 2026',
      '2026',
      'Sep 26, 2025',
      '2025',
    ]);
  });

  it('takes the day from the number next to the month', () => {
    expect(certificateDate('Batch 12, 5 Mei 2026', 'id')).toBe('5 Mei 2026');
    expect(certificateDate('Batch 3, Jan 9, 2026', 'en')).toBe('Jan 9, 2026');
    expect(certificateDate('January 9th, 2026', 'en')).toBe('Jan 9, 2026');
    expect(certificateDate('09 Mei 2026', 'id')).toBe('9 Mei 2026');
  });

  it('leaves the day out when no number belongs to the month', () => {
    expect(certificateDate('Batch 12, Mei 2026', 'id')).toBe('Mei 2026');
    expect(certificateTime('Mei 2026, 40 jam')).toBe(20260500);
  });

  it('does not take a word that only starts like a month for one', () => {
    expect(certificateTime('Desain 2026')).toBe(20260000);
    expect(certificateDate('Marketing 2026', 'en')).toBe('Marketing 2026');
  });

  it('returns text it cannot read as it was typed, trimmed', () => {
    expect(certificateDate('  2026-01-09 ', 'id')).toBe('2026-01-09');
    expect(certificateDate(' 9 Mei ', 'id')).toBe('9 Mei');
    expect(certificateDate('segera', 'en')).toBe('segera');
    expect(certificateDate(undefined, 'id')).toBe('');
  });

  it('gives 0 without a year', () => {
    expect(certificateTime('9 Mei')).toBe(0);
    expect(certificateTime('segera')).toBe(0);
    expect(certificateTime('')).toBe(0);
    expect(certificateTime(undefined)).toBe(0);
  });
});

describe('certificateIssuer', () => {
  it.each([
    [' Dicoding Indonesia', 'Dicoding Indonesia'],
    ['Dicoding dan DBS Foundation.', 'Dicoding dan DBS Foundation'],
    ['Dicoding dan DBS Foundation . ', 'Dicoding dan DBS Foundation'],
    ['Google  Developer\n Groups ', 'Google Developer Groups'],
    ['From Your Learning Builder - Plans', 'From Your Learning Builder - Plans'],
    ['Revou', 'Revou'],
    ['   ', ''],
  ])('cleans "%s"', (issuer, expected) => {
    expect(certificateIssuer({ issuer })).toBe(expected);
  });

  it('gives empty text when the certificate has no issuer', () => {
    expect(certificateIssuer({} as Certificate)).toBe('');
  });
});
