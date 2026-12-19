/**
 * server-firebase.ts
 *
 * Fungsi server-only untuk mengambil data publik dari Firestore.
 * Menggunakan Firebase CLIENT SDK (bukan Admin SDK) — tidak perlu
 * service account / env var baru. Pola identik dengan server-shortlinks.ts.
 *
 * Digunakan oleh Server Components (halaman /certificates, /projects, dll.)
 * untuk SSR / ISR sehingga data sudah ada di initial HTML (visible ke crawler).
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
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
  resolveOwnerName
} from '@/lib/types';

/**
 * Singleton Firestore instance untuk server-side rendering.
 * Dipanggil sekali per cold start; Firebase SDK handles dedup sendiri.
 */
export function getServerDb() {
  const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  return getFirestore(app);
}

/**
 * Mengambil semua dokumen sertifikat dari koleksi Firestore.
 * Aman dipanggil di Server Component (async/await, tidak blocking UI).
 *
 * @returns Array<Certificate> — kosong jika fetch gagal (graceful fallback)
 */
export async function fetchCertificates(): Promise<Certificate[]> {
  try {
    const db = getServerDb();
    const snap = await getDocs(collection(db, 'certificates'));
    return snap.docs.map((d) => ({
      ...(d.data() as Certificate),
      id: d.id,
    }));
  } catch (error) {
    console.warn('[server-firebase] fetchCertificates failed:', error);
    return [];
  }
}

