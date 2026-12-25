
"use client"

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Project,
  Certificate,
  PortfolioStats,
  ProfileData,
  Testimonial,
  Experience,
  ContactMessage,
  TechSkill,
  BlogPost,
  ShortLink,
  DEFAULT_PROFILE,
  DEFAULT_STATS,
  Theme,
  resolveOwnerName
} from '@/lib/types';
import type { Backup } from '@/lib/backup';
import { savedFacts } from '@/lib/profile';
import { saveErrorText } from '@/lib/save-error';
import { useFirestore, useCollection, useDoc, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';

interface ProjectStoreType {
  projects: Project[];
  certificates: Certificate[];
  testimonials: Testimonial[];
  experiences: Experience[];
  messages: ContactMessage[];
  stats: PortfolioStats;
  profile: ProfileData;
  blogs: BlogPost[];
  shortLinks: ShortLink[];
  isLoading: boolean;
  error: any;
  addProject: (project: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  setFeaturedProject: (id: string) => Promise<void>;
  addCertificate: (cert: Certificate) => Promise<void>;
  deleteCertificate: (id: string) => Promise<void>;
  addTestimonial: (test: Testimonial) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  addExperience: (exp: Experience) => Promise<void>;
  deleteExperience: (id: string) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  updateProfileAndStats: (newProfile: ProfileData, newStats: PortfolioStats) => Promise<void>;
  broadcastTheme: (theme: Theme) => Promise<void>;
  techSkills: TechSkill[];
  addTechSkill: (skill: TechSkill) => Promise<void>;
  deleteTechSkill: (id: string) => Promise<void>;
  seedDefaultTechSkills: () => Promise<void>;
  addBlog: (blog: BlogPost) => Promise<void>;
  deleteBlog: (id: string) => Promise<void>;
  addShortLink: (link: ShortLink) => Promise<void>;
  deleteShortLink: (slug: string) => Promise<void>;
  backupData: () => Promise<void>;
  restoreData: (backup: Backup) => Promise<void>;
}

const defaultStats = DEFAULT_STATS;
const defaultProfile = DEFAULT_PROFILE;

const ProjectStoreContext = createContext<ProjectStoreType | undefined>(undefined);

// In-memory cache for public visitors to ensure 0ms instant render across page navigation
type PublicStoreState = {
  projects: Project[];
  certificates: Certificate[];
  testimonials: Testimonial[];
  experiences: Experience[];
  messages: ContactMessage[];
  techSkills: TechSkill[];
  blogs: BlogPost[];
  profile: ProfileData;
  stats: PortfolioStats;
};
let cachedStoreState: PublicStoreState | null = null;

// Shared request so nested providers and StrictMode re-runs reuse one fetch.
let inflightPublicData: Promise<PublicStoreState> | null = null;

function loadPublicData() {
  if (!inflightPublicData) {
    inflightPublicData = fetch('/api/public-data')
      .then(async (res): Promise<PublicStoreState> => {
        if (!res.ok) throw new Error('Failed to fetch public data');
        return res.json();
      })
      .catch((err) => {
        inflightPublicData = null;
        throw err;
      });
  }
  return inflightPublicData;
}

export const ProjectStoreProvider: React.FC<{ children: React.ReactNode; initialProfile?: ProfileData | null }> = ({ children, initialProfile }) => {
  const firestore = useFirestore();
  const { toast } = useToast();

  const isAdmin = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  // Admin data is only read once the visitor is signed in and listed in
  // `admins`. Reading `messages` as a guest is denied by the Firestore rules,
  // and that denial would crash /admin/login before anyone can sign in.
  const { user } = useUser();
  const adminRecordPath = isAdmin && user ? `admins/${user.uid}` : null;
  const { data: adminRecord } = useDoc<any>(adminRecordPath);
  const canReadAdminData = isAdmin && !!user && !!adminRecord;

  const projectsPath = canReadAdminData ? 'projects' : null;
  const certsPath = canReadAdminData ? 'certificates' : null;
  const testsPath = canReadAdminData ? 'testimonials' : null;
  const journeyPath = canReadAdminData ? 'careerTimelineEntries' : null;
  const messagesPath = canReadAdminData ? 'messages' : null;
  const techSkillsPath = canReadAdminData ? 'techSkills' : null;
  const blogsPath = canReadAdminData ? 'blogs' : null;
  const shortLinksPath = canReadAdminData ? 'shortLinks' : null;
  const profileDocPath = canReadAdminData ? 'portfolioOwner/profile' : null;

  const { data: adminProjects, isLoading: loadingProjects } = useCollection<Project>(projectsPath);
  const { data: adminCerts, isLoading: loadingCerts } = useCollection<Certificate>(certsPath);
  const { data: adminTests, isLoading: loadingTests } = useCollection<Testimonial>(testsPath);
  const { data: adminJourney, isLoading: loadingJourney } = useCollection<Experience>(journeyPath);
  const { data: adminMessages, isLoading: loadingMessages } = useCollection<ContactMessage>(messagesPath);
  const { data: adminTechSkills, isLoading: loadingTechSkills } = useCollection<TechSkill>(techSkillsPath);
  const { data: adminBlogs, isLoading: loadingBlogs } = useCollection<BlogPost>(blogsPath);
  const { data: adminShortLinks, isLoading: loadingShortLinks } = useCollection<ShortLink>(shortLinksPath);
  const { data: adminProfile, isLoading: loadingProfile } = useDoc<any>(profileDocPath);

  const [publicData, setPublicData] = useState<typeof cachedStoreState>(cachedStoreState);
  const [isPublicLoading, setIsPublicLoading] = useState(!cachedStoreState && !isAdmin);
  const [publicError, setPublicError] = useState<any>(null);

  useEffect(() => {
    if (isAdmin || cachedStoreState) return;

    let isMounted = true;

    async function fetchPublicData() {
      try {
        const fullState = await loadPublicData();

        if (!isMounted) return;

        cachedStoreState = fullState;
        setPublicData(fullState);
        setIsPublicLoading(false);
      } catch (err: any) {
        if (!isMounted) return;
        setPublicError(err);
        setIsPublicLoading(false);
      }
    }

    fetchPublicData();

    return () => {
      isMounted = false;
    };
  }, [isAdmin]);


  const projects = isAdmin ? (adminProjects || []) : (publicData?.projects || []);
  const certificates = isAdmin ? (adminCerts || []) : (publicData?.certificates || []);
  const testimonials = isAdmin ? (adminTests || []) : (publicData?.testimonials || []);
  const experiences = isAdmin ? (adminJourney || []) : (publicData?.experiences || []);
  const messages = isAdmin ? (adminMessages || []) : (publicData?.messages || []);
  const techSkills = isAdmin ? (adminTechSkills || []) : (publicData?.techSkills || []);
  const blogs = isAdmin ? ((adminBlogs || []).map((b: any) => ({
    id: b.id,
    slug: b.slug || b.id,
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
  }))) : (publicData?.blogs || []);

  const shortLinks = isAdmin ? ((adminShortLinks || []).map((l: any) => ({
    id: l.id,
    slug: l.slug || l.id,
    originalUrl: l.originalUrl || '',
    title: l.title || '',
    description: l.description || '',
    isActive: l.isActive !== false,
    clickCount: Number(l.clickCount) || 0,
    createdAt: l.createdAt || '',
    updatedAt: l.updatedAt || '',
    safetyStatus: l.safetyStatus || 'unverified'
  }))) : [];

  // `profile` and `stats` have to stay the same objects until the saved data changes. The admin forms
  // start over when they get a new one, so a toast or a new message would wipe what is being typed.
  const profile = useMemo<ProfileData>(() => isAdmin ? (adminProfile ? {
    name: resolveOwnerName(adminProfile.name),
    roleId: adminProfile.roleId || defaultProfile.roleId,
    roleEn: adminProfile.roleEn || defaultProfile.roleEn,
    aboutMeId: adminProfile.aboutMeId || defaultProfile.aboutMeId,
    aboutMeEn: adminProfile.aboutMeEn || defaultProfile.aboutMeEn,
    profilePictureUrl: adminProfile.profilePictureUrl || defaultProfile.profilePictureUrl,
    heroTitleId: adminProfile.heroTitleId || defaultProfile.heroTitleId,
    heroTitleEn: adminProfile.heroTitleEn || defaultProfile.heroTitleEn,
    heroSubtitleId: adminProfile.heroSubtitleId || defaultProfile.heroSubtitleId,
    heroSubtitleEn: adminProfile.heroSubtitleEn || defaultProfile.heroSubtitleEn,
    email: adminProfile.email || defaultProfile.email,
    whatsapp: adminProfile.whatsAppNumber || defaultProfile.whatsapp,
    linkedin: adminProfile.linkedInProfileUrl || defaultProfile.linkedin,
    instagram: adminProfile.instagram || defaultProfile.instagram,
    github: adminProfile.githubProfileUrl || defaultProfile.github,
    tiktok: adminProfile.tiktok || defaultProfile.tiktok,
    cvUrl: adminProfile.cvUrl || '',
    cvFileName: adminProfile.cvFileName || '',
    cvUpdatedAt: adminProfile.cvUpdatedAt || '',
    cvStoragePath: adminProfile.cvStoragePath || '',
    ...savedFacts(adminProfile),
    greetingEmoji: adminProfile.greetingEmoji !== undefined ? adminProfile.greetingEmoji : defaultProfile.greetingEmoji,
    songUrl: adminProfile.songUrl || defaultProfile.songUrl,
    songTitle: adminProfile.songTitle || defaultProfile.songTitle,
    songArtist: adminProfile.songArtist || defaultProfile.songArtist,
    greetingHeadlineId: adminProfile.greetingHeadlineId || defaultProfile.greetingHeadlineId,
    greetingHeadlineEn: adminProfile.greetingHeadlineEn || defaultProfile.greetingHeadlineEn,
    greetingPrefixId: adminProfile.greetingPrefixId || defaultProfile.greetingPrefixId,
    greetingPrefixEn: adminProfile.greetingPrefixEn || defaultProfile.greetingPrefixEn,
    aboutHeadingId: adminProfile.aboutHeadingId || defaultProfile.aboutHeadingId,
    aboutHeadingEn: adminProfile.aboutHeadingEn || defaultProfile.aboutHeadingEn,
    typewriterRolesId: Array.isArray(adminProfile.typewriterRolesId) && adminProfile.typewriterRolesId.length > 0 ? adminProfile.typewriterRolesId : defaultProfile.typewriterRolesId,
    typewriterRolesEn: Array.isArray(adminProfile.typewriterRolesEn) && adminProfile.typewriterRolesEn.length > 0 ? adminProfile.typewriterRolesEn : defaultProfile.typewriterRolesEn,
    defaultTheme: adminProfile.defaultTheme || defaultProfile.defaultTheme,
    themeUpdatedAt: adminProfile.themeUpdatedAt || defaultProfile.themeUpdatedAt,
    portfolioTitleId: adminProfile.portfolioTitleId || defaultProfile.portfolioTitleId,
    portfolioTitleEn: adminProfile.portfolioTitleEn || defaultProfile.portfolioTitleEn,
    portfolioSubtitleId: adminProfile.portfolioSubtitleId || defaultProfile.portfolioSubtitleId,
    portfolioSubtitleEn: adminProfile.portfolioSubtitleEn || defaultProfile.portfolioSubtitleEn,
    certificatesTitleId: adminProfile.certificatesTitleId || defaultProfile.certificatesTitleId,
    certificatesTitleEn: adminProfile.certificatesTitleEn || defaultProfile.certificatesTitleEn,
    certificatesSubtitleId: adminProfile.certificatesSubtitleId || defaultProfile.certificatesSubtitleId,
    certificatesSubtitleEn: adminProfile.certificatesSubtitleEn || defaultProfile.certificatesSubtitleEn,
    techStackTitleId: adminProfile.techStackTitleId || defaultProfile.techStackTitleId,
    techStackTitleEn: adminProfile.techStackTitleEn || defaultProfile.techStackTitleEn,
    techStackSubtitleId: adminProfile.techStackSubtitleId || defaultProfile.techStackSubtitleId,
    techStackSubtitleEn: adminProfile.techStackSubtitleEn || defaultProfile.techStackSubtitleEn,
    timelineTitleId: adminProfile.timelineTitleId || defaultProfile.timelineTitleId,
    timelineTitleEn: adminProfile.timelineTitleEn || defaultProfile.timelineTitleEn,
    timelineSubtitleId: adminProfile.timelineSubtitleId || defaultProfile.timelineSubtitleId,
    timelineSubtitleEn: adminProfile.timelineSubtitleEn || defaultProfile.timelineSubtitleEn,
    testimonialsTitleId: adminProfile.testimonialsTitleId || defaultProfile.testimonialsTitleId,
    testimonialsTitleEn: adminProfile.testimonialsTitleEn || defaultProfile.testimonialsTitleEn,
    testimonialsSubtitleId: adminProfile.testimonialsSubtitleId || defaultProfile.testimonialsSubtitleId,
    testimonialsSubtitleEn: adminProfile.testimonialsSubtitleEn || defaultProfile.testimonialsSubtitleEn,
    contactTitleId: adminProfile.contactTitleId || defaultProfile.contactTitleId,
    contactTitleEn: adminProfile.contactTitleEn || defaultProfile.contactTitleEn,
    contactSubtitleId: adminProfile.contactSubtitleId || defaultProfile.contactSubtitleId,
    contactSubtitleEn: adminProfile.contactSubtitleEn || defaultProfile.contactSubtitleEn,
    resumeSummaryId: adminProfile.resumeSummaryId || '',
    resumeSummaryEn: adminProfile.resumeSummaryEn || '',
    resumeLocationId: adminProfile.resumeLocationId || '',
    resumeLocationEn: adminProfile.resumeLocationEn || '',
    resumePhone: adminProfile.resumePhone || '',
    resumeEmail: adminProfile.resumeEmail || '',
    resumeTitleId: adminProfile.resumeTitleId || '',
    resumeTitleEn: adminProfile.resumeTitleEn || '',
  } : defaultProfile) : (publicData?.profile || initialProfile || defaultProfile), [isAdmin, adminProfile, publicData, initialProfile]);

  const stats = useMemo<PortfolioStats>(() => isAdmin ? (adminProfile ? {
    completedProjects: String(adminProfile.totalProjectsCompleted || defaultStats.completedProjects),
    yearsExperience: String(adminProfile.codingExperienceYears || defaultStats.yearsExperience),
    techMastered: String(adminProfile.totalTechnologiesMastered || defaultStats.techMastered),
    clientSatisfaction: adminProfile.clientSatisfaction || defaultStats.clientSatisfaction
  } : defaultStats) : (publicData?.stats || defaultStats), [isAdmin, adminProfile, publicData]);

  const isLoading = isAdmin
    ? (loadingProjects || loadingCerts || loadingTests || loadingJourney || loadingProfile || loadingMessages || loadingTechSkills || loadingBlogs)
    : isPublicLoading;

  const error = isAdmin ? null : publicError;

  // Reliable helper to ensure Firestore instance is available even if lazy context is resolving
  const getSafeDb = async () => {
    if (firestore) return firestore;
    const { initializeFirestore, getFirestore } = await import('firebase/firestore');
    const { initializeFirebase } = await import('@/firebase');
    const services = initializeFirebase();
    try {
      return initializeFirestore(services.firebaseApp, {
        experimentalAutoDetectLongPolling: true,
      });
    } catch {
      return getFirestore(services.firebaseApp);
    }
  };

  const triggerRevalidate = async () => {
    try {
      const [{ revalidatePortfolio }, { adminIdToken }] = await Promise.all([
        import('@/app/actions/revalidate'),
        import('@/lib/admin-id-token'),
      ]);
      await revalidatePortfolio('/', await adminIdToken());
    } catch (e) {
      console.warn('[ProjectStore] Revalidate error:', e);
    }
  };

  const backupData = async () => {
    // What could not be read is an empty list or default text here, and the file would still look complete.
    const parts = [adminProjects, adminCerts, adminTests, adminJourney, adminBlogs, adminTechSkills, adminShortLinks, adminProfile];
    const [{ doc, getDocFromServer }, { backupContents }, db] = await Promise.all([
      import('firebase/firestore'), import('@/lib/backup'), getSafeDb(),
    ]);
    // Without a connection a list is empty too, and reports nothing. This read fails instead.
    const isConnected = await getDocFromServer(doc(db, 'portfolioOwner', 'profile')).then(() => true, () => false);
    if (!isConnected || parts.some((part) => !part)) {
      toast({
        variant: "destructive",
        title: "Cadangan Belum Dibuat",
        description: "Belum semua data terbaca, jadi isinya tidak akan lengkap. Periksa koneksi internet. Muat ulang halaman ini, lalu coba lagi."
      });
      return;
    }
    const data = {
      projects,
      certificates,
      testimonials,
      experiences,
      blogs,
      techSkills,
      shortLinks,
      profile,
      stats,
      version: '2.6.0',
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    // 'sv-SE' writes a date as YYYY-MM-DD.
    a.download = `cadangan-portofolio-${new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })}.json`;
    a.click();
    // Some browsers only start reading the file after the click.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    toast({
      title: "Cadangan Berhasil Dibuat",
      description: `${a.download} ada di folder unduhan. Isinya ${backupContents(data).join(', ')}. Pesan masuk, buku tamu, dan PDF CV tidak ikut.`
    });
  };

  const restoreData = async (backup: Backup) => {
    const db = await getSafeDb();
    try {
      const { doc, getDocFromServer, writeBatch } = await import('firebase/firestore');
      const pRef = doc(db, 'portfolioOwner', 'profile');
      // Without a connection a write waits for one and reports nothing. This read fails instead.
      const saved = await getDocFromServer(pRef);
      if (saved.exists() && !adminProfile) throw new Error('Profil yang sekarang belum terbaca. Muat ulang halaman ini dulu.');
      const batch = writeBatch(db);
      backup.projects.forEach((p) => batch.set(doc(db, 'projects', p.id), p, { merge: true }));
      backup.certificates.forEach((c) => batch.set(doc(db, 'certificates', c.id), c, { merge: true }));
      backup.testimonials.forEach((t) => batch.set(doc(db, 'testimonials', t.id), t, { merge: true }));
      backup.experiences.forEach((e) => batch.set(doc(db, 'careerTimelineEntries', e.id), e, { merge: true }));
      backup.blogs.forEach((b) => batch.set(doc(db, 'blogs', b.id), b, { merge: true }));
      backup.techSkills.forEach((s) => batch.set(doc(db, 'techSkills', s.id), s, { merge: true }));
      backup.shortLinks.forEach((l) => batch.set(doc(db, 'shortLinks', l.slug || l.id), l, { merge: true }));
      if (backup.profile || backup.stats) {
        // An uploaded PDF is not in the file. The CV there is now stays, and a link to a deleted PDF does not come back.
        const { cvUrl, cvFileName, cvUpdatedAt, cvStoragePath } = profile;
        const cv = cvUrl || backup.profile?.cvStoragePath ? { cvUrl, cvFileName, cvUpdatedAt, cvStoragePath } : {};
        const restored = await profileDocument({ ...profile, ...backup.profile, ...cv }, { ...stats, ...backup.stats });
        batch.set(pRef, restored, { merge: true });
      }
      await batch.commit();
    } catch (e: any) {
      throw new Error(`Cadangan gagal dipulihkan dan tidak ada yang berubah. ${saveErrorText(e)}`, { cause: e });
    }
    await triggerRevalidate();
  };

  const addProject = async (project: Project) => {
    const db = await getSafeDb();
    const { doc, setDoc } = await import('firebase/firestore');
    const { sanitizeFirestoreData } = await import('@/firebase/non-blocking-updates');
    const docRef = doc(db, 'projects', project.id);
    const sanitized = sanitizeFirestoreData({ ...project, updatedAt: new Date().toISOString() });
    await setDoc(docRef, sanitized, { merge: true });
    await triggerRevalidate();
  };

  const setFeaturedProject = async (projectId: string) => {
    const db = await getSafeDb();
    if (projects.length === 0) return;
    const { doc, writeBatch } = await import('firebase/firestore');
    const batch = writeBatch(db);
    projects.forEach(p => {
      const projectRef = doc(db, 'projects', p.id);
      const isTarget = p.id === projectId;
      batch.update(projectRef, { featured: isTarget });
    });
    try {
      await batch.commit();
      await triggerRevalidate();
      toast({
        title: "Proyek Unggulan Diperbarui",
        description: "Proyek pilihan Anda kini akan tampil di halaman utama.",
      });
    } catch (e) {
      console.error("Gagal mengatur proyek unggulan:", e);
      toast({
        variant: "destructive",
        title: "Gagal Memperbarui",
        description: "Terjadi kesalahan saat memilih proyek unggulan.",
      });
      throw e;
    }
  };

  const deleteProject = async (id: string) => {
    const db = await getSafeDb();
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'projects', id));
    await triggerRevalidate();
  };

  const addCertificate = async (cert: Certificate) => {
    const db = await getSafeDb();
    const { doc, setDoc } = await import('firebase/firestore');
    const { sanitizeFirestoreData } = await import('@/firebase/non-blocking-updates');
    const docRef = doc(db, 'certificates', cert.id);
    const sanitized = sanitizeFirestoreData({ ...cert, updatedAt: new Date().toISOString() });
    await setDoc(docRef, sanitized, { merge: true });
    await triggerRevalidate();
  };

  const deleteCertificate = async (id: string) => {
    const db = await getSafeDb();
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'certificates', id));
    await triggerRevalidate();
  };

  const addTestimonial = async (test: Testimonial) => {
    const db = await getSafeDb();
    const { doc, setDoc } = await import('firebase/firestore');
    const { sanitizeFirestoreData } = await import('@/firebase/non-blocking-updates');
    const docRef = doc(db, 'testimonials', test.id);
    const sanitized = sanitizeFirestoreData(test);
    await setDoc(docRef, sanitized, { merge: true });
    await triggerRevalidate();
  };

  const deleteTestimonial = async (id: string) => {
    const db = await getSafeDb();
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'testimonials', id));
    await triggerRevalidate();
  };

  const addExperience = async (exp: Experience) => {
    const db = await getSafeDb();
    const { doc, setDoc } = await import('firebase/firestore');
    const { sanitizeFirestoreData } = await import('@/firebase/non-blocking-updates');
    const docRef = doc(db, 'careerTimelineEntries', exp.id);
    const sanitized = sanitizeFirestoreData(exp);
    await setDoc(docRef, sanitized, { merge: true });
    await triggerRevalidate();
  };

  const deleteExperience = async (id: string) => {
    const db = await getSafeDb();
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'careerTimelineEntries', id));
    await triggerRevalidate();
  };

  const deleteMessage = async (id: string) => {
    const db = await getSafeDb();
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'messages', id));
  };

  const addTechSkill = async (skill: TechSkill) => {
    const db = await getSafeDb();
    const { doc, setDoc } = await import('firebase/firestore');
    const { sanitizeFirestoreData } = await import('@/firebase/non-blocking-updates');
    const docRef = doc(db, 'techSkills', skill.id);
    const sanitized = sanitizeFirestoreData({ ...skill, updatedAt: new Date().toISOString() });
    await setDoc(docRef, sanitized, { merge: true });
    await triggerRevalidate();
  };

  const deleteTechSkill = async (id: string) => {
    const db = await getSafeDb();
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'techSkills', id));
    await triggerRevalidate();
  };

  const seedDefaultTechSkills = async () => {
    const db = await getSafeDb();
    const { doc, writeBatch } = await import('firebase/firestore');
    const { defaultTechStack } = await import('@/lib/default-tech-stack');
    const batch = writeBatch(db);
    defaultTechStack.forEach(skill => {
      const ref = doc(db, 'techSkills', skill.id);
      batch.set(ref, { ...skill, updatedAt: new Date().toISOString() }, { merge: true });
    });
    await batch.commit();
    await triggerRevalidate();
  };

  const addBlog = async (blog: BlogPost) => {
    const db = await getSafeDb();
    const { doc, setDoc } = await import('firebase/firestore');
    const { sanitizeFirestoreData } = await import('@/firebase/non-blocking-updates');
    const docRef = doc(db, 'blogs', blog.id);
    const sanitized = sanitizeFirestoreData({ ...blog, updatedAt: new Date().toISOString() });
    await setDoc(docRef, sanitized, { merge: true });
    await triggerRevalidate();
  };

  const deleteBlog = async (id: string) => {
    const db = await getSafeDb();
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'blogs', id));
    await triggerRevalidate();
  };

  const addShortLink = async (link: ShortLink) => {
    const db = await getSafeDb();
    const { doc, setDoc } = await import('firebase/firestore');
    const { sanitizeFirestoreData } = await import('@/firebase/non-blocking-updates');
    const cleanSlug = link.slug.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
    const docRef = doc(db, 'shortLinks', cleanSlug);
    const sanitized = sanitizeFirestoreData({ ...link, slug: cleanSlug, updatedAt: new Date().toISOString() });
    await setDoc(docRef, sanitized, { merge: true });
  };

  const deleteShortLink = async (slug: string) => {
    const db = await getSafeDb();
    const { doc, deleteDoc } = await import('firebase/firestore');
    await deleteDoc(doc(db, 'shortLinks', slug));
  };

  /** The profile and the numbers, the way `portfolioOwner/profile` stores them. */
  const profileDocument = async (newProfile: ProfileData, newStats: PortfolioStats) => {
    const { sanitizeFirestoreData } = await import('@/firebase/non-blocking-updates');
    return sanitizeFirestoreData({
      name: newProfile.name || defaultProfile.name,
      roleId: newProfile.roleId || defaultProfile.roleId,
      roleEn: newProfile.roleEn || defaultProfile.roleEn,
      aboutMeId: newProfile.aboutMeId || defaultProfile.aboutMeId,
      aboutMeEn: newProfile.aboutMeEn || defaultProfile.aboutMeEn,
      profilePictureUrl: newProfile.profilePictureUrl || defaultProfile.profilePictureUrl,
      heroTitleId: newProfile.heroTitleId || defaultProfile.heroTitleId,
      heroTitleEn: newProfile.heroTitleEn || defaultProfile.heroTitleEn,
      heroSubtitleId: newProfile.heroSubtitleId || defaultProfile.heroSubtitleId,
      heroSubtitleEn: newProfile.heroSubtitleEn || defaultProfile.heroSubtitleEn,
      email: newProfile.email || defaultProfile.email,
      whatsAppNumber: newProfile.whatsapp || defaultProfile.whatsapp,
      linkedInProfileUrl: newProfile.linkedin || defaultProfile.linkedin,
      instagram: newProfile.instagram || defaultProfile.instagram,
      githubProfileUrl: newProfile.github || defaultProfile.github,
      tiktok: newProfile.tiktok || defaultProfile.tiktok,
      cvUrl: newProfile.cvUrl || '',
      cvFileName: newProfile.cvFileName || '',
      cvUpdatedAt: newProfile.cvUpdatedAt || '',
      cvStoragePath: newProfile.cvStoragePath || '',
      ...savedFacts(newProfile),
      greetingEmoji: newProfile.greetingEmoji !== undefined ? newProfile.greetingEmoji : defaultProfile.greetingEmoji,
      songUrl: newProfile.songUrl || defaultProfile.songUrl,
      songTitle: newProfile.songTitle || defaultProfile.songTitle,
      songArtist: newProfile.songArtist || defaultProfile.songArtist,
      greetingHeadlineId: newProfile.greetingHeadlineId || defaultProfile.greetingHeadlineId,
      greetingHeadlineEn: newProfile.greetingHeadlineEn || defaultProfile.greetingHeadlineEn,
      greetingPrefixId: newProfile.greetingPrefixId || defaultProfile.greetingPrefixId,
      greetingPrefixEn: newProfile.greetingPrefixEn || defaultProfile.greetingPrefixEn,
      aboutHeadingId: newProfile.aboutHeadingId || defaultProfile.aboutHeadingId,
      aboutHeadingEn: newProfile.aboutHeadingEn || defaultProfile.aboutHeadingEn,
      typewriterRolesId: Array.isArray(newProfile.typewriterRolesId) && newProfile.typewriterRolesId.length > 0 ? newProfile.typewriterRolesId : defaultProfile.typewriterRolesId,
      typewriterRolesEn: Array.isArray(newProfile.typewriterRolesEn) && newProfile.typewriterRolesEn.length > 0 ? newProfile.typewriterRolesEn : defaultProfile.typewriterRolesEn,
      totalProjectsCompleted: parseInt(newStats.completedProjects) || 0,
      codingExperienceYears: parseInt(newStats.yearsExperience) || 0,
      totalTechnologiesMastered: parseInt(newStats.techMastered) || 0,
      clientSatisfaction: newStats.clientSatisfaction || defaultStats.clientSatisfaction,
      defaultTheme: newProfile.defaultTheme || defaultProfile.defaultTheme,
      themeUpdatedAt: newProfile.themeUpdatedAt || defaultProfile.themeUpdatedAt,
      portfolioTitleId: newProfile.portfolioTitleId !== undefined ? newProfile.portfolioTitleId : (defaultProfile.portfolioTitleId || ''),
      portfolioTitleEn: newProfile.portfolioTitleEn !== undefined ? newProfile.portfolioTitleEn : (defaultProfile.portfolioTitleEn || ''),
      portfolioSubtitleId: newProfile.portfolioSubtitleId !== undefined ? newProfile.portfolioSubtitleId : (defaultProfile.portfolioSubtitleId || ''),
      portfolioSubtitleEn: newProfile.portfolioSubtitleEn !== undefined ? newProfile.portfolioSubtitleEn : (defaultProfile.portfolioSubtitleEn || ''),
      certificatesTitleId: newProfile.certificatesTitleId !== undefined ? newProfile.certificatesTitleId : (defaultProfile.certificatesTitleId || ''),
      certificatesTitleEn: newProfile.certificatesTitleEn !== undefined ? newProfile.certificatesTitleEn : (defaultProfile.certificatesTitleEn || ''),
      certificatesSubtitleId: newProfile.certificatesSubtitleId !== undefined ? newProfile.certificatesSubtitleId : (defaultProfile.certificatesSubtitleId || ''),
      certificatesSubtitleEn: newProfile.certificatesSubtitleEn !== undefined ? newProfile.certificatesSubtitleEn : (defaultProfile.certificatesSubtitleEn || ''),
      techStackTitleId: newProfile.techStackTitleId !== undefined ? newProfile.techStackTitleId : (defaultProfile.techStackTitleId || ''),
      techStackTitleEn: newProfile.techStackTitleEn !== undefined ? newProfile.techStackTitleEn : (defaultProfile.techStackTitleEn || ''),
      techStackSubtitleId: newProfile.techStackSubtitleId !== undefined ? newProfile.techStackSubtitleId : (defaultProfile.techStackSubtitleId || ''),
      techStackSubtitleEn: newProfile.techStackSubtitleEn !== undefined ? newProfile.techStackSubtitleEn : (defaultProfile.techStackSubtitleEn || ''),
      timelineTitleId: newProfile.timelineTitleId !== undefined ? newProfile.timelineTitleId : (defaultProfile.timelineTitleId || ''),
      timelineTitleEn: newProfile.timelineTitleEn !== undefined ? newProfile.timelineTitleEn : (defaultProfile.timelineTitleEn || ''),
      timelineSubtitleId: newProfile.timelineSubtitleId !== undefined ? newProfile.timelineSubtitleId : (defaultProfile.timelineSubtitleId || ''),
      timelineSubtitleEn: newProfile.timelineSubtitleEn !== undefined ? newProfile.timelineSubtitleEn : (defaultProfile.timelineSubtitleEn || ''),
      testimonialsTitleId: newProfile.testimonialsTitleId !== undefined ? newProfile.testimonialsTitleId : (defaultProfile.testimonialsTitleId || ''),
      testimonialsTitleEn: newProfile.testimonialsTitleEn !== undefined ? newProfile.testimonialsTitleEn : (defaultProfile.testimonialsTitleEn || ''),
      testimonialsSubtitleId: newProfile.testimonialsSubtitleId !== undefined ? newProfile.testimonialsSubtitleId : (defaultProfile.testimonialsSubtitleId || ''),
      testimonialsSubtitleEn: newProfile.testimonialsSubtitleEn !== undefined ? newProfile.testimonialsSubtitleEn : (defaultProfile.testimonialsSubtitleEn || ''),
      contactTitleId: newProfile.contactTitleId !== undefined ? newProfile.contactTitleId : (defaultProfile.contactTitleId || ''),
      contactTitleEn: newProfile.contactTitleEn !== undefined ? newProfile.contactTitleEn : (defaultProfile.contactTitleEn || ''),
      contactSubtitleId: newProfile.contactSubtitleId !== undefined ? newProfile.contactSubtitleId : (defaultProfile.contactSubtitleId || ''),
      contactSubtitleEn: newProfile.contactSubtitleEn !== undefined ? newProfile.contactSubtitleEn : (defaultProfile.contactSubtitleEn || ''),
      resumeSummaryId: newProfile.resumeSummaryId ?? '',
      resumeSummaryEn: newProfile.resumeSummaryEn ?? '',
      resumeLocationId: newProfile.resumeLocationId ?? '',
      resumeLocationEn: newProfile.resumeLocationEn ?? '',
      resumePhone: newProfile.resumePhone ?? '',
      resumeEmail: newProfile.resumeEmail ?? '',
      resumeTitleId: newProfile.resumeTitleId ?? '',
      resumeTitleEn: newProfile.resumeTitleEn ?? '',
      updatedAt: new Date().toISOString()
    });
  };

  const updateProfileAndStats = async (newProfile: ProfileData, newStats: PortfolioStats) => {
    const db = await getSafeDb();
    const { doc, setDoc } = await import('firebase/firestore');
    const pRef = doc(db, 'portfolioOwner', 'profile');
    await setDoc(pRef, await profileDocument(newProfile, newStats), { merge: true });
    await triggerRevalidate();
  };

  const broadcastTheme = async (newTheme: Theme) => {
    const db = await getSafeDb();
    const { doc, setDoc } = await import('firebase/firestore');
    const now = new Date().toISOString();
    const pRef = doc(db, 'portfolioOwner', 'profile');
    await setDoc(pRef, {
      defaultTheme: newTheme,
      themeUpdatedAt: now,
      updatedAt: now,
    }, { merge: true });
    await triggerRevalidate();
  };

  return (
    <ProjectStoreContext.Provider value={{
      projects, certificates, testimonials, experiences, messages, stats, profile, techSkills, blogs, shortLinks, isLoading, error,
      addProject, deleteProject, setFeaturedProject, addCertificate, deleteCertificate,
      addTestimonial, deleteTestimonial, addExperience, deleteExperience,
      deleteMessage, updateProfileAndStats, broadcastTheme, addTechSkill, deleteTechSkill, seedDefaultTechSkills, addBlog, deleteBlog,
      addShortLink, deleteShortLink, backupData, restoreData
    }}>
      {children}
    </ProjectStoreContext.Provider>
  );
};

export const useProjectStore = () => {
  const context = useContext(ProjectStoreContext);
  if (!context) {
    return {
      projects: [],
      certificates: [],
      testimonials: [],
      experiences: [],
      messages: [],
      stats: defaultStats,
      profile: defaultProfile,
      blogs: [],
      shortLinks: [],
      isLoading: false,
      error: null,
      addProject: async () => { },
      deleteProject: async () => { },
      setFeaturedProject: async () => { },
      addCertificate: async () => { },
      deleteCertificate: async () => { },
      addTestimonial: async () => { },
      deleteTestimonial: async () => { },
      addExperience: async () => { },
      deleteExperience: async () => { },
      deleteMessage: async () => { },
      updateProfileAndStats: async () => { },
      broadcastTheme: async () => { },
      techSkills: [],
      addTechSkill: async () => { },
      deleteTechSkill: async () => { },
      seedDefaultTechSkills: async () => { },
      addBlog: async () => { },
      deleteBlog: async () => { },
      addShortLink: async () => { },
      deleteShortLink: async () => { },
      backupData: async () => { },
      restoreData: async () => { },
    };
  }
  return context;
};

