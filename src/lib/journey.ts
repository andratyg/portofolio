import { educationPeriod, educationProgram } from '@/lib/education';
import { pick } from '@/lib/profile';
import type { Experience } from '@/lib/types';

const NOW_WORD = /\b(now|sekarang|present|kini)\b/i;

/** Sorts after any real year: the end of an ongoing entry, or an entry without a year. */
const LATER = 9999;

/** True for a period that is still running, like "2025-NOW" or "2025 - sekarang". */
export function isOngoing(year?: string): boolean {
  return NOW_WORD.test(year ?? '');
}

function yearSpan(year?: string): [start: number, end: number] {
  const years = year?.match(/\d{4}/g)?.map(Number) ?? [];
  if (years.length === 0) return [LATER, LATER];
  return [years[0], isOngoing(year) ? LATER : years[years.length - 1]];
}

/** Oldest first. In the same start year, what ended earlier goes first; entries without a year go last. */
export function sortJourney<T extends { year?: string }>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => {
    const [startA, endA] = yearSpan(a.year);
    const [startB, endB] = yearSpan(b.year);
    return startA - startB || endA - endB;
  });
}

/** Return trimmed non-empty highlights in the active language, falling back to the other. */
export function getExperienceActivities(exp: Experience, language: 'id' | 'en'): string[] {
  const clean = (items?: string[]) =>
    Array.isArray(items) ? items.map((item) => item.trim()).filter(Boolean) : [];
  const primary = language === 'id' ? clean(exp.activitiesId) : clean(exp.activitiesEn);
  if (primary.length > 0) return primary;
  return language === 'id' ? clean(exp.activitiesEn) : clean(exp.activitiesId);
}

/** Activities a timeline shows before the rest are left to the detail window. */
export const ACTIVITIES_SHOWN = 4;

/** What a timeline shows for one school or job, in the visitor's language. */
export interface JourneyStop {
  entry: Experience;
  name: string;
  /** The major or the role. Empty when it only says "Siswa" or already is the name. */
  program: string;
  /** "2022 – 2025" or "2025 – Sekarang". */
  period: string;
  ongoing: boolean;
  description: string;
  activities: string[];
}

/** The entries as timeline stops, oldest first. */
export function journeyStops(experiences: readonly Experience[], language: 'id' | 'en'): JourneyStop[] {
  return sortJourney(experiences).map((entry) => {
    // Admin only requires a title and a year, so an entry without a company is named by its title.
    const company = entry.company?.trim();
    return {
      entry,
      name: company || pick(language, entry.titleId, entry.titleEn),
      program: company ? educationProgram(entry, language) : '',
      period: educationPeriod(entry.year, language).trim(),
      ongoing: isOngoing(entry.year),
      description: pick(language, entry.descriptionId, entry.descriptionEn),
      activities: getExperienceActivities(entry, language),
    };
  });
}

/** "Lihat detail", with how many activities the timeline leaves out. */
export function detailLabel(stop: Pick<JourneyStop, 'activities'>, language: 'id' | 'en'): string {
  const more = stop.activities.length - ACTIVITIES_SHOWN;
  if (language === 'id') return more > 0 ? `Lihat detail dan ${more} kegiatan lain` : 'Lihat detail';
  return more > 0 ? `View details and ${more} more ${more === 1 ? 'activity' : 'activities'}` : 'View details';
}

/** Technology names with the number of projects that use each one, most used first. */
export function topTechnologies(
  projects: readonly { technologies?: string[] }[],
  limit: number,
): [name: string, count: number][] {
  const counts = new Map<string, number>();
  for (const { technologies = [] } of projects) {
    // A Set, so a name repeated inside one project still counts as one project.
    const names = new Set(technologies.map((name) => name.trim()).filter(Boolean));
    for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit);
}
