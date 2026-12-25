import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PROFILE, type Certificate, type Experience, type Project } from '@/lib/types';

const { store, visitor } = vi.hoisted(() => ({
  store: {} as Record<string, unknown>,
  visitor: { reduce: false },
}));

vi.mock('framer-motion', async (original) => ({
  ...(await original<typeof import('framer-motion')>()),
  useReducedMotion: () => visitor.reduce,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
}));

vi.mock('@/stores/ProjectStore', () => ({ useProjectStore: () => store }));

vi.mock('@/components/providers/LanguageContext', () => ({
  useLanguage: () => ({ language: 'id', setLanguage: vi.fn() }),
}));

import { Footer, ThisYear } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { About } from '@/components/sections/About';
import { Certificates } from '@/components/sections/Certificates';
import { Contact } from '@/components/sections/Contact';
import { Hero } from '@/components/sections/Hero';
import { Portfolio } from '@/components/sections/Portfolio';
import { Timeline } from '@/components/sections/Timeline';
import { Reveal, SectionHeading } from '@/components/site/ui';
import { CertificateLog, JourneyFilm } from '@/themes/kamar-gelap/notes';
import { CalendarWall, CertificateCabinet } from '@/themes/malam/sections';

const PROJECT = {
  id: 'satu',
  titleId: 'Aplikasi satu',
  titleEn: 'App one',
  shortDescriptionId: 'Keterangan.',
  shortDescriptionEn: 'Description.',
  type: 'web',
  technologies: ['React'],
  imageUrl: '',
} as unknown as Project;

const CERTIFICATE = {
  id: 'finalis',
  year: '9 September 2026',
  titleId: 'Finalis',
  titleEn: 'Finalist',
  issuer: 'Kota Bogor',
  imageUrl: '',
} as unknown as Certificate;

const SCHOOL = {
  id: 'smk',
  year: '2025-NOW',
  titleId: 'PPLG',
  titleEn: 'PPLG',
  company: 'SMK Wikrama Bogor',
  descriptionId: 'Belajar.',
  descriptionEn: 'Learning.',
  type: 'Sekolah',
} as unknown as Experience;

const PIECES: [name: string, piece: () => React.ReactElement][] = [
  ['a section heading', () => <SectionHeading number="02" label="Karya" title="Yang sudah saya bangun" note="catatan" />],
  ['a page heading', () => <SectionHeading as="h1" number="02" label="Karya" title="Yang sudah saya bangun" />],
  ['Reveal', () => <Reveal className="mt-2">isi</Reveal>],
  ['Navbar', () => <Navbar />],
  ['About', () => <About />],
  ['Portfolio', () => <Portfolio />],
  ['Timeline', () => <Timeline />],
  ['Certificates', () => <Certificates />],
  ['Contact', () => <Contact />],
  ['Footer', () => <Footer />],
  ['Kamar malam journey', () => <CalendarWall />],
  ['Kamar malam certificates', () => <CertificateCabinet />],
  ['Ruang gelap journey', () => <JourneyFilm />],
  ['Ruang gelap certificates', () => <CertificateLog />],
];

beforeEach(() => {
  Object.assign(store, {
    projects: [PROJECT, { ...PROJECT, id: 'dua' }],
    certificates: [CERTIFICATE],
    experiences: [SCHOOL],
    techSkills: [],
    profile: { ...DEFAULT_PROFILE, aboutMeId: 'Halo, saya Nara.', aboutMeEn: 'Hi, I am Nara.' },
    isLoading: false,
    error: null,
  });
});

const render = (piece: () => React.ReactElement, reduce: boolean) => {
  visitor.reduce = reduce;
  return renderToStaticMarkup(piece());
};

// The server cannot know the setting. When the first render differs from its HTML, React builds the
// page again from nothing, and the site's script guard stops that: the visitor gets an error page.
describe('the first render', () => {
  it.each<(typeof PIECES)[number]>([...PIECES, ['Hero', () => <Hero />]])(
    'of %s is the same with reduced motion as without',
    (_name, piece) => {
      expect(render(piece, true)).toBe(render(piece, false));
    },
  );
});

// A page is saved and sent for minutes or, for some, until the next deploy. On 1 January the
// browser already says the new year, so React has to be told that this one text may differ.
it('the year in the footer may differ from the one on a saved page', () => {
  expect(ThisYear().props.suppressHydrationWarning).toBe(true);
});

describe('with reduced motion', () => {
  it.each(PIECES)('%s shows what otherwise waits to be scrolled to', (_name, piece) => {
    for (const [tag, style] of render(piece, true).matchAll(/<\w+\b[^>]*\bstyle="([^"]*)"[^>]*>/g)) {
      if (/(^|;)opacity:0/.test(style)) expect(tag).toContain('motion-reduce:!opacity-100');
      if (/(^|;)transform:(?!none)/.test(style)) expect(tag).toContain('motion-reduce:!transform-none');
      if (/(^|;)clip-path:/.test(style)) expect(tag).toContain('motion-reduce:![clip-path:none]');
    }
  });
});
