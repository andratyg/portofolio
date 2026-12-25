import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Certificate, Project } from '@/lib/types';

const { store } = vi.hoisted(() => ({
  store: {
    isLoading: false,
    projects: [
      { id: 'a', titleId: 'Tanpa metrik', shortDescriptionId: 'Ringkasan proyek A.', technologies: [] },
      { id: 'b', titleId: 'Dengan metrik', impactStats: 'Dipakai 30 siswa', technologies: [] },
    ] as unknown as Project[],
    certificates: [
      {
        id: 'finalis',
        titleId: 'Finalis Bogor',
        issuer: 'Kota Bogor',
        year: '9 September 2026',
        fullDescriptionId: 'Finalis lewat Verdatica.',
        shortDescriptionId: 'Kalimat lama yang tidak ada di admin.',
      },
    ] as Certificate[],
  },
}));

vi.mock('@/stores/ProjectStore', () => ({ useProjectStore: () => store }));
vi.mock('@/components/providers/LanguageContext', () => ({ useLanguage: () => ({ language: 'id' }) }));
vi.mock('@/components/providers/AudioFXContext', () => ({ useAudioFX: () => ({ play: vi.fn() }) }));

import { CertificatesSection } from '@/components/sections/CertificatesSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';

describe('/dossier', () => {
  let projects = '';
  beforeAll(() => {
    projects = renderToStaticMarkup(<ProjectsSection />);
  });

  it('shows the metric of a project that has one, and none for a project without', () => {
    expect(projects.match(/IMPACT:/g)).toHaveLength(1);
    expect(projects.match(/METRIK HASIL/g)).toHaveLength(1);
    expect(projects).toContain('Dipakai 30 siswa');
    expect(projects).not.toContain('PRODUCTION DEPLOYED');
  });

  it('describes a certificate with the text the owner can edit', () => {
    const html = renderToStaticMarkup(<CertificatesSection />);
    expect(html).toContain('Finalis lewat Verdatica.');
    expect(html).not.toContain('Kalimat lama');
  });

  it('has no claim ready for a detail window without a text', () => {
    const read = (file: string) => readFileSync(resolve(__dirname, '../components', file), 'utf8');
    expect(read('common/ProjectDetailModal.tsx')).not.toContain('100% Responsif');
    expect(read('sections/CertificatesSection.tsx')).not.toContain('pengujian standar industri');
  });
});
