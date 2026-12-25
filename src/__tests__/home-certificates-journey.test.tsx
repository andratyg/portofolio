import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { relatedCertificates, sortCertificates } from '@/lib/certificate';
import { detailLabel, journeyStops } from '@/lib/journey';
import { pick } from '@/lib/profile';
import { DEFAULT_PROFILE, type Certificate, type Experience } from '@/lib/types';

const { store, visitor } = vi.hoisted(() => ({
  store: {} as Record<string, unknown>,
  visitor: { language: 'id' },
}));

vi.mock('@/stores/ProjectStore', () => ({ useProjectStore: () => store }));

vi.mock('@/components/providers/LanguageContext', () => ({
  useLanguage: () => ({ language: visitor.language, setLanguage: vi.fn() }),
}));

vi.mock('next/image', () => ({
  default: ({ src, alt, sizes }: { src: string; alt: string; sizes?: string }) =>
    React.createElement('img', { src, alt, sizes }),
}));

vi.mock('next/link', () => ({
  default: ({
    children,
    prefetch: _prefetch,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean }) =>
    React.createElement('a', props, children),
}));

import { Certificates } from '@/components/sections/Certificates';
import { Timeline } from '@/components/sections/Timeline';
import { CertificateLog, JourneyFilm } from '@/themes/kamar-gelap/notes';
import { CalendarWall, CertificateCabinet } from '@/themes/malam/sections';

const cert = (id: string, year: string, titleId: string, issuer = 'Dicoding Indonesia'): Certificate => ({
  id,
  year,
  titleId,
  titleEn: `${titleId} (EN)`,
  issuer,
  shortDescriptionId: '',
  shortDescriptionEn: '',
  fullDescriptionId: '',
  fullDescriptionEn: '',
  validUntil: '',
  imageUrl: `https://i.ibb.co/${id}.png`,
});

/** In the order the admin saved them, which is not the order of their dates. */
const CERTIFICATES = [
  cert('aws', 'Jan 9, 2026', 'Dasar Cloud'),
  cert('logika', 'Jan 9, 2026', 'Logika Pemrograman'),
  cert('react', 'Feb 12, 2026', 'Aplikasi Web React'),
  cert('ai', 'Sep 26, 2025', 'Dasar AI'),
  cert('juara', 'MEI-2026', 'JuaraVibeCoding', 'Google Developer Groups'),
  cert('dbs', '11 Mei 2026', 'Coding Camp', 'Dicoding dan DBS Foundation.'),
  cert('finalis', '9 September 2026', 'Finalis Bogor', 'Pemerintah Daerah Kota Bogor'),
];
const NEWEST_FIRST = ['finalis', 'dbs', 'juara', 'react', 'aws', 'logika', 'ai'];

const SMK: Experience = {
  id: 'smk',
  year: '2025-NOW',
  titleId: 'PPLG',
  titleEn: 'Software and Game Development',
  company: 'SMK Wikrama Bogor',
  descriptionId: 'Belajar membuat aplikasi.',
  descriptionEn: 'Learning to build apps.',
  type: 'Sekolah',
  imageUrl: 'https://i.ibb.co/smk.png',
  activitiesId: ['Kelas umum', 'KIR', 'Catur', 'Finalis lomba', 'Coding Camp'],
  activitiesEn: ['Classes', 'Science club', 'Chess', 'Competition finalist', 'Coding Camp EN'],
};
const SMP: Experience = {
  id: 'smp',
  year: '2022-2025',
  titleId: 'Siswa',
  titleEn: 'Student',
  company: 'SMPN 1 Cigombong',
  descriptionId: 'Sekolah menengah pertama.',
  descriptionEn: 'Junior high school.',
  type: 'Sekolah',
  activitiesId: ['Jurnalistik'],
  activitiesEn: ['Journalism'],
};

const render = (Section: React.ComponentType) => renderToStaticMarkup(<Section />);

