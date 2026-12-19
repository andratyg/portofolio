/**
 * server-firebase.ts
 *
 * Fungsi server-only untuk mengambil data publik dari Firestore.
 * Menggunakan Firebase Admin REST API saat kredensial Service Account tersedia
 * (agar SSR/ISR tidak bergantung pada token App Check browser), dengan fallback
 * ke Firebase Client SDK bila kredensial Admin tidak dikonfigurasi.
 *
 * Digunakan oleh Server Components (halaman /certificates, /projects, dll.)
 * untuk SSR / ISR sehingga data sudah ada di initial HTML (visible ke crawler).
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import {
  getFirestoreDocument,
  isFirebaseAdminConfigured,
  listFirestoreCollection,
} from '@/lib/firebase-admin-rest';
import {
  Certificate,
  Project,
  Experience,
  ProfileData,
  Testimonial,
  TechSkill,
  BlogPost,
  PortfolioStats,
  GuestbookEntry,
  DEFAULT_PROFILE,
  DEFAULT_STATS,
  resolveOwnerName,
} from '@/lib/types';

const DOC_ID_RE = /^(?!\.\.?$)(?!__.*__$)[A-Za-z0-9_-][A-Za-z0-9._-]*$/;

interface RawDoc {
  id: string;
  data: Record<string, unknown>;
}

/**
 * Singleton Firestore instance untuk server-side rendering (Client SDK fallback).
 * Dipanggil sekali per cold start; Firebase SDK handles dedup sendiri.
 */
export function getServerDb() {
  const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  return getFirestore(app);
}

function isValidDocId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length > 0 &&
    id.length <= 128 &&
    !id.includes('/') &&
    !id.includes('..') &&
    !id.includes('\\') &&
    !id.includes('?') &&
    !id.includes('#') &&
    !id.includes('%') &&
    !id.includes('\0') &&
    DOC_ID_RE.test(id)
  );
}

async function readCollection(collectionPath: string): Promise<RawDoc[]> {
  if (isFirebaseAdminConfigured()) {
    const docs = await listFirestoreCollection(collectionPath);
    return docs.map((d) => ({ id: d.id, data: d.fields }));
  }
  const db = getServerDb();
  const snap = await getDocs(collection(db, collectionPath));
  return snap.docs.map((d) => ({ id: d.id, data: d.data() as Record<string, unknown> }));
}

async function readDocument(collectionPath: string, docId: string): Promise<RawDoc | null> {
  if (isFirebaseAdminConfigured()) {
    const d = await getFirestoreDocument(`${collectionPath}/${docId}`);
    return d ? { id: d.id, data: d.fields } : null;
  }
  const db = getServerDb();
  const snap = await getDoc(doc(db, collectionPath, docId));
  return snap.exists() ? { id: snap.id, data: snap.data() as Record<string, unknown> } : null;
}

function mapDoc<T extends { id: string }>(d: RawDoc): T {
  return { ...(d.data as unknown as T), id: d.id };
}

function pickStr(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value ? value : fallback;
}

function pickStringArray(value: unknown, fallback?: string[]): string[] | undefined {
  if (!Array.isArray(value) || value.length === 0) return fallback;
  const items = value.filter((item): item is string => typeof item === 'string');
  return items.length > 0 ? items : fallback;
}

function parseTimestamp(value: unknown): string {
  if (typeof value === 'string' && value) {
    return value;
  }
  if (value && typeof value === 'object') {
    const maybeTs = value as { toDate?: unknown; seconds?: unknown };
    if (typeof maybeTs.toDate === 'function') {
      try {
        const converted = (maybeTs.toDate as () => Date)();
        if (converted instanceof Date && !Number.isNaN(converted.getTime())) {
          return converted.toISOString();
        }
      } catch {
        return '';
      }
    }
    if (typeof maybeTs.seconds === 'number' && Number.isFinite(maybeTs.seconds)) {
      return new Date(maybeTs.seconds * 1000).toISOString();
    }
  }
  return '';
}