/** One certificate by its Firestore id, or null when it does not exist. */
export async function fetchCertificateById(id: string): Promise<Certificate | null> {
  try {
    const db = getServerDb();
    const snap = await getDoc(doc(db, 'certificates', id));
    return snap.exists() ? { ...(snap.data() as Certificate), id: snap.id } : null;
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
  try {
    const db = getServerDb();
    const snap = await getDocs(collection(db, 'projects'));
    return snap.docs.map((d) => ({
      ...(d.data() as Project),
      id: d.id,
    }));
  } catch (error) {
    console.warn('[server-firebase] fetchProjects failed:', error);
    return [];
  }
}

/**
 * Mengambil semua entri perjalanan karir dari koleksi Firestore.
 * Aman dipanggil di Server Component (async/await, tidak blocking UI).
 *
 * @returns Array<Experience> — kosong jika fetch gagal (graceful fallback)
 */
export async function fetchExperiences(): Promise<Experience[]> {
  try {
    const db = getServerDb();
    const snap = await getDocs(collection(db, 'careerTimelineEntries'));
    return snap.docs.map((d) => ({
      ...(d.data() as Experience),
      id: d.id,
    }));
  } catch (error) {
    console.warn('[server-firebase] fetchExperiences failed:', error);
    return [];
  }
}

/**
 * Mengambil data profil pemilik portofolio dari Firestore (portfolioOwner/profile).
 * Digunakan untuk Server-Side Rendering (SSR/ISR) Hero section termasuk cvUrl.
 *
 * @returns ProfileData | null — null jika tidak ditemukan / fetch gagal
 */
export async function fetchProfile(): Promise<ProfileData | null> {
  try {
    const db = getServerDb();
    const snap = await getDoc(doc(db, 'portfolioOwner', 'profile'));
    if (!snap.exists()) return DEFAULT_PROFILE;
    const d = snap.data();
    return {
      name: resolveOwnerName(d.name),
      roleId: d.roleId || DEFAULT_PROFILE.roleId,
      roleEn: d.roleEn || DEFAULT_PROFILE.roleEn,
      aboutMeId: d.aboutMeId || DEFAULT_PROFILE.aboutMeId,
      aboutMeEn: d.aboutMeEn || DEFAULT_PROFILE.aboutMeEn,
      profilePictureUrl: d.profilePictureUrl || DEFAULT_PROFILE.profilePictureUrl,
      heroTitleId: d.heroTitleId || DEFAULT_PROFILE.heroTitleId,
      heroTitleEn: d.heroTitleEn || DEFAULT_PROFILE.heroTitleEn,
      heroSubtitleId: d.heroSubtitleId || DEFAULT_PROFILE.heroSubtitleId,
      heroSubtitleEn: d.heroSubtitleEn || DEFAULT_PROFILE.heroSubtitleEn,
      email: d.email || DEFAULT_PROFILE.email,
      whatsapp: d.whatsAppNumber || d.whatsapp || DEFAULT_PROFILE.whatsapp,
      linkedin: d.linkedInProfileUrl || d.linkedin || DEFAULT_PROFILE.linkedin,
      instagram: d.instagram || DEFAULT_PROFILE.instagram,
      github: d.githubProfileUrl || d.github || DEFAULT_PROFILE.github,
      tiktok: d.tiktok || DEFAULT_PROFILE.tiktok,
      cvUrl: d.cvUrl || '',
      cvFileName: d.cvFileName || '',
      cvUpdatedAt: d.cvUpdatedAt || '',
      cvStoragePath: d.cvStoragePath || '',
      greetingEmoji: d.greetingEmoji !== undefined ? d.greetingEmoji : DEFAULT_PROFILE.greetingEmoji,
      songUrl: d.songUrl || DEFAULT_PROFILE.songUrl,
      songTitle: d.songTitle || DEFAULT_PROFILE.songTitle,
      songArtist: d.songArtist || DEFAULT_PROFILE.songArtist,
      greetingHeadlineId: d.greetingHeadlineId || DEFAULT_PROFILE.greetingHeadlineId,
      greetingHeadlineEn: d.greetingHeadlineEn || DEFAULT_PROFILE.greetingHeadlineEn,
      greetingPrefixId: d.greetingPrefixId || DEFAULT_PROFILE.greetingPrefixId,
      greetingPrefixEn: d.greetingPrefixEn || DEFAULT_PROFILE.greetingPrefixEn,
      aboutHeadingId: d.aboutHeadingId || DEFAULT_PROFILE.aboutHeadingId,
      aboutHeadingEn: d.aboutHeadingEn || DEFAULT_PROFILE.aboutHeadingEn,
      typewriterRolesId: Array.isArray(d.typewriterRolesId) && d.typewriterRolesId.length > 0 ? d.typewriterRolesId : DEFAULT_PROFILE.typewriterRolesId,
      typewriterRolesEn: Array.isArray(d.typewriterRolesEn) && d.typewriterRolesEn.length > 0 ? d.typewriterRolesEn : DEFAULT_PROFILE.typewriterRolesEn,
      highlight1Icon: d.highlight1Icon || DEFAULT_PROFILE.highlight1Icon,
      highlight1LabelId: d.highlight1LabelId || DEFAULT_PROFILE.highlight1LabelId,
      highlight1LabelEn: d.highlight1LabelEn || DEFAULT_PROFILE.highlight1LabelEn,
      highlight1ValueId: d.highlight1ValueId || DEFAULT_PROFILE.highlight1ValueId,
      highlight1ValueEn: d.highlight1ValueEn || DEFAULT_PROFILE.highlight1ValueEn,
      highlight2Icon: d.highlight2Icon || DEFAULT_PROFILE.highlight2Icon,
      highlight2LabelId: d.highlight2LabelId || DEFAULT_PROFILE.highlight2LabelId,
      highlight2LabelEn: d.highlight2LabelEn || DEFAULT_PROFILE.highlight2LabelEn,
      highlight2ValueId: d.highlight2ValueId || DEFAULT_PROFILE.highlight2ValueId,
      highlight2ValueEn: d.highlight2ValueEn || DEFAULT_PROFILE.highlight2ValueEn,
      highlight3Icon: d.highlight3Icon || DEFAULT_PROFILE.highlight3Icon,
      highlight3LabelId: d.highlight3LabelId || DEFAULT_PROFILE.highlight3LabelId,
      highlight3LabelEn: d.highlight3LabelEn || DEFAULT_PROFILE.highlight3LabelEn,
      highlight3ValueId: d.highlight3ValueId || DEFAULT_PROFILE.highlight3ValueId,
      highlight3ValueEn: d.highlight3ValueEn || DEFAULT_PROFILE.highlight3ValueEn,
      highlight4Icon: d.highlight4Icon || DEFAULT_PROFILE.highlight4Icon,
      highlight4LabelId: d.highlight4LabelId || DEFAULT_PROFILE.highlight4LabelId,
      highlight4LabelEn: d.highlight4LabelEn || DEFAULT_PROFILE.highlight4LabelEn,
      highlight4ValueId: d.highlight4ValueId || DEFAULT_PROFILE.highlight4ValueId,
      highlight4ValueEn: d.highlight4ValueEn || DEFAULT_PROFILE.highlight4ValueEn,
      defaultTheme: d.defaultTheme || DEFAULT_PROFILE.defaultTheme,
      themeUpdatedAt: d.themeUpdatedAt || DEFAULT_PROFILE.themeUpdatedAt,
      portfolioTitleId: d.portfolioTitleId || DEFAULT_PROFILE.portfolioTitleId,
      portfolioTitleEn: d.portfolioTitleEn || DEFAULT_PROFILE.portfolioTitleEn,
      portfolioSubtitleId: d.portfolioSubtitleId || DEFAULT_PROFILE.portfolioSubtitleId,
      portfolioSubtitleEn: d.portfolioSubtitleEn || DEFAULT_PROFILE.portfolioSubtitleEn,
      certificatesTitleId: d.certificatesTitleId || DEFAULT_PROFILE.certificatesTitleId,
      certificatesTitleEn: d.certificatesTitleEn || DEFAULT_PROFILE.certificatesTitleEn,
      certificatesSubtitleId: d.certificatesSubtitleId || DEFAULT_PROFILE.certificatesSubtitleId,
      certificatesSubtitleEn: d.certificatesSubtitleEn || DEFAULT_PROFILE.certificatesSubtitleEn,
      techStackTitleId: d.techStackTitleId || DEFAULT_PROFILE.techStackTitleId,
      techStackTitleEn: d.techStackTitleEn || DEFAULT_PROFILE.techStackTitleEn,
      techStackSubtitleId: d.techStackSubtitleId || DEFAULT_PROFILE.techStackSubtitleId,
      techStackSubtitleEn: d.techStackSubtitleEn || DEFAULT_PROFILE.techStackSubtitleEn,
      timelineTitleId: d.timelineTitleId || DEFAULT_PROFILE.timelineTitleId,
      timelineTitleEn: d.timelineTitleEn || DEFAULT_PROFILE.timelineTitleEn,
      timelineSubtitleId: d.timelineSubtitleId || DEFAULT_PROFILE.timelineSubtitleId,
      timelineSubtitleEn: d.timelineSubtitleEn || DEFAULT_PROFILE.timelineSubtitleEn,
      testimonialsTitleId: d.testimonialsTitleId || DEFAULT_PROFILE.testimonialsTitleId,
      testimonialsTitleEn: d.testimonialsTitleEn || DEFAULT_PROFILE.testimonialsTitleEn,
      testimonialsSubtitleId: d.testimonialsSubtitleId || DEFAULT_PROFILE.testimonialsSubtitleId,
      testimonialsSubtitleEn: d.testimonialsSubtitleEn || DEFAULT_PROFILE.testimonialsSubtitleEn,
      contactTitleId: d.contactTitleId || DEFAULT_PROFILE.contactTitleId,
      contactTitleEn: d.contactTitleEn || DEFAULT_PROFILE.contactTitleEn,
      contactSubtitleId: d.contactSubtitleId || DEFAULT_PROFILE.contactSubtitleId,
      contactSubtitleEn: d.contactSubtitleEn || DEFAULT_PROFILE.contactSubtitleEn,
      resumeSummaryId: d.resumeSummaryId || '',
      resumeSummaryEn: d.resumeSummaryEn || '',
      resumeLocationId: d.resumeLocationId || '',
      resumeLocationEn: d.resumeLocationEn || '',
      resumePhone: d.resumePhone || '',
      resumeEmail: d.resumeEmail || '',
      resumeTitleId: d.resumeTitleId || '',
      resumeTitleEn: d.resumeTitleEn || '',
    };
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
    const db = getServerDb();
    const [
      profileSnap,
      projectsSnap,
      certsSnap,
      testsSnap,
      journeySnap,
      skillsSnap,
      blogsSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'portfolioOwner', 'profile')),
      getDocs(collection(db, 'projects')),
      getDocs(collection(db, 'certificates')),
      getDocs(collection(db, 'testimonials')),
      getDocs(collection(db, 'careerTimelineEntries')),
      getDocs(collection(db, 'techSkills')),
      getDocs(collection(db, 'blogs')),
    ]);

    const pDoc = profileSnap.exists() ? profileSnap.data() : null;

    const profile: ProfileData = pDoc ? {
      name: resolveOwnerName(pDoc.name),
      roleId: pDoc.roleId || DEFAULT_PROFILE.roleId,
      roleEn: pDoc.roleEn || DEFAULT_PROFILE.roleEn,
      aboutMeId: pDoc.aboutMeId || DEFAULT_PROFILE.aboutMeId,
      aboutMeEn: pDoc.aboutMeEn || DEFAULT_PROFILE.aboutMeEn,
      profilePictureUrl: pDoc.profilePictureUrl || DEFAULT_PROFILE.profilePictureUrl,
      heroTitleId: pDoc.heroTitleId || DEFAULT_PROFILE.heroTitleId,
      heroTitleEn: pDoc.heroTitleEn || DEFAULT_PROFILE.heroTitleEn,
      heroSubtitleId: pDoc.heroSubtitleId || DEFAULT_PROFILE.heroSubtitleId,
      heroSubtitleEn: pDoc.heroSubtitleEn || DEFAULT_PROFILE.heroSubtitleEn,
      email: pDoc.email || DEFAULT_PROFILE.email,
      whatsapp: pDoc.whatsAppNumber || pDoc.whatsapp || DEFAULT_PROFILE.whatsapp,
      linkedin: pDoc.linkedInProfileUrl || pDoc.linkedin || DEFAULT_PROFILE.linkedin,
      instagram: pDoc.instagram || DEFAULT_PROFILE.instagram,
      github: pDoc.githubProfileUrl || pDoc.github || DEFAULT_PROFILE.github,
      tiktok: pDoc.tiktok || DEFAULT_PROFILE.tiktok,
      cvUrl: pDoc.cvUrl || '',
      cvFileName: pDoc.cvFileName || '',
      cvUpdatedAt: pDoc.cvUpdatedAt || '',
      cvStoragePath: pDoc.cvStoragePath || '',
      greetingEmoji: pDoc.greetingEmoji !== undefined ? pDoc.greetingEmoji : DEFAULT_PROFILE.greetingEmoji,
      songUrl: pDoc.songUrl || DEFAULT_PROFILE.songUrl,
      songTitle: pDoc.songTitle || DEFAULT_PROFILE.songTitle,
      songArtist: pDoc.songArtist || DEFAULT_PROFILE.songArtist,
      greetingHeadlineId: pDoc.greetingHeadlineId || DEFAULT_PROFILE.greetingHeadlineId,
      greetingHeadlineEn: pDoc.greetingHeadlineEn || DEFAULT_PROFILE.greetingHeadlineEn,
      greetingPrefixId: pDoc.greetingPrefixId || DEFAULT_PROFILE.greetingPrefixId,
      greetingPrefixEn: pDoc.greetingPrefixEn || DEFAULT_PROFILE.greetingPrefixEn,
      aboutHeadingId: pDoc.aboutHeadingId || DEFAULT_PROFILE.aboutHeadingId,
      aboutHeadingEn: pDoc.aboutHeadingEn || DEFAULT_PROFILE.aboutHeadingEn,
      typewriterRolesId: Array.isArray(pDoc.typewriterRolesId) && pDoc.typewriterRolesId.length > 0 ? pDoc.typewriterRolesId : DEFAULT_PROFILE.typewriterRolesId,
      typewriterRolesEn: Array.isArray(pDoc.typewriterRolesEn) && pDoc.typewriterRolesEn.length > 0 ? pDoc.typewriterRolesEn : DEFAULT_PROFILE.typewriterRolesEn,
      highlight1Icon: pDoc.highlight1Icon || DEFAULT_PROFILE.highlight1Icon,
      highlight1LabelId: pDoc.highlight1LabelId || DEFAULT_PROFILE.highlight1LabelId,
      highlight1LabelEn: pDoc.highlight1LabelEn || DEFAULT_PROFILE.highlight1LabelEn,
      highlight1ValueId: pDoc.highlight1ValueId || DEFAULT_PROFILE.highlight1ValueId,
      highlight1ValueEn: pDoc.highlight1ValueEn || DEFAULT_PROFILE.highlight1ValueEn,
      highlight2Icon: pDoc.highlight2Icon || DEFAULT_PROFILE.highlight2Icon,
      highlight2LabelId: pDoc.highlight2LabelId || DEFAULT_PROFILE.highlight2LabelId,
      highlight2LabelEn: pDoc.highlight2LabelEn || DEFAULT_PROFILE.highlight2LabelEn,
      highlight2ValueId: pDoc.highlight2ValueId || DEFAULT_PROFILE.highlight2ValueId,
      highlight2ValueEn: pDoc.highlight2ValueEn || DEFAULT_PROFILE.highlight2ValueEn,
      highlight3Icon: pDoc.highlight3Icon || DEFAULT_PROFILE.highlight3Icon,
      highlight3LabelId: pDoc.highlight3LabelId || DEFAULT_PROFILE.highlight3LabelId,
      highlight3LabelEn: pDoc.highlight3LabelEn || DEFAULT_PROFILE.highlight3LabelEn,
      highlight3ValueId: pDoc.highlight3ValueId || DEFAULT_PROFILE.highlight3ValueId,
      highlight3ValueEn: pDoc.highlight3ValueEn || DEFAULT_PROFILE.highlight3ValueEn,
      highlight4Icon: pDoc.highlight4Icon || DEFAULT_PROFILE.highlight4Icon,
      highlight4LabelId: pDoc.highlight4LabelId || DEFAULT_PROFILE.highlight4LabelId,
      highlight4LabelEn: pDoc.highlight4LabelEn || DEFAULT_PROFILE.highlight4LabelEn,
      highlight4ValueId: pDoc.highlight4ValueId || DEFAULT_PROFILE.highlight4ValueId,
      highlight4ValueEn: pDoc.highlight4ValueEn || DEFAULT_PROFILE.highlight4ValueEn,
      resumeSummaryId: pDoc.resumeSummaryId || '',
      resumeSummaryEn: pDoc.resumeSummaryEn || '',
      resumeLocationId: pDoc.resumeLocationId || '',
      resumeLocationEn: pDoc.resumeLocationEn || '',
      resumePhone: pDoc.resumePhone || '',
      resumeEmail: pDoc.resumeEmail || '',
      resumeTitleId: pDoc.resumeTitleId || '',
      resumeTitleEn: pDoc.resumeTitleEn || '',
    } : DEFAULT_PROFILE;

    const stats: PortfolioStats = pDoc ? {
      completedProjects: String(pDoc.totalProjectsCompleted || DEFAULT_STATS.completedProjects),
      yearsExperience: String(pDoc.codingExperienceYears || DEFAULT_STATS.yearsExperience),
      techMastered: String(pDoc.totalTechnologiesMastered || DEFAULT_STATS.techMastered),
      clientSatisfaction: pDoc.clientSatisfaction || DEFAULT_STATS.clientSatisfaction,
    } : DEFAULT_STATS;

    const projects: Project[] = projectsSnap.docs.map(d => ({ ...(d.data() as Project), id: d.id }));
    const certificates: Certificate[] = certsSnap.docs.map(d => ({ ...(d.data() as Certificate), id: d.id }));
    const testimonials: Testimonial[] = testsSnap.docs.map(d => ({ ...(d.data() as Testimonial), id: d.id }));
    const experiences: Experience[] = journeySnap.docs.map(d => ({ ...(d.data() as Experience), id: d.id }));
    const techSkills: TechSkill[] = skillsSnap.docs.map(d => ({ ...(d.data() as TechSkill), id: d.id }));
    const blogs: BlogPost[] = blogsSnap.docs.map(d => {
      const b = d.data() as any;
      return {
        id: d.id,
        slug: b.slug || d.id,
        titleId: b.titleId || '',
        titleEn: b.titleEn || '',
        summaryId: b.summaryId || '',
        summaryEn: b.summaryEn || '',
        contentId: b.contentId || '',
        contentEn: b.contentEn || '',
        coverImage: b.coverImage || '',
        tags: Array.isArray(b.tags) ? b.tags : (b.tags ? b.tags.split(',').map((t: string) => t.trim()) : []),
        author: b.author || 'Nara Andra Tyaga',
        publishedAt: b.publishedAt || new Date().toISOString(),
        readingTime: b.readingTime || '3 min read',
        featured: !!b.featured,
        updatedAt: b.updatedAt || '',
      };
    });

    return {
      projects,
      certificates,
      testimonials,
      experiences,
      messages: [],
      techSkills,
      blogs,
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
    const db = getServerDb();
    const snap = await getDocs(collection(db, 'blogs'));
    return snap.docs.map((d) => {
      const b = d.data() as any;
      return {
        id: d.id,
        slug: b.slug || d.id,
        titleId: b.titleId || '',
        titleEn: b.titleEn || '',
        summaryId: b.summaryId || '',
        summaryEn: b.summaryEn || '',
        contentId: b.contentId || '',
        contentEn: b.contentEn || '',
        coverImage: b.coverImage || '',
        tags: Array.isArray(b.tags) ? b.tags : (b.tags ? b.tags.split(',').map((t: string) => t.trim()) : []),
        author: b.author || 'Nara Andra Tyaga',
        publishedAt: b.publishedAt || new Date().toISOString(),
        readingTime: b.readingTime || '3 min read',
        featured: !!b.featured,
        updatedAt: b.updatedAt || '',
      };
    }).sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime());
  } catch (error) {
    console.warn('[server-firebase] fetchBlogs failed:', error);
    return [];
  }
}

