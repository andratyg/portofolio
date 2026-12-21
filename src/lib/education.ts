import type { Experience } from '@/lib/types';

const SCHOOL_TYPE = /sekolah|pendidikan|school|education|kuliah|kampus/i;
const SCHOOL_NAME =
  /\b(SD|SDN|SDIT|MI|SMP|SMPN|SMPIT|MTS|MTSN|SMA|SMAN|SMK|SMKN|MA|MAN|universitas|university|institut|institute|politeknik|polytechnic|sekolah|akademi|STMIK|STIKOM)\b/i;
const GENERIC_ROLE = /^(siswa|murid|pelajar|student|mahasiswa)$/i;

/** True for a riwayat entry that is a school, by its type or its name. */
export function isEducationEntry(exp: Experience): boolean {
  if (exp.type && SCHOOL_TYPE.test(exp.type)) return true;
  return SCHOOL_NAME.test(exp.company || '') || SCHOOL_NAME.test(exp.titleId || '');
}

function firstYear(period: string): number {
  const m = period.match(/\d{4}/);
  return m ? Number(m[0]) : 0;
}

/** School entries from the admin riwayat, newest first. */
export function getEducationEntries(experiences: Experience[]): Experience[] {
  return experiences
    .filter(isEducationEntry)
    .sort((a, b) => firstYear(b.year || '') - firstYear(a.year || ''));
}

/** The line under the school name: the entry's title, unless it only says "Siswa". */
export function educationProgram(exp: Experience, language: 'id' | 'en' | string): string {
  const title = (language === 'id' ? exp.titleId || exp.titleEn : exp.titleEn || exp.titleId) || '';
  return GENERIC_ROLE.test(title.trim()) ? '' : title.trim();
}

/** Period as written in admin, with "now" words shown in the CV's language. */
export function educationPeriod(period: string, language: 'id' | 'en' | string): string {
  const now = language === 'id' ? 'Sekarang' : 'Present';
  return (period || '')
    .replace(/\s*-\s*/g, ' – ')
    .replace(/\b(now|sekarang|present|kini)\b/gi, now);
}