function mapProfileData(d: Record<string, unknown>): ProfileData {
  return {
    name: resolveOwnerName(d.name),
    roleId: pickStr(d.roleId, DEFAULT_PROFILE.roleId),
    roleEn: pickStr(d.roleEn, DEFAULT_PROFILE.roleEn),
    aboutMeId: pickStr(d.aboutMeId, DEFAULT_PROFILE.aboutMeId),
    aboutMeEn: pickStr(d.aboutMeEn, DEFAULT_PROFILE.aboutMeEn),
    profilePictureUrl: pickStr(d.profilePictureUrl, DEFAULT_PROFILE.profilePictureUrl),
    heroTitleId: pickStr(d.heroTitleId, DEFAULT_PROFILE.heroTitleId),
    heroTitleEn: pickStr(d.heroTitleEn, DEFAULT_PROFILE.heroTitleEn),
    heroSubtitleId: pickStr(d.heroSubtitleId, DEFAULT_PROFILE.heroSubtitleId),
    heroSubtitleEn: pickStr(d.heroSubtitleEn, DEFAULT_PROFILE.heroSubtitleEn),
    email: pickStr(d.email, DEFAULT_PROFILE.email),
    whatsapp: pickStr(d.whatsAppNumber) || pickStr(d.whatsapp, DEFAULT_PROFILE.whatsapp),
    linkedin: pickStr(d.linkedInProfileUrl) || pickStr(d.linkedin, DEFAULT_PROFILE.linkedin),
    instagram: pickStr(d.instagram, DEFAULT_PROFILE.instagram),
    github: pickStr(d.githubProfileUrl) || pickStr(d.github, DEFAULT_PROFILE.github),
    tiktok: pickStr(d.tiktok, DEFAULT_PROFILE.tiktok),
    cvUrl: pickStr(d.cvUrl),
    cvFileName: pickStr(d.cvFileName),
    cvUpdatedAt: pickStr(d.cvUpdatedAt),
    cvStoragePath: pickStr(d.cvStoragePath),
    greetingEmoji:
      typeof d.greetingEmoji === 'string' ? d.greetingEmoji : DEFAULT_PROFILE.greetingEmoji,
    songUrl: pickStr(d.songUrl, DEFAULT_PROFILE.songUrl),
    songTitle: pickStr(d.songTitle, DEFAULT_PROFILE.songTitle),
    songArtist: pickStr(d.songArtist, DEFAULT_PROFILE.songArtist),
    greetingHeadlineId: pickStr(d.greetingHeadlineId, DEFAULT_PROFILE.greetingHeadlineId),
    greetingHeadlineEn: pickStr(d.greetingHeadlineEn, DEFAULT_PROFILE.greetingHeadlineEn),
    greetingPrefixId: pickStr(d.greetingPrefixId, DEFAULT_PROFILE.greetingPrefixId),
    greetingPrefixEn: pickStr(d.greetingPrefixEn, DEFAULT_PROFILE.greetingPrefixEn),
    aboutHeadingId: pickStr(d.aboutHeadingId, DEFAULT_PROFILE.aboutHeadingId),
    aboutHeadingEn: pickStr(d.aboutHeadingEn, DEFAULT_PROFILE.aboutHeadingEn),
    typewriterRolesId: pickStringArray(d.typewriterRolesId, DEFAULT_PROFILE.typewriterRolesId),
    typewriterRolesEn: pickStringArray(d.typewriterRolesEn, DEFAULT_PROFILE.typewriterRolesEn),
    highlight1Icon: pickStr(d.highlight1Icon, DEFAULT_PROFILE.highlight1Icon),
    highlight1LabelId: pickStr(d.highlight1LabelId, DEFAULT_PROFILE.highlight1LabelId),
    highlight1LabelEn: pickStr(d.highlight1LabelEn, DEFAULT_PROFILE.highlight1LabelEn),
    highlight1ValueId: pickStr(d.highlight1ValueId, DEFAULT_PROFILE.highlight1ValueId),
    highlight1ValueEn: pickStr(d.highlight1ValueEn, DEFAULT_PROFILE.highlight1ValueEn),
    highlight2Icon: pickStr(d.highlight2Icon, DEFAULT_PROFILE.highlight2Icon),
    highlight2LabelId: pickStr(d.highlight2LabelId, DEFAULT_PROFILE.highlight2LabelId),
    highlight2LabelEn: pickStr(d.highlight2LabelEn, DEFAULT_PROFILE.highlight2LabelEn),
    highlight2ValueId: pickStr(d.highlight2ValueId, DEFAULT_PROFILE.highlight2ValueId),
    highlight2ValueEn: pickStr(d.highlight2ValueEn, DEFAULT_PROFILE.highlight2ValueEn),
    highlight3Icon: pickStr(d.highlight3Icon, DEFAULT_PROFILE.highlight3Icon),
    highlight3LabelId: pickStr(d.highlight3LabelId, DEFAULT_PROFILE.highlight3LabelId),
    highlight3LabelEn: pickStr(d.highlight3LabelEn, DEFAULT_PROFILE.highlight3LabelEn),
    highlight3ValueId: pickStr(d.highlight3ValueId, DEFAULT_PROFILE.highlight3ValueId),
    highlight3ValueEn: pickStr(d.highlight3ValueEn, DEFAULT_PROFILE.highlight3ValueEn),
    highlight4Icon: pickStr(d.highlight4Icon, DEFAULT_PROFILE.highlight4Icon),
    highlight4LabelId: pickStr(d.highlight4LabelId, DEFAULT_PROFILE.highlight4LabelId),
    highlight4LabelEn: pickStr(d.highlight4LabelEn, DEFAULT_PROFILE.highlight4LabelEn),
    highlight4ValueId: pickStr(d.highlight4ValueId, DEFAULT_PROFILE.highlight4ValueId),
    highlight4ValueEn: pickStr(d.highlight4ValueEn, DEFAULT_PROFILE.highlight4ValueEn),
    defaultTheme:
      (pickStr(d.defaultTheme) as ProfileData['defaultTheme']) || DEFAULT_PROFILE.defaultTheme,
    themeUpdatedAt: pickStr(d.themeUpdatedAt, DEFAULT_PROFILE.themeUpdatedAt),
    portfolioTitleId: pickStr(d.portfolioTitleId, DEFAULT_PROFILE.portfolioTitleId),
    portfolioTitleEn: pickStr(d.portfolioTitleEn, DEFAULT_PROFILE.portfolioTitleEn),
    portfolioSubtitleId: pickStr(d.portfolioSubtitleId, DEFAULT_PROFILE.portfolioSubtitleId),
    portfolioSubtitleEn: pickStr(d.portfolioSubtitleEn, DEFAULT_PROFILE.portfolioSubtitleEn),
    certificatesTitleId: pickStr(d.certificatesTitleId, DEFAULT_PROFILE.certificatesTitleId),
    certificatesTitleEn: pickStr(d.certificatesTitleEn, DEFAULT_PROFILE.certificatesTitleEn),
    certificatesSubtitleId: pickStr(
      d.certificatesSubtitleId,
      DEFAULT_PROFILE.certificatesSubtitleId
    ),
    certificatesSubtitleEn: pickStr(
      d.certificatesSubtitleEn,
      DEFAULT_PROFILE.certificatesSubtitleEn
    ),
    techStackTitleId: pickStr(d.techStackTitleId, DEFAULT_PROFILE.techStackTitleId),
    techStackTitleEn: pickStr(d.techStackTitleEn, DEFAULT_PROFILE.techStackTitleEn),
    techStackSubtitleId: pickStr(d.techStackSubtitleId, DEFAULT_PROFILE.techStackSubtitleId),
    techStackSubtitleEn: pickStr(d.techStackSubtitleEn, DEFAULT_PROFILE.techStackSubtitleEn),
    timelineTitleId: pickStr(d.timelineTitleId, DEFAULT_PROFILE.timelineTitleId),
    timelineTitleEn: pickStr(d.timelineTitleEn, DEFAULT_PROFILE.timelineTitleEn),
    timelineSubtitleId: pickStr(d.timelineSubtitleId, DEFAULT_PROFILE.timelineSubtitleId),
    timelineSubtitleEn: pickStr(d.timelineSubtitleEn, DEFAULT_PROFILE.timelineSubtitleEn),
    testimonialsTitleId: pickStr(d.testimonialsTitleId, DEFAULT_PROFILE.testimonialsTitleId),
    testimonialsTitleEn: pickStr(d.testimonialsTitleEn, DEFAULT_PROFILE.testimonialsTitleEn),
    testimonialsSubtitleId: pickStr(
      d.testimonialsSubtitleId,
      DEFAULT_PROFILE.testimonialsSubtitleId
    ),
    testimonialsSubtitleEn: pickStr(
      d.testimonialsSubtitleEn,
      DEFAULT_PROFILE.testimonialsSubtitleEn
    ),
    contactTitleId: pickStr(d.contactTitleId, DEFAULT_PROFILE.contactTitleId),
    contactTitleEn: pickStr(d.contactTitleEn, DEFAULT_PROFILE.contactTitleEn),
    contactSubtitleId: pickStr(d.contactSubtitleId, DEFAULT_PROFILE.contactSubtitleId),
    contactSubtitleEn: pickStr(d.contactSubtitleEn, DEFAULT_PROFILE.contactSubtitleEn),
    resumeSummaryId: pickStr(d.resumeSummaryId),
    resumeSummaryEn: pickStr(d.resumeSummaryEn),
    resumeLocationId: pickStr(d.resumeLocationId),
    resumeLocationEn: pickStr(d.resumeLocationEn),
    resumePhone: pickStr(d.resumePhone),
    resumeEmail: pickStr(d.resumeEmail),
    resumeTitleId: pickStr(d.resumeTitleId),
    resumeTitleEn: pickStr(d.resumeTitleEn),
  };
}