/**
 * Mengambil satu artikel blog berdasarkan slug atau ID di server.
 */
export async function fetchBlogBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const db = getServerDb();
    // 1. Cek langsung via doc ID
    const directDoc = await getDoc(doc(db, 'blogs', slug));
    if (directDoc.exists()) {
      const b = directDoc.data() as any;
      return {
        id: directDoc.id,
        slug: b.slug || directDoc.id,
        titleId: b.titleId || '',
        titleEn: b.titleEn || '',
        summaryId: b.summaryId || '',
        summaryEn: b.summaryEn || '',
        contentId: b.contentId || '',
        contentEn: b.contentEn || '',
        coverImage: b.coverImage || '',
        tags: Array.isArray(b.tags) ? b.tags : (b.tags ? b.tags.split(',').map((t: string) => t.trim()) : []),
        author: b.author || 'Nara Andra Tyaga',
        publishedAt: b.publishedAt || new Date().toISOString(),
        readingTime: b.readingTime || '3 min read',
        featured: !!b.featured,
        updatedAt: b.updatedAt || '',
      };
    }

    // 2. Fallback: cari di seluruh collection
    const snap = await getDocs(collection(db, 'blogs'));
    const matched = snap.docs.find(d => {
      const data = d.data();
      return data.slug === slug || d.id === slug;
    });

    if (!matched) return null;
    const b = matched.data() as any;
    return {
      id: matched.id,
      slug: b.slug || matched.id,
      titleId: b.titleId || '',
      titleEn: b.titleEn || '',
      summaryId: b.summaryId || '',
      summaryEn: b.summaryEn || '',
      contentId: b.contentId || '',
      contentEn: b.contentEn || '',
      coverImage: b.coverImage || '',
      tags: Array.isArray(b.tags) ? b.tags : (b.tags ? b.tags.split(',').map((t: string) => t.trim()) : []),
      author: b.author || 'Nara Andra Tyaga',
      publishedAt: b.publishedAt || new Date().toISOString(),
      readingTime: b.readingTime || '3 min read',
      featured: !!b.featured,
      updatedAt: b.updatedAt || '',
    };
  } catch (error) {
    console.warn('[server-firebase] fetchBlogBySlug failed:', error);
    return null;
  }
}

