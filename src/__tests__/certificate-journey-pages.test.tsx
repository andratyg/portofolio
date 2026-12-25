import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { JsonLd } from '@/components/common/JsonLd';
import type { Certificate, Experience } from '@/lib/types';

const { certificates, experiences } = vi.hoisted(() => ({
  certificates: [
    {
      id: 'aws',
      year: 'Jan 9, 2026',
      titleId: 'Dasar Cloud',
      issuer: 'AWS',
      fullDescriptionId: 'Belajar layanan dasar AWS.',
      shortDescriptionId: 'Kalimat lama yang tidak terlihat di admin.',
    },
    { id: 'juara', year: 'MEI-2026', titleId: 'JuaraVibeCoding', issuer: 'Dicoding dan DBS Foundation.' },
    { id: 'finalis', year: '9 September 2026', titleId: 'Finalis Bogor', issuer: 'Kota Bogor' },
  ] as Certificate[],
  experiences: [
    { id: 'smk', year: '2025-NOW', titleId: 'PPLG', company: 'SMK Wikrama Bogor' },
    { id: 'smp', year: '2022-2025', titleId: 'Siswa', company: 'SMPN 1 Cigombong' },
  ] as Experience[],
}));

vi.mock('@/lib/server-firebase', () => ({
  fetchCertificates: async () => certificates,
  fetchExperiences: async () => experiences,
}));

vi.mock('@/stores/ProjectStore', () => ({ useProjectStore: vi.fn(), ProjectStoreProvider: vi.fn() }));

vi.mock('@/components/providers/LanguageContext', () => ({
  useLanguage: () => ({ language: 'id', setLanguage: vi.fn() }),
}));

import CertificatesPage from '@/app/certificates/page';
import ExperiencePage from '@/app/experience/page';
import { CertificateDetailClient } from '@/components/features/CertificateDetailClient';

// Next adds this import to the page files itself.
vi.stubGlobal('React', React);

/** What a page tells search engines about itself. */
function structuredData<T>(page: React.ReactElement<{ children?: React.ReactNode }>): T {
  const found = React.Children.toArray(page.props.children).find(
    (child): child is React.ReactElement<{ data: T }> => React.isValidElement(child) && child.type === JsonLd,
  );
  if (!found) throw new Error('The page has no JsonLd');
  return found.props.data;
}

describe('the list for search engines', () => {
  it('numbers the certificates in the order the page shows them, newest first', async () => {
    const list = structuredData<{ itemListElement: { position: number; item: { name: string } }[] }>(await CertificatesPage());
    expect(list.itemListElement.map(({ position, item }) => `${position} ${item.name}`)).toEqual([
      '1 Finalis Bogor',
      '2 JuaraVibeCoding',
      '3 Dasar Cloud',
    ]);
  });

  it('describes a certificate with the text the owner can edit, and leaves an empty one out', async () => {
    const list = structuredData<{ itemListElement: { item: { name: string; description?: string } }[] }>(await CertificatesPage());
    expect(list.itemListElement.map(({ item }) => [item.name, item.description])).toEqual([
      ['Finalis Bogor', undefined],
      ['JuaraVibeCoding', undefined],
      ['Dasar Cloud', 'Belajar layanan dasar AWS.'],
    ]);
  });

  it('numbers the schools in the order the page shows them, oldest first', async () => {
    const [, list] = structuredData<{ itemListElement: { position: number; item: { memberOf: { name: string } } }[] }[]>(
      await ExperiencePage(),
    );
    expect(list.itemListElement.map(({ position, item }) => `${position} ${item.memberOf.name}`)).toEqual([
      '1 SMPN 1 Cigombong',
      '2 SMK Wikrama Bogor',
    ]);
  });
});

describe("a certificate's own page", () => {
  it('writes the date and the issuer the way the cards do', () => {
    const html = renderToStaticMarkup(<CertificateDetailClient cert={certificates[1]} others={[certificates[1]]} />);
    expect(html).toContain('Mei 2026');
    expect(html).not.toContain('MEI-2026');
    expect(html).toContain('Dicoding dan DBS Foundation<');
    expect(html).not.toContain('Foundation.<');
  });
});