function mapBlogPost(id: string, b: Record<string, unknown>): BlogPost {
  const tags = Array.isArray(b.tags)
    ? b.tags.map((t) => String(t))
    : typeof b.tags === 'string' && b.tags
      ? b.tags.split(',').map((t) => t.trim())
      : [];

  return {
    id,
    slug: pickStr(b.slug, id),
    titleId: pickStr(b.titleId),
    titleEn: pickStr(b.titleEn),
    summaryId: pickStr(b.summaryId),
    summaryEn: pickStr(b.summaryEn),
    contentId: pickStr(b.contentId),
    contentEn: pickStr(b.contentEn),
    coverImage: pickStr(b.coverImage),
    tags,
    author: pickStr(b.author, 'Nara Andra Tyaga'),
    publishedAt: parseTimestamp(b.publishedAt) || new Date().toISOString(),
    readingTime: pickStr(b.readingTime, '3 min read'),
    featured: Boolean(b.featured),
    updatedAt: parseTimestamp(b.updatedAt),
  };
}

function slugifyTitle(title: unknown): string {
  return (typeof title === 'string' ? title : '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function fetchCollectionDocs<T extends { id: string }>(
  collectionPath: string,
  fnName: string
): Promise<T[]> {
  try {
    const docs = await readCollection(collectionPath);
    return docs.map((d) => mapDoc<T>(d));
  } catch (error) {
    console.warn(`[server-firebase] ${fnName} failed:`, error);
    return [];
  }
}

/**
 * Mengambil semua dokumen sertifikat dari koleksi Firestore.
 * Aman dipanggil di Server Component (async/await, tidak blocking UI).
 *
 * @returns Array<Certificate> — kosong jika fetch gagal (graceful fallback)
 */
export async function fetchCertificates(): Promise<Certificate[]> {
  return fetchCollectionDocs<Certificate>('certificates', 'fetchCertificates');
}

/** One certificate by its Firestore id, or null when it does not exist. */
export async function fetchCertificateById(id: string): Promise<Certificate | null> {
  if (!isValidDocId(id)) return null;
  try {
    const found = await readDocument('certificates', id);
    return found ? mapDoc<Certificate>(found) : null;
  } catch (error) {
    console.warn('[server-firebase] fetchCertificateById failed:', error);
    return null;
  }
}

/**
 * Mengambil semua dokumen proyek dari koleksi Firestore.
 * Aman dipanggil di Server Component (async/await, tidak blocking UI).
 *
 * @returns Array<Project> — kosong jika fetch gagal (graceful fallback)
 */
export async function fetchProjects(): Promise<Project[]> {
  return fetchCollectionDocs<Project>('projects', 'fetchProjects');
}

/**
 * Mengambil semua entri perjalanan karir dari koleksi Firestore.
 * Aman dipanggil di Server Component (async/await, tidak blocking UI).
 *
 * @returns Array<Experience> — kosong jika fetch gagal (graceful fallback)
 */
export async function fetchExperiences(): Promise<Experience[]> {
  return fetchCollectionDocs<Experience>('careerTimelineEntries', 'fetchExperiences');
}

/**
 * Mengambil data profil pemilik portofolio dari Firestore (portfolioOwner/profile).
 * Digunakan untuk Server-Side Rendering (SSR/ISR) Hero section termasuk cvUrl.
 *
 * @returns ProfileData | null — DEFAULT_PROFILE jika tidak ditemukan / fetch gagal
 */
export async function fetchProfile(): Promise<ProfileData | null> {
  try {
    const found = await readDocument('portfolioOwner', 'profile');
    return found ? mapProfileData(found.data) : DEFAULT_PROFILE;
  } catch (error) {
    console.warn('[server-firebase] fetchProfile failed:', error);
    return DEFAULT_PROFILE;
  }
}

/**
 * Mengambil seluruh data publik sekaligus di server untuk disajikan via endpoint /api/public-data
 */
export async function fetchPublicDataFromServer() {
  try {
    const [
      profileDoc,
      projectDocs,
      certDocs,
      testimonialDocs,
      journeyDocs,
      skillDocs,
      blogDocs,
    ] = await Promise.all([
      readDocument('portfolioOwner', 'profile'),
      readCollection('projects'),
      readCollection('certificates'),
      readCollection('testimonials'),
      readCollection('careerTimelineEntries'),
      readCollection('techSkills'),
      readCollection('blogs'),
    ]);

    const pDoc = profileDoc ? profileDoc.data : null;
    const profile: ProfileData = pDoc ? mapProfileData(pDoc) : DEFAULT_PROFILE;

    const stats: PortfolioStats = pDoc
      ? {
          completedProjects: String(
            pDoc.totalProjectsCompleted || DEFAULT_STATS.completedProjects
          ),
          yearsExperience: String(pDoc.codingExperienceYears || DEFAULT_STATS.yearsExperience),
          techMastered: String(pDoc.totalTechnologiesMastered || DEFAULT_STATS.techMastered),
          clientSatisfaction: pickStr(pDoc.clientSatisfaction, DEFAULT_STATS.clientSatisfaction),
        }
      : DEFAULT_STATS;

    return {
      projects: projectDocs.map((d) => mapDoc<Project>(d)),
      certificates: certDocs.map((d) => mapDoc<Certificate>(d)),
      testimonials: testimonialDocs.map((d) => mapDoc<Testimonial>(d)),
      experiences: journeyDocs.map((d) => mapDoc<Experience>(d)),
      messages: [],
      techSkills: skillDocs.map((d) => mapDoc<TechSkill>(d)),
      blogs: blogDocs.map((d) => mapBlogPost(d.id, d.data)),
      shortLinks: [],
      profile,
      stats,
    };
  } catch (error) {
    console.warn('[server-firebase] fetchPublicDataFromServer failed:', error);
    return {
      projects: [],
      certificates: [],
      testimonials: [],
      experiences: [],
      messages: [],
      techSkills: [],
      blogs: [],
      shortLinks: [],
      profile: DEFAULT_PROFILE,
      stats: DEFAULT_STATS,
    };
  }
}

/**
 * Mengambil semua postingan blog dari Firestore secara server-side.
 */
export async function fetchBlogs(): Promise<BlogPost[]> {
  try {
    const docs = await readCollection('blogs');
    return docs
      .map((d) => mapBlogPost(d.id, d.data))
      .sort(
        (a, b) =>
          new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime()
      );
  } catch (error) {
    console.warn('[server-firebase] fetchBlogs failed:', error);
    return [];
  }
}

/**
 * Mengambil satu artikel blog berdasarkan slug atau ID di server.
 */
export async function fetchBlogBySlug(slug: string): Promise<BlogPost | null> {
  if (!slug || typeof slug !== 'string') return null;
  try {
    if (isValidDocId(slug)) {
      const direct = await readDocument('blogs', slug);
      if (direct) {
        return mapBlogPost(direct.id, direct.data);
      }
    }

    const docs = await readCollection('blogs');
    const matched = docs.find((d) => d.data.slug === slug || d.id === slug);
    return matched ? mapBlogPost(matched.id, matched.data) : null;
  } catch (error) {
    console.warn('[server-firebase] fetchBlogBySlug failed:', error);
    return null;
  }
}

/**
 * Mengambil satu proyek berdasarkan ID atau slug di server.
 */
export async function fetchProjectByIdOrSlug(slugOrId: string): Promise<Project | null> {
  if (!slugOrId || typeof slugOrId !== 'string') return null;
  try {
    if (isValidDocId(slugOrId)) {
      const direct = await readDocument('projects', slugOrId);
      if (direct) {
        return mapDoc<Project>(direct);
      }
    }

    const docs = await readCollection('projects');
    const matched = docs.find((d) => {
      const slugTitleEn = slugifyTitle(d.data.titleEn);
      const slugTitleId = slugifyTitle(d.data.titleId);
      return d.id === slugOrId || slugTitleEn === slugOrId || slugTitleId === slugOrId;
    });

    return matched ? mapDoc<Project>(matched) : null;
  } catch (error) {
    console.warn('[server-firebase] fetchProjectByIdOrSlug failed:', error);
    return null;
  }
}

/**
 * Mengambil semua testimonial dari Firestore di server.
 */
export async function fetchTestimonials(): Promise<Testimonial[]> {
  return fetchCollectionDocs<Testimonial>('testimonials', 'fetchTestimonials');
}

/**
 * Mengambil semua entri buku tamu publik dari Firestore.
 */
export async function fetchGuestbookEntries(): Promise<GuestbookEntry[]> {
  try {
    const docs = await readCollection('guestbook');
    return docs
      .map((d) => {
        const data = d.data;
        const createdAtStr = parseTimestamp(data.createdAt) || new Date().toISOString();
        return {
          id: d.id,
          name:
            typeof data.name === 'string' && data.name.trim()
              ? data.name.trim()
              : 'Pengunjung Portofolio',
          message: typeof data.message === 'string' ? data.message.trim() : '',
          createdAt: createdAtStr,
          claps: typeof data.claps === 'number' ? data.claps : 0,
          senderTheme: typeof data.senderTheme === 'string' ? data.senderTheme : '',
          isApproved: data.isApproved !== false,
        };
      })
      .filter((e) => e.isApproved !== false && Boolean(e.message))
      .sort((a, b) => {
        const timeB = new Date(b.createdAt).getTime();
        const timeA = new Date(a.createdAt).getTime();
        return (isNaN(timeB) ? 0 : timeB) - (isNaN(timeA) ? 0 : timeA);
      });
  } catch (error) {
    console.warn('[server-firebase] fetchGuestbookEntries failed:', error);
    return [];
  }
}




