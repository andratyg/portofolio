"use client"

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { flushSync } from 'react-dom';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useProjectStore, ProjectStoreProvider } from '@/stores/ProjectStore';
import { useContentStore } from '@/stores/ContentStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToastAction } from '@/components/ui/toast';
import {
  Plus, Trash2, LogOut, ArrowLeft, Laptop, Award,
  UserCircle, Loader2, Briefcase, History, ShieldAlert,
  Download, Upload, WifiOff, Edit3, X, Mail, User, CheckCircle2, AlertCircle,
  Terminal, Image as ImageIcon, Globe, Share2, BarChart3, Zap, FileText, ExternalLink, Star,
  BookOpen, Sparkles, Link as LinkIcon, Check, Copy, MousePointerClick,
  FileCheck, FileUp, ShieldCheck, Compass, GraduationCap, MapPin, Smile, MessageSquareQuote, Music,
  Languages, PencilLine
} from 'lucide-react';
import { parseSpotifyTrackId } from '@/lib/spotify-embed';
import { HIGHLIGHT_ICONS, HIGHLIGHT_PRESETS, getHighlightIcon } from '@/lib/highlight-icons';
import { AI_FAILURE_TEXT, type AiResult } from '@/ai/result';
import { translateContent } from '@/ai/flows/translate-content';
import { generatePortfolioDescriptionSuggestion } from '@/ai/flows/generate-portfolio-description-suggestion';
import { generateCertificateDescription } from '@/ai/flows/generate-certificate-description';
import { ADMIN_SECTIONS, AdminMenu, AdminTabs, sectionLabel, type AdminSection } from '@/components/admin/AdminMenu';
import { AIAdvisorPanel } from '@/components/admin/AIAdvisorPanel';
import { FormPane, ListPane, ListRow, RowAction, RowLink, formPaneId, useNarrowScreen } from '@/components/admin/ListAndForm';
import { useQuestion } from '@/components/admin/use-question';
import { useDraft, useItemForm, type DraftForm } from '@/hooks/use-draft';
import { useBackStop, useUnloadWarning } from '@/hooks/use-leave-guard';
import { useToast } from '@/hooks/use-toast';
import { backupContents, readBackup, type Backup } from '@/lib/backup';
import { fillIn, textsToTranslate } from '@/lib/draft';
import { focusAgain } from '@/lib/focus';
import { saveErrorText } from '@/lib/save-error';
import { shrinkPicture, shrinkStoredPicture } from '@/lib/shrink-image';
import { ProfileData, Project, Certificate, Experience, PortfolioStats, TechSkill, BlogPost, ShortLink, Testimonial, GuestbookEntry } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useUser, useAuth, useFirestore, useDoc, useFirebaseApp } from '@/firebase';
import { signOut, sendEmailVerification } from 'firebase/auth';
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { revalidatePortfolio } from '@/app/actions/revalidate';
import { adminIdToken } from '@/lib/admin-id-token';
import { SkillIcon } from '@/components/common/SkillIcon';
import { ExperienceThumb, safeExperienceImageUrl } from '@/components/site/experience-dialog';
import {
  CV_META_DOC_ID,
  CV_MAX_BYTES,
  type CvMetaDoc,
  isPdfMagicBytes,
  sanitizePdfFilename,
  splitBytesToBase64Chunks,
  isFirestoreCvPath,
  extractFirestoreCvVersion,
  buildFirestoreCvPath,
  buildCvApiUrl,
  cvChunkDocId,
} from '@/lib/cv-storage';

const ALLOWED_JOURNEY_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif']);
const isValidJourneyImageUrl = (url: string) => !url.trim() || Boolean(safeExperienceImageUrl(url));

const toLines = (value: string) => value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);

const normalizeSafeCvLinkUrl = (rawInput: string): string | null => {
  const trimmed = rawInput.trim();
  if (!trimmed || /[\x00-\x1f\x7f]/.test(trimmed)) return null;

  // Reject explicit non-HTTP(S) schemes (javascript:, data:, vbscript:, file:, etc.) before normalizing.
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    if (!/^https?:\/\//i.test(trimmed)) return null;
  } else if (trimmed.startsWith('//') || trimmed.startsWith('\\\\')) {
    return null;
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
};

/** The KONTEN form: the stored texts, or else the wording the site shows without them. */
const contentFrom = (profile: ProfileData, local: ReturnType<typeof useContentStore.getState>) => ({
  portfolioTitleId: profile?.portfolioTitleId || local.portfolioTitleId,
  portfolioTitleEn: profile?.portfolioTitleEn || local.portfolioTitleEn,
  portfolioSubtitleId: profile?.portfolioSubtitleId || local.portfolioSubtitleId,
  portfolioSubtitleEn: profile?.portfolioSubtitleEn || local.portfolioSubtitleEn,
  certificatesTitleId: profile?.certificatesTitleId || local.certificatesTitleId,
  certificatesTitleEn: profile?.certificatesTitleEn || local.certificatesTitleEn,
  certificatesSubtitleId: profile?.certificatesSubtitleId || local.certificatesSubtitleId,
  certificatesSubtitleEn: profile?.certificatesSubtitleEn || local.certificatesSubtitleEn,
  techStackTitleId: profile?.techStackTitleId || 'Teknologi yang Saya Gunakan',
  techStackTitleEn: profile?.techStackTitleEn || 'Technologies & Ecosystem',
  techStackSubtitleId: profile?.techStackSubtitleId || 'Dikelompokkan berdasarkan pengalaman praktik dan penggunaan dalam proyek, berfokus pada ekosistem web modern dan performa tinggi.',
  techStackSubtitleEn: profile?.techStackSubtitleEn || 'Organized by practical experience and production usage, focusing on modern web ecosystem and top-tier performance.',
  timelineTitleId: profile?.timelineTitleId || 'Perjalanan & Riwayat',
  timelineTitleEn: profile?.timelineTitleEn || 'Experience & Milestones',
  timelineSubtitleId: profile?.timelineSubtitleId || 'Jejak langkah eksplorasi teknologi, peran profesional, dan proyek kunci yang telah diselesaikan.',
  timelineSubtitleEn: profile?.timelineSubtitleEn || 'Milestones of technology exploration, professional roles, and key delivered projects.',
  testimonialsTitleId: profile?.testimonialsTitleId || 'Apa Kata Mereka',
  testimonialsTitleEn: profile?.testimonialsTitleEn || 'Testimonials & Reviews',
  testimonialsSubtitleId: profile?.testimonialsSubtitleId || 'Apresiasi dan umpan balik langsung dari rekan kolaborator, mentor, dan klien.',
  testimonialsSubtitleEn: profile?.testimonialsSubtitleEn || 'Direct appreciation and feedback from collaborators, mentors, and clients.',
  contactTitleId: profile?.contactTitleId || 'Mari Terhubung',
  contactTitleEn: profile?.contactTitleEn || 'Get In Touch',
  contactSubtitleId: profile?.contactSubtitleId || 'Punya ide proyek, tawaran magang, atau ingin berdiskusi seputar web development? Kirimkan pesan Anda.',
  contactSubtitleEn: profile?.contactSubtitleEn || 'Have a project idea, internship opportunity, or want to discuss web development? Drop your message.',
});

/** The typewriter roles, each language typed as one line with commas. */
const rolesFrom = (profile: ProfileData) => ({
  id: Array.isArray(profile.typewriterRolesId) && profile.typewriterRolesId.length > 0
    ? profile.typewriterRolesId.join(', ')
    : 'Pengembang Full-Stack, Desainer UI/UX, Ahli Firebase, Siswa PPLG',
  en: Array.isArray(profile.typewriterRolesEn) && profile.typewriterRolesEn.length > 0
    ? profile.typewriterRolesEn.join(', ')
    : 'Full-Stack Developer, UI/UX Designer, Firebase Expert, Software Engineering Student',
});

/** IDENTITAS and CV / RESUME share the profile. These fields belong to the second one. */
const isResumeField = (key: PropertyKey) => String(key).startsWith('resume');

const STILL_BUSY = { title: 'Tunggu sebentar', description: 'Proses sebelumnya belum selesai. Coba lagi setelah itu.' };

const AI_WORK = {
  reword: { icon: PencilLine, label: 'Rapikan dengan AI', busyLabel: 'Merapikan...' },
  translate: { icon: Languages, label: 'Terjemahkan ke Inggris', busyLabel: 'Menerjemahkan...' },
};
type AiWork = keyof typeof AI_WORK;

/** `current` is what the AI is doing for this form right now, if anything. */
function AiButton({ work, current, onClick }: { work: AiWork; current?: AiWork; onClick: () => void }) {
  const { icon: Icon, label, busyLabel } = AI_WORK[work];
  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={Boolean(current)}
      className="h-auto min-h-11 self-start whitespace-normal rounded-xl bg-primary/10 px-5 text-left font-bold text-primary hover:bg-primary hover:text-primary-foreground active:bg-primary/85 md:shrink-0 md:self-auto"
    >
      {current === work ? <><Loader2 aria-hidden className="animate-spin" /> {busyLabel}</> : <><Icon aria-hidden /> {label}</>}
    </Button>
  );
}

