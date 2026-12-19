import { beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const { mockGetDoc, mockGetDocs, mockDoc, mockCollection } = vi.hoisted(() => ({
  mockGetDoc: vi.fn(),
  mockGetDocs: vi.fn(),
  mockDoc: vi.fn((_db: unknown, col: string, id: string) => `${col}/${id}`),
  mockCollection: vi.fn((_db: unknown, col: string) => col),
}));

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
  getApps: vi.fn(() => [{}]),
  getApp: vi.fn(() => ({})),
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  doc: mockDoc,
  collection: mockCollection,
  getDoc: mockGetDoc,
  getDocs: mockGetDocs,
}));

vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) =>
    React.createElement('a', { href, ...props }, children),
}));

vi.mock('@/components/providers/LanguageContext', () => ({
  useLanguage: () => ({ language: 'id', setLanguage: vi.fn() }),
}));

vi.mock('@/components/providers/AudioFXContext', () => ({
  useAudioFX: () => ({ play: vi.fn() }),
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

import { fetchProfile, fetchPublicDataFromServer } from '@/lib/server-firebase';
import { DEFAULT_PROFILE } from '@/lib/types';
import { ResumeView } from '@/components/resume/ResumeView';

const SAVED_RESUME_FIELDS = {
  resumeTitleId: 'Senior Fullstack Engineer',
  resumeTitleEn: 'Senior Fullstack Engineer EN',
  resumeSummaryId: 'Ringkasan ATS kustom untuk posisi backend dan web.',
  resumeSummaryEn: 'Custom ATS summary for backend and web roles.',
  resumeEmail: 'ats-custom@naraandra.dev',
  resumePhone: '+62 812-0000-1111',
  resumeLocationId: 'Jakarta Selatan, Indonesia',
  resumeLocationEn: 'South Jakarta, Indonesia',
};

describe('ATS Resume profile persistence', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('maps all 8 resume* fields in both fetchProfile and fetchPublicDataFromServer', async () => {
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({
        name: 'Nara Andra Tyaga',
        ...SAVED_RESUME_FIELDS,
      }),
    });
    mockGetDocs.mockResolvedValue({ docs: [] });

    const singleProfile = await fetchProfile();
    const publicData = await fetchPublicDataFromServer();

    for (const [key, value] of Object.entries(SAVED_RESUME_FIELDS)) {
      expect(singleProfile?.[key as keyof typeof SAVED_RESUME_FIELDS]).toBe(value);
      expect(publicData.profile[key as keyof typeof SAVED_RESUME_FIELDS]).toBe(value);
    }
  });

  it('renders custom ATS resume fields in ResumeView instead of falling back to defaults', () => {
    const html = renderToStaticMarkup(
      React.createElement(ResumeView, {
        profile: { ...DEFAULT_PROFILE, ...SAVED_RESUME_FIELDS },
        projects: [],
        certificates: [],
        experiences: [],
        techSkills: [],
      }),
    );

    expect(html).toContain(SAVED_RESUME_FIELDS.resumeTitleId);
    expect(html).toContain(SAVED_RESUME_FIELDS.resumeSummaryId);
    expect(html).toContain(SAVED_RESUME_FIELDS.resumeEmail);
    expect(html).toContain(SAVED_RESUME_FIELDS.resumePhone);
    expect(html).toContain(SAVED_RESUME_FIELDS.resumeLocationId);
  });
});
