import { describe, expect, it } from 'vitest';
import type { Experience } from '@/lib/types';
import { getEducationEntries, educationProgram, educationPeriod, isEducationEntry } from '@/lib/education';

const exp = (o: Partial<Experience>): Experience => ({
  id: o.id || 'x', year: '', titleId: '', titleEn: '', company: '', descriptionId: '', descriptionEn: '', ...o,
});

describe('education entries from riwayat', () => {
  const smp = exp({ id: 'smp', company: 'SMPN 1 CIGOMBONG', titleId: 'Siswa', titleEn: 'Student', year: '2022-2025' });
  const smk = exp({ id: 'smk', company: 'SMK WIKRAMA Bogor', titleId: 'Siswa', titleEn: 'Student', year: '2025-NOW' });
  const magang = exp({ id: 'mg', company: 'PT Contoh', titleId: 'Frontend Intern', type: 'Magang', year: '2027' });

  it('keeps schools only, newest first', () => {
    expect(getEducationEntries([smp, magang, smk]).map((e) => e.id)).toEqual(['smk', 'smp']);
  });

  it('accepts a school by its type', () => {
    expect(isEducationEntry(exp({ company: 'Bimbel Juara', type: 'Sekolah' }))).toBe(true);
    expect(isEducationEntry(magang)).toBe(false);
  });

  it('hides a title that only says Siswa', () => {
    expect(educationProgram(smk, 'id')).toBe('');
    expect(educationProgram(exp({ titleId: 'Pengembangan Perangkat Lunak & Gim (PPLG)', titleEn: 'Software & Game Development' }), 'en')).toBe('Software & Game Development');
  });

  it('writes the period in the CV language', () => {
    expect(educationPeriod('2025-NOW', 'id')).toBe('2025 – Sekarang');
    expect(educationPeriod('2025 - sekarang', 'en')).toBe('2025 – Present');
    expect(educationPeriod('2022-2025', 'id')).toBe('2022 – 2025');
  });
});