/** The certificate ids in the order their pages are linked, each once. */
const linked = (html: string) => [
  ...new Set([...html.matchAll(/href="\/certificates\/([^"]+)"/g)].map((match) => match[1])),
];

beforeEach(() => {
  visitor.language = 'id';
  Object.assign(store, {
    certificates: CERTIFICATES,
    experiences: [SMK, SMP],
    projects: [],
    profile: { ...DEFAULT_PROFILE, aboutMeId: 'Halo, saya Nara.', aboutMeEn: 'Hi, I am Nara.' },
    isLoading: false,
    error: null,
  });
});

describe('sortCertificates', () => {
  it('goes by the whole date, newest first', () => {
    expect(sortCertificates(CERTIFICATES).map((c) => c.id)).toEqual(NEWEST_FIRST);
  });

  it('keeps the given order for the same date and leaves its input alone', () => {
    const input = [cert('b', '2026', 'B'), cert('a', '2026', 'A')];
    expect(sortCertificates(input).map((c) => c.id)).toEqual(['b', 'a']);
    expect(sortCertificates(input)).not.toBe(input);
    expect(sortCertificates([])).toEqual([]);
  });
});

describe('relatedCertificates', () => {
  it('puts the same issuer first, then the newest, without the certificate itself', () => {
    const aws = CERTIFICATES[0];
    expect(relatedCertificates(aws, CERTIFICATES).map((c) => c.id)).toEqual(['react', 'logika', 'ai', 'finalis']);
  });

  it('counts an issuer typed with a closing full stop as the same one', () => {
    const other = cert('dbs-2', '2024', 'Coding Camp 2', 'Dicoding dan DBS Foundation');
    expect(relatedCertificates(other, CERTIFICATES)[0].id).toBe('dbs');
  });
});

describe('journeyStops', () => {
  it('lists the oldest first, with the period in the visitor language', () => {
    const [smp, smk] = journeyStops([SMK, SMP], 'id');
    expect(smp).toMatchObject({ name: 'SMPN 1 Cigombong', period: '2022 – 2025', ongoing: false });
    expect(smk).toMatchObject({
      name: 'SMK Wikrama Bogor',
      program: 'PPLG',
      period: '2025 – Sekarang',
      ongoing: true,
      description: 'Belajar membuat aplikasi.',
      activities: SMK.activitiesId,
      entry: SMK,
    });
    expect(journeyStops([SMK], 'en')[0]).toMatchObject({
      program: 'Software and Game Development',
      period: '2025 – Present',
      description: 'Learning to build apps.',
      activities: SMK.activitiesEn,
    });
  });

  it('leaves out a title that only says student', () => {
    expect(journeyStops([SMP], 'id')[0].program).toBe('');
  });

  it('uses the title as the name when no school or company is filled in', () => {
    const [stop] = journeyStops([{ ...SMK, company: ' ' }], 'id');
    expect(stop).toMatchObject({ name: 'PPLG', program: '' });
  });

  it('falls back to the other language when one is empty', () => {
    const [stop] = journeyStops([{ ...SMK, titleEn: '', descriptionEn: ' ', activitiesEn: [] }], 'en');
    expect(stop).toMatchObject({
      program: 'PPLG',
      description: 'Belajar membuat aplikasi.',
      activities: SMK.activitiesId,
    });
  });
});

describe('pick', () => {
  it('takes the visitor language, then the other one, then nothing', () => {
    expect(pick('id', ' Halo ', 'Hi')).toBe('Halo');
    expect(pick('en', 'Halo', 'Hi')).toBe('Hi');
    expect(pick('en', 'Halo', ' ')).toBe('Halo');
    expect(pick('id', undefined, undefined)).toBe('');
  });
});

describe('detailLabel', () => {
  it('says how many activities the timeline leaves out', () => {
    const [smp, smk] = journeyStops([SMK, SMP], 'id');
    expect(detailLabel(smp, 'id')).toBe('Lihat detail');
    expect(detailLabel(smk, 'id')).toBe('Lihat detail dan 1 kegiatan lain');
    expect(detailLabel(smp, 'en')).toBe('View details');
    expect(detailLabel(smk, 'en')).toBe('View details and 1 more activity');
    expect(detailLabel({ ...smk, activities: Array(7).fill('x') }, 'en')).toBe('View details and 3 more activities');
  });
});

describe.each([
  ['Meja Nara', Certificates],
  ['Kamar malam', CertificateCabinet],
  ['Ruang gelap', CertificateLog],
])('%s certificates', (_theme, Section) => {
  it('lists the newest first and links each to its own page', () => {
    expect(linked(render(Section))).toEqual(NEWEST_FIRST);
  });

  it('shows the eight newest of a longer list, with a way to all of them', () => {
    store.certificates = Array.from({ length: 12 }, (_, i) => cert(`c${i + 1}`, `${i + 1} Januari 2026`, `Kursus ${i + 1}`));
    const html = render(Section);
    expect(linked(html)).toEqual(['c12', 'c11', 'c10', 'c9', 'c8', 'c7', 'c6', 'c5']);
    expect(html).toMatch(/(Lihat|Tampilkan) semua \(?12\b/);
  });

  it('shows the real picture, the issuer and the date of each one', () => {
    const html = render(Section);
    for (const { imageUrl, titleId } of CERTIFICATES) {
      expect(html).toContain(`src="${imageUrl}"`);
      expect(html).toContain(titleId);
    }
    expect(html).toContain('9 Sep 2026');
    expect(html).toContain('Mei 2026');
    expect(html).toContain('Google Developer Groups');
    expect(html).not.toContain('Foundation.');
  });

  it('writes titles and dates in English for an English visitor', () => {
    visitor.language = 'en';
    const html = render(Section);
    expect(html).toContain('Finalis Bogor (EN)');
    expect(html).toContain('Sep 9, 2026');
  });

  it('keeps the section on the page while loading, when empty, and after an error', () => {
    store.certificates = [];
    const empty = render(Section);
    store.isLoading = true;
    const loading = render(Section);
    Object.assign(store, { isLoading: false, error: new Error('offline') });
    const failed = render(Section);
    for (const html of [empty, loading, failed]) expect(html).toContain('id="certificates"');
    expect(empty).toContain('Belum ada sertifikat.');
    expect(loading).toContain('Memuat sertifikat');
    expect(loading).not.toContain('Belum ada sertifikat.');
    expect(failed).toContain('Sertifikat gagal dimuat.');
  });
});

describe('Meja Nara certificates', () => {
  it('announces the newest one as the latest achievement', () => {
    const html = render(Certificates);
    const toast = html.slice(html.indexOf('Achievement terbaru'), html.indexOf('Saring penerbit'));
    expect(toast).toContain('Finalis Bogor');
  });
});

describe.each([
  ['Meja Nara', Timeline],
  ['Kamar malam', CalendarWall],
  ['Ruang gelap', JourneyFilm],
])('%s journey', (_theme, Section) => {
  it('goes from the oldest entry to the one that is still running', () => {
    const html = render(Section);
    expect(html).toContain('2022 – 2025');
    expect(html).toContain('2025 – Sekarang');
    expect(html).not.toContain('NOW');
    expect(html.indexOf('SMPN 1 Cigombong')).toBeLessThan(html.indexOf('SMK Wikrama Bogor'));
  });

  it('says Present in English', () => {
    visitor.language = 'en';
    const html = render(Section);
    expect(html).toContain('2025 – Present');
    expect(html).not.toContain('Sekarang');
  });

  it('shows the first four activities and leaves the rest to the detail window', () => {
    const html = render(Section);
    expect(html).toContain('Jurnalistik');
    expect(html).toContain('Finalis lomba');
    expect(html).not.toContain('Coding Camp');
    expect(html).toContain('Lihat detail dan 1 kegiatan lain');
  });

  it('does not put lists inside a button', () => {
    for (const [button] of render(Section).matchAll(/<button[\s\S]*?<\/button>/g)) {
      expect(button).not.toMatch(/<(ul|ol|li|p|h\d|div)[\s>]/);
    }
  });

  it('says so while loading, when nothing is filled in, and after an error', () => {
    store.experiences = [];
    expect(render(Section)).toContain('Belum ada riwayat.');
    store.isLoading = true;
    expect(render(Section)).toContain('Memuat riwayat');
    Object.assign(store, { isLoading: false, error: new Error('offline') });
    expect(render(Section)).toContain('Riwayat gagal dimuat.');
  });
});

describe.each([
  ['Meja Nara', Timeline, Certificates],
  ['Kamar malam', CalendarWall, CertificateCabinet],
  ['Ruang gelap', JourneyFilm, CertificateLog],
])('%s while loading', (_theme, Journey, Shelf) => {
  it('keeps room for both lists, so nothing below them moves when they arrive', () => {
    /** The smallest height kept, in rem, over all screen sizes. */
    const room = (html: string) => {
      const [, classes = ''] = html.match(/role="status" class="([^"]*)"/) ?? [];
      return Math.min(...[...classes.matchAll(/min-h-\[([\d.]+)rem\]/g)].map((match) => Number(match[1])));
    };
    Object.assign(store, { experiences: [], certificates: [], isLoading: true });
    // On a laptop, where the lists are at their shortest, each still takes most of a screen.
    for (const Section of [Journey, Shelf]) expect(room(render(Section))).toBeGreaterThan(30);
    store.isLoading = false;
    for (const Section of [Journey, Shelf]) expect(room(render(Section))).toBe(Infinity);
  });
});

describe.each([
  ['Kamar malam', CalendarWall],
  ['Ruang gelap', JourneyFilm],
])('%s about', (_theme, Section) => {
  it('comes after the timeline, under its own heading', () => {
    const html = render(Section);
    const order = ['id="journey"', 'SMPN 1 Cigombong', 'SMK Wikrama Bogor', 'Sedikit tentang saya', 'Halo, saya Nara.'];
    const found = order.map((text) => html.indexOf(text));
    expect(found.every((at) => at >= 0)).toBe(true);
    expect(found).toEqual([...found].sort((a, b) => a - b));
  });
});