function AdminContent() {
  const { 
    projects, addProject, deleteProject, setFeaturedProject, 
    certificates, addCertificate, deleteCertificate,
    testimonials, addTestimonial, deleteTestimonial,
    experiences, addExperience, deleteExperience,
    blogs, addBlog, deleteBlog,
    shortLinks, addShortLink, deleteShortLink,
    messages, deleteMessage,
    profile, updateProfileAndStats,
    stats,
    techSkills, addTechSkill, deleteTechSkill, seedDefaultTechSkills,
    backupData, restoreData,
    isLoading: storeLoading
  } = useProjectStore();
  
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const firebaseApp = useFirebaseApp();
  
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminSection>('advisor');
  const narrow = useNarrowScreen();

  useEffect(() => {
    setMounted(true);
  }, []);
  /** The sections where the AI is at work, and on what. One request at a time per form. */
  const [aiWork, setAiWork] = useState<Partial<Record<AdminSection, AiWork>>>({});
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const [isDraggingCv, setIsDraggingCv] = useState(false);
  const [isDeletingCv, setIsDeletingCv] = useState(false);
  const { ask, dismiss, isAsking, dialog: questionDialog } = useQuestion();
  const [isSavingCvLink, setIsSavingCvLink] = useState(false);
  const [cvInputMode, setCvInputMode] = useState<'link' | 'upload'>('link');
  const [isOnline, setIsOnline] = useState(true);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cvFileInputRef = useRef<HTMLInputElement>(null);
  const journeyFileInputRef = useRef<HTMLInputElement>(null);
  const [journeyImgError, setJourneyImgError] = useState(false);
  const [isShrinkingPicture, setIsShrinkingPicture] = useState(false);

  /** The sections with a save under way. Their fields are locked until it is done. */
  const [saving, setSaving] = useState<Partial<Record<AdminSection, boolean>>>({});
  const savingFrom = useRef<Partial<Record<AdminSection, Element | null>>>({});
  const markSaving = (section: AdminSection, isBusy: boolean) => {
    if (isBusy) savingFrom.current[section] = document.activeElement;
    flushSync(() => setSaving((prev) => ({ ...prev, [section]: isBusy })));
    // A locked button drops the focus, and the keyboard would start again at the top of the page.
    const button = savingFrom.current[section];
    if (!isBusy && button instanceof HTMLElement && document.activeElement === document.body) button.focus({ preventScroll: true });
  };

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          if (currentScrollY < 10) {
            setIsHeaderVisible((prev) => (prev ? prev : true));
          } else if (currentScrollY > lastScrollYRef.current + 8) {
            setIsHeaderVisible((prev) => (!prev ? prev : false));
          } else if (currentScrollY < lastScrollYRef.current - 8) {
            setIsHeaderVisible((prev) => (prev ? prev : true));
          }
          lastScrollYRef.current = currentScrollY;
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const adminPath = user ? `admins/${user.uid}` : null;
  const { data: adminData, isLoading: isAdminLoading } = useDoc(adminPath);

  useEffect(() => {
    if (auth && !isUserLoading && !user) {
      router.push('/admin/login');
    }
  }, [auth, user, isUserLoading, router]);

  const userRole = adminData?.role || 'editor';
  const isSuper = userRole === 'super';
  
  const initialProjectState = {
    titleId: '', titleEn: '', type: 'web' as 'web' | 'ui' | 'backend',
    shortDescriptionId: '', shortDescriptionEn: '', 
    fullDescriptionId: '', fullDescriptionEn: '',
    problemId: '', problemEn: '', solutionId: '', solutionEn: '',
    impactStats: '', technologies: '', imageUrl: '', demoUrl: '', githubUrl: '', featured: false
  };

  const initialCertState = {
    titleId: '', titleEn: '', issuer: '', year: '', validUntil: '', imageUrl: '',
    fullDescriptionId: '', fullDescriptionEn: '',
    credentialUrl: ''
  };

  const initialJourneyState = {
    year: '', titleId: '', titleEn: '', company: '', type: '', imageUrl: '',
    descriptionId: '', descriptionEn: '', activitiesId: '', activitiesEn: ''
  };

  const initialTechSkillState: TechSkill = {
    id: '', name: '', icon: '', level: 50, color: 'from-blue-400 to-blue-600', category: 'Frontend'
  };

  const initialBlogState = {
    titleId: '', titleEn: '', slug: '',
    summaryId: '', summaryEn: '',
    contentId: '', contentEn: '',
    coverImage: '', tags: '',
    author: 'Nara Andra Tyaga',
    readingTime: '3 min read',
    featured: false
  };

  const initialTestimonialState = {
    name: '',
    roleId: '',
    roleEn: '',
    contentId: '',
    contentEn: '',
    avatarUrl: ''
  };

  const initialShortLinkState = {
    slug: '',
    originalUrl: '',
    title: '',
    description: '',
    isActive: true,
  };

  const projectDraft = useItemForm(initialProjectState);
  const certDraft = useItemForm(initialCertState);
  const journeyDraft = useItemForm(initialJourneyState);
  const techSkillDraft = useItemForm(initialTechSkillState);
  const blogDraft = useItemForm(initialBlogState);
  const testimonialDraft = useItemForm(initialTestimonialState);
  const shortLinkDraft = useItemForm(initialShortLinkState);
  const { values: projectForm, setValues: setProjectForm, editingId: editingProjectId } = projectDraft;
  const { values: certForm, setValues: setCertForm, editingId: editingCertId } = certDraft;
  const { values: journeyForm, setValues: setJourneyForm, editingId: editingJourneyId } = journeyDraft;
  const { values: techSkillForm, setValues: setTechSkillForm, editingId: editingTechSkillId } = techSkillDraft;
  const { values: blogForm, setValues: setBlogForm, editingId: editingBlogId } = blogDraft;
  const { values: testimonialForm, setValues: setTestimonialForm, editingId: editingTestimonialId } = testimonialDraft;
  const { values: shortLinkForm, setValues: setShortLinkForm, editingId: editingShortLinkId } = shortLinkDraft;
  const [adminGuestbookEntries, setAdminGuestbookEntries] = useState<GuestbookEntry[]>([]);
  const [isLoadingGuestbook, setIsLoadingGuestbook] = useState(false);
  const [guestbookError, setGuestbookError] = useState<string | null>(null);
  const [togglingGuestbookId, setTogglingGuestbookId] = useState<string | null>(null);
  const [isSendingVerification, setIsSendingVerification] = useState(false);

  const handleSendVerificationEmail = async () => {
    if (!user || user.emailVerified || isSendingVerification) return;
    setIsSendingVerification(true);
    try {
      await sendEmailVerification(user);
      toast({
        title: 'Email Verifikasi Terkirim',
        description: `Cek inbox ${user.email}, klik tautannya, lalu login ulang atau muat ulang halaman.`,
      });
    } catch (e: unknown) {
      toast({
        variant: 'destructive',
        title: 'Gagal Mengirim Email',
        description: e instanceof Error ? e.message : 'Coba lagi beberapa saat lagi.',
      });
    } finally {
      setIsSendingVerification(false);
    }
  };

  const fetchAdminGuestbook = useCallback(async () => {
    if (!db) return;
    setIsLoadingGuestbook(true);
    setGuestbookError(null);
    try {
      const { collection, getDocs } = await import('firebase/firestore');
      const snap = await getDocs(collection(db, 'guestbook'));
      const entries: GuestbookEntry[] = snap.docs
        .map((d) => {
          const data = d.data();
          let createdAtStr = '';
          if (typeof data.createdAt === 'string') {
            createdAtStr = data.createdAt;
          } else if (typeof data.createdAt?.toDate === 'function') {
            try {
              createdAtStr = data.createdAt.toDate().toISOString();
            } catch {
              createdAtStr = '';
            }
          } else if (typeof data.createdAt?.seconds === 'number') {
            createdAtStr = new Date(data.createdAt.seconds * 1000).toISOString();
          }
          return {
            id: d.id,
            name: typeof data.name === 'string' && data.name.trim() ? data.name.trim() : 'Pengunjung',
            message: typeof data.message === 'string' ? data.message : '',
            createdAt: createdAtStr,
            claps: typeof data.claps === 'number' ? data.claps : 0,
            senderTheme: typeof data.senderTheme === 'string' ? data.senderTheme : '',
            isApproved: data.isApproved !== false,
          };
        })
        .sort((a, b) => (new Date(b.createdAt || 0).getTime() || 0) - (new Date(a.createdAt || 0).getTime() || 0));
      setAdminGuestbookEntries(entries);
    } catch (e: unknown) {
      console.warn('Failed to fetch guestbook for admin', e);
      setGuestbookError('Gagal memuat catatan buku tamu dari Firestore.');
    } finally {
      setIsLoadingGuestbook(false);
    }
  }, [db]);

  useEffect(() => {
    if (activeTab === 'guestbook') {
      fetchAdminGuestbook();
    }
  }, [activeTab, fetchAdminGuestbook]);

  const handleToggleGuestbookApproval = async (entry: GuestbookEntry) => {
    if (!db || togglingGuestbookId) return;
    const nextApproved = entry.isApproved === false;
    setTogglingGuestbookId(entry.id);
    try {
      const { updateDoc } = await import('firebase/firestore');
      await updateDoc(doc(db, 'guestbook', entry.id), { isApproved: nextApproved });
      setAdminGuestbookEntries((prev) =>
        prev.map((item) => (item.id === entry.id ? { ...item, isApproved: nextApproved } : item))
      );
      toast({
        title: nextApproved ? 'Catatan Ditampilkan' : 'Catatan Disembunyikan',
        description: nextApproved
          ? 'Catatan sekarang tampil di halaman Buku Tamu publik.'
          : 'Catatan disembunyikan dari halaman Buku Tamu publik.',
      });
    } catch {
      toast({ variant: 'destructive', title: 'Gagal Memperbarui', description: 'Tidak dapat mengubah status catatan.' });
    } finally {
      setTogglingGuestbookId(null);
    }
  };

  const requestDelete = (title: string, detail: string, work: () => Promise<void>) => {
    ask({
      title,
      detail,
      confirmLabel: 'Ya, Hapus',
      busyLabel: 'Menghapus...',
      failTitle: 'Gagal Menghapus',
      work: async () => {
        await work();
        toast({ title: 'Sudah dihapus' });
      },
    });
  };

  const handleDeleteGuestbook = (id: string, name?: string) => {
    requestDelete(
      'Hapus pesan buku tamu?',
      name ? `Pesan dari "${name}" akan dihapus permanen dari database.` : 'Pesan buku tamu ini akan dihapus permanen dari database.',
      async () => {
        if (!db) throw new Error('Firestore not ready');
        const { deleteDoc } = await import('firebase/firestore');
        await deleteDoc(doc(db, 'guestbook', id));
        setAdminGuestbookEntries((prev) => prev.filter((item) => item.id !== id));
      }
    );
  };

  const [copiedShortSlug, setCopiedShortSlug] = useState<string | null>(null);
  const contentStore = useContentStore();
  const profileDraft = useDraft<ProfileData>(profile);
  const statsDraft = useDraft<PortfolioStats>(stats);
  const contentDraft = useDraft(contentFrom(profile, contentStore));
  const rolesDraft = useDraft({ id: '', en: '' });
  const cvLinkDraft = useDraft({ url: '', name: '' });
  const { values: profileFormData, setValues: setProfileFormData, sync: syncProfile } = profileDraft;
  const { values: statsFormData, setValues: setStatsFormData, sync: syncStats } = statsDraft;
  const { values: contentFormData, setValues: setContentFormData, sync: syncContent } = contentDraft;
  const { sync: syncRoles } = rolesDraft;
  const { sync: syncCvLink } = cvLinkDraft;

  useEffect(() => {
    if (!profile) return;
    syncProfile(profile);
    syncRoles(rolesFrom(profile));
    syncCvLink({ url: profile.cvUrl || '', name: profile.cvFileName || '' });
  }, [profile, syncProfile, syncRoles, syncCvLink]);
  useEffect(() => { if (stats) syncStats(stats); }, [stats, syncStats]);
  useEffect(() => { syncContent(contentFrom(profile, contentStore)); }, [contentStore, profile, syncContent]);

  // An upload takes a while. What it writes at the end must not undo what was saved in the meantime.
  const stored = useRef({ profile, stats });
  stored.current = { profile, stats };

  const itemForms = {
    projects: projectDraft,
    certificates: certDraft,
    journey: journeyDraft,
    techstack: techSkillDraft,
    blogs: blogDraft,
    testimonials: testimonialDraft,
    links: shortLinkDraft,
  };
  type ItemSection = keyof typeof itemForms;
  const isItemSection = (section: AdminSection): section is ItemSection => section in itemForms;

  /** The sections with typed text that would get lost. */
  const unsaved: Partial<Record<AdminSection, boolean>> = {
    profile: profileDraft.unsaved.some((key) => !isResumeField(key)) || rolesDraft.unsaved.length > 0 || statsDraft.unsaved.length > 0,
    resume: profileDraft.unsaved.some(isResumeField) || cvLinkDraft.unsaved.length > 0,
    content: contentDraft.unsaved.length > 0,
  };
  for (const section of Object.keys(itemForms) as ItemSection[]) unsaved[section] = itemForms[section].unsaved.length > 0;
  const allSections = ADMIN_SECTIONS.map(({ value }) => value);
  const unsavedSections = allSections.filter((section) => unsaved[section]);
  const hasUnsaved = unsavedSections.length > 0;

  const selectSection = (name: string) => {
    // The AI Advisor names sections too, and may name one that does not exist.
    const section = ADMIN_SECTIONS.find(({ value }) => value === name)?.value;
    if (!section) return;
    setActiveTab(section);
    window.scrollTo({ top: 0 });
  };

  /** The CV has its own buttons, apart from the form in the same section. */
  const isBusy = (section: AdminSection) => Boolean(saving[section]) || (section === 'resume' && (isUploadingCv || isSavingCvLink));

  /** Runs `action` at once when no typed text gets lost with it, and asks first otherwise. */
  const whenSafe = (sections: AdminSection[], action: () => void, isLeaving = false) => {
    const lost = sections.filter((section) => unsaved[section]);
    if (sections.some(isBusy)) {
      toast(STILL_BUSY);
    } else if (lost.length === 0) {
      action();
    } else {
      ask({
        title: isLeaving ? 'Keluar tanpa menyimpan?' : 'Buang isian yang belum disimpan?',
        detail: `Belum disimpan: ${lost.map(sectionLabel).join(', ')}. Isian ini tidak bisa dikembalikan.`,
        confirmLabel: isLeaving ? 'Keluar' : 'Buang isian',
        cancelLabel: 'Lanjut mengisi',
        then: action,
      });
    }
  };

  // On a narrow screen a form covers its list. On a wide one both are always there.
  const [openForms, setOpenForms] = useState<Partial<Record<AdminSection, boolean>>>({});
  const showsForm = (section: ItemSection) => Boolean(openForms[section] || unsaved[section]);
  const listSpot = useRef<Partial<Record<ItemSection, { scroll: number; button: Element | null }>>>({});
  // A save takes a while. When it closes its form, another section may be on screen.
  const onScreen = useRef({ activeTab, narrow });
  onScreen.current = { activeTab, narrow };

  const openForm = (section: ItemSection, fill?: () => void) => {
    listSpot.current[section] = { scroll: window.scrollY, button: document.activeElement };
    flushSync(() => {
      fill?.();
      setOpenForms((prev) => ({ ...prev, [section]: true }));
    });
    document.getElementById(formPaneId(section))?.focus({ preventScroll: true });
    const isStill = narrow || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: isStill ? 'auto' : 'smooth' });
  };

  /** Empties the form. A narrow screen goes back to where it was in the list. */
  const closeForm = (section: ItemSection) => {
    flushSync(() => {
      itemForms[section].clear();
      if (section === 'journey') setJourneyImgError(false);
      setOpenForms((prev) => ({ ...prev, [section]: false }));
    });
    if (!onScreen.current.narrow || onScreen.current.activeTab !== section) return;
    const { scroll = 0, button = null } = listSpot.current[section] ?? {};
    window.scrollTo({ top: scroll });
    focusAgain(button);
  };

  /** Also empties the form when the deleted item is in it. Saving that form would bring the item back. */
  const deleteItem = (section: ItemSection, id: string, title: string, detail: string, work: () => Promise<void>) =>
    requestDelete(title, detail, async () => {
      await work();
      if (itemForms[section].editingId === id) closeForm(section);
    });

  const askForDefaultSkills = () => ask({
    title: 'Muat 12 skill bawaan?',
    detail: `Dua belas teknologi dengan persentase contoh langsung tampil di situs.${techSkills.length > 0 ? ' Teknologi yang sudah ada di daftar jadi dobel.' : ''}`,
    confirmLabel: 'Muat skill bawaan',
    busyLabel: 'Memuat...',
    failTitle: 'Skill bawaan gagal dimuat',
    work: async () => {
      await seedDefaultTechSkills();
      toast({ title: '12 skill bawaan ditambahkan', description: 'Ganti persentasenya supaya sesuai dengan kemampuan sebenarnya.' });
    },
  });

  const editItem = (section: ItemSection, fill: () => void) => whenSafe([section], () => openForm(section, fill));
  const leaveForm = (section: ItemSection) => whenSafe([section], () => closeForm(section));
  const [isLeaving, setIsLeaving] = useState(false);
  const goHome = () => {
    // The answer was given here. The browser would ask again if this turns into a full page load.
    flushSync(() => setIsLeaving(true));
    // The homepage takes the place of the entry that held up the Back button.
    if (backStop.current) router.replace('/');
    else router.push('/');
  };
  const leaveAdmin = () => whenSafe(allSections, goHome, true);

  // On a phone, Back is how you close a form. It would leave the admin, and the typed text with it.
  const formOnScreen = narrow && isItemSection(activeTab) && showsForm(activeTab) ? activeTab : null;
  const backStop = useBackStop(isAsking || hasUnsaved || isUploadingCv || formOnScreen !== null, () => {
    if (isAsking) dismiss();
    else if (formOnScreen) leaveForm(formOnScreen);
    else leaveAdmin();
  });
  useUnloadWarning((hasUnsaved || isUploadingCv) && !isLeaving);

  /** One request to the AI. Returns what it wrote, or nothing after saying why there is nothing. */
  const askAi = async <R,>(section: AdminSection, work: AiWork, request: (idToken: string) => Promise<AiResult<R>>) => {
    const say = (description: string) => toast({ variant: 'destructive', title: 'Isian tidak diubah', description });
    setAiWork((prev) => ({ ...prev, [section]: work }));
    try {
      const result = await request(await adminIdToken());
      if (result.ok) return result.data;
      say(AI_FAILURE_TEXT[result.reason]);
    } catch (e) {
      console.error('[Admin] AI request failed:', e);
      say('Server tidak menjawab. Cek internet, lalu coba lagi.');
    } finally {
      setAiWork((prev) => ({ ...prev, [section]: undefined }));
    }
  };

  /** Puts what the AI wrote in the form, with a button to take it back. */
  const acceptAi = <T extends object>(
    form: Pick<DraftForm<T>, 'current' | 'setValues'>,
    asked: T,
    written: Partial<T>,
    sourcesOf: (key: keyof T) => readonly (keyof T)[],
  ) => {
    const now = form.current();
    const filled = fillIn(now, asked, written, sourcesOf);
    const changed = (Object.keys(written) as (keyof T)[]).filter((key) => filled[key] !== now[key]);
    if (changed.length === 0) {
      toast({ title: 'Isian tidak diubah', description: 'Hasil AI sama dengan yang sudah ada, atau isiannya berubah selagi AI bekerja.' });
      return;
    }
    const before: Partial<T> = {};
    for (const key of changed) before[key] = now[key];
    form.setValues(filled);
    toast({
      title: `${changed.length} kolom diisi AI`,
      description: 'Baca ulang dulu, lalu simpan.',
      duration: 15000,
      action: (
        <ToastAction
          altText="Kembalikan isian sebelum AI"
          className="h-11"
          onClick={() => form.setValues((latest) => fillIn(latest, filled, before))}
        >
          Kembalikan
        </ToastAction>
      ),
    });
  };

  const handleAITranslate = async <T extends object>(
    section: AdminSection,
    form: Pick<DraftForm<T>, 'current' | 'setValues' | 'saved'>,
    isMine: (key: string) => boolean = () => true,
  ) => {
    const asked = form.current();
    const texts = textsToTranslate(asked, form.saved).filter(({ key }) => isMine(key));
    if (texts.length === 0) {
      toast({
        title: 'Tidak ada yang perlu diterjemahkan',
        description: 'Isi dulu bagian Indonesianya. Terjemahan yang sudah ada tidak diganti, kecuali dikosongkan.',
      });
      return;
    }
    const answer = await askAi(section, 'translate', (idToken) => translateContent({ texts, targetLang: 'en' }, idToken));
    if (!answer) return;
    const written = Object.fromEntries(answer.translations.map(({ key, text }) => [key, text])) as Partial<T>;
    acceptAi(form, asked, written, (key) => [String(key).replace(/En$/, 'Id') as keyof T]);
  };

  const handleGenerateProjectDescription = async () => {
    const asked = projectDraft.current();
    if (!asked.titleId.trim()) {
      toast({ variant: "destructive", title: "Judul Proyek Diperlukan", description: "Masukkan nama/judul proyek terlebih dahulu." });
      return;
    }
    const answer = await askAi('projects', 'reword', (idToken) => generatePortfolioDescriptionSuggestion({
      title: asked.titleId,
      projectType: asked.type,
      technologiesUsed: asked.technologies.split(',').map(s => s.trim()).filter(Boolean),
      shortDescription: asked.shortDescriptionId,
      problem: asked.problemId,
      solution: asked.solutionId,
    }, idToken));
    if (!answer) return;
    // A part without facts comes back empty. The form keeps what it has there.
    const written: Partial<typeof asked> = Object.fromEntries(Object.entries(answer).filter(([, text]) => text));
    // It was written from all of these. Once one changes, the two languages would no longer match.
    acceptAi(projectDraft, asked, written, () => ['titleId', 'type', 'technologies', 'shortDescriptionId', 'problemId', 'solutionId']);
  };

  const handleGenerateCertDescription = async () => {
    const asked = certDraft.current();
    if (!asked.titleId.trim()) {
      toast({ variant: "destructive", title: "Judul Sertifikat Diperlukan", description: "Masukkan judul sertifikat terlebih dahulu." });
      return;
    }
    const answer = await askAi('certificates', 'reword', (idToken) => generateCertificateDescription({
      title: asked.titleId,
      issuer: asked.issuer,
      year: asked.year,
      notes: asked.fullDescriptionId,
    }, idToken));
    if (answer) acceptAi(certDraft, asked, answer, () => ['titleId', 'issuer', 'year', 'fullDescriptionId']);
  };

  const handleProfileSubmit = async (e: React.FormEvent, section: 'profile' | 'resume') => {
    e.preventDefault();
    const isResume = section === 'resume';
    if (!isResume && profileFormData.songUrl?.trim() && !parseSpotifyTrackId(profileFormData.songUrl)) {
      toast({ variant: "destructive", title: "Link lagu tidak dikenali", description: "Tempel link lagu dari Spotify, misalnya https://open.spotify.com/track/..." });
      return;
    }
    if (!isResume && parseSpotifyTrackId(profileFormData.songUrl) && (!profileFormData.songTitle?.trim() || !profileFormData.songArtist?.trim())) {
      toast({ variant: "destructive", title: "Lengkapi data lagu", description: "Isi judul lagu dan penyanyinya juga." });
      return;
    }
    // Each of the two forms saves its own fields. What is half typed in the other one stays there.
    const isMine = (key: PropertyKey) => isResumeField(key) === isResume;
    const dataToSave: ProfileData = {
      ...profile,
      ...Object.fromEntries(Object.entries(profileFormData).filter(([key]) => isMine(key))),
    };
    if (!isResume) {
      const rolesIdArray = rolesDraft.values.id.split(',').map(s => s.trim()).filter(Boolean);
      const rolesEnArray = rolesDraft.values.en.split(',').map(s => s.trim()).filter(Boolean);
      if (rolesIdArray.length > 0) dataToSave.typewriterRolesId = rolesIdArray;
      if (rolesEnArray.length > 0) dataToSave.typewriterRolesEn = rolesEnArray;
    }
    const saves = [profileDraft.beginSave(isMine), ...(isResume ? [] : [rolesDraft.beginSave(), statsDraft.beginSave()])];
    markSaving(section, true);
    try {
      await updateProfileAndStats(dataToSave, isResume ? stats : statsFormData);
      saves.forEach((save) => save.accept());
      toast({
        title: isResume ? "Resume Berhasil Diperbarui" : "Profil Berhasil Diperbarui",
        description: isResume
          ? "Perubahannya tampil di halaman /resume."
          : "Perubahan profil, kartu sorotan, narasi, dan statistik telah disimpan ke Firestore & disinkronkan."
      });
    } catch (err: any) {
      saves.forEach((save) => save.refuse());
      console.error('[Admin] Profile update error:', err);
      toast({
        variant: "destructive",
        title: "Gagal Memperbarui Profil",
        description: saveErrorText(err)
      });
    } finally {
      markSaving(section, false);
    }
  };

  const handleContentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const save = contentDraft.beginSave();
    markSaving('content', true);
    try {
      await updateProfileAndStats({
        ...profile,
        ...contentFormData,
      }, stats);
      save.accept();
      // This browser's own copy, which the form falls back on. Only now, or a refused save would count as stored.
      contentStore.setContent({
        portfolioTitleId: contentFormData.portfolioTitleId,
        portfolioTitleEn: contentFormData.portfolioTitleEn,
        portfolioSubtitleId: contentFormData.portfolioSubtitleId,
        portfolioSubtitleEn: contentFormData.portfolioSubtitleEn,
        certificatesTitleId: contentFormData.certificatesTitleId,
        certificatesTitleEn: contentFormData.certificatesTitleEn,
        certificatesSubtitleId: contentFormData.certificatesSubtitleId,
        certificatesSubtitleEn: contentFormData.certificatesSubtitleEn,
      });
      toast({
        title: "Konten Berhasil Diperbarui",
        description: "Judul dan subjudul seluruh seksi telah disimpan ke Firestore & diperbarui secara global."
      });
    } catch (err: any) {
      save.refuse();
      toast({
        variant: "destructive",
        title: "Gagal Menyimpan Konten",
        description: saveErrorText(err)
      });
    } finally {
      markSaving('content', false);
    }
  };

  const handleTechSkillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    markSaving('techstack', true);
    try {
      const skillData = { ...techSkillForm };
      if (!editingTechSkillId) skillData.id = Date.now().toString();
      else skillData.id = editingTechSkillId;
      await addTechSkill(skillData as any);
      closeForm('techstack');
      toast({ title: editingTechSkillId ? "Skill Diperbarui" : "Skill Ditambahkan" });
    } catch (err: any) {
      console.error('[Admin] Tech skill submit error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Skill",
        description: saveErrorText(err)
      });
    } finally {
      markSaving('techstack', false);
    }
  };

  const handleBlogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.titleId.trim() || !blogForm.contentId.trim()) {
      toast({ variant: "destructive", title: "Data Belum Lengkap", description: "Judul dan Konten (ID) wajib diisi." });
      return;
    }
    markSaving('blogs', true);
    try {
      const blogSlug = (blogForm.slug && blogForm.slug.trim())
        ? blogForm.slug.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '')
        : (blogForm.titleId || 'post').toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '') || `post-${Date.now()}`;

      const tagsArray = typeof blogForm.tags === 'string'
        ? blogForm.tags.split(',').map(s => s.trim()).filter(Boolean)
        : (blogForm.tags || []);

      const blogData: BlogPost = {
        id: editingBlogId || Date.now().toString(),
        slug: blogSlug,
        titleId: blogForm.titleId,
        titleEn: blogForm.titleEn || blogForm.titleId,
        summaryId: blogForm.summaryId,
        summaryEn: blogForm.summaryEn || blogForm.summaryId,
        contentId: blogForm.contentId,
        contentEn: blogForm.contentEn || blogForm.contentId,
        coverImage: blogForm.coverImage || '',
        tags: tagsArray.length > 0 ? tagsArray : ['Tech'],
        author: blogForm.author || 'Nara Andra Tyaga',
        publishedAt: editingBlogId ? (blogs.find(b => b.id === editingBlogId)?.publishedAt || new Date().toISOString()) : new Date().toISOString(),
        readingTime: blogForm.readingTime || '3 min read',
        featured: blogForm.featured,
        updatedAt: new Date().toISOString(),
      };

      await addBlog(blogData);
      closeForm('blogs');
      toast({ title: editingBlogId ? "Artikel Berhasil Diperbarui" : "Artikel Berhasil Dipublikasikan" });
    } catch (err: any) {
      console.error('[Admin] Blog submit error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Artikel",
        description: saveErrorText(err)
      });
    } finally {
      markSaving('blogs', false);
    }
  };

  const startEditTechSkill = (s: TechSkill) => editItem('techstack', () => techSkillDraft.fill(s.id, s));

  const handleJourneyImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_JOURNEY_IMAGE_TYPES.has(file.type)) {
      toast({
        variant: "destructive",
        title: "Format Gambar Ditolak",
        description: "Gunakan PNG, JPG, WebP, AVIF, atau GIF. Berkas SVG tidak diizinkan."
      });
      return;
    }

    // The form is locked meanwhile, so the picture cannot end up in another entry.
    setIsShrinkingPicture(true);
    markSaving('journey', true);
    try {
      const imageUrl = await shrinkPicture(file);
      setJourneyImgError(false);
      setJourneyForm(prev => ({ ...prev, imageUrl }));
    } catch (err: any) {
      toast({ variant: "destructive", title: "Gambar Belum Diganti", description: err.message });
    } finally {
      markSaving('journey', false);
      setIsShrinkingPicture(false);
    }
  };

  const getSafeDb = async () => {
    if (db) return db;
    const { initializeFirestore, getFirestore } = await import('firebase/firestore');
    try {
      return initializeFirestore(firebaseApp, {
        experimentalAutoDetectLongPolling: true,
      });
    } catch {
      return getFirestore(firebaseApp);
    }
  };

  const isStorageBucketReachable = async (): Promise<boolean> => {
    const bucket = firebaseApp.options.storageBucket;
    if (!bucket) return false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    try {
      const res = await fetch(
        `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/o`,
        { method: 'GET', signal: controller.signal },
      );
      return res.ok || res.status === 401 || res.status === 403;
    } catch {
      return false;
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const cleanupOldCvStorage = async (
    storagePath: string | undefined,
    options: { deleteMetaDoc?: boolean; knownChunkCount?: number } = {},
  ) => {
    if (!storagePath) return;

    if (isFirestoreCvPath(storagePath)) {
      const versionId = extractFirestoreCvVersion(storagePath);
      if (!versionId) return;
      const firestore = await getSafeDb();

      let chunkCount = options.knownChunkCount;
      if (chunkCount === undefined) {
        try {
          const metaSnap = await getDoc(doc(firestore, 'portfolioOwner', CV_META_DOC_ID));
          if (metaSnap.exists()) {
            const meta = metaSnap.data() as Partial<CvMetaDoc>;
            if (
              meta.versionId === versionId &&
              Number.isInteger(meta.chunkCount) &&
              (meta.chunkCount ?? 0) > 0
            ) {
              chunkCount = meta.chunkCount;
            }
          }
        } catch (metaErr) {
          console.warn('[Admin] Read cv_meta during cleanup warning:', metaErr);
        }
      }

      if (chunkCount !== undefined) {
        const BATCH_SIZE = 5;
        for (let start = 0; start < chunkCount; start += BATCH_SIZE) {
          const indices = Array.from(
            { length: Math.min(BATCH_SIZE, chunkCount - start) },
            (_, offset) => start + offset,
          );
          await Promise.all(
            indices.map((index) =>
              deleteDoc(doc(firestore, 'portfolioOwner', cvChunkDocId(versionId, index))),
            ),
          );
        }
      } else {
        for (let index = 0; index < 64; index++) {
          const chunkRef = doc(firestore, 'portfolioOwner', cvChunkDocId(versionId, index));
          const snap = await getDoc(chunkRef);
          if (!snap.exists()) break;
          await deleteDoc(chunkRef);
        }
      }

      if (options.deleteMetaDoc) {
        await deleteDoc(doc(firestore, 'portfolioOwner', CV_META_DOC_ID));
      }
      return;
    }

    const storage = getStorage(firebaseApp);
    await deleteObject(ref(storage, storagePath));
  };

  const revalidateCvSafely = async () => {
    try {
      const res = await revalidatePortfolio('/', await adminIdToken());
      if (!res?.success) {
        console.warn('[Admin] CV revalidate warning:', res?.error);
      }
    } catch (revalErr) {
      console.warn('[Admin] CV revalidate warning:', revalErr);
    }
  };

  const processCvFile = async (file: File) => {
    if (isUploadingCv) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      toast({
        variant: "destructive",
        title: "Format Berkas Ditolak",
        description: "Hanya berkas dokumen PDF (.pdf) yang dapat diunggah.",
      });
      return;
    }

    if (file.size <= 0) {
      toast({
        variant: "destructive",
        title: "Berkas Kosong",
        description: "Berkas PDF tidak boleh kosong (0 byte).",
      });
      return;
    }

    if (file.size > CV_MAX_BYTES) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      toast({
        variant: "destructive",
        title: "Ukuran Berkas Terlalu Besar",
        description: `Ukuran berkas (${sizeMB} MB) melebihi batas maksimal 5 MB.`,
      });
      return;
    }

    try {
      const headerBytes = new Uint8Array(await file.slice(0, 5).arrayBuffer());
      if (!isPdfMagicBytes(headerBytes)) {
        toast({
          variant: "destructive",
          title: "Format Berkas Tidak Valid",
          description: "Isi berkas bukan dokumen PDF yang valid (header %PDF- tidak ditemukan).",
        });
        return;
      }
    } catch {
      toast({
        variant: "destructive",
        title: "Gagal Membaca Berkas",
        description: "Tidak dapat memvalidasi isi berkas PDF.",
      });
      return;
    }

    setIsUploadingCv(true);
    const safeName = sanitizePdfFilename(file.name);
    const oldStoragePath = profile?.cvStoragePath;
    const oldVersionId = extractFirestoreCvVersion(oldStoragePath);

    let oldChunkCount: number | undefined;
    if (oldVersionId) {
      try {
        const firestore = await getSafeDb();
        const oldMetaSnap = await getDoc(doc(firestore, 'portfolioOwner', CV_META_DOC_ID));
        if (oldMetaSnap.exists()) {
          const oldMeta = oldMetaSnap.data() as Partial<CvMetaDoc>;
          if (oldMeta.versionId === oldVersionId && Number.isInteger(oldMeta.chunkCount)) {
            oldChunkCount = oldMeta.chunkCount;
          }
        }
      } catch (metaReadErr) {
        console.warn('[Admin] Pre-read cv_meta warning:', metaReadErr);
      }
    }

    try {
      let downloadUrl = '';
      let newStoragePath = '';
      let uploadTarget: 'storage' | 'firestore' = 'firestore';

      if (await isStorageBucketReachable()) {
        try {
          const storage = getStorage(firebaseApp);
          storage.maxUploadRetryTime = 3000;
          const candidatePath = `cv/${Date.now()}_${safeName}`;
          const storageRef = ref(storage, candidatePath);
          const metadata = {
            contentType: 'application/pdf',
            contentDisposition: `attachment; filename="${safeName}"`,
          };
          await uploadBytes(storageRef, file, metadata);
          downloadUrl = await getDownloadURL(storageRef);
          newStoragePath = candidatePath;
          uploadTarget = 'storage';
        } catch (storageErr) {
          console.warn('[Admin] Firebase Storage unavailable, switching to Firestore CV fallback:', storageErr);
        }
      }

      if (uploadTarget !== 'storage' || !downloadUrl) {
        const firestore = await getSafeDb();
        const bytes = new Uint8Array(await file.arrayBuffer());
        const chunks = splitBytesToBase64Chunks(bytes);
        if (chunks.length === 0) {
          throw new Error('Berkas PDF tidak memiliki konten.');
        }

        const versionId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const updatedAt = new Date().toISOString();
        const BATCH_SIZE = 3;

        for (let start = 0; start < chunks.length; start += BATCH_SIZE) {
          const slice = chunks.slice(start, start + BATCH_SIZE);
          await Promise.all(
            slice.map((chunkData, offset) => {
              const index = start + offset;
              return setDoc(doc(firestore, 'portfolioOwner', cvChunkDocId(versionId, index)), {
                versionId,
                index,
                data: chunkData,
                updatedAt,
              });
            }),
          );
        }

        const metaDoc: CvMetaDoc = {
          versionId,
          fileName: safeName,
          contentType: 'application/pdf',
          sizeBytes: file.size,
          chunkCount: chunks.length,
          updatedAt,
        };
        await setDoc(doc(firestore, 'portfolioOwner', CV_META_DOC_ID), metaDoc);

        downloadUrl = buildCvApiUrl(versionId);
        newStoragePath = buildFirestoreCvPath(versionId);
        uploadTarget = 'firestore';
      }

      const updatedProfile: ProfileData = {
        ...stored.current.profile,
        cvUrl: downloadUrl,
        cvFileName: safeName,
        cvUpdatedAt: new Date().toISOString(),
        cvStoragePath: newStoragePath,
      };

      await updateProfileAndStats(updatedProfile, stored.current.stats);
      cvLinkDraft.reset({ url: downloadUrl, name: safeName });

      if (oldStoragePath && oldStoragePath !== newStoragePath) {
        try {
          await cleanupOldCvStorage(oldStoragePath, {
            deleteMetaDoc: uploadTarget === 'storage',
            knownChunkCount: oldChunkCount,
          });
        } catch (cleanupErr) {
          console.warn('[Admin] Old CV cleanup warning:', cleanupErr);
        }
      }

      await revalidateCvSafely();

      toast({
        title: "CV Berhasil Diunggah",
        description:
          uploadTarget === 'firestore'
            ? `Berkas "${safeName}" tersimpan aman melalui Firestore (/api/cv) dan aktif di halaman utama.`
            : `Berkas "${safeName}" aktif dan siap diunduh di halaman utama.`,
      });
    } catch (err: any) {
      console.error('[Admin] CV upload error:', err);
      toast({
        variant: "destructive",
        title: "Gagal Mengunggah CV",
        description: saveErrorText(err),
      });
    } finally {
      setIsUploadingCv(false);
    }
  };

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so re-selecting same file triggers change
    e.target.value = '';
    if (!file) return;
    await processCvFile(file);
  };

  const handleSaveCvLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const { url: typedUrl, name: typedName } = cvLinkDraft.values;
    if (!typedUrl.trim()) {
      toast({
        variant: "destructive",
        title: "Tautan Wajib Diisi",
        description: "Harap masukkan URL tautan CV yang valid (cth: link Google Drive atau URL berkas PDF).",
      });
      return;
    }

    const finalUrl = normalizeSafeCvLinkUrl(typedUrl);
    if (!finalUrl) {
      toast({
        variant: "destructive",
        title: "Tautan Tidak Valid",
        description: "Gunakan URL http:// atau https:// yang valid. Skema berbahaya (javascript:, data:, vbscript:, file:) tidak diizinkan.",
      });
      return;
    }

    const finalName = typedName.trim() || 'Curriculum_Vitae_Nara_Andra_Tyaga.pdf';
    const save = cvLinkDraft.beginSave();
    setIsSavingCvLink(true);
    const oldStoragePath = profile?.cvStoragePath;

    try {
      const updatedProfile: ProfileData = {
        ...profile,
        cvUrl: finalUrl,
        cvFileName: finalName,
        cvUpdatedAt: new Date().toISOString(),
        cvStoragePath: '', // Non-storage link
      };

      await updateProfileAndStats(updatedProfile, stats);
      cvLinkDraft.reset({ url: finalUrl, name: finalName });

      if (oldStoragePath) {
        try {
          await cleanupOldCvStorage(oldStoragePath, { deleteMetaDoc: true });
        } catch (cleanupErr) {
          console.warn('[Admin] Old CV cleanup warning:', cleanupErr);
        }
      }

      await revalidateCvSafely();

      toast({
        title: "Tautan CV Berhasil Disimpan",
        description: `Tautan "${finalName}" berhasil disimpan dan aktif di halaman utama.`,
      });
    } catch (err: any) {
      save.refuse();
      console.error('[Admin] Save CV link error:', err);
      toast({
        variant: "destructive",
        title: "Gagal Menyimpan Tautan CV",
        description: saveErrorText(err),
      });
    } finally {
      setIsSavingCvLink(false);
    }
  };

  const handleDeleteCv = async () => {
    setIsDeletingCv(true);
    try {
      // The link goes first. When that is refused, the file it points to is still there.
      await updateProfileAndStats({ ...profile, cvUrl: '', cvFileName: '', cvUpdatedAt: '', cvStoragePath: '' }, stats);
      cvLinkDraft.reset({ url: '', name: '' });

      try {
        await cleanupOldCvStorage(profile.cvStoragePath, { deleteMetaDoc: true });
      } catch (storageErr) {
        console.warn('[Admin] CV storage delete warning:', storageErr);
      }

      await revalidateCvSafely();
    } finally {
      setIsDeletingCv(false);
    }
  };

  const startEditProject = (p: Project) => editItem('projects', () => projectDraft.fill(p.id, {
    titleId: p.titleId || '',
    titleEn: p.titleEn || '',
    type: p.type || 'web',
    shortDescriptionId: p.shortDescriptionId || '',
    shortDescriptionEn: p.shortDescriptionEn || '',
    fullDescriptionId: p.fullDescriptionId || '',
    fullDescriptionEn: p.fullDescriptionEn || '',
    problemId: p.problemId || '',
    problemEn: p.problemEn || '',
    solutionId: p.solutionId || '',
    solutionEn: p.solutionEn || '',
    impactStats: p.impactStats || '',
    demoUrl: p.demoUrl || '',
    imageUrl: p.imageUrl || '',
    githubUrl: p.githubUrl || '',
    featured: !!p.featured,
    technologies: Array.isArray(p.technologies) ? p.technologies.join(', ') : (p.technologies || '')
  }));

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.titleId.trim()) {
      toast({ variant: "destructive", title: "Nama Proyek Wajib Diisi", description: "Harap masukkan nama proyek dalam bahasa Indonesia." });
      return;
    }
    markSaving('projects', true);
    try {
      const techList = typeof projectForm.technologies === 'string'
        ? projectForm.technologies.split(',').map(s => s.trim()).filter(Boolean)
        : (projectForm.technologies || []);

      const projectPayload: Project = {
        id: editingProjectId || Date.now().toString(),
        titleId: projectForm.titleId.trim(),
        titleEn: projectForm.titleEn?.trim() || projectForm.titleId.trim(),
        type: projectForm.type || 'web',
        shortDescriptionId: projectForm.shortDescriptionId?.trim() || '',
        shortDescriptionEn: projectForm.shortDescriptionEn?.trim() || '',
        fullDescriptionId: projectForm.fullDescriptionId?.trim() || '',
        fullDescriptionEn: projectForm.fullDescriptionEn?.trim() || '',
        problemId: projectForm.problemId?.trim() || '',
        problemEn: projectForm.problemEn?.trim() || '',
        solutionId: projectForm.solutionId?.trim() || '',
        solutionEn: projectForm.solutionEn?.trim() || '',
        impactStats: projectForm.impactStats?.trim() || '',
        demoUrl: projectForm.demoUrl?.trim() || '',
        imageUrl: projectForm.imageUrl?.trim() || '',
        githubUrl: projectForm.githubUrl?.trim() || '',
        featured: !!projectForm.featured,
        technologies: techList,
      };

      await addProject(projectPayload);
      closeForm('projects');
      toast({
        title: editingProjectId ? "Proyek Berhasil Diperbarui" : "Unit Proyek Berhasil Disimpan",
        description: `Proyek "${projectPayload.titleId}" telah tersimpan ke basis data & cache portofolio telah direvalidasi.`
      });
    } catch (err: any) {
      console.error('[Admin] Submit project error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Proyek", 
        description: saveErrorText(err)
      });
    } finally {
      markSaving('projects', false);
    }
  };

  const startEditCert = (c: Certificate) => editItem('certificates', () => certDraft.fill(c.id, {
    titleId: c.titleId || '',
    titleEn: c.titleEn || '',
    issuer: c.issuer || '',
    year: c.year || '',
    validUntil: c.validUntil || '',
    imageUrl: c.imageUrl || '',
    fullDescriptionId: c.fullDescriptionId || '',
    fullDescriptionEn: c.fullDescriptionEn || '',
    credentialUrl: c.credentialUrl || '',
  }));

  const handleCertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.titleId.trim()) {
      toast({ variant: "destructive", title: "Judul Kredensial Wajib Diisi", description: "Harap masukkan judul sertifikat." });
      return;
    }
    markSaving('certificates', true);
    try {
      const certPayload: Certificate = {
        id: editingCertId || Date.now().toString(),
        titleId: certForm.titleId.trim(),
        titleEn: certForm.titleEn?.trim() || certForm.titleId.trim(),
        issuer: certForm.issuer?.trim() || '',
        year: certForm.year?.trim() || '',
        validUntil: certForm.validUntil?.trim() || '',
        imageUrl: certForm.imageUrl?.trim() || '',
        // The form does not show these. What the AI once left in them was made up, and still went out.
        shortDescriptionId: '',
        shortDescriptionEn: '',
        fullDescriptionId: certForm.fullDescriptionId?.trim() || '',
        fullDescriptionEn: certForm.fullDescriptionEn?.trim() || '',
        credentialUrl: certForm.credentialUrl?.trim() || '',
      };
      await addCertificate(certPayload);
      closeForm('certificates');
      toast({
        title: editingCertId ? "Kredensial Diperbarui" : "Kredensial Berhasil Disimpan",
        description: `Sertifikat "${certPayload.titleId}" berhasil disimpan.`
      });
    } catch (err: any) {
      console.error('[Admin] Submit certificate error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Kredensial",
        description: saveErrorText(err)
      });
    } finally {
      markSaving('certificates', false);
    }
  };

  const startEditJourney = (e: Experience) => editItem('journey', () => {
    setJourneyImgError(false);
    journeyDraft.fill(e.id, {
      year: e.year || '',
      titleId: e.titleId || '',
      titleEn: e.titleEn || '',
      company: e.company || '',
      type: e.type || '',
      imageUrl: e.imageUrl || '',
      descriptionId: e.descriptionId || '',
      descriptionEn: e.descriptionEn || '',
      activitiesId: (e.activitiesId ?? []).join('\n'),
      activitiesEn: (e.activitiesEn ?? []).join('\n'),
    });
  });

  const handleJourneySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!journeyForm.titleId.trim() || !journeyForm.year.trim()) {
      toast({ variant: "destructive", title: "Data Belum Lengkap", description: "Tahun dan Peran (ID) wajib diisi." });
      return;
    }
    const imageUrl = journeyForm.imageUrl.trim();
    if (!isValidJourneyImageUrl(imageUrl)) {
      toast({
        variant: "destructive",
        title: "URL Foto Tidak Valid",
        description: "Gunakan URL https:// tanpa spasi, path relatif (/gambar.png), atau unggah file PNG/JPG/WebP/AVIF/GIF."
      });
      return;
    }
    markSaving('journey', true);
    try {
      // Pictures from before uploads were shrunk are still stored at full size.
      const storedImageUrl = await shrinkStoredPicture(imageUrl).catch(() => imageUrl);
      const expPayload: Experience = {
        id: editingJourneyId || Date.now().toString(),
        year: journeyForm.year.trim(),
        titleId: journeyForm.titleId.trim(),
        titleEn: journeyForm.titleEn?.trim() || journeyForm.titleId.trim(),
        company: journeyForm.company?.trim() || '',
        type: journeyForm.type?.trim() || '',
        imageUrl: storedImageUrl,
        descriptionId: journeyForm.descriptionId?.trim() || '',
        descriptionEn: journeyForm.descriptionEn?.trim() || '',
        activitiesId: toLines(journeyForm.activitiesId),
        activitiesEn: toLines(journeyForm.activitiesEn),
      };
      await addExperience(expPayload);
      closeForm('journey');
      toast({
        title: editingJourneyId ? "Perjalanan Karir Diperbarui" : "Perjalanan Karir Berhasil Disimpan",
        description: `Catatan timeline "${expPayload.titleId}" berhasil disimpan.`
      });
    } catch (err: any) {
      console.error('[Admin] Submit journey error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Karir",
        description: saveErrorText(err)
      });
    } finally {
      markSaving('journey', false);
    }
  };

  const startEditBlog = (b: BlogPost) => editItem('blogs', () => blogDraft.fill(b.id, {
    titleId: b.titleId || '',
    titleEn: b.titleEn || '',
    slug: b.slug || '',
    summaryId: b.summaryId || '',
    summaryEn: b.summaryEn || '',
    contentId: b.contentId || '',
    contentEn: b.contentEn || '',
    coverImage: b.coverImage || '',
    tags: Array.isArray(b.tags) ? b.tags.join(', ') : (b.tags || ''),
    author: b.author || 'Nara Andra Tyaga',
    readingTime: b.readingTime || '3 min read',
    featured: !!b.featured
  }));

  const startEditTestimonial = (t: Testimonial) => editItem('testimonials', () => testimonialDraft.fill(t.id, {
    name: t.name || '',
    roleId: t.roleId || '',
    roleEn: t.roleEn || '',
    contentId: t.contentId || '',
    contentEn: t.contentEn || '',
    avatarUrl: t.avatarUrl || ''
  }));

  const handleTestimonialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testimonialForm.name.trim() || !testimonialForm.contentId.trim()) {
      toast({ variant: 'destructive', title: 'Data Belum Lengkap', description: 'Nama dan Isi Testimoni (ID) wajib diisi.' });
      return;
    }
    markSaving('testimonials', true);
    try {
      await addTestimonial({
        id: editingTestimonialId || Date.now().toString(),
        name: testimonialForm.name.trim(),
        roleId: testimonialForm.roleId.trim() || 'Klien / Rekan',
        roleEn: testimonialForm.roleEn.trim() || testimonialForm.roleId.trim() || 'Client / Colleague',
        contentId: testimonialForm.contentId.trim(),
        contentEn: testimonialForm.contentEn.trim() || testimonialForm.contentId.trim(),
        avatarUrl: testimonialForm.avatarUrl.trim()
      });
      closeForm('testimonials');
      toast({
        title: editingTestimonialId ? 'Testimoni Diperbarui' : 'Testimoni Ditambahkan',
        description: `Testimoni dari "${testimonialForm.name}" berhasil disimpan.`,
      });
    } catch (err: any) {
      console.error('[Admin] Submit testimonial error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Testimoni",
        description: saveErrorText(err)
      });
    } finally {
      markSaving('testimonials', false);
    }
  };

  const handleShortLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shortLinkForm.slug || !shortLinkForm.originalUrl) {
      toast({ variant: 'destructive', title: 'Data Belum Lengkap', description: 'Slug dan URL Tujuan wajib diisi.' });
      return;
    }
    const cleanSlug = shortLinkForm.slug.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
    let finalUrl = shortLinkForm.originalUrl.trim();
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = 'https://' + finalUrl;
    }

    // Preserve existing metrics if editing
    const existing = shortLinks.find(s => s.slug === editingShortLinkId || s.slug === cleanSlug);
    const clickCount = existing ? (Number(existing.clickCount) || 0) : 0;
    const createdAt = existing?.createdAt || new Date().toISOString();

    markSaving('links', true);
    try {
      await addShortLink({
        id: cleanSlug,
        slug: cleanSlug,
        originalUrl: finalUrl,
        title: shortLinkForm.title.trim() || cleanSlug,
        description: shortLinkForm.description.trim(),
        isActive: shortLinkForm.isActive,
        clickCount: clickCount,
        createdAt: createdAt,
        updatedAt: new Date().toISOString(),
        safetyStatus: existing?.safetyStatus || 'clean'
      });
      closeForm('links');
      toast({ title: editingShortLinkId ? 'Short Link Diperbarui' : 'Short Link Dibuat', description: `/l/${cleanSlug}` });
    } catch (err: any) {
      console.error('[Admin] Short link submit error:', err);
      toast({
        variant: "destructive",
        title: "Gagal Menyimpan Short Link",
        description: saveErrorText(err)
      });
    } finally {
      markSaving('links', false);
    }
  };

  const startEditShortLink = (link: ShortLink) => editItem('links', () => shortLinkDraft.fill(link.slug, {
    slug: link.slug,
    originalUrl: link.originalUrl,
    title: link.title || '',
    description: link.description || '',
    isActive: link.isActive,
  }));

  const handleBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (allSections.some(isBusy)) {
      toast(STILL_BUSY);
      return;
    }

    let backup: Backup;
    try {
      backup = readBackup(await file.text().catch(() => ''));
    } catch (error) {
      toast({ variant: 'destructive', title: 'Cadangan tidak bisa dipakai', description: (error as Error).message });
      return;
    }
    const contents = backupContents(backup).join(', ');
    if (!contents) {
      toast({ variant: 'destructive', title: 'Cadangan ini kosong', description: 'Tidak ada yang bisa dipulihkan dari berkas ini.' });
      return;
    }

    const madeAt = new Date(backup.exportedAt ?? NaN);
    ask({
      title: 'Pulihkan dari cadangan ini?',
      detail: (
        <>
          <p>
            {!Number.isNaN(madeAt.getTime()) && `Dibuat ${madeAt.toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' })} WIB. `}
            Isinya {contents}.
          </p>
          <p>Semua itu menimpa yang sekarang. Yang baru ditambahkan sesudahnya tetap ada. Pesan, buku tamu, dan PDF CV tidak berubah.</p>
          {hasUnsaved && <p>Isian yang belum disimpan di {unsavedSections.map(sectionLabel).join(', ')} ikut dibuang.</p>}
          <Button type="button" variant="outline" onClick={() => void backupData()} className="h-auto min-h-11 whitespace-normal rounded-xl text-foreground">
            <Download aria-hidden /> Unduh dulu yang sekarang
          </Button>
        </>
      ),
      confirmLabel: 'Timpa dengan cadangan',
      busyLabel: 'Memulihkan...',
      failTitle: 'Pemulihan gagal',
      work: async () => {
        await restoreData(backup);
        // A form still holds what was there before, and saving it would undo the restore.
        for (const form of Object.values(itemForms)) form.clear();
        for (const draft of [profileDraft, statsDraft, contentDraft, rolesDraft, cvLinkDraft]) draft.discard();
        setOpenForms({});
        toast({ title: 'Cadangan dipulihkan', description: `${contents}.` });
      },
    });
  };

  const copyShortLinkUrl = async (slug: string) => {
    const fullUrl = `${window.location.origin}/l/${slug}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedShortSlug(slug);
      toast({ title: 'Tautan Disalin', description: fullUrl });
      setTimeout(() => setCopiedShortSlug(null), 2000);
    } catch {
      toast({ variant: 'destructive', title: 'Gagal Menyalin' });
    }
  };

  const handleLogout = async () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('is_admin');
    }
    if (auth) {
      await signOut(auth);
    }
    goHome();
  };

  const counts = {
    projects: projects.length,
    certificates: certificates.length,
    journey: experiences.length,
    techstack: techSkills.length,
    blogs: blogs.length,
    testimonials: testimonials.length,
    links: shortLinks.length,
    messages: messages.length,
  };

  if (!mounted || !auth || isUserLoading || storeLoading || isAdminLoading || !user) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  }

  if (user && !adminData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="w-full max-w-lg rounded-[2.5rem] p-10 text-center space-y-8 shadow-2xl border-destructive/20">
          <ShieldAlert className="h-16 w-16 text-destructive mx-auto" />
          <h2 className="text-3xl font-black  uppercase">Akses Ditolak</h2>
          <p className="text-muted-foreground text-sm font-medium">Akun Anda tidak memiliki otoritas untuk mengakses infrastruktur admin.</p>
          <Button onClick={handleLogout} variant="destructive" className="w-full h-14 rounded-2xl font-black uppercase">Keluar Sesi</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24 relative selection:bg-primary/30">
      {!isOnline && (
        <div role="status" className="fixed inset-x-0 bottom-0 z-[60] flex items-center justify-center gap-2 bg-destructive px-4 py-2 text-destructive-foreground">
          <WifiOff aria-hidden className="h-4 w-4 shrink-0" />
          <span className="text-xs font-bold">Internet putus. Yang sedang disimpan baru terkirim setelah tersambung lagi, jadi jangan tutup halaman ini.</span>
        </div>
      )}

      <header className={cn(
        "bg-background/80 backdrop-blur-sm border-b h-16 sm:h-20 sticky top-0 z-50 flex items-center justify-between px-4 sm:px-8 transition-transform duration-500",
        isHeaderVisible ? "translate-y-0" : "-translate-y-full"
      )}>
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <Button variant="ghost" size="icon" onClick={leaveAdmin} aria-label="Ke beranda situs" title="Ke beranda situs" className="rounded-xl h-11 w-11 shrink-0"><ArrowLeft aria-hidden className="h-4 w-4 sm:h-5 sm:w-5" /></Button>
          <div className="min-w-0">
            <h1 className="text-[9px] sm:text-xs font-black uppercase tracking-widest flex items-center gap-2 truncate">
              <span className="hidden sm:inline">PUSAT KENDALI KARYAPRO</span><span className="sm:hidden">ADMIN</span> <Badge className="h-5 text-[8px] bg-primary text-primary-foreground font-black px-2 shrink-0">{userRole === 'super' ? 'SUPER' : 'EDITOR'}</Badge>
            </h1>
            <p className="text-[8px] sm:text-[9px] font-bold text-muted-foreground uppercase tracking-[0.15em] sm:tracking-[0.2em] truncate">{user?.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {user && !user.emailVerified && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleSendVerificationEmail}
              disabled={isSendingVerification}
              aria-label="Verifikasi Email"
              title="Verifikasi Email"
              className="rounded-xl h-11 min-w-11 px-2.5 sm:px-3 text-[9px] sm:text-[10px] font-black uppercase tracking-wider gap-1.5"
            >
              {isSendingVerification ? <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> : <ShieldAlert aria-hidden className="h-3.5 w-3.5 text-amber-600" />}
              <span className="hidden sm:inline">Verifikasi Email</span>
            </Button>
          )}
          <Button variant="ghost" onClick={() => whenSafe(allSections, handleLogout, true)} aria-label="Keluar" title="Keluar" className="text-foreground hover:bg-muted rounded-xl h-11 min-w-11 px-2 sm:px-4 text-[10px] font-black uppercase tracking-widest gap-2 shrink-0">
            <LogOut aria-hidden className="h-4 w-4" /><span className="hidden sm:inline">KELUAR</span>
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-3 sm:px-6 py-6 sm:py-12">
        <Tabs value={activeTab} onValueChange={selectSection} className="space-y-8 sm:space-y-12">
          <div className={cn("flex justify-center sticky z-40 transition-all duration-500", isHeaderVisible ? "top-[68px] sm:top-24" : "top-4")}>
            <AdminTabs counts={counts} unsaved={unsaved} className="hidden lg:flex" />
            <AdminMenu active={activeTab} onSelect={selectSection} counts={counts} unsaved={unsaved} className="lg:hidden" />
          </div>

          {activeTab === 'advisor' && (
            <TabsContent value="advisor" className="animate-in fade-in slide-in-from-bottom-8 duration-500">
              <AIAdvisorPanel
                projects={projects}
                certificates={certificates}
                experiences={experiences}
                techSkills={techSkills}
                blogs={blogs}
                profile={profile}
                stats={stats}
                onNavigateTab={selectSection}
              />
            </TabsContent>
          )}

          {activeTab === 'profile' && (
            <TabsContent value="profile" className="animate-in fade-in slide-in-from-bottom-8 duration-500">
              <form onSubmit={e => handleProfileSubmit(e, 'profile')}>
                <fieldset disabled={saving.profile} className="min-w-0 space-y-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                   <div className="lg:col-span-4 space-y-6">
                      <div className="relative group aspect-[3/4] rounded-[2.5rem] overflow-hidden bg-muted border-4 border-background shadow-2xl">
                         {profileFormData.profilePictureUrl ? (
                            <img src={profileFormData.profilePictureUrl} className="w-full h-full object-cover" alt="Pratinjau Profil" loading="lazy" decoding="async" />
                         ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground/30"><UserCircle className="h-32 w-32" /></div>
                         )}
                      </div>

                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">URL Gambar Profil</label>
                        <Input 
                          value={profileFormData.profilePictureUrl || ''} 
                          onChange={e => setProfileFormData({...profileFormData, profilePictureUrl: e.target.value})} 
                          className="h-14 rounded-2xl bg-muted/30 border-none px-6" 
                          placeholder="https://example.com/gambar.jpg" 
                        />
                      </div>

                      <Card className="rounded-[2.5rem] border-none bg-muted/30 p-8 space-y-6">
                         <div className="flex items-center gap-3 mb-2">
                            <BarChart3 className="h-5 w-5 text-primary" />
                            <h3 className="font-black text-xs uppercase tracking-widest">Metrik Portofolio</h3>
                         </div>
                         <div className="grid grid-cols-1 gap-4">
                            <div className="space-y-1">
                               <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Total Proyek</label>
                               <Input value={statsFormData.completedProjects} onChange={e => setStatsFormData({...statsFormData, completedProjects: e.target.value})} className="rounded-xl border-none bg-background/50 h-12" />
                            </div>
                            <div className="space-y-1">
                               <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Tahun Pengalaman</label>
                               <Input value={statsFormData.yearsExperience} onChange={e => setStatsFormData({...statsFormData, yearsExperience: e.target.value})} className="rounded-xl border-none bg-background/50 h-12" />
                            </div>
                            <div className="space-y-1">
                               <div className="flex items-center justify-between">
                                 <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Teknologi Terapan</label>
                                 {techSkills.length > 0 && (
                                   <button 
                                     type="button" 
                                     onClick={() => {
                                       setStatsFormData(prev => ({ ...prev, techMastered: String(techSkills.length) }));
                                       toast({ title: "Metrik Disinkronkan", description: `Nilai disesuaikan dengan ${techSkills.length} skill yang ada di Tech Stack.` });
                                     }}
                                     className="-my-3.5 min-h-11 px-2 text-xs font-bold text-primary hover:underline"
                                   >
                                     Sinkron ({techSkills.length})
                                   </button>
                                 )}
                               </div>
                               <Input value={statsFormData.techMastered} onChange={e => setStatsFormData({...statsFormData, techMastered: e.target.value})} className="rounded-xl border-none bg-background/50 h-12" />
                            </div>
                            <div className="space-y-1">
                               <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Kepuasan Klien (%)</label>
                               <Input value={statsFormData.clientSatisfaction} onChange={e => setStatsFormData({...statsFormData, clientSatisfaction: e.target.value})} className="rounded-xl border-none bg-background/50 h-12" />
                            </div>
                         </div>
                      </Card>

                      <Card className="rounded-[2.5rem] border-none bg-muted/30 p-8 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-primary" />
                            <h3 className="font-black text-xs uppercase tracking-widest">Dokumen CV / Resume</h3>
                          </div>
                          <Badge className={cn(
                            "text-[8px] font-black uppercase px-2 py-0.5",
                            profile?.cvUrl ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                          )}>
                            {profile?.cvUrl ? "Aktif" : "Kosong"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate" title={profile?.cvFileName || ''}>
                          {profile?.cvUrl 
                            ? (profile.cvFileName || (profile.cvStoragePath ? 'CV PDF Storage' : 'Tautan CV Aktif'))
                            : 'Belum ada CV yang dipasang. Tombol di Hero disembunyikan.'}
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => selectSection('resume')}
                          className="w-full h-11 rounded-xl text-[10px] font-black uppercase tracking-wider gap-2 border-border/80 hover:bg-primary/10 hover:text-primary"
                        >
                          <FileUp className="h-3.5 w-3.5" />
                          <span>Kelola di Tab Resume</span>
                        </Button>
                      </Card>

                      {/* Favourite song: plays in the hero and footer cards, and its title closes the page. */}
                      <Card className="rounded-[2.5rem] border-none bg-muted/30 p-8 space-y-5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Music className="h-5 w-5 text-primary" />
                            <h3 className="font-black text-xs uppercase tracking-widest">Lagu Favorit</h3>
                          </div>
                          {profileFormData.songUrl?.trim() && (
                            <Badge className={cn(
                              "text-[8px] font-black uppercase px-2 py-0.5",
                              parseSpotifyTrackId(profileFormData.songUrl) ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"
                            )}>
                              {parseSpotifyTrackId(profileFormData.songUrl) ? "Link valid" : "Bukan link lagu"}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Diputar di kartu musik pada Hero dan footer. Judulnya juga dipakai sebagai kalimat penutup di footer.
                        </p>
                        <div className="space-y-1">
                          <label htmlFor="song-url" className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Link lagu Spotify</label>
                          <Input
                            id="song-url"
                            value={profileFormData.songUrl || ''}
                            onChange={e => setProfileFormData({...profileFormData, songUrl: e.target.value})}
                            className="rounded-xl border-none bg-background/50 h-12"
                            placeholder="https://open.spotify.com/track/..."
                            aria-invalid={Boolean(profileFormData.songUrl?.trim()) && !parseSpotifyTrackId(profileFormData.songUrl)}
                          />
                          <p className="text-[10px] text-muted-foreground ml-1">Di Spotify: titik tiga pada lagu, Bagikan, Salin link lagu.</p>
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="song-title" className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Judul lagu</label>
                          <Input id="song-title" value={profileFormData.songTitle || ''} onChange={e => setProfileFormData({...profileFormData, songTitle: e.target.value})} className="rounded-xl border-none bg-background/50 h-12" placeholder="Sekian, Terima Kasih" />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="song-artist" className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Penyanyi</label>
                          <Input id="song-artist" value={profileFormData.songArtist || ''} onChange={e => setProfileFormData({...profileFormData, songArtist: e.target.value})} className="rounded-xl border-none bg-background/50 h-12" placeholder="Lealona, The Jeblogs" />
                        </div>
                        {parseSpotifyTrackId(profileFormData.songUrl) && (
                          <a
                            href={`https://open.spotify.com/track/${parseSpotifyTrackId(profileFormData.songUrl)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                          >
                            <ExternalLink aria-hidden className="h-3.5 w-3.5" /> Cek lagunya di Spotify
                          </a>
                        )}
                      </Card>
                   </div>

                   <div className="lg:col-span-8 space-y-10">
                      {profileFormData.name === 'Portfolio Owner' && (
                        <div className="p-5 rounded-3xl bg-amber-500/10 border-2 border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                              <AlertCircle className="h-5 w-5" />
                            </div>
                            <div>
                              <h4 className="text-xs font-black uppercase tracking-wider">Profil Masih Bernilai &quot;Portfolio Owner&quot;</h4>
                              <p className="text-[11px] text-muted-foreground mt-0.5">Homepage Anda saat ini menampilkan &quot;Portfolio Owner&quot;. Terapkan identitas resmi Nara Andra Tyaga (Siswa PPLG SMK Wikrama Bogor) dengan sekali klik.</p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              setProfileFormData(prev => ({
                                ...prev,
                                name: 'Nara Andra Tyaga',
                                roleId: 'Siswa PPLG & Web Developer',
                                roleEn: 'PPLG Student & Web Developer',
                                highlight1Icon: 'GraduationCap',
                                highlight1LabelId: 'Edukasi',
                                highlight1LabelEn: 'Education',
                                highlight1ValueId: 'SMK Wikrama Bogor (PPLG)',
                                highlight1ValueEn: 'Wikrama Vocational HS (SE)',
                                highlight2Icon: 'MapPin',
                                highlight2LabelId: 'Domisili',
                                highlight2LabelEn: 'Location',
                                highlight2ValueId: 'Bogor, Jawa Barat',
                                highlight2ValueEn: 'Bogor, West Java, Indonesia',
                              }));
                              rolesDraft.setValues({
                                id: 'Pengembang Full-Stack, Desainer UI/UX, Ahli Firebase, Siswa PPLG',
                                en: 'Full-Stack Developer, UI/UX Designer, Firebase Expert, Software Engineering Student',
                              });
                              toast({ title: "Profil Diselaraskan", description: "Nama dan identitas resmi Nara Andra Tyaga telah dimuat ke formulir. Klik tombol simpan di bawah untuk menerapkan." });
                            }}
                            className="rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black uppercase text-[10px] tracking-wider shrink-0 h-11 px-5 shadow-md"
                          >
                            Terapkan Profil Nara Andra Tyaga
                          </Button>
                        </div>
                      )}

                      <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <h3 className="text-xl font-black  uppercase tracking-tight flex items-center gap-3">
                             <UserCircle className="h-6 w-6 text-primary" /> Informasi Dasar
                          </h3>
                          <AiButton work="translate" current={aiWork.profile} onClick={() => handleAITranslate('profile', profileDraft, key => !isResumeField(key))} />
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Nama Brand/Lengkap</label><Input value={profileFormData.name} onChange={e => setProfileFormData({...profileFormData, name: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Email Kependudukan Admin</label><Input value={profileFormData.email} onChange={e => setProfileFormData({...profileFormData, email: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Spesialisasi (ID)</label><Input value={profileFormData.roleId} onChange={e => setProfileFormData({...profileFormData, roleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Spesialisasi (EN)</label><Input value={profileFormData.roleEn} onChange={e => setProfileFormData({...profileFormData, roleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                        </div>
                      </div>

                      {/* Penyapa & Headline Personal */}
                      <div className="space-y-6">
                        <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                          <Smile className="h-6 w-6 text-primary" /> Penyapa & Headline Personal (Hero & About)
                        </h3>
                        <div className="grid md:grid-cols-3 gap-6">
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Simbol / Awalan Sapaan</label>
                            <Input value={profileFormData.greetingEmoji || ''} onChange={e => setProfileFormData({...profileFormData, greetingEmoji: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6 text-xl" placeholder="Simbol (opsional)" />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Awalan Sapaan (ID)</label>
                            <Input value={profileFormData.greetingPrefixId || ''} onChange={e => setProfileFormData({...profileFormData, greetingPrefixId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="Halo! Saya" />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Awalan Sapaan (EN)</label>
                            <Input value={profileFormData.greetingPrefixEn || ''} onChange={e => setProfileFormData({...profileFormData, greetingPrefixEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="Hello! I'm" />
                          </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Sapaan Lengkap (ID)</label>
                            <Input value={profileFormData.greetingHeadlineId || ''} onChange={e => setProfileFormData({...profileFormData, greetingHeadlineId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="Halo! Saya Nara Andra Tyaga" />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Sapaan Lengkap (EN)</label>
                            <Input value={profileFormData.greetingHeadlineEn || ''} onChange={e => setProfileFormData({...profileFormData, greetingHeadlineEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="Hello! I'm Nara Andra Tyaga" />
                          </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Seksi Tentang Saya (ID)</label>
                            <Input value={profileFormData.aboutHeadingId || ''} onChange={e => setProfileFormData({...profileFormData, aboutHeadingId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="Sedikit tentang saya" />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Seksi Tentang Saya (EN)</label>
                            <Input value={profileFormData.aboutHeadingEn || ''} onChange={e => setProfileFormData({...profileFormData, aboutHeadingEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="A bit about me" />
                          </div>
                        </div>
                      </div>

                      {/* Peran Dinamis Mesin Tik Hero */}
                      <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                            <Zap className="h-6 w-6 text-primary" /> Peran Dinamis Mesin Tik Hero (Typewriter)
                          </h3>
                          <span className="text-[10px] text-muted-foreground font-mono">Pisahkan peran dengan tanda koma ( , )</span>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Daftar Peran Bergulir (ID)</label>
                            <Input
                              value={rolesDraft.values.id}
                              onChange={e => rolesDraft.setValues({ ...rolesDraft.values, id: e.target.value })}
                              className="h-16 rounded-2xl bg-muted/30 border-none px-6 font-mono text-xs"
                              placeholder="Pengembang Full-Stack, Desainer UI/UX, Ahli Firebase, Siswa PPLG"
                            />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Daftar Peran Bergulir (EN)</label>
                            <Input
                              value={rolesDraft.values.en}
                              onChange={e => rolesDraft.setValues({ ...rolesDraft.values, en: e.target.value })}
                              className="h-16 rounded-2xl bg-muted/30 border-none px-6 font-mono text-xs"
                              placeholder="Full-Stack Developer, UI/UX Designer, Firebase Expert, Software Engineering Student"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h3 className="text-xl font-black  uppercase tracking-tight flex items-center gap-3">
                           <Zap className="h-6 w-6 text-primary" /> Narasi Utama (Hero)
                        </h3>
                        <div className="grid md:grid-cols-2 gap-6">
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Headline Hero (ID)</label><Input value={profileFormData.heroTitleId} onChange={e => setProfileFormData({...profileFormData, heroTitleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Headline Hero (EN)</label><Input value={profileFormData.heroTitleEn} onChange={e => setProfileFormData({...profileFormData, heroTitleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Sub-Headline Hero (ID)</label><Textarea value={profileFormData.heroSubtitleId} onChange={e => setProfileFormData({...profileFormData, heroSubtitleId: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" /></div>
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Sub-Headline Hero (EN)</label><Textarea value={profileFormData.heroSubtitleEn} onChange={e => setProfileFormData({...profileFormData, heroSubtitleEn: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" /></div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h3 className="text-xl font-black  uppercase tracking-tight flex items-center gap-3">
                           <ImageIcon className="h-6 w-6 text-primary" /> Tentang Saya
                        </h3>
                        <div className="grid md:grid-cols-2 gap-6">
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Biografi Profesional (ID)</label><Textarea value={profileFormData.aboutMeId} onChange={e => setProfileFormData({...profileFormData, aboutMeId: e.target.value})} className="h-32 rounded-2xl bg-muted/30 border-none p-6" /></div>
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Biografi Profesional (EN)</label><Textarea value={profileFormData.aboutMeEn} onChange={e => setProfileFormData({...profileFormData, aboutMeEn: e.target.value})} className="h-32 rounded-2xl bg-muted/30 border-none p-6" /></div>
                        </div>
                      </div>

                      {/* 4 Kartu Sorotan Tentang Saya (Bento Highlights) */}
                      <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                              <Sparkles className="h-6 w-6 text-primary" /> 4 Kartu Sorotan Tentang Saya (Bento Highlights)
                            </h3>
                            <p className="text-xs text-muted-foreground mt-1">
                              Tampil di bagian Tentang semua tema, misalnya di kartu Properti Meja Nara. Kosongkan label atau nilainya di kedua bahasa untuk menyembunyikan satu baris. Jumlah karya dan sertifikat dihitung otomatis.
                            </p>
                          </div>
                        </div>

                        {/* Preset Bar */}
                        <div className="p-4 rounded-2xl bg-muted/20 border border-border/60 flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-black uppercase tracking-wider text-muted-foreground mr-1">Preset Cepat:</span>
                          {HIGHLIGHT_PRESETS.map(preset => (
                            <Button
                              key={preset.id}
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setProfileFormData(prev => ({
                                  ...prev,
                                  ...preset.items,
                                }));
                                toast({
                                  title: "Preset Diterapkan",
                                  description: `Preset "${preset.name}" telah dimuat ke formulir. Jangan lupa klik tombol simpan di bawah.`
                                });
                              }}
                              className="h-auto min-h-11 whitespace-normal rounded-xl border-border/80 px-3 text-left text-xs font-bold transition-colors hover:border-primary/50 hover:bg-primary/10"
                            >
                              {preset.name}
                            </Button>
                          ))}
                        </div>

                        {/* 4 Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {([
                            {
                              num: '01',
                              defaultTitle: 'Edukasi / Gelar / Sekolah',
                              iconKey: 'highlight1Icon',
                              labelIdKey: 'highlight1LabelId',
                              labelEnKey: 'highlight1LabelEn',
                              valIdKey: 'highlight1ValueId',
                              valEnKey: 'highlight1ValueEn',
                              defaultFallbackIcon: GraduationCap,
                            },
                            {
                              num: '02',
                              defaultTitle: 'Domisili / Lokasi',
                              iconKey: 'highlight2Icon',
                              labelIdKey: 'highlight2LabelId',
                              labelEnKey: 'highlight2LabelEn',
                              valIdKey: 'highlight2ValueId',
                              valEnKey: 'highlight2ValueEn',
                              defaultFallbackIcon: MapPin,
                            },
                            {
                              num: '03',
                              defaultTitle: 'Fokus Utama / Spesialisasi',
                              iconKey: 'highlight3Icon',
                              labelIdKey: 'highlight3LabelId',
                              labelEnKey: 'highlight3LabelEn',
                              valIdKey: 'highlight3ValueId',
                              valEnKey: 'highlight3ValueEn',
                              defaultFallbackIcon: Compass,
                            },
                            {
                              num: '04',
                              defaultTitle: 'Gaya Kerja / Keunggulan',
                              iconKey: 'highlight4Icon',
                              labelIdKey: 'highlight4LabelId',
                              labelEnKey: 'highlight4LabelEn',
                              valIdKey: 'highlight4ValueId',
                              valEnKey: 'highlight4ValueEn',
                              defaultFallbackIcon: Sparkles,
                            },
                          ] as const).map(card => {
                            const iconName = (profileFormData as any)[card.iconKey];
                            const CurrentIcon = getHighlightIcon(iconName, card.defaultFallbackIcon);

                            return (
                              <div
                                key={card.num}
                                className="p-6 rounded-3xl bg-muted/20 border border-border/70 space-y-5 hover:border-primary/30 transition-all shadow-xs"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0 shadow-xs">
                                      <CurrentIcon className="h-5 w-5" />
                                    </div>
                                    <div>
                                      <span className="text-[10px] font-mono font-black uppercase tracking-widest text-primary">KARTU {card.num}</span>
                                      <h4 className="text-xs font-black uppercase tracking-tight text-foreground">{card.defaultTitle}</h4>
                                    </div>
                                  </div>
                                  <Badge variant="outline" className="text-[10px] font-mono px-2.5 py-0.5 rounded-lg border-border">
                                    Bento #{card.num}
                                  </Badge>
                                </div>

                                {/* Icon Picker Dropdown */}
                                <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Simbol / Ikon</label>
                                  <Select
                                    value={(profileFormData as any)[card.iconKey] || ''}
                                    onValueChange={val => setProfileFormData(prev => ({ ...prev, [card.iconKey]: val }))}
                                  >
                                    <SelectTrigger className="h-12 rounded-2xl bg-background border border-border/80 px-4 text-xs font-semibold">
                                      <SelectValue placeholder="Pilih Ikon Tampilan" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-72 rounded-2xl">
                                      {HIGHLIGHT_ICONS.map(item => {
                                        const ItemIcon = item.icon;
                                        return (
                                          <SelectItem key={item.id} value={item.id} className="cursor-pointer py-2.5">
                                            <div className="flex items-center gap-3">
                                              <ItemIcon className="h-4 w-4 text-primary shrink-0" />
                                              <span className="text-xs">{item.label}</span>
                                            </div>
                                          </SelectItem>
                                        );
                                      })}
                                    </SelectContent>
                                  </Select>
                                </div>

                                {/* Label ID & EN */}
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="space-y-1.5">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-1">Label (ID)</label>
                                    <Input
                                      value={(profileFormData as any)[card.labelIdKey] || ''}
                                      onChange={e => setProfileFormData(prev => ({ ...prev, [card.labelIdKey]: e.target.value }))}
                                      className="h-12 rounded-xl bg-background border-border/80 px-4 text-xs font-semibold"
                                      placeholder="Edukasi"
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-1">Label (EN)</label>
                                    <Input
                                      value={(profileFormData as any)[card.labelEnKey] || ''}
                                      onChange={e => setProfileFormData(prev => ({ ...prev, [card.labelEnKey]: e.target.value }))}
                                      className="h-12 rounded-xl bg-background border-border/80 px-4 text-xs font-semibold"
                                      placeholder="Education"
                                    />
                                  </div>
                                </div>

                                {/* Value ID & EN */}
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="space-y-1.5">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-1">Nilai / Isi (ID)</label>
                                    <Input
                                      value={(profileFormData as any)[card.valIdKey] || ''}
                                      onChange={e => setProfileFormData(prev => ({ ...prev, [card.valIdKey]: e.target.value }))}
                                      className="h-12 rounded-xl bg-background border-border/80 px-4 text-xs"
                                      placeholder="SMK Wikrama Bogor"
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-1">Nilai / Isi (EN)</label>
                                    <Input
                                      value={(profileFormData as any)[card.valEnKey] || ''}
                                      onChange={e => setProfileFormData(prev => ({ ...prev, [card.valEnKey]: e.target.value }))}
                                      className="h-12 rounded-xl bg-background border-border/80 px-4 text-xs"
                                      placeholder="Wikrama Vocational HS"
                                    />
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h3 className="text-xl font-black  uppercase tracking-tight flex items-center gap-3">
                           <Share2 className="h-6 w-6 text-primary" /> Konektivitas Sosial
                        </h3>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">WhatsApp (628xx)</label><Input value={profileFormData.whatsapp} onChange={e => setProfileFormData({...profileFormData, whatsapp: e.target.value})} className="h-14 rounded-2xl bg-muted/30 border-none px-6" /></div>
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">LinkedIn Profile</label><Input value={profileFormData.linkedin} onChange={e => setProfileFormData({...profileFormData, linkedin: e.target.value})} className="h-14 rounded-2xl bg-muted/30 border-none px-6" /></div>
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">GitHub Repositori</label><Input value={profileFormData.github} onChange={e => setProfileFormData({...profileFormData, github: e.target.value})} className="h-14 rounded-2xl bg-muted/30 border-none px-6" /></div>
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Instagram Handle</label><Input value={profileFormData.instagram} onChange={e => setProfileFormData({...profileFormData, instagram: e.target.value})} className="h-14 rounded-2xl bg-muted/30 border-none px-6" /></div>
                           <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">TikTok Channel</label><Input value={profileFormData.tiktok} onChange={e => setProfileFormData({...profileFormData, tiktok: e.target.value})} className="h-14 rounded-2xl bg-muted/30 border-none px-6" /></div>
                        </div>
                      </div>
                   </div>
                </div>
                <Button type="submit" className="w-full h-auto min-h-14 whitespace-normal rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-2xl hover:scale-[1.01] transition-all">
                  {saving.profile ? <><Loader2 aria-hidden className="animate-spin" /> Menyimpan...</> : 'MUTAKHIRKAN SELURUH IDENTITAS DIGITAL'}
                </Button>
                </fieldset>
             </form>
           </TabsContent>
          )}

          {activeTab === 'resume' && (
            <TabsContent value="resume" className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
            {/* Hidden native file input specifically for PDF CV */}
            <input
              ref={cvFileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={handleCvUpload}
            />

            <Card className="rounded-[2.5rem] border border-border bg-card shadow-2xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1.5 sm:h-2 bg-gradient-to-r from-blue-500 via-primary to-purple-600" />
              <CardHeader className="p-6 sm:p-10 pb-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-2">
                      <FileText className="h-3.5 w-3.5" />
                      Pengaturan Dokumen CV · Homepage
                    </div>
                    <CardTitle className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                      Manajemen CV & Dokumen Resume
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                      Kelola tautan Google Drive / Cloud atau unggah berkas PDF untuk tombol &quot;Unduh CV&quot; di bagian Hero.
                    </CardDescription>
                  </div>
                  <Badge className={cn(
                    "h-8 px-4 font-black rounded-xl text-[10px] uppercase tracking-wider",
                    profile?.cvUrl ? "bg-primary/10 text-primary border-primary/20" : "bg-muted text-muted-foreground"
                  )}>
                    {profile?.cvUrl ? "CV Aktif Terhubung" : "Belum Ada CV"}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-6 sm:p-10 pt-4 space-y-8">
                {/* Active CV Card if CV exists */}
                {profile?.cvUrl && (
                  <div className="p-6 sm:p-8 rounded-3xl bg-muted/40 border border-border/60 space-y-6 relative overflow-hidden">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                      <div className="flex items-center gap-5 min-w-0 max-sm:w-full">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 shadow-md">
                          {profile.cvStoragePath ? <FileCheck className="h-8 w-8" /> : <LinkIcon className="h-8 w-8" />}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge className="bg-primary text-primary-foreground text-[9px] font-black uppercase px-2 py-0.5 rounded-md">
                              {profile.cvStoragePath
                                ? (isFirestoreCvPath(profile.cvStoragePath) ? "PDF Tersimpan" : "PDF Storage")
                                : "Tautan Cloud"}
                            </Badge>
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                              Aktif di Hero
                            </span>
                          </div>
                          <h4 className="font-black text-base sm:text-lg text-foreground truncate max-w-md" title={profile.cvFileName || 'Curriculum Vitae'}>
                            {profile.cvFileName || 'Curriculum_Vitae_Nara_Andra_Tyaga.pdf'}
                          </h4>
                          <p className="text-xs text-muted-foreground truncate max-w-md font-mono" title={profile.cvUrl}>
                            {profile.cvUrl}
                          </p>
                          {profile.cvUpdatedAt && (
                            <p className="text-[11px] text-muted-foreground">
                              Diperbarui: {new Date(profile.cvUpdatedAt).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                        <a
                          href={profile.cvUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 sm:flex-initial"
                        >
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full h-12 rounded-xl font-black uppercase text-[10px] tracking-wider gap-2 border-border/80 hover:bg-primary/10 hover:text-primary transition-all"
                          >
                            <ExternalLink className="h-4 w-4" />
                            <span>Buka Dokumen</span>
                          </Button>
                        </a>

                        {isSuper && (
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => requestDelete(
                              'Hapus berkas/tautan CV ini?',
                              `CV "${profile.cvFileName || 'Curriculum Vitae'}" akan dihapus dari sistem dan tombol Unduh CV di beranda dinonaktifkan.`,
                              handleDeleteCv
                            )}
                            disabled={isDeletingCv || isUploadingCv || isSavingCvLink}
                            className="h-12 px-4 rounded-xl text-destructive hover:bg-destructive/10 font-black uppercase text-[10px] tracking-wider gap-2"
                            title="Hapus berkas/tautan CV dari sistem"
                          >
                            {isDeletingCv ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                            <span className="sm:hidden">Hapus</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Method Selection Tabs (Link vs Upload) */}
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
                    <div>
                      <h4 className="text-sm sm:text-base font-black uppercase tracking-wider text-foreground">
                        Pilih Metode Pemasangan CV
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Gunakan tautan Google Drive / Cloud untuk proses instan tanpa kendala CORS.
                      </p>
                    </div>
                    <div className="flex bg-muted p-1 rounded-2xl border border-border/60 shrink-0 w-full sm:w-auto justify-center">
                      <Button
                        type="button"
                        variant={cvInputMode === 'link' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setCvInputMode('link')}
                        aria-pressed={cvInputMode === 'link'}
                        className="h-auto min-h-11 flex-1 gap-1.5 whitespace-normal rounded-xl px-2 text-xs font-bold sm:flex-initial sm:px-4"
                      >
                        <LinkIcon className="h-3.5 w-3.5" />
                        <span>Tautan / Link (Instan)</span>
                      </Button>
                      <Button
                        type="button"
                        variant={cvInputMode === 'upload' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setCvInputMode('upload')}
                        aria-pressed={cvInputMode === 'upload'}
                        className="h-auto min-h-11 flex-1 gap-1.5 whitespace-normal rounded-xl px-2 text-xs font-bold sm:flex-initial sm:px-4"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload File PDF</span>
                      </Button>
                    </div>
                  </div>

                  {/* Mode 1: Tautan / Link Langsung (Google Drive, Cloud, External URL) */}
                  {cvInputMode === 'link' ? (
                    <form onSubmit={handleSaveCvLink} className="space-y-6 p-6 sm:p-8 rounded-3xl bg-muted/20 border border-border/60 animate-in fade-in duration-300">
                      <div className="flex items-center gap-3 text-primary">
                        <Globe className="h-5 w-5" />
                        <h4 className="text-xs font-black uppercase tracking-widest text-foreground">
                          Pemasangan via Tautan Eksternal / Google Drive
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                            <span>URL Tautan CV / Resume (Wajib)</span>
                            <span className="text-[9px] text-primary font-normal">cth: link Google Drive, Dropbox, Notion, Direct PDF</span>
                          </label>
                          <Input
                            value={cvLinkDraft.values.url}
                            onChange={(e) => cvLinkDraft.setValues({ ...cvLinkDraft.values, url: e.target.value })}
                            placeholder="https://drive.google.com/file/d/1a2b3c4d5e.../view?usp=sharing"
                            className="h-14 rounded-2xl bg-background/80 border-border/80 px-6 font-mono text-xs"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">
                            Nama Dokumen Tampilan (Opsional)
                          </label>
                          <Input
                            value={cvLinkDraft.values.name}
                            onChange={(e) => cvLinkDraft.setValues({ ...cvLinkDraft.values, name: e.target.value })}
                            placeholder="Curriculum_Vitae_Nara_Andra_Tyaga.pdf"
                            className="h-14 rounded-2xl bg-background/80 border-border/80 px-6 text-xs"
                          />
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-2 text-xs text-muted-foreground">
                        <p className="font-bold text-foreground flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-primary" /> Tips Penggunaan Google Drive:
                        </p>
                        <ul className="list-disc list-inside space-y-1 pl-1 text-[11px] leading-relaxed">
                          <li>Unggah berkas CV Anda ke <strong>Google Drive</strong>.</li>
                          <li>Klik kanan file &gt; pilih <strong>Bagikan (Share)</strong> &gt; ubah Akses Umum menjadi <strong>&quot;Siapa saja yang memiliki link&quot; (Anyone with the link)</strong>.</li>
                          <li>Salin link tersebut dan tempelkan pada kolom URL di atas.</li>
                        </ul>
                      </div>

                      <Button
                        type="submit"
                        disabled={isSavingCvLink}
                        className="w-full h-auto min-h-14 whitespace-normal rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-xl hover:scale-[1.01] transition-all gap-2"
                      >
                        {isSavingCvLink ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Menyimpan Tautan CV...</span>
                          </>
                        ) : (
                          <>
                            <Check className="h-4 w-4" />
                            <span>Simpan Tautan CV ke Homepage</span>
                          </>
                        )}
                      </Button>
                    </form>
                  ) : (
                    /* Mode 2: Upload File PDF (Hybrid Firebase Storage / Firestore) */
                    <div className="space-y-6 animate-in fade-in duration-300">
                      <div
                        onClick={() => !isUploadingCv && cvFileInputRef.current?.click()}
                        onDragEnter={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (!isUploadingCv) setIsDraggingCv(true);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (!isUploadingCv && !isDraggingCv) setIsDraggingCv(true);
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
                          setIsDraggingCv(false);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setIsDraggingCv(false);
                          if (isUploadingCv) return;
                          const droppedFile = e.dataTransfer?.files?.[0];
                          if (droppedFile) {
                            void processCvFile(droppedFile);
                          }
                        }}
                        className={cn(
                          "p-8 sm:p-14 rounded-3xl border-2 border-dashed border-border/70 hover:border-primary/60 bg-muted/20 hover:bg-muted/30 transition-all text-center cursor-pointer space-y-4 group",
                          isDraggingCv && "border-primary bg-primary/5",
                          isUploadingCv && "pointer-events-none opacity-60"
                        )}
                      >
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 group-hover:bg-primary/20 text-primary flex items-center justify-center mx-auto transition-colors shadow-inner">
                          {isUploadingCv ? (
                            <Loader2 className="h-8 w-8 animate-spin" />
                          ) : (
                            <FileUp className="h-8 w-8 group-hover:scale-110 transition-transform" />
                          )}
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-black text-base uppercase tracking-wider text-foreground">
                            {isUploadingCv
                              ? "Sedang Mengunggah & Menyimpan CV..."
                              : isDraggingCv
                                ? "Lepaskan Berkas PDF di Sini"
                                : "Klik atau Seret Berkas PDF ke Sini"}
                          </h4>
                          <p className="text-xs text-muted-foreground max-w-md mx-auto">
                            Format yang didukung: <strong>.PDF saja</strong> (Ukuran maksimal 5MB).
                          </p>
                        </div>
                        <Button
                          type="button"
                          disabled={isUploadingCv}
                          className="h-12 px-6 rounded-xl font-black uppercase text-[10px] tracking-wider gap-2 bg-primary text-primary-foreground shadow-lg pointer-events-none"
                        >
                          <Upload className="h-4 w-4" />
                          <span>Pilih Berkas PDF</span>
                        </Button>
                      </div>

                      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-foreground space-y-1">
                        <p className="font-bold flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" /> Catatan Penyimpanan Otomatis (Hybrid):
                        </p>
                        <p className="text-[11px] leading-relaxed">
                          Unggahan PDF otomatis memakai <strong>Firebase Storage</strong> jika bucket aktif, atau beralih ke penyimpanan <strong>Firestore aman (<code>/api/cv</code>)</strong> tanpa kendala CORS. Anda juga tetap dapat menggunakan tab <strong>&quot;Tautan / Link (Instan)&quot;</strong> untuk URL eksternal seperti Google Drive.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Guidelines & Technical Info */}
                <div className="grid sm:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-muted/20 border border-border/40 space-y-1.5">
                    <div className="flex items-center gap-2 text-primary font-black text-xs uppercase tracking-wider">
                      <CheckCircle2 className="h-4 w-4" /> Fleksibel 2 Metode
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Mendukung tautan Google Drive / Cloud publik atau upload langsung berkas PDF ke Firebase Storage.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-muted/20 border border-border/40 space-y-1.5">
                    <div className="flex items-center gap-2 text-primary font-black text-xs uppercase tracking-wider">
                      <Zap className="h-4 w-4" /> Sync Instan (ISR)
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Tombol &quot;Unduh CV&quot; di Hero halaman utama langsung aktif seketika setelah disimpan tanpa delay.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-muted/20 border border-border/40 space-y-1.5">
                    <div className="flex items-center gap-2 text-primary font-black text-xs uppercase tracking-wider">
                      <ShieldCheck className="h-4 w-4" /> Aman &amp; Otomatis
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Tombol di homepage disembunyikan otomatis jika CV kosong, dan terbuka rapi di tab baru untuk link web.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Kartu Pengaturan Resume Web Interaktif & Format ATS */}
            <Card className="rounded-[2.5rem] border border-border bg-card shadow-2xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1.5 sm:h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />
              <CardHeader className="p-6 sm:p-10 pb-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-2">
                      <Sparkles className="h-3.5 w-3.5" />
                      Halaman Publik /resume
                    </div>
                    <CardTitle className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                      Pengaturan Web Resume & Standar ATS
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                      Kustomisasi informasi formal khusus cetak ATS (Applicant Tracking System) tanpa mengubah tampilan santai homepage.
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => window.open('/resume', '_blank')}
                    className="rounded-xl font-black text-xs uppercase gap-2 h-auto min-h-11 whitespace-normal px-5 border-border/80 hover:bg-primary/10 hover:text-primary transition-all"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Pratinjau /resume ↗</span>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="p-6 sm:p-10 pt-4 space-y-6">
                <form onSubmit={e => handleProfileSubmit(e, 'resume')}>
                  <fieldset disabled={saving.resume} className="min-w-0 space-y-6">
                  {/* Judul Formal Resume */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        Judul Profesi Resume (ID)
                      </label>
                      <Input
                        value={profileFormData.resumeTitleId || ''}
                        onChange={(e) => setProfileFormData({ ...profileFormData, resumeTitleId: e.target.value })}
                        placeholder="Cth: Frontend Developer & Fullstack Engineer"
                        className="h-12 rounded-xl bg-muted/30 border-none px-4 text-xs font-semibold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        Judul Profesi Resume (EN)
                      </label>
                      <Input
                        value={profileFormData.resumeTitleEn || ''}
                        onChange={(e) => setProfileFormData({ ...profileFormData, resumeTitleEn: e.target.value })}
                        placeholder="E.g.: Frontend Developer & Fullstack Engineer"
                        className="h-12 rounded-xl bg-muted/30 border-none px-4 text-xs font-semibold"
                      />
                    </div>
                  </div>

                  {/* Ringkasan Profesional Formal */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        Ringkasan Profesional Formal (ID)
                      </label>
                      <Textarea
                        rows={3}
                        value={profileFormData.resumeSummaryId || ''}
                        onChange={(e) => setProfileFormData({ ...profileFormData, resumeSummaryId: e.target.value })}
                        placeholder="Software engineer berorientasi performa tinggi dengan keahlian Next.js, TypeScript, dan Firebase..."
                        className="rounded-2xl bg-muted/30 border-none p-4 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        Ringkasan Profesional Formal (EN)
                      </label>
                      <Textarea
                        rows={3}
                        value={profileFormData.resumeSummaryEn || ''}
                        onChange={(e) => setProfileFormData({ ...profileFormData, resumeSummaryEn: e.target.value })}
                        placeholder="High-performance software engineer with expertise in Next.js, TypeScript, and modern web architectures..."
                        className="rounded-2xl bg-muted/30 border-none p-4 text-xs"
                      />
                    </div>
                  </div>

                  {/* Kontak Resmi Lamaran Kerja */}
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        Email Khusus Lamaran
                      </label>
                      <Input
                        value={profileFormData.resumeEmail || ''}
                        onChange={(e) => setProfileFormData({ ...profileFormData, resumeEmail: e.target.value })}
                        placeholder="naraandratyaga@gmail.com"
                        className="h-12 rounded-xl bg-muted/30 border-none px-4 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        Nomor WhatsApp / HP Resmi
                      </label>
                      <Input
                        value={profileFormData.resumePhone || ''}
                        onChange={(e) => setProfileFormData({ ...profileFormData, resumePhone: e.target.value })}
                        placeholder="+62 856-9299-4469"
                        className="h-12 rounded-xl bg-muted/30 border-none px-4 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        Lokasi Domisili (ID / EN)
                      </label>
                      <Input
                        value={profileFormData.resumeLocationId || profileFormData.resumeLocationEn || ''}
                        onChange={(e) => setProfileFormData({ ...profileFormData, resumeLocationId: e.target.value, resumeLocationEn: e.target.value })}
                        placeholder="Bogor, Jawa Barat, Indonesia"
                        className="h-12 rounded-xl bg-muted/30 border-none px-4 text-xs"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-auto min-h-12 whitespace-normal rounded-xl font-black uppercase text-xs tracking-wider shadow-lg"
                  >
                    {saving.resume ? 'Menyimpan...' : 'Simpan Kustomisasi Resume ATS'}
                  </Button>
                  </fieldset>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          )}
          
          {activeTab === 'content' && (
            <TabsContent value="content" className="animate-in fade-in slide-in-from-bottom-8 duration-500">
            <form onSubmit={handleContentSubmit} className="max-w-4xl mx-auto">
              <fieldset disabled={saving.content} className="min-w-0 space-y-12">
              <Card className="rounded-[2.5rem] shadow-none border-none bg-transparent">
                <CardHeader className="p-0 pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <CardTitle className="font-black text-3xl uppercase tracking-normal">Manajemen Konten Halaman</CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">Sunting teks judul &amp; narasi seluruh bagian situs.</CardDescription>
                  </div>
                  <AiButton work="translate" current={aiWork.content} onClick={() => handleAITranslate('content', contentDraft)} />
                </CardHeader>
                <CardContent className="p-0 space-y-10">
                  <div className="space-y-6">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                      <Briefcase className="h-6 w-6 text-primary" /> Bagian Portofolio (Proyek)
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Portofolio (ID)</label>
                        <Input value={contentFormData.portfolioTitleId} onChange={e => setContentFormData({...contentFormData, portfolioTitleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Portofolio (EN)</label>
                        <Input value={contentFormData.portfolioTitleEn} onChange={e => setContentFormData({...contentFormData, portfolioTitleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Portofolio (ID)</label>
                        <Textarea value={contentFormData.portfolioSubtitleId} onChange={e => setContentFormData({...contentFormData, portfolioSubtitleId: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Portofolio (EN)</label>
                        <Textarea value={contentFormData.portfolioSubtitleEn} onChange={e => setContentFormData({...contentFormData, portfolioSubtitleEn: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                      <Award className="h-6 w-6 text-primary" /> Bagian Sertifikat &amp; Kredensial
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Sertifikat (ID)</label>
                        <Input value={contentFormData.certificatesTitleId} onChange={e => setContentFormData({...contentFormData, certificatesTitleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Sertifikat (EN)</label>
                        <Input value={contentFormData.certificatesTitleEn} onChange={e => setContentFormData({...contentFormData, certificatesTitleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Sertifikat (ID)</label>
                        <Textarea value={contentFormData.certificatesSubtitleId} onChange={e => setContentFormData({...contentFormData, certificatesSubtitleId: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Sertifikat (EN)</label>
                        <Textarea value={contentFormData.certificatesSubtitleEn} onChange={e => setContentFormData({...contentFormData, certificatesSubtitleEn: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                    </div>
                  </div>

                  {/* Bagian Tech Stack */}
                  <div className="space-y-6">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                      <Laptop className="h-6 w-6 text-primary" /> Bagian Tech Stack (Teknologi)
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Tech Stack (ID)</label>
                        <Input value={contentFormData.techStackTitleId} onChange={e => setContentFormData({...contentFormData, techStackTitleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Tech Stack (EN)</label>
                        <Input value={contentFormData.techStackTitleEn} onChange={e => setContentFormData({...contentFormData, techStackTitleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Tech Stack (ID)</label>
                        <Textarea value={contentFormData.techStackSubtitleId} onChange={e => setContentFormData({...contentFormData, techStackSubtitleId: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Tech Stack (EN)</label>
                        <Textarea value={contentFormData.techStackSubtitleEn} onChange={e => setContentFormData({...contentFormData, techStackSubtitleEn: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                    </div>
                  </div>

                  {/* Bagian Perjalanan / Riwayat */}
                  <div className="space-y-6">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                      <History className="h-6 w-6 text-primary" /> Bagian Perjalanan &amp; Riwayat (Timeline / Journey)
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Riwayat (ID)</label>
                        <Input value={contentFormData.timelineTitleId} onChange={e => setContentFormData({...contentFormData, timelineTitleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Riwayat (EN)</label>
                        <Input value={contentFormData.timelineTitleEn} onChange={e => setContentFormData({...contentFormData, timelineTitleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Riwayat (ID)</label>
                        <Textarea value={contentFormData.timelineSubtitleId} onChange={e => setContentFormData({...contentFormData, timelineSubtitleId: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Riwayat (EN)</label>
                        <Textarea value={contentFormData.timelineSubtitleEn} onChange={e => setContentFormData({...contentFormData, timelineSubtitleEn: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                    </div>
                  </div>

                  {/* Bagian Testimoni */}
                  <div className="space-y-6">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                      <MessageSquareQuote className="h-6 w-6 text-primary" /> Bagian Ulasan &amp; Testimoni (Testimonials)
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Testimoni (ID)</label>
                        <Input value={contentFormData.testimonialsTitleId} onChange={e => setContentFormData({...contentFormData, testimonialsTitleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Testimoni (EN)</label>
                        <Input value={contentFormData.testimonialsTitleEn} onChange={e => setContentFormData({...contentFormData, testimonialsTitleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Testimoni (ID)</label>
                        <Textarea value={contentFormData.testimonialsSubtitleId} onChange={e => setContentFormData({...contentFormData, testimonialsSubtitleId: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Testimoni (EN)</label>
                        <Textarea value={contentFormData.testimonialsSubtitleEn} onChange={e => setContentFormData({...contentFormData, testimonialsSubtitleEn: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                    </div>
                  </div>

                  {/* Bagian Kontak */}
                  <div className="space-y-6">
                    <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                      <Mail className="h-6 w-6 text-primary" /> Bagian Kontak &amp; Terhubung (Contact)
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Kontak (ID)</label>
                        <Input value={contentFormData.contactTitleId} onChange={e => setContentFormData({...contentFormData, contactTitleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Judul Kontak (EN)</label>
                        <Input value={contentFormData.contactTitleEn} onChange={e => setContentFormData({...contentFormData, contactTitleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Kontak (ID)</label>
                        <Textarea value={contentFormData.contactSubtitleId} onChange={e => setContentFormData({...contentFormData, contactSubtitleId: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Subjudul Kontak (EN)</label>
                        <Textarea value={contentFormData.contactSubtitleEn} onChange={e => setContentFormData({...contentFormData, contactSubtitleEn: e.target.value})} className="h-24 rounded-2xl bg-muted/30 border-none p-6" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Button type="submit" className="w-full h-auto min-h-14 whitespace-normal rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-2xl hover:scale-[1.01] transition-all">
                {saving.content ? <><Loader2 aria-hidden className="animate-spin" /> Menyimpan...</> : 'SIMPAN PERUBAHAN KONTEN'}
              </Button>
              </fieldset>
            </form>
          </TabsContent>
          )}

          {activeTab === 'projects' && (
            <TabsContent value="projects" className="grid grid-cols-1 xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <FormPane section="projects" title="Formulir proyek" open={showsForm('projects')} onBack={() => leaveForm('projects')} className="min-w-0 xl:col-span-8">
               <Card className="rounded-[2.5rem] shadow-none border-none bg-transparent">
                <CardHeader className="p-0 pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <CardTitle className="font-black  text-3xl uppercase tracking-normal">{editingProjectId ? 'Ubah Data Proyek' : 'Deploy Proyek Baru'}</CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">Arsip Arsitektur Sistem & Rekayasa Kode</CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 md:shrink-0">
                    <AiButton work="reword" current={aiWork.projects} onClick={handleGenerateProjectDescription} />
                    <AiButton work="translate" current={aiWork.projects} onClick={() => handleAITranslate('projects', projectDraft)} />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {editingProjectId && (
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-primary/10 border border-primary/20 animate-in fade-in">
                      <div className="flex flex-wrap items-center gap-3 min-w-0">
                        <Badge className="bg-primary text-primary-foreground font-black uppercase text-[10px]">
                          Mode Ubah Proyek
                        </Badge>
                        <span className="min-w-0 break-words text-xs font-bold text-foreground">
                          Sedang menyunting: <span className="text-primary font-black">&quot;{projectForm.titleId || 'Tanpa Judul'}&quot;</span>
                        </span>
                      </div>
                      <Button type="button" variant="ghost" size="sm" onClick={() => leaveForm('projects')} className="h-11 text-xs font-black uppercase text-muted-foreground hover:text-foreground">
                        <X aria-hidden className="h-3.5 w-3.5 mr-1" /> Batalkan
                      </Button>
                    </div>
                  )}
                  <form onSubmit={handleProjectSubmit}>
                    <fieldset disabled={saving.projects} className="min-w-0 space-y-12">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[9px] font-black">ID</span>
                          Nama Proyek (Indonesia) *
                        </label>
                        <Input required value={projectForm.titleId} onChange={e => setProjectForm({...projectForm, titleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="Contoh: Portofolio Pribadi" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[9px] font-black">EN</span>
                          Project Name (English)
                        </label>
                        <Input value={projectForm.titleEn} onChange={e => setProjectForm({...projectForm, titleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="Example: Personal Portfolio Website" />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[9px] font-black">ID</span>
                          Ringkasan Singkat (Indonesia) (Tampil di Kartu Proyek)
                        </label>
                        <Textarea placeholder="Deskripsi ringkas 1-2 kalimat untuk kartu portofolio..." value={projectForm.shortDescriptionId} onChange={e => setProjectForm({...projectForm, shortDescriptionId: e.target.value})} className="h-28 rounded-2xl bg-muted/30 border-none p-5" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[9px] font-black">EN</span>
                          Short Summary (English) (Displayed on Project Cards)
                        </label>
                        <Textarea placeholder="Brief 1-2 sentence overview for portfolio cards..." value={projectForm.shortDescriptionEn} onChange={e => setProjectForm({...projectForm, shortDescriptionEn: e.target.value})} className="h-28 rounded-2xl bg-muted/30 border-none p-5" />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Ranah Sistem</label><Select value={projectForm.type} onValueChange={(val: any) => setProjectForm({...projectForm, type: val})}><SelectTrigger className="h-16 rounded-2xl bg-muted/30 border-none px-6"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="web">Platform Web</SelectItem><SelectItem value="ui">Arsitektur UI/UX</SelectItem><SelectItem value="backend">Layanan Backend</SelectItem></SelectContent></Select></div>
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Metrik Dampak</label><Input placeholder="Cth: +30% Efisiensi" value={projectForm.impactStats} onChange={e => setProjectForm({...projectForm, impactStats: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Stack Teknis (Koma)</label><Input placeholder="Next.js, Tailwind, Firebase" value={projectForm.technologies} onChange={e => setProjectForm({...projectForm, technologies: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2"><AlertCircle className="h-3 w-3" /> Tantangan Utama (ID)</label><Textarea placeholder="Tantangan teknis atau bisnis..." value={projectForm.problemId} onChange={e => setProjectForm({...projectForm, problemId: e.target.value})} className="h-36 rounded-[2rem] bg-muted/30 border-none p-6" /></div>
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2"><AlertCircle className="h-3 w-3" /> Key Challenges (EN)</label><Textarea placeholder="Key technical challenges in English..." value={projectForm.problemEn} onChange={e => setProjectForm({...projectForm, problemEn: e.target.value})} className="h-36 rounded-[2rem] bg-muted/30 border-none p-6" /></div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-3 w-3" /> Solusi Strategis (ID)</label><Textarea placeholder="Solusi dan fitur utama..." value={projectForm.solutionId} onChange={e => setProjectForm({...projectForm, solutionId: e.target.value})} className="h-36 rounded-[2rem] bg-muted/30 border-none p-6" /></div>
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-3 w-3" /> Strategic Solution (EN)</label><Textarea placeholder="Technical solution and features in English..." value={projectForm.solutionEn} onChange={e => setProjectForm({...projectForm, solutionEn: e.target.value})} className="h-36 rounded-[2rem] bg-muted/30 border-none p-6" /></div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                       <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">URL Live Protocol (Demo)</label><Input value={projectForm.demoUrl} onChange={e => setProjectForm({...projectForm, demoUrl: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                       <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">GitHub Repo URL</label><Input placeholder="https://github.com/andratyg/..." value={projectForm.githubUrl} onChange={e => setProjectForm({...projectForm, githubUrl: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                       <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Visual Utama (Cover)</label><Input value={projectForm.imageUrl} onChange={e => setProjectForm({...projectForm, imageUrl: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                    </div>
                    <div className="flex flex-wrap gap-4">
                      <Button type="submit" className="flex-1 h-auto min-h-14 whitespace-normal rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-xl">
                        {saving.projects ? (
                          <>
                            <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                            {editingProjectId ? 'MENYIMPAN PERUBAHAN...' : 'MEMUBLIKASIKAN...'}
                          </>
                        ) : (
                          editingProjectId ? 'SIMPAN PERUBAHAN PROYEK' : 'PUBLIKASIKAN PROYEK'
                        )}
                      </Button>
                      {editingProjectId && <Button type="button" variant="outline" onClick={() => leaveForm('projects')} className="h-14 rounded-2xl font-black uppercase"><X aria-hidden className="h-4 w-4" /> BATALKAN</Button>}
                    </div>
                    </fieldset>
                  </form>
                </CardContent>
              </Card>
            </FormPane>
            <ListPane formOpen={showsForm('projects')} addLabel="Tambah proyek" onAdd={() => openForm('projects')} className="xl:col-span-4">
               <h3 className="font-black text-[11px] uppercase tracking-[0.4em] px-4 text-primary">REPOSITORI AKTIF ({projects.length})</h3>
               {projects.length === 0 && <p className="px-4 text-sm text-muted-foreground">Belum ada proyek.</p>}
               <div className="grid grid-cols-1 gap-4">
                  {projects.map(p => (
                    <ListRow
                      key={p.id}
                      picture={p.imageUrl
                        ? <img src={p.imageUrl} className="w-full h-full object-cover" alt="" loading="lazy" decoding="async" />
                        : <Laptop aria-hidden className="h-6 w-6 text-muted-foreground/30" />}
                      title={p.demoUrl?.startsWith('http') ? (
                        // The link covers the whole text block of the row, so a thumb can hit it.
                        <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className="transition-colors after:absolute after:-inset-y-2 after:inset-x-0 hover:text-primary hover:underline">
                          {p.titleId}{'\u00a0'}<ExternalLink aria-hidden className="inline h-3 w-3 text-muted-foreground" /><span className="sr-only">(buka demo)</span>
                        </a>
                      ) : p.titleId}
                      meta={p.type}
                      actions={<>
                        <RowAction icon={Star} label={`Jadikan ${p.titleId} proyek unggulan`} aria-pressed={Boolean(p.featured)} onClick={() => setFeaturedProject(p.id)} className={p.featured ? 'text-primary [&_svg]:fill-current' : 'text-muted-foreground'} />
                        <RowAction icon={Edit3} label={`Ubah proyek ${p.titleId}`} onClick={() => startEditProject(p)} className="text-primary" />
                        {isSuper && <RowAction icon={Trash2} label={`Hapus proyek ${p.titleId}`} onClick={() => deleteItem('projects', p.id, 'Hapus proyek ini?', `Proyek "${p.titleId}" akan dihapus permanen.`, () => deleteProject(p.id))} className="text-destructive" />}
                      </>}
                    />
                  ))}
               </div>
            </ListPane>
          </TabsContent>
          )}

          {activeTab === 'certificates' && (
            <TabsContent value="certificates" className="grid grid-cols-1 xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <FormPane section="certificates" title="Formulir sertifikat" open={showsForm('certificates')} onBack={() => leaveForm('certificates')} className="min-w-0 xl:col-span-8">
               <Card className="rounded-[2.5rem] shadow-none border-none bg-transparent">
                <CardHeader className="p-0 pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <CardTitle className="font-black  text-3xl uppercase tracking-normal">{editingCertId ? 'Mutakhirkan Kredensial' : 'Daftarkan Kredensial'}</CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">Validasi Validitas & Akreditasi Industri</CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 md:shrink-0">
                    <AiButton work="reword" current={aiWork.certificates} onClick={handleGenerateCertDescription} />
                    <AiButton work="translate" current={aiWork.certificates} onClick={() => handleAITranslate('certificates', certDraft)} />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <form onSubmit={handleCertSubmit}>
                    <fieldset disabled={saving.certificates} className="min-w-0 space-y-12">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Judul Sertifikat (ID)</label><Input required value={certForm.titleId} onChange={e => setCertForm({...certForm, titleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Judul Sertifikat (EN)</label><Input value={certForm.titleEn} onChange={e => setCertForm({...certForm, titleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Lembaga Penerbit</label><Input value={certForm.issuer} onChange={e => setCertForm({...certForm, issuer: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Tahun Rilis</label><Input value={certForm.year} onChange={e => setCertForm({...certForm, year: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Masa Berlaku</label><Input placeholder="Cth: Seumur Hidup" value={certForm.validUntil} onChange={e => setCertForm({...certForm, validUntil: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                    </div>
                    <div className="grid grid-cols-1 gap-8">
                        <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">URL Verifikasi</label><Input value={certForm.credentialUrl} onChange={e => setCertForm({...certForm, credentialUrl: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Narasi Validasi (ID)</label><Textarea placeholder="Uraian kompetensi dan materi sertifikasi..." value={certForm.fullDescriptionId} onChange={e => setCertForm({...certForm, fullDescriptionId: e.target.value})} className="h-40 rounded-[2rem] bg-muted/30 border-none p-6" /></div>
                      <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Validation Narrative (EN)</label><Textarea placeholder="Certification competencies and syllabus in English..." value={certForm.fullDescriptionEn} onChange={e => setCertForm({...certForm, fullDescriptionEn: e.target.value})} className="h-40 rounded-[2rem] bg-muted/30 border-none p-6" /></div>
                    </div>
                    <div className="space-y-3"><label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">URL Gambar Sertifikat</label><Input value={certForm.imageUrl || ''} onChange={e => setCertForm({...certForm, imageUrl: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="https://example.com/sertifikat.jpg" /></div>
                    <div className="flex flex-wrap gap-4">
                      <Button type="submit" className="flex-1 h-auto min-h-14 whitespace-normal rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-xl">
                        {saving.certificates ? (
                          <>
                            <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                            {editingCertId ? 'MENYIMPAN PERUBAHAN...' : 'MENYIMPAN...'}
                          </>
                        ) : (
                          editingCertId ? 'SIMPAN PERUBAHAN KREDENSIAL' : 'SIMPAN KREDENSIAL'
                        )}
                      </Button>
                      {editingCertId && <Button type="button" variant="outline" onClick={() => leaveForm('certificates')} className="h-14 rounded-2xl font-black uppercase"><X aria-hidden className="h-4 w-4" /> BATAL</Button>}
                    </div>
                    </fieldset>
                  </form>
                </CardContent>
              </Card>
            </FormPane>
            <ListPane formOpen={showsForm('certificates')} addLabel="Tambah sertifikat" onAdd={() => openForm('certificates')} className="xl:col-span-4">
               <h3 className="font-black text-[11px] uppercase tracking-[0.4em] px-4 text-primary">PUSAT KREDENSIAL ({certificates.length})</h3>
               {certificates.length === 0 && <p className="px-4 text-sm text-muted-foreground">Belum ada sertifikat.</p>}
               <div className="grid grid-cols-1 gap-4">
                  {certificates.map(c => (
                    <ListRow
                      key={c.id}
                      picture={c.imageUrl && !c.imageUrl.includes('application/pdf')
                        ? <img src={c.imageUrl} className="w-full h-full object-cover" alt="" loading="lazy" decoding="async" />
                        : <FileText aria-hidden className="h-6 w-6 text-primary" />}
                      title={c.titleId}
                      meta={c.issuer}
                      actions={<>
                        <RowAction icon={Edit3} label={`Ubah sertifikat ${c.titleId}`} onClick={() => startEditCert(c)} className="text-primary" />
                        {isSuper && <RowAction icon={Trash2} label={`Hapus sertifikat ${c.titleId}`} onClick={() => deleteItem('certificates', c.id, 'Hapus sertifikat ini?', `Sertifikat "${c.titleId}" akan dihapus permanen.`, () => deleteCertificate(c.id))} className="text-destructive" />}
                      </>}
                    />
                  ))}
               </div>
            </ListPane>
          </TabsContent>
          )}

          {activeTab === 'journey' && (
            <TabsContent value="journey" className="grid grid-cols-1 xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <FormPane section="journey" title="Formulir riwayat" open={showsForm('journey')} onBack={() => leaveForm('journey')} className="min-w-0 xl:col-span-8">
               <Card className="rounded-[2.5rem] shadow-none border-none bg-transparent">
                <CardHeader className="p-0 pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <CardTitle className="font-black  text-3xl uppercase tracking-normal">{editingJourneyId ? 'Ubah Milestone' : 'Catat Milestone Karir'}</CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">Log Kronologis Riwayat Profesional & Akademik</CardDescription>
                  </div>
                  <AiButton work="translate" current={aiWork.journey} onClick={() => handleAITranslate('journey', journeyDraft)} />
                </CardHeader>
                <CardContent className="p-0">
                  <form onSubmit={handleJourneySubmit}>
                    <fieldset disabled={saving.journey} className="min-w-0 space-y-12">
                    <div className="grid md:grid-cols-3 gap-8">
                      <div className="space-y-3"><label htmlFor="journey-year" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Periode Waktu</label><Input id="journey-year" required placeholder="Cth: 2023 - Sekarang" value={journeyForm.year} onChange={e => setJourneyForm({...journeyForm, year: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                      <div className="space-y-3"><label htmlFor="journey-company" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Entitas Organisasi</label><Input id="journey-company" required value={journeyForm.company} onChange={e => setJourneyForm({...journeyForm, company: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                      <div className="space-y-3"><label htmlFor="journey-type" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Tipe (opsional)</label><Input id="journey-type" placeholder="Cth: Sekolah, Magang, Kerja, Organisasi" value={journeyForm.type} onChange={e => setJourneyForm({...journeyForm, type: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                    </div>
                    <div className="space-y-3">
                      <label htmlFor="journey-image-url" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Foto / Logo Sekolah atau Perusahaan (opsional)</label>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Input id="journey-image-url" placeholder="https://... atau unggah file" value={journeyForm.imageUrl} onChange={e => { setJourneyImgError(false); setJourneyForm({...journeyForm, imageUrl: e.target.value}); }} className="h-16 rounded-2xl border-none bg-muted/30 px-6 sm:flex-1" />
                        <input
                          ref={journeyFileInputRef}
                          id="journey-image-file"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                          className="hidden"
                          onChange={handleJourneyImageUpload}
                        />
                        <Button type="button" variant="outline" onClick={() => journeyFileInputRef.current?.click()} className="h-16 rounded-2xl px-6 font-black uppercase text-xs shrink-0">
                          {isShrinkingPicture ? <><Loader2 aria-hidden className="h-4 w-4 animate-spin" /> Mengecilkan...</> : <><Upload aria-hidden className="h-4 w-4" /> Unggah Foto</>}
                        </Button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Format PNG, JPG, WebP, AVIF, atau GIF. Gambar besar dikecilkan otomatis supaya situs tetap cepat dibuka.</p>
                      {journeyForm.imageUrl && (
                        <div className="flex items-center gap-4 pt-2">
                          <div className="h-14 w-14 rounded-xl border border-border bg-muted/30 overflow-hidden flex items-center justify-center shrink-0">
                            {journeyImgError || !safeExperienceImageUrl(journeyForm.imageUrl) ? (
                              <ImageIcon className="h-5 w-5 text-muted-foreground" />
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={safeExperienceImageUrl(journeyForm.imageUrl)}
                                alt="Pratinjau foto entitas"
                                className="h-full w-full object-cover"
                                onError={() => setJourneyImgError(true)}
                              />
                            )}
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => { setJourneyImgError(false); setJourneyForm({...journeyForm, imageUrl: ''}); }}
                            className="h-11 text-destructive hover:text-destructive rounded-xl font-bold text-xs"
                          >
                            <X aria-hidden className="h-4 w-4 mr-1" /> Hapus foto
                          </Button>
                        </div>
                      )}
                    </div>
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3"><label htmlFor="journey-title-id" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Posisi / Jabatan (ID)</label><Input id="journey-title-id" required value={journeyForm.titleId} onChange={e => setJourneyForm({...journeyForm, titleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                      <div className="space-y-3"><label htmlFor="journey-title-en" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Posisi / Jabatan (EN)</label><Input id="journey-title-en" value={journeyForm.titleEn} onChange={e => setJourneyForm({...journeyForm, titleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3"><label htmlFor="journey-desc-id" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Uraian Tanggung Jawab (ID)</label><Textarea id="journey-desc-id" placeholder="Uraian peran dan tanggung jawab..." value={journeyForm.descriptionId} onChange={e => setJourneyForm({...journeyForm, descriptionId: e.target.value})} className="h-32 rounded-[2rem] bg-muted/30 border-none p-6" /></div>
                      <div className="space-y-3"><label htmlFor="journey-desc-en" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Role & Responsibilities (EN)</label><Textarea id="journey-desc-en" placeholder="Key responsibilities and achievements in English..." value={journeyForm.descriptionEn} onChange={e => setJourneyForm({...journeyForm, descriptionEn: e.target.value})} className="h-32 rounded-[2rem] bg-muted/30 border-none p-6" /></div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3"><label htmlFor="journey-activities-id" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Yang Dikerjakan / Pengalaman (ID)</label><Textarea id="journey-activities-id" placeholder="Satu poin per baris..." value={journeyForm.activitiesId} onChange={e => setJourneyForm({...journeyForm, activitiesId: e.target.value})} className="h-36 rounded-[2rem] bg-muted/30 border-none p-6" /></div>
                      <div className="space-y-3"><label htmlFor="journey-activities-en" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Activities & Highlights (EN)</label><Textarea id="journey-activities-en" placeholder="One bullet per line..." value={journeyForm.activitiesEn} onChange={e => setJourneyForm({...journeyForm, activitiesEn: e.target.value})} className="h-36 rounded-[2rem] bg-muted/30 border-none p-6" /></div>
                    </div>
                    <div className="flex flex-wrap gap-4">
                      <Button type="submit" className="flex-1 h-auto min-h-14 whitespace-normal rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-xl">
                        {saving.journey && !isShrinkingPicture ? (
                          <>
                            <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                            {editingJourneyId ? 'MENYIMPAN PERUBAHAN...' : 'MENYIMPAN...'}
                          </>
                        ) : (
                          editingJourneyId ? 'SIMPAN PERUBAHAN JALUR KARIR' : 'CATAT MILESTONE'
                        )}
                      </Button>
                      {editingJourneyId && <Button type="button" variant="outline" onClick={() => leaveForm('journey')} className="h-14 rounded-2xl font-black uppercase"><X aria-hidden className="h-4 w-4" /> BATAL</Button>}
                    </div>
                    </fieldset>
                  </form>
                </CardContent>
              </Card>
            </FormPane>
            <ListPane formOpen={showsForm('journey')} addLabel="Tambah riwayat" onAdd={() => openForm('journey')} className="xl:col-span-4">
               <h3 className="font-black text-[11px] uppercase tracking-[0.4em] px-4 text-primary">KRONOLOGI ({experiences.length})</h3>
               {experiences.length === 0 && <p className="px-4 text-sm text-muted-foreground">Belum ada riwayat.</p>}
               <div className="grid grid-cols-1 gap-4">
                  {[...experiences].sort((a,b) => b.year.localeCompare(a.year)).map(exp => (
                    <ListRow
                      key={exp.id}
                      picture={exp.imageUrl
                        ? <ExperienceThumb exp={exp} className="h-full w-full rounded-xl border border-border" />
                        : <History aria-hidden className="h-6 w-6" />}
                      title={exp.titleId}
                      meta={`${exp.year} @ ${exp.company}`}
                      actions={<>
                        <RowAction icon={Edit3} label={`Ubah riwayat ${exp.titleId}`} onClick={() => startEditJourney(exp)} className="text-primary" />
                        {isSuper && <RowAction icon={Trash2} label={`Hapus riwayat ${exp.titleId}`} onClick={() => deleteItem('journey', exp.id, 'Hapus riwayat ini?', `Riwayat "${exp.titleId}" (${exp.year}) akan dihapus permanen.`, () => deleteExperience(exp.id))} className="text-destructive" />}
                      </>}
                    />
                  ))}
               </div>
            </ListPane>
          </TabsContent>
          )}

          {activeTab === 'guestbook' && (
            <TabsContent value="guestbook" className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
              <div className="flex flex-wrap items-center justify-between gap-4 px-2 sm:px-6">
                <div className="min-w-0">
                  <h3 className="text-2xl sm:text-3xl font-black tracking-normal uppercase break-words">Moderasi Buku Tamu</h3>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">Baca Langsung dari Firestore (Termasuk Catatan Tersembunyi)</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge className="bg-primary/10 text-primary border-primary/20 h-8 px-4 font-black rounded-xl whitespace-nowrap">{adminGuestbookEntries.length} Catatan</Badge>
                  <Button variant="outline" onClick={fetchAdminGuestbook} disabled={isLoadingGuestbook} className="h-11 rounded-xl text-xs font-bold">
                    {isLoadingGuestbook ? <><Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> Memuat...</> : 'Muat Ulang'}
                  </Button>
                </div>
              </div>

              {guestbookError ? (
                <Card className="rounded-[2rem] border border-destructive/30 bg-card/60 p-10 text-center space-y-4">
                  <AlertCircle className="h-10 w-10 text-destructive mx-auto" />
                  <p className="text-sm font-bold text-foreground">{guestbookError}</p>
                  <Button variant="outline" onClick={fetchAdminGuestbook} className="rounded-xl text-xs font-black uppercase">Coba Lagi</Button>
                </Card>
              ) : isLoadingGuestbook && adminGuestbookEntries.length === 0 ? (
                <div className="flex items-center justify-center py-24">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : adminGuestbookEntries.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 space-y-4 text-muted-foreground">
                  <BookOpen aria-hidden className="h-16 w-16 opacity-40" />
                  <p className="text-xs font-black uppercase tracking-widest">Belum ada catatan di buku tamu.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {adminGuestbookEntries.map((entry) => {
                    const isVisible = entry.isApproved !== false;
                    return (
                      <Card key={entry.id} className="rounded-[2rem] border border-border/50 bg-card/60 shadow-lg">
                        <CardContent className="p-6 space-y-4">
                          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                            <div className="space-y-1 min-w-0 max-w-full">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="min-w-0 break-words font-black text-base">{entry.name}</h4>
                                <Badge variant={isVisible ? 'default' : 'secondary'} className="text-[10px] font-black uppercase">
                                  {isVisible ? 'Tayang' : 'Disembunyikan'}
                                </Badge>
                                {entry.senderTheme && (
                                  <Badge variant="outline" className="text-[10px] font-bold">{entry.senderTheme}</Badge>
                                )}
                                <Badge variant="outline" className="text-[10px] font-bold">{entry.claps ?? 0} clap</Badge>
                              </div>
                              {entry.createdAt && (
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                  {new Date(entry.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                              <Button
                                variant="outline"
                                disabled={togglingGuestbookId === entry.id}
                                onClick={() => handleToggleGuestbookApproval(entry)}
                                className="h-11 rounded-xl text-xs font-bold"
                              >
                                {togglingGuestbookId === entry.id ? (
                                  <><Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> Menyimpan...</>
                                ) : isVisible ? (
                                  'Sembunyikan'
                                ) : (
                                  'Tampilkan'
                                )}
                              </Button>
                              <RowAction icon={Trash2} label={`Hapus catatan dari ${entry.name}`} onClick={() => handleDeleteGuestbook(entry.id, entry.name)} className="text-destructive hover:bg-destructive/10" />
                            </div>
                          </div>
                          <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap break-words rounded-2xl bg-muted/40 p-4 border border-border/40">
                            {entry.message}
                          </p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          )}

          {activeTab === 'messages' && (
            <TabsContent value="messages" className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
             <div className="flex flex-wrap items-center justify-between gap-4 px-2 sm:px-6">
                <div className="min-w-0">
                  <h3 className="text-2xl sm:text-3xl font-black tracking-normal uppercase break-words">Inbound Messages</h3>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">Log Transmisi Pesan Pengunjung</p>
                </div>
                <Badge className="bg-primary/10 text-primary border-primary/20 h-8 px-4 font-black rounded-xl whitespace-nowrap">{messages.length} pesan</Badge>
             </div>
             
             {messages.length === 0 ? (
               <div className="flex flex-col items-center justify-center py-32 space-y-4 text-muted-foreground">
                  <Mail aria-hidden className="h-16 w-16 opacity-40" />
                  <p className="text-xs font-black uppercase tracking-widest">Belum ada transmisi pesan masuk</p>
               </div>
             ) : (
               <div className="grid grid-cols-1 gap-6">
                 {[...messages].sort((a,b) => (new Date(b.createdAt || 0).getTime()) - (new Date(a.createdAt || 0).getTime())).map(msg => (
                    <Card key={msg.id} className="rounded-[2rem] border-none bg-card/50 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all group overflow-hidden">
                       <CardContent className="p-8">
                          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                             <div className="flex min-w-0 max-w-full gap-4 items-center">
                                <div className="w-14 h-14 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                   <User className="h-7 w-7" />
                                </div>
                                <div className="min-w-0">
                                   <h4 className="break-words font-black text-lg">{msg.name}</h4>
                                   <p className="break-words text-xs font-bold text-primary tracking-widest uppercase">{msg.email}</p>
                                </div>
                             </div>
                             <div className="flex flex-wrap items-center gap-4">
                                <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest bg-muted px-3 py-1.5 rounded-lg">
                                   {new Date(msg.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                </span>
                                {isSuper && (
                                   <RowAction icon={Trash2} label={`Hapus pesan dari ${msg.name}`} onClick={() => requestDelete('Hapus pesan ini?', `Pesan dari "${msg.name}" akan dihapus permanen.`, () => deleteMessage(msg.id))} className="text-destructive hover:bg-destructive/10" />
                                )}
                             </div>
                          </div>
                          <div className="mt-8 p-6 rounded-2xl bg-muted/30 border border-border/50">
                             <p className="text-sm leading-relaxed text-foreground font-medium whitespace-pre-wrap">{msg.message}</p>
                          </div>
                       </CardContent>
                    </Card>
                 ))}
               </div>
             )}
          </TabsContent>
          )}

          {activeTab === 'techstack' && (
            <TabsContent value="techstack" className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500">
             <Card className="rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-10 bg-card border-none shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 sm:h-2 bg-gradient-to-r from-teal-400 to-cyan-500" />
                <CardHeader className={cn('px-0 pt-0', showsForm('techstack') && 'max-xl:hidden')}>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <CardTitle className="text-2xl sm:text-3xl font-black uppercase tracking-tight">Katalog Teknologi</CardTitle>
                      <CardDescription className="mt-1">Manajemen skill dan teknologi yang dikuasai.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      <Badge className="h-8 px-4 rounded-full text-xs font-black bg-primary/10 text-primary border-primary/20">
                        {techSkills.length} skill
                      </Badge>
                      {techSkills.length > 0 && (
                        <Button type="button" variant="outline" onClick={askForDefaultSkills} className="h-11 rounded-xl border-primary/30 px-4 text-xs font-bold text-primary hover:bg-primary/10">
                          Muat 12 Skill Bawaan
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-0 pt-6 flex flex-col gap-10">
                   {/* ── Add/Edit Form ── */}
                   <FormPane section="techstack" title="Formulir skill" open={showsForm('techstack')} onBack={() => leaveForm('techstack')}>
                   <form onSubmit={handleTechSkillSubmit}>
                      <fieldset disabled={saving.techstack} className="min-w-0 space-y-6 p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-muted/30 border border-border/50">
                      <div className="flex min-h-11 items-center justify-between">
                        <h3 className="text-xs sm:text-sm font-black uppercase tracking-widest flex items-center gap-2">
                           <Terminal aria-hidden className="h-4 w-4 text-primary" /> {editingTechSkillId ? 'Edit Skill' : 'Tambah Skill Baru'}
                        </h3>
                        {editingTechSkillId && (
                          <Button type="button" variant="ghost" onClick={() => leaveForm('techstack')} className="h-11 rounded-xl text-xs font-bold">
                            <X aria-hidden /> Batal
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Nama Teknologi *</label>
                           <Input required value={techSkillForm.name} onChange={e => setTechSkillForm({...techSkillForm, name: e.target.value})} placeholder="Contoh: Next.js" className="h-12 sm:h-14 rounded-xl sm:rounded-2xl bg-background border-none px-4 sm:px-6" />
                         </div>
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Ikon (Kunci SVG Resmi atau URL Gambar) *</label>
                           <Input required value={techSkillForm.icon} onChange={e => setTechSkillForm({...techSkillForm, icon: e.target.value})} placeholder="Kunci SVG (react, nextjs, tailwind...) atau URL gambar" className="h-12 sm:h-14 rounded-xl sm:rounded-2xl bg-background border-none px-4 sm:px-6" />
                         </div>
                         <div className="space-y-2">
                            <div className="flex items-center justify-between px-1">
                              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Tingkat Penguasaan (%) *</label>
                              <span className="text-[10px] font-black text-primary tabular-nums">{techSkillForm.level}%</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <input 
                                type="range" 
                                min="1" 
                                max="100" 
                                value={techSkillForm.level || 0} 
                                onChange={e => setTechSkillForm({ ...techSkillForm, level: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })} 
                                className="h-11 min-w-0 flex-1 cursor-pointer accent-primary"
                              />
                              <div className="relative w-28 shrink-0">
                                <Input 
                                  type="number" 
                                  min="0" 
                                  max="100" 
                                  value={techSkillForm.level === 0 ? '0' : (techSkillForm.level || '')} 
                                  onChange={e => {
                                    const val = e.target.value === '' ? 0 : parseInt(e.target.value, 10);
                                    setTechSkillForm({ ...techSkillForm, level: isNaN(val) ? 0 : Math.min(100, Math.max(0, val)) });
                                  }} 
                                  placeholder="0-100"
                                  className="h-12 sm:h-14 rounded-xl sm:rounded-2xl bg-background border-none px-3 text-center font-bold text-sm pr-7" 
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground pointer-events-none">%</span>
                              </div>
                            </div>
                          </div>
                         <div className="space-y-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Kategori *</label>
                           <Select value={techSkillForm.category} onValueChange={v => setTechSkillForm({...techSkillForm, category: v})}>
                              <SelectTrigger className="h-12 sm:h-14 rounded-xl sm:rounded-2xl bg-background border-none px-4 sm:px-6">
                                 <SelectValue placeholder="Pilih Kategori" />
                              </SelectTrigger>
                              <SelectContent>
                                  <SelectItem value="Daily Driver">Teknologi Utama (Daily Driver)</SelectItem>
                                  <SelectItem value="Working Knowledge">Pengalaman Praktis (Working Knowledge)</SelectItem>
                                  <SelectItem value="Frontend">Frontend & Antarmuka</SelectItem>
                                  <SelectItem value="Backend">Backend & Server</SelectItem>
                                  <SelectItem value="Database">Basis Data (Database)</SelectItem>
                                  <SelectItem value="Mobile">Pengembangan Mobile</SelectItem>
                                  <SelectItem value="Tools & Ecosystem">Tools & Ekosistem</SelectItem>
                                  <SelectItem value="Tools">Tools/DevOps</SelectItem>
                                  <SelectItem value="Design">Desain UI/UX</SelectItem>
                                  <SelectItem value="Other">Lainnya</SelectItem>
                              </SelectContent>
                           </Select>
                         </div>
                         <div className="space-y-2 sm:col-span-2">
                           <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Warna Background (Hex, RGB, atau Tailwind)</label>
                           <div className="flex gap-3 items-center">
                             <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl border-2 border-primary/20 hover:border-primary/50 overflow-hidden shrink-0 cursor-pointer flex items-center justify-center bg-background group transition-all shadow-sm hover:shadow-md focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2" title="Pilih Warna">
                               <input 
                                 type="color"
                                 aria-label="Pilih warna"
                                 value={techSkillForm.color.startsWith('#') ? techSkillForm.color : '#3b82f6'} 
                                 onChange={e => setTechSkillForm({...techSkillForm, color: e.target.value})} 
                                 className="absolute inset-[-20px] w-32 h-32 opacity-0 cursor-pointer z-10" 
                               />
                               <div 
                                 className="absolute inset-0 pointer-events-none opacity-10 group-hover:opacity-20 transition-opacity duration-300" 
                                 style={{ background: techSkillForm.color.startsWith('#') ? techSkillForm.color : '#3b82f6' }}
                               />
                               <div 
                                 className="w-6 h-6 sm:w-8 sm:h-8 rounded-full shadow-[0_4px_10px_rgba(0,0,0,0.3)] border-2 border-white/80 pointer-events-none group-hover:scale-110 transition-transform duration-300 relative z-0" 
                                 style={{ background: techSkillForm.color.startsWith('#') ? techSkillForm.color : '#3b82f6' }}
                               />
                             </div>
                             <Input required value={techSkillForm.color} onChange={e => setTechSkillForm({...techSkillForm, color: e.target.value})} placeholder="Kode Hex (#FF0000) atau kelas Tailwind" className="h-12 sm:h-14 rounded-xl sm:rounded-2xl bg-background border-none px-4 sm:px-6 flex-1" />
                             <div
                               className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-border/60 bg-slate-50 text-slate-900 overflow-hidden"
                             >
                               <SkillIcon icon={techSkillForm.icon} name={techSkillForm.name} size={24} className="w-6 h-6 object-contain" />
                             </div>
                           </div>
                           <div className="flex flex-wrap gap-1.5 px-1 mt-2">
                             {[
                               { label: 'Blue', value: '#3b82f6' },
                               { label: 'Cyan', value: '#06b6d4' },
                               { label: 'Green', value: '#10b981' },
                               { label: 'Purple', value: '#8b5cf6' },
                               { label: 'Orange', value: '#f59e0b' },
                               { label: 'Red', value: '#ef4444' },
                               { label: 'Teal', value: '#14b8a6' },
                               { label: 'Yellow', value: '#eab308' },
                               { label: 'Pink', value: '#f43f5e' },
                               { label: 'Gray', value: '#64748b' },
                             ].map(preset => (
                               <button
                                 key={preset.value}
                                 type="button"
                                 onClick={() => setTechSkillForm({...techSkillForm, color: preset.value})}
                                 className={cn(
                                   "min-h-11 rounded-xl px-3 text-xs font-bold transition-colors",
                                   techSkillForm.color === preset.value 
                                     ? "bg-primary text-primary-foreground shadow-md" 
                                     : "bg-muted/50 text-muted-foreground hover:bg-muted"
                                 )}
                               >{preset.label}</button>
                             ))}
                           </div>
                         </div>
                      </div>
                      <Button type="submit" className="h-12 sm:h-14 w-full rounded-xl sm:rounded-2xl font-black uppercase gap-2">
                         {saving.techstack
                           ? <><Loader2 aria-hidden className="h-4 w-4 animate-spin" /> Menyimpan...</>
                           : editingTechSkillId
                             ? <><Edit3 aria-hidden className="h-4 w-4" /> Simpan Perubahan</>
                             : <><Plus aria-hidden className="h-4 w-4" /> Tambahkan Skill</>}
                      </Button>
                      </fieldset>
                   </form>
                   </FormPane>

                   {/* ── Skills List ── */}
                   <ListPane formOpen={showsForm('techstack')} addLabel="Tambah skill" onAdd={() => openForm('techstack')}>
                   {techSkills.length === 0 ? (
                     <div className="flex flex-col items-center gap-4 py-16 text-center">
                       <Terminal aria-hidden className="h-12 w-12 text-muted-foreground/30" />
                       <p className="text-sm text-muted-foreground">Belum ada skill. Tambahkan satu per satu, atau mulai dari 12 skill bawaan.</p>
                       <Button type="button" variant="outline" onClick={askForDefaultSkills} className="h-11 rounded-xl px-5 font-bold">
                         Muat 12 Skill Bawaan
                       </Button>
                     </div>
                   ) : (
                     <div className="grid grid-cols-1 gap-3 md:grid-cols-2 sm:gap-4">
                        {techSkills.map(skill => (
                          <ListRow
                            key={skill.id}
                            className="border border-solid border-border/50 bg-muted/30"
                            picture={
                              <span className="flex h-full w-full items-center justify-center bg-slate-50 text-slate-900">
                                <SkillIcon icon={skill.icon} name={skill.name} size={22} className="w-6 h-6 object-contain" />
                              </span>
                            }
                            title={skill.name}
                            meta={`${skill.category}, ${skill.level}%`}
                            actions={<>
                              <RowAction icon={Edit3} label={`Ubah skill ${skill.name}`} onClick={() => startEditTechSkill(skill)} className="text-primary" />
                              <RowAction icon={Trash2} label={`Hapus skill ${skill.name}`} onClick={() => deleteItem('techstack', skill.id, 'Hapus skill ini?', `Teknologi "${skill.name}" akan dihapus permanen.`, () => deleteTechSkill(skill.id))} className="text-destructive" />
                            </>}
                          />
                        ))}
                     </div>
                   )}
                   </ListPane>
                </CardContent>
             </Card>
          </TabsContent>
          )}

          {/* ── BLOGS TAB ── */}
          {activeTab === 'blogs' && (
            <TabsContent value="blogs" className="grid grid-cols-1 xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <FormPane section="blogs" title="Formulir artikel" open={showsForm('blogs')} onBack={() => leaveForm('blogs')} className="min-w-0 xl:col-span-8">
              <Card className="rounded-[2.5rem] shadow-none border-none bg-transparent">
                <CardHeader className="p-0 pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <CardTitle className="font-black text-3xl uppercase tracking-normal">
                      {editingBlogId ? 'Ubah Konten Artikel' : 'Tulis Artikel Baru'}
                    </CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">
                      Publikasi Insight, Dokumentasi Teknis & Tutorial
                    </CardDescription>
                  </div>
                  <AiButton work="translate" current={aiWork.blogs} onClick={() => handleAITranslate('blogs', blogDraft)} />
                </CardHeader>
                <CardContent className="p-0">
                  <form onSubmit={handleBlogSubmit}>
                    <fieldset disabled={saving.blogs} className="min-w-0 space-y-10">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Judul Artikel (ID) *</label>
                        <Input 
                          required 
                          placeholder="Cth: Menguasai Next.js 15 App Router" 
                          value={blogForm.titleId} 
                          onChange={e => {
                            const val = e.target.value;
                            setBlogForm(prev => ({
                              ...prev,
                              titleId: val,
                              slug: editingBlogId ? prev.slug : val.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '')
                            }));
                          }} 
                          className="h-16 rounded-2xl bg-muted/30 border-none px-6" 
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Judul Artikel (EN)</label>
                        <Input 
                          placeholder="E.g.: Mastering Next.js 15 App Router" 
                          value={blogForm.titleEn} 
                          onChange={e => setBlogForm({...blogForm, titleEn: e.target.value})} 
                          className="h-16 rounded-2xl bg-muted/30 border-none px-6" 
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Custom Slug (URL) *</label>
                        <Input 
                          required 
                          placeholder="menguasai-nextjs-15" 
                          value={blogForm.slug} 
                          onChange={e => setBlogForm({...blogForm, slug: e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '')})} 
                          className="h-16 rounded-2xl bg-muted/30 border-none px-6" 
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Estimasi Waktu Baca</label>
                        <Input 
                          placeholder="Cth: 5 min read" 
                          value={blogForm.readingTime} 
                          onChange={e => setBlogForm({...blogForm, readingTime: e.target.value})} 
                          className="h-16 rounded-2xl bg-muted/30 border-none px-6" 
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nama Penulis</label>
                        <Input 
                          placeholder="Nara Andra Tyaga" 
                          value={blogForm.author} 
                          onChange={e => setBlogForm({...blogForm, author: e.target.value})} 
                          className="h-16 rounded-2xl bg-muted/30 border-none px-6" 
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Tags / Topik (Pisahkan Koma)</label>
                        <Input 
                          placeholder="Next.js, React, Architecture, Tutorial" 
                          value={blogForm.tags} 
                          onChange={e => setBlogForm({...blogForm, tags: e.target.value})} 
                          className="h-16 rounded-2xl bg-muted/30 border-none px-6" 
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">URL Gambar Cover (Thumbnail)</label>
                        <Input 
                          placeholder="https://example.com/banner.jpg" 
                          value={blogForm.coverImage} 
                          onChange={e => setBlogForm({...blogForm, coverImage: e.target.value})} 
                          className="h-16 rounded-2xl bg-muted/30 border-none px-6" 
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Ringkasan Singkat (ID) *</label>
                        <Textarea 
                          required 
                          placeholder="Ringkasan atau preview pengantar artikel dalam bahasa Indonesia..." 
                          value={blogForm.summaryId} 
                          onChange={e => setBlogForm({...blogForm, summaryId: e.target.value})} 
                          className="h-32 rounded-[2rem] bg-muted/30 border-none p-6" 
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Ringkasan Singkat (EN)</label>
                        <Textarea 
                          placeholder="Short summary or article preview in English..." 
                          value={blogForm.summaryEn} 
                          onChange={e => setBlogForm({...blogForm, summaryEn: e.target.value})} 
                          className="h-32 rounded-[2rem] bg-muted/30 border-none p-6" 
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Isi Konten Lengkap (ID) *</label>
                        <Textarea 
                          required 
                          placeholder="Tulis artikel lengkap di sini. Mendukung pemisahan paragraf dan markdown teks..." 
                          value={blogForm.contentId} 
                          onChange={e => setBlogForm({...blogForm, contentId: e.target.value})} 
                          className="h-72 rounded-[2rem] bg-muted/30 border-none p-6 font-mono text-sm" 
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Isi Konten Lengkap (EN)</label>
                        <Textarea 
                          placeholder="Full article content in English..."
                          value={blogForm.contentEn} 
                          onChange={e => setBlogForm({...blogForm, contentEn: e.target.value})} 
                          className="h-72 rounded-[2rem] bg-muted/30 border-none p-6 font-mono text-sm" 
                        />
                      </div>
                    </div>

                    <label className="flex w-fit cursor-pointer select-none items-center gap-3 rounded-2xl bg-muted/30 p-4 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={blogForm.featured}
                        onChange={e => setBlogForm({...blogForm, featured: e.target.checked})}
                        className="h-5 w-5 shrink-0 cursor-pointer accent-primary"
                      />
                      Tandai sebagai Artikel Unggulan (Featured)
                    </label>

                    <div className="flex flex-wrap gap-4">
                      <Button type="submit" className="flex-1 h-auto min-h-14 whitespace-normal rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-xl">
                        {saving.blogs
                          ? <><Loader2 aria-hidden className="h-4 w-4 animate-spin" /> MENYIMPAN...</>
                          : editingBlogId ? 'SIMPAN PERUBAHAN ARTIKEL' : 'PUBLIKASIKAN ARTIKEL'}
                      </Button>
                      {editingBlogId && (
                        <Button type="button" variant="outline" onClick={() => leaveForm('blogs')} className="h-14 rounded-2xl font-black uppercase">
                          <X aria-hidden className="h-4 w-4" /> BATALKAN
                        </Button>
                      )}
                    </div>
                    </fieldset>
                  </form>
                </CardContent>
              </Card>
            </FormPane>

            <ListPane formOpen={showsForm('blogs')} addLabel="Tulis artikel" onAdd={() => openForm('blogs')} className="xl:col-span-4">
              <h3 className="font-black text-[11px] uppercase tracking-[0.4em] px-4 text-primary">
                ARTIKEL TERPUBLIKASI ({blogs.length})
              </h3>
              {blogs.length === 0 ? (
                <div className="text-center py-16 space-y-4 border border-dashed rounded-3xl p-8">
                  <BookOpen aria-hidden className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                  <p className="text-sm text-muted-foreground">Belum ada artikel. Artikel yang dipublikasikan muncul di sini.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {blogs.map(b => (
                    <ListRow
                      key={b.id}
                      picture={b.coverImage
                        ? <img src={b.coverImage} className="w-full h-full object-cover" alt="" loading="lazy" decoding="async" />
                        : <BookOpen aria-hidden className="h-6 w-6" />}
                      title={<>{b.titleId}{b.featured && <>{'\u00a0'}<Star aria-hidden className="inline h-3 w-3 fill-primary text-primary" /><span className="sr-only">(artikel unggulan)</span></>}</>}
                      meta={[b.readingTime, b.tags?.[0]].filter(Boolean).join(', ')}
                      actions={<>
                        <RowLink label={`Buka artikel ${b.titleId}`} href={`/blog/${b.slug}`} />
                        <RowAction icon={Edit3} label={`Ubah artikel ${b.titleId}`} onClick={() => startEditBlog(b)} className="text-primary" />
                        {isSuper && <RowAction icon={Trash2} label={`Hapus artikel ${b.titleId}`} onClick={() => deleteItem('blogs', b.id, 'Hapus artikel ini?', `Artikel "${b.titleId}" akan dihapus permanen.`, () => deleteBlog(b.id))} className="text-destructive" />}
                      </>}
                    />
                  ))}
                </div>
              )}
            </ListPane>
          </TabsContent>
          )}

          {/* ── TESTIMONIALS TAB ── */}
          {activeTab === 'testimonials' && (
            <TabsContent value="testimonials" className="grid grid-cols-1 xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <FormPane section="testimonials" title="Formulir testimoni" open={showsForm('testimonials')} onBack={() => leaveForm('testimonials')} className="min-w-0 xl:col-span-8">
              <Card className="rounded-[2.5rem] shadow-none border-none bg-transparent">
                <CardHeader className="p-0 pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <CardTitle className="font-black text-3xl uppercase tracking-normal">
                      {editingTestimonialId ? 'Ubah Testimoni' : 'Tambah Testimoni Baru'}
                    </CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">
                      Social Proof & Ulasan dari Klien / Rekan / Mentor
                    </CardDescription>
                  </div>
                  <AiButton work="translate" current={aiWork.testimonials} onClick={() => handleAITranslate('testimonials', testimonialDraft)} />
                </CardHeader>
                <CardContent className="p-0">
                  <form onSubmit={handleTestimonialSubmit}>
                    <fieldset disabled={saving.testimonials} className="min-w-0 space-y-8">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nama Pemberi Testimoni *</label>
                        <Input 
                          required 
                          placeholder="Cth: Budi Santoso" 
                          value={testimonialForm.name} 
                          onChange={e => setTestimonialForm({...testimonialForm, name: e.target.value})} 
                          className="h-16 rounded-2xl bg-muted/30 border-none px-6" 
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">URL Foto Profil / Avatar</label>
                        <div className="flex gap-2">
                          <Input 
                            placeholder="https://example.com/avatar.jpg" 
                            value={testimonialForm.avatarUrl} 
                            onChange={e => setTestimonialForm({...testimonialForm, avatarUrl: e.target.value})} 
                            className="h-16 rounded-2xl bg-muted/30 border-none px-6 flex-1" 
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Posisi / Peran (ID) *</label>
                        <Input 
                          required
                          placeholder="Cth: Product Manager di Tech Corp" 
                          value={testimonialForm.roleId} 
                          onChange={e => setTestimonialForm({...testimonialForm, roleId: e.target.value})} 
                          className="h-16 rounded-2xl bg-muted/30 border-none px-6" 
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Posisi / Peran (EN)</label>
                        <Input 
                          placeholder="E.g.: Product Manager at Tech Corp" 
                          value={testimonialForm.roleEn} 
                          onChange={e => setTestimonialForm({...testimonialForm, roleEn: e.target.value})} 
                          className="h-16 rounded-2xl bg-muted/30 border-none px-6" 
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Isi Testimoni (ID) *</label>
                        <Textarea 
                          required 
                          placeholder="Tulis ulasan/testimoni dalam bahasa Indonesia..." 
                          value={testimonialForm.contentId} 
                          onChange={e => setTestimonialForm({...testimonialForm, contentId: e.target.value})} 
                          className="h-36 rounded-[2rem] bg-muted/30 border-none p-6" 
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Isi Testimoni (EN)</label>
                        <Textarea 
                          placeholder="Write testimonial review in English..." 
                          value={testimonialForm.contentEn} 
                          onChange={e => setTestimonialForm({...testimonialForm, contentEn: e.target.value})} 
                          className="h-36 rounded-[2rem] bg-muted/30 border-none p-6" 
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 pt-4">
                      {editingTestimonialId && (
                        <Button type="button" variant="outline" onClick={() => leaveForm('testimonials')} className="h-16 rounded-2xl px-8 font-black uppercase text-xs">
                          Batal
                        </Button>
                      )}
                      <Button type="submit" className="h-auto min-h-16 flex-1 whitespace-normal rounded-2xl font-black uppercase text-xs tracking-widest gap-2 shadow-xl shadow-primary/10">
                        {saving.testimonials
                          ? <><Loader2 aria-hidden className="h-4 w-4 animate-spin" /> Menyimpan...</>
                          : editingTestimonialId
                            ? <><Edit3 aria-hidden className="h-4 w-4" /> Perbarui Testimoni</>
                            : <><Plus aria-hidden className="h-4 w-4" /> Simpan Testimoni</>}
                      </Button>
                    </div>
                    </fieldset>
                  </form>
                </CardContent>
              </Card>
            </FormPane>

            <ListPane formOpen={showsForm('testimonials')} addLabel="Tambah testimoni" onAdd={() => openForm('testimonials')} className="xl:col-span-4">
              <h3 className="font-black text-[11px] uppercase tracking-[0.4em] px-4 text-primary">
                DAFTAR TESTIMONI ({testimonials.length})
              </h3>
              {testimonials.length === 0 ? (
                <div className="text-center py-16 space-y-4 border border-dashed rounded-3xl p-8">
                  <MessageSquareQuote aria-hidden className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                  <p className="text-sm text-muted-foreground">Belum ada testimoni. Testimoni yang disimpan muncul di sini.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {testimonials.map(test => (
                    <ListRow
                      key={test.id}
                      picture={test.avatarUrl
                        ? <img src={test.avatarUrl} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                        : <span aria-hidden className="font-black">{test.name?.[0]?.toUpperCase()}</span>}
                      title={test.name}
                      meta={test.roleId}
                      actions={<>
                        <RowAction icon={Edit3} label={`Ubah testimoni dari ${test.name}`} onClick={() => startEditTestimonial(test)} className="text-primary" />
                        {isSuper && <RowAction icon={Trash2} label={`Hapus testimoni dari ${test.name}`} onClick={() => deleteItem('testimonials', test.id, 'Hapus testimoni ini?', `Testimoni dari "${test.name}" akan dihapus permanen.`, () => deleteTestimonial(test.id))} className="text-destructive" />}
                      </>}
                    >
                      <p className="line-clamp-3 w-full text-xs italic leading-relaxed text-muted-foreground">
                        &ldquo;{test.contentId}&rdquo;
                      </p>
                    </ListRow>
                  ))}
                </div>
              )}
            </ListPane>
          </TabsContent>
          )}

          {activeTab === 'links' && (
            <TabsContent value="links" className="max-w-6xl mx-auto flex flex-col gap-12 animate-in fade-in duration-500">
            <FormPane section="links" title="Formulir short link" open={showsForm('links')} onBack={() => leaveForm('links')}>
            <Card className="rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-12 bg-card border-none shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-cyan-500" />
              <CardHeader className="p-0 mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div className="space-y-1">
                  <CardTitle className="font-black text-3xl uppercase tracking-normal">
                    {editingShortLinkId ? 'Ubah Short Link' : 'Buat Short Link Baru'}
                  </CardTitle>
                  <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">
                    URL Shortener & Interstitial Preview Page Gateway (/l/slug)
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <form onSubmit={handleShortLinkSubmit}>
                  <fieldset disabled={saving.links} className="min-w-0 space-y-8">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Custom Slug *</label>
                      <div className="flex items-center rounded-2xl bg-muted/30 px-4">
                        <span className="text-xs font-mono text-muted-foreground">/l/</span>
                        <Input 
                          required
                          placeholder="github" 
                          value={shortLinkForm.slug} 
                          onChange={e => setShortLinkForm({...shortLinkForm, slug: e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '')})} 
                          className="h-14 bg-transparent border-none px-2 font-mono" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">URL Tujuan (Original URL) *</label>
                      <Input 
                        required
                        type="url"
                        placeholder="https://github.com/nara-andra-tyaga" 
                        value={shortLinkForm.originalUrl} 
                        onChange={e => setShortLinkForm({...shortLinkForm, originalUrl: e.target.value})} 
                        className="h-14 rounded-2xl bg-muted/30 border-none px-6 font-mono text-sm" 
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Judul / Label Link</label>
                      <Input 
                        placeholder="Cth: Profil GitHub Resmi Nara Andra Tyaga" 
                        value={shortLinkForm.title} 
                        onChange={e => setShortLinkForm({...shortLinkForm, title: e.target.value})} 
                        className="h-14 rounded-2xl bg-muted/30 border-none px-6" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Deskripsi (Opsional)</label>
                      <Input 
                        placeholder="Cth: Repositori open-source dan portofolio kode" 
                        value={shortLinkForm.description} 
                        onChange={e => setShortLinkForm({...shortLinkForm, description: e.target.value})} 
                        className="h-14 rounded-2xl bg-muted/30 border-none px-6" 
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border/40">
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-xs font-bold text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={shortLinkForm.isActive}
                        onChange={e => setShortLinkForm({...shortLinkForm, isActive: e.target.checked})}
                        className="h-5 w-5 shrink-0 cursor-pointer accent-primary"
                      />
                      Aktifkan Link (Dapat diakses publik)
                    </label>

                    <div className="flex flex-wrap items-center gap-3">
                      {editingShortLinkId && (
                        <Button type="button" variant="outline" onClick={() => leaveForm('links')} className="h-12 px-6 rounded-2xl font-black uppercase">
                          Batal
                        </Button>
                      )}
                      <Button type="submit" className="h-auto min-h-12 px-8 whitespace-normal rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90">
                        {saving.links
                          ? <><Loader2 aria-hidden className="animate-spin" /> Menyimpan...</>
                          : editingShortLinkId ? 'Simpan Perubahan' : 'Buat Short Link'}
                      </Button>
                    </div>
                  </div>
                  </fieldset>
                </form>
              </CardContent>
            </Card>
            </FormPane>

            {/* List Existing Short Links */}
            <ListPane formOpen={showsForm('links')} addLabel="Buat short link" onAdd={() => openForm('links')}>
              <div className="flex items-center justify-between px-2">
                <h3 className="font-black text-xl uppercase tracking-wider flex items-center gap-2">
                  <LinkIcon className="h-5 w-5 text-primary" /> Daftar Short Links ({shortLinks.length})
                </h3>
              </div>

              {shortLinks.length === 0 ? (
                <Card className="p-12 rounded-[2.5rem] text-center space-y-4 bg-muted/20 border-dashed">
                  <LinkIcon className="h-12 w-12 text-muted-foreground mx-auto opacity-50" />
                  <p className="text-sm font-medium text-muted-foreground">Belum ada short link yang dibuat.</p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {shortLinks.map(link => (
                    <Card key={link.slug} className="p-5 sm:p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group">
                      <div className="w-full space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="min-w-0 break-words font-mono font-bold text-sm text-primary bg-primary/10 px-2.5 py-0.5 rounded-lg border border-primary/20">
                            /l/{link.slug}
                          </span>
                          <Badge variant={link.isActive ? 'default' : 'secondary'} className="text-[10px] font-bold uppercase">
                            {link.isActive ? 'Aktif' : 'Non-aktif'}
                          </Badge>
                          <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                            <MousePointerClick className="w-3.5 h-3.5 text-primary" />
                            {link.clickCount || 0} Klik
                          </span>
                        </div>
                        {link.title && (
                          <h4 className="font-bold text-foreground text-sm truncate">{link.title}</h4>
                        )}
                        <p className="font-mono text-xs text-muted-foreground truncate max-w-xl">
                          {link.originalUrl}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-1 self-end md:shrink-0 md:self-center">
                        <Button type="button" variant="ghost" onClick={() => copyShortLinkUrl(link.slug)} className="h-11 rounded-xl px-3 text-xs">
                          {copiedShortSlug === link.slug
                            ? <><Check aria-hidden className="text-emerald-500" /> Tersalin</>
                            : <><Copy aria-hidden /> Salin</>}
                          <span className="sr-only"> /l/{link.slug}</span>
                        </Button>
                        <RowLink label={`Buka /l/${link.slug}`} href={`/l/${link.slug}`} />
                        <RowAction icon={Edit3} label={`Ubah /l/${link.slug}`} onClick={() => startEditShortLink(link)} className="text-primary" />
                        {isSuper && <RowAction icon={Trash2} label={`Hapus /l/${link.slug}`} onClick={() => deleteItem('links', link.slug, 'Hapus short link ini?', `Tautan "/l/${link.slug}" akan dihapus permanen.`, () => deleteShortLink(link.slug))} className="text-destructive" />}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </ListPane>
          </TabsContent>
          )}

          {activeTab === 'system' && (
            <TabsContent value="system" className="max-w-5xl mx-auto space-y-10 sm:space-y-12 animate-in fade-in duration-500">
              {/* Infrastruktur & Maintenance */}
              <Card className="rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-10 bg-card border-none shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 sm:h-2 bg-gradient-to-r from-gray-400 to-gray-600" />
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-2xl sm:text-3xl font-black tracking-normal uppercase">Infrastruktur & Maintenance</CardTitle>
                  <CardDescription className="mt-1">Cadangkan dan pulihkan data portofolio Anda.</CardDescription>
                </CardHeader>
                <CardContent className="px-0 pt-6 grid gap-4 sm:grid-cols-2 sm:gap-6">
                  <Button type="button" variant="outline" onClick={() => void backupData()} className="h-auto min-h-36 flex-col gap-2 whitespace-normal rounded-2xl border-border/50 bg-muted/20 p-5 hover:border-primary/20 hover:bg-muted/40 hover:text-foreground sm:min-h-40">
                    <Download aria-hidden className="mb-1 !size-7 text-primary" />
                    <span className="text-sm font-bold">Unduh cadangan</span>
                    <span className="text-xs font-normal text-muted-foreground">Satu berkas JSON. Pesan, buku tamu, dan PDF CV tidak ikut.</span>
                  </Button>
                  <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="h-auto min-h-36 flex-col gap-2 whitespace-normal rounded-2xl border-border/50 bg-muted/20 p-5 hover:border-primary/20 hover:bg-muted/40 hover:text-foreground sm:min-h-40">
                    <Upload aria-hidden className="mb-1 !size-7 text-primary" />
                    <span className="text-sm font-bold">Pulihkan dari cadangan</span>
                    <span className="text-xs font-normal text-muted-foreground">Pilih berkasnya. Isinya diperlihatkan dulu sebelum menimpa apa pun.</span>
                  </Button>
                  <input ref={fileInputRef} type="file" accept=".json,application/json" aria-label="Berkas cadangan" className="hidden" onChange={handleBackupFile} />
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>

      {questionDialog}
    </div>
  );
}

const AdminContentDynamic = dynamic(() => Promise.resolve(AdminContent), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  ),
});

export default function AdminPage() {
  return (
    <ProjectStoreProvider>
      <AdminContentDynamic />
    </ProjectStoreProvider>
  );
}
