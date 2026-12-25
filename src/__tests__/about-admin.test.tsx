import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PROFILE, type Certificate, type ProfileData, type Project, type TechSkill } from '@/lib/types';

const { store, visitor, refreshed } = vi.hoisted(() => ({
  store: {} as Record<string, unknown>,
  visitor: { language: 'id' },
  refreshed: [] as string[],
}));

vi.mock('@/stores/ProjectStore', () => ({ useProjectStore: () => store, ProjectStoreProvider: vi.fn() }));

vi.mock('@/components/providers/LanguageContext', () => ({
  useLanguage: () => ({ language: visitor.language, setLanguage: vi.fn() }),
}));

vi.mock('@/lib/server-firebase', () => ({ fetchProfile: async () => PROFILE, fetchExperiences: async () => [] }));

vi.mock('@/lib/require-admin', () => ({ isAdminToken: async (token?: string) => token === 'nara' }));

vi.mock('next/cache', () => ({ revalidatePath: (path: string) => refreshed.push(path) }));

import AboutPage from '@/app/about/page';
import { revalidatePortfolio } from '@/app/actions/revalidate';
import { About } from '@/components/sections/About';
import { JourneyFilm } from '@/themes/kamar-gelap/notes';
import { CalendarWall } from '@/themes/malam/sections';
import { homePathFor, READY_THEME_IDS } from '@/themes/registry';

// Next adds this import to the page files itself.
vi.stubGlobal('React', React);

/** Nothing here is a default, so every text below has to come from the admin. */
const PROFILE: ProfileData = {
  ...DEFAULT_PROFILE,
  aboutMeId: 'Halo, saya Nara.',
  aboutMeEn: 'Hi, I am Nara.',
  aboutHeadingId: 'Siapa Nara',
  aboutHeadingEn: 'Who Nara is',
  techStackTitleId: 'Perkakas saya',
  techStackTitleEn: 'My tools',
  highlight1LabelId: 'Asal sekolah',
  highlight1LabelEn: 'School name',
  highlight1ValueId: 'SMK Satu',
  highlight1ValueEn: 'First Vocational School',
  highlight2LabelId: 'Kota',
  highlight2LabelEn: 'City',
  highlight2ValueId: 'Bandung',
  highlight2ValueEn: 'Bandung, West Java',
  highlight3LabelId: 'Hobi',
  highlight3LabelEn: 'Hobby',
  highlight3ValueId: 'Memotret',
  highlight3ValueEn: 'Photography',
  highlight4LabelId: 'Minuman',
  highlight4LabelEn: 'Drink',
  highlight4ValueId: 'Kopi susu',
  highlight4ValueEn: 'Milk coffee',
};

const THEMES: [theme: string, Section: React.ComponentType][] = [
  ['Meja Nara', About],
  ['Kamar malam', CalendarWall],
  ['Ruang gelap', JourneyFilm],
];

/** The visible texts of a section, one after the other. */
const texts = (Section: React.ComponentType) =>
  renderToStaticMarkup(<Section />)
    .replace(/<[^>]+>/g, '|')
    .split('|')
    .filter(Boolean);

/** The label and value of every fact, in order. */
const facts = (Section: React.ComponentType) =>
  [...renderToStaticMarkup(<Section />).matchAll(/<dt[^>]*>(.*?)<\/dt>\s*<dd[^>]*>(.*?)<\/dd>/g)].map(([, label, value]) =>
    `${label}: ${value}`.replace(/<[^>]+>/g, ''),
  );

beforeEach(() => {
  visitor.language = 'id';
  refreshed.length = 0;
  Object.assign(store, {
    profile: PROFILE,
    projects: [{ id: 'satu', technologies: [] }, { id: 'dua', technologies: [] }] as unknown as Project[],
    certificates: [{ id: 'finalis' }] as unknown as Certificate[],
    techSkills: [{ id: 'react', name: 'React', icon: 'react' }] as unknown as TechSkill[],
    experiences: [],
    isLoading: false,
    error: null,
  });
});

describe('the About section shows what the admin typed', () => {
  it.each(THEMES)('the heading and the four facts, in %s', (_, Section) => {
    expect(texts(Section).join(' ')).toContain('Siapa Nara');
    expect(facts(Section).slice(0, 4)).toEqual(['Asal sekolah: SMK Satu', 'Kota: Bandung', 'Hobi: Memotret', 'Minuman: Kopi susu']);
  });

  it.each(THEMES)('in English for an English visitor, in %s', (_, Section) => {
    visitor.language = 'en';
    expect(texts(Section).join(' ')).toContain('Who Nara is');
    expect(facts(Section)[0]).toBe('School name: First Vocational School');
  });

  it.each(THEMES)('without a fact that was cleared, in %s', (_, Section) => {
    store.profile = { ...PROFILE, highlight3ValueId: '', highlight3ValueEn: '' };
    expect(facts(Section).slice(0, 3)).toEqual(['Asal sekolah: SMK Satu', 'Kota: Bandung', 'Minuman: Kopi susu']);
  });

  it('and Meja Nara counts the projects and certificates itself', () => {
    expect(facts(About).slice(4)).toEqual(['Karya: 2', 'Sertifikat: 1']);
    Object.assign(store, { projects: [], certificates: [] });
    expect(facts(About)).toHaveLength(4);
  });

  it('and Meja Nara titles the tools with the text from the admin', () => {
    expect(texts(About)).toContain('# Perkakas saya');
    visitor.language = 'en';
    expect(texts(About)).toContain('# My tools');
  });
});

describe('after a save', () => {
  it('/about starts with the saved profile, also before the visitor data arrives', async () => {
    const page = await AboutPage();
    expect(page.props.initialProfile).toEqual(PROFILE);
  });

  it('the homepage of every theme is refreshed', async () => {
    expect(await revalidatePortfolio('/', 'nara')).toEqual({ success: true });
    expect(refreshed).toEqual(expect.arrayContaining(['/about', ...READY_THEME_IDS.map(homePathFor)]));
    expect(refreshed).toContain('/tema/malam');
  });
});