/**
 * Mengambil satu proyek berdasarkan ID atau slug di server.
 */
export async function fetchProjectByIdOrSlug(slugOrId: string): Promise<Project | null> {
  try {
    const db = getServerDb();
    // 1. Coba getDoc direct ID
    const directDoc = await getDoc(doc(db, 'projects', slugOrId));
    if (directDoc.exists()) {
      return { ...(directDoc.data() as Project), id: directDoc.id };
    }

    // 2. Fallback: match by title slug
    const snap = await getDocs(collection(db, 'projects'));
    const matched = snap.docs.find(d => {
      const p = d.data() as Project;
      const slugTitleEn = (p.titleEn || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const slugTitleId = (p.titleId || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      return d.id === slugOrId || slugTitleEn === slugOrId || slugTitleId === slugOrId;
    });

    if (!matched) return null;
    return { ...(matched.data() as Project), id: matched.id };
  } catch (error) {
    console.warn('[server-firebase] fetchProjectByIdOrSlug failed:', error);
    return null;
  }
}

/**
 * Mengambil semua testimonial dari Firestore di server.
 */
export async function fetchTestimonials(): Promise<Testimonial[]> {
  try {
    const db = getServerDb();
    const snap = await getDocs(collection(db, 'testimonials'));
    return snap.docs.map((d) => ({
      ...(d.data() as Testimonial),
      id: d.id,
    }));
  } catch (error) {
    console.warn('[server-firebase] fetchTestimonials failed:', error);
    return [];
  }
}

/**
 * Mengambil semua entri buku tamu publik dari Firestore.
 */
export async function fetchGuestbookEntries(): Promise<GuestbookEntry[]> {
  try {
    const db = getServerDb();
    const snap = await getDocs(collection(db, 'guestbook'));
    return snap.docs
      .map((d) => {
        const data = d.data();
        let createdAtStr = new Date().toISOString();
        if (data.createdAt) {
          if (typeof data.createdAt === 'string') {
            createdAtStr = data.createdAt;
          } else if (typeof data.createdAt?.toDate === 'function') {
            try {
              createdAtStr = data.createdAt.toDate().toISOString();
            } catch {
              createdAtStr = new Date().toISOString();
            }
          } else if (typeof data.createdAt?.seconds === 'number') {
            createdAtStr = new Date(data.createdAt.seconds * 1000).toISOString();
          }
        }
        return {
          id: d.id,
          name: typeof data.name === 'string' && data.name.trim() ? data.name.trim() : 'Pengunjung Portofolio',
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




