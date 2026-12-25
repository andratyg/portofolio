import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockIsFirebaseAdminConfigured,
  mockGetFirestoreDocument,
  mockListFirestoreCollection,
  mockGetDoc,
  mockGetDocs,
  mockDoc,
  mockCollection,
} = vi.hoisted(() => ({
  mockIsFirebaseAdminConfigured: vi.fn(() => true),
  mockGetFirestoreDocument: vi.fn(),
  mockListFirestoreCollection: vi.fn(),
  mockGetDoc: vi.fn(),
  mockGetDocs: vi.fn(),
  mockDoc: vi.fn((_db: unknown, col: string, id: string) => `${col}/${id}`),
  mockCollection: vi.fn((_db: unknown, col: string) => col),
}));

vi.mock('@/lib/firebase-admin-rest', () => ({
  isFirebaseAdminConfigured: mockIsFirebaseAdminConfigured,
  getFirestoreDocument: mockGetFirestoreDocument,
  listFirestoreCollection: mockListFirestoreCollection,
  createFirestoreDocument: vi.fn(),
  incrementFirestoreField: vi.fn(),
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
  addDoc: vi.fn(),
  updateDoc: vi.fn(),
  increment: vi.fn(),
  serverTimestamp: vi.fn(),
}));

import {
  fetchBlogBySlug,
  fetchBlogs,
  fetchCertificateById,
  fetchCertificates,
  fetchExperiences,
  fetchGuestbookEntries,
  fetchProfile,
  fetchProjectByIdOrSlug,
  fetchProjects,
  fetchPublicDataFromServer,
  fetchTestimonials,
} from '@/lib/server-firebase';
import { getShortLinkData } from '@/lib/server-shortlinks';
import { DEFAULT_PROFILE } from '@/lib/types';

function makeDoc(id: string, fields: Record<string, unknown>) {
  return {
    id,
    name: `projects/demo/databases/(default)/documents/${id}`,
    fields,
  };
}

describe('SSR Admin REST reads (server-firebase & server-shortlinks)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsFirebaseAdminConfigured.mockReturnValue(true);
    mockGetFirestoreDocument.mockResolvedValue(null);
    mockListFirestoreCollection.mockResolvedValue([]);
  });

  it('fetchProfile reads portfolioOwner/profile via Admin REST and preserves all resume* fields', async () => {
    const resumeFields = {
      resumeTitleId: 'Fullstack Engineer',
      resumeTitleEn: 'Fullstack Engineer EN',
      resumeSummaryId: 'Ringkasan ATS ID',
      resumeSummaryEn: 'Summary ATS EN',
      resumeEmail: 'ats@naraandra.dev',
      resumePhone: '+62 812-3456-7890',
      resumeLocationId: 'Bogor, Indonesia',
      resumeLocationEn: 'Bogor, West Java',
    };

    mockGetFirestoreDocument.mockResolvedValueOnce(
      makeDoc('profile', {
        name: 'Nara Andra Tyaga',
        whatsAppNumber: '628999999999',
        ...resumeFields,
      })
    );

    const profile = await fetchProfile();
    expect(mockGetFirestoreDocument).toHaveBeenCalledWith('portfolioOwner/profile');
    expect(mockGetDoc).not.toHaveBeenCalled();
    expect(profile?.whatsapp).toBe('628999999999');
    for (const [key, value] of Object.entries(resumeFields)) {
      expect(profile?.[key as keyof typeof resumeFields]).toBe(value);
    }

    mockGetFirestoreDocument.mockResolvedValueOnce(null);
    expect(await fetchProfile()).toEqual(DEFAULT_PROFILE);
  });

  it('fetchProfile keeps a fact that was cleared in the admin empty, and only defaults one that was never saved', async () => {
    mockGetFirestoreDocument.mockResolvedValueOnce(
      makeDoc('profile', { highlight1ValueId: 'SMK Wikrama Bogor', highlight4LabelId: '', highlight4ValueId: '' })
    );

    expect(await fetchProfile()).toMatchObject({
      highlight1ValueId: 'SMK Wikrama Bogor',
      highlight2ValueId: DEFAULT_PROFILE.highlight2ValueId,
      highlight4LabelId: '',
      highlight4ValueId: '',
    });
  });

  it('fetchPublicDataFromServer loads profile and all public collections via Admin REST', async () => {
    mockGetFirestoreDocument.mockResolvedValueOnce(
      makeDoc('profile', {
        name: 'Nara Andra Tyaga',
        resumeTitleId: 'Backend Developer',
        resumeEmail: 'resume@nara.dev',
        totalProjectsCompleted: '18',
        codingExperienceYears: '4',
        totalTechnologiesMastered: '22',
        clientSatisfaction: '99%',
      })
    );

    mockListFirestoreCollection.mockImplementation(async (col: string) => {
      switch (col) {
        case 'projects':
          return [makeDoc('proj-1', { titleId: 'Proyek Satu', titleEn: 'Project One' })];
        case 'certificates':
          return [makeDoc('cert-1', { titleId: 'Sertifikat Satu' })];
        case 'testimonials':
          return [makeDoc('test-1', { name: 'Klien A' })];
        case 'careerTimelineEntries':
          return [makeDoc('exp-1', { company: 'SMK Wikrama' })];
        case 'techSkills':
          return [makeDoc('skill-1', { name: 'TypeScript' })];
        case 'blogs':
          return [
            makeDoc('blog-1', {
              slug: 'halo-dunia',
              titleId: 'Halo Dunia',
              tags: 'nextjs, firebase',
              publishedAt: '2026-12-10T00:00:00.000Z',
            }),
          ];
        default:
          return [];
      }
    });

    const data = await fetchPublicDataFromServer();
    expect(mockGetFirestoreDocument).toHaveBeenCalledWith('portfolioOwner/profile');
    expect(mockListFirestoreCollection).toHaveBeenCalledTimes(6);
    expect(mockGetDocs).not.toHaveBeenCalled();

    expect(data.profile.resumeTitleId).toBe('Backend Developer');
    expect(data.profile.resumeEmail).toBe('resume@nara.dev');
    expect(data.stats).toEqual({
      completedProjects: '18',
      yearsExperience: '4',
      techMastered: '22',
      clientSatisfaction: '99%',
    });
    expect(data.projects).toHaveLength(1);
    expect(data.projects[0].id).toBe('proj-1');
    expect(data.certificates[0].id).toBe('cert-1');
    expect(data.testimonials[0].id).toBe('test-1');
    expect(data.experiences[0].id).toBe('exp-1');
    expect(data.techSkills[0].id).toBe('skill-1');
    expect(data.blogs[0].tags).toEqual(['nextjs', 'firebase']);
  });

  it('fetchCertificates, fetchCertificateById, fetchProjects, fetchExperiences, fetchTestimonials, and fetchBlogs use Admin REST', async () => {
    mockListFirestoreCollection.mockResolvedValue([
      makeDoc('b1', { titleId: 'Older', publishedAt: '2026-01-01T00:00:00Z' }),
      makeDoc('b2', { titleId: 'Newer', publishedAt: '2026-06-01T00:00:00Z' }),
    ]);
    mockGetFirestoreDocument.mockResolvedValueOnce(makeDoc('cert-9', { titleId: 'AWS Cloud' }));

    const certs = await fetchCertificates();
    const cert = await fetchCertificateById('cert-9');
    const projects = await fetchProjects();
    const experiences = await fetchExperiences();
    const testimonials = await fetchTestimonials();
    const blogs = await fetchBlogs();

    expect(certs).toHaveLength(2);
    expect(cert?.id).toBe('cert-9');
    expect(projects).toHaveLength(2);
    expect(experiences).toHaveLength(2);
    expect(testimonials).toHaveLength(2);
    expect(blogs.map((b) => b.id)).toEqual(['b2', 'b1']);
  });

  it('fetchBlogBySlug resolves direct document ID and falls back to slug field match', async () => {
    mockGetFirestoreDocument.mockResolvedValueOnce(
      makeDoc('direct-id', { titleId: 'Direct Post', slug: 'direct-id' })
    );

    const direct = await fetchBlogBySlug('direct-id');
    expect(mockGetFirestoreDocument).toHaveBeenCalledWith('blogs/direct-id');
    expect(direct?.id).toBe('direct-id');
    expect(mockListFirestoreCollection).not.toHaveBeenCalled();

    mockGetFirestoreDocument.mockResolvedValueOnce(null);
    mockListFirestoreCollection.mockResolvedValueOnce([
      makeDoc('generated-doc-id', { slug: 'custom-slug', titleId: 'Custom Slug Post' }),
    ]);

    const bySlug = await fetchBlogBySlug('custom-slug');
    expect(mockGetFirestoreDocument).toHaveBeenCalledWith('blogs/custom-slug');
    expect(mockListFirestoreCollection).toHaveBeenCalledWith('blogs');
    expect(bySlug?.id).toBe('generated-doc-id');
    expect(bySlug?.titleId).toBe('Custom Slug Post');
  });

  it('fetchProjectByIdOrSlug resolves direct document ID and slugified title match', async () => {
    mockGetFirestoreDocument.mockResolvedValueOnce(
      makeDoc('proj-direct', { titleEn: 'Direct Project' })
    );
    const direct = await fetchProjectByIdOrSlug('proj-direct');
    expect(mockGetFirestoreDocument).toHaveBeenCalledWith('projects/proj-direct');
    expect(direct?.id).toBe('proj-direct');

    mockGetFirestoreDocument.mockResolvedValueOnce(null);
    mockListFirestoreCollection.mockResolvedValueOnce([
      makeDoc('auto-id-42', {
        titleEn: 'Portfolio Security Hardening!',
        titleId: 'Penguatan Keamanan Portofolio',
      }),
    ]);

    const byTitleSlug = await fetchProjectByIdOrSlug('portfolio-security-hardening');
    expect(byTitleSlug?.id).toBe('auto-id-42');
  });

  it('fetchGuestbookEntries filters unapproved/empty entries and sorts newest first', async () => {
    mockListFirestoreCollection.mockResolvedValueOnce([
      makeDoc('g-old', {
        name: 'Andi',
        message: 'Pesan lama',
        createdAt: '2026-10-01T10:00:00.000Z',
        claps: 2,
        isApproved: true,
      }),
      makeDoc('g-hidden', {
        name: 'Spammer',
        message: 'Disembunyikan',
        createdAt: '2026-12-19T10:00:00.000Z',
        isApproved: false,
      }),
      makeDoc('g-empty', {
        name: 'Kosong',
        message: '   ',
        createdAt: '2026-12-19T11:00:00.000Z',
      }),
      makeDoc('g-new', {
        name: '',
        message: 'Pesan baru',
        createdAt: '2026-12-15T10:00:00.000Z',
        claps: 5,
      }),
    ]);

    const entries = await fetchGuestbookEntries();
    expect(mockListFirestoreCollection).toHaveBeenCalledWith('guestbook');
    expect(entries).toHaveLength(2);
    expect(entries.map((e) => e.id)).toEqual(['g-new', 'g-old']);
    expect(entries[0].name).toBe('Pengunjung Portofolio');
    expect(entries[0].isApproved).toBe(true);
  });

  it('getShortLinkData reads via Admin REST and falls back to defaultShortLinks on null', async () => {
    mockGetFirestoreDocument.mockResolvedValueOnce(
      makeDoc('custom', {
        slug: 'custom',
        originalUrl: 'https://example.com/custom',
        title: 'Custom Link',
        isActive: true,
        clickCount: 7,
        safetyStatus: 'clean',
      })
    );

    const custom = await getShortLinkData('Custom');
    expect(mockGetFirestoreDocument).toHaveBeenCalledWith('shortLinks/custom');
    expect(mockGetDoc).not.toHaveBeenCalled();
    expect(custom).toMatchObject({
      id: 'custom',
      slug: 'custom',
      originalUrl: 'https://example.com/custom',
      clickCount: 7,
      safetyStatus: 'clean',
    });

    mockGetFirestoreDocument.mockResolvedValueOnce(null);
    const fallbackGithub = await getShortLinkData('github');
    expect(mockGetFirestoreDocument).toHaveBeenCalledWith('shortLinks/github');
    expect(fallbackGithub?.originalUrl).toBe('https://github.com/andratyg');

    mockGetFirestoreDocument.mockResolvedValueOnce(null);
    expect(await getShortLinkData('nonexistent-link')).toBeNull();
  });

  it('rejects path-traversal IDs/slugs and never passes ../ or / to getFirestoreDocument', async () => {
    const unsafeInputs = [
      '../admins/uid1',
      '../../portfolioOwner/profile',
      'a/b',
      '..',
      'foo%2fbar',
      '__reserved__',
    ];

    for (const bad of unsafeInputs) {
      expect(await fetchCertificateById(bad)).toBeNull();
      expect(await fetchBlogBySlug(bad)).toBeNull();
      expect(await fetchProjectByIdOrSlug(bad)).toBeNull();
      expect(await getShortLinkData(bad)).toBeNull();
    }

    expect(mockGetFirestoreDocument).not.toHaveBeenCalled();
  });

  it('falls back to Client SDK when Firebase Admin is not configured', async () => {
    mockIsFirebaseAdminConfigured.mockReturnValue(false);
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      id: 'cv',
      data: () => ({
        slug: 'cv',
        originalUrl: 'https://example.com/cv.pdf',
        isActive: true,
        clickCount: 3,
      }),
    });
    mockGetDocs.mockResolvedValueOnce({
      docs: [{ id: 'p1', data: () => ({ titleId: 'Client Fallback Project' }) }],
    });

    const link = await getShortLinkData('cv');
    const projects = await fetchProjects();

    expect(mockGetFirestoreDocument).not.toHaveBeenCalled();
    expect(mockListFirestoreCollection).not.toHaveBeenCalled();
    expect(link?.originalUrl).toBe('https://example.com/cv.pdf');
    expect(projects[0].id).toBe('p1');
  });
});
