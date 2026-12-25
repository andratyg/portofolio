"use client"

import React, { useEffect, useState, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useProjectStore, ProjectStoreProvider } from '@/stores/ProjectStore';
import { useContentStore } from '@/stores/ContentStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { 
  Plus, Trash2, LogOut, ArrowLeft, Laptop, Award, Settings, 
  UserCircle, Loader2, Camera, Briefcase, History, ShieldAlert, 
  Download, Upload, WifiOff, Edit3, X, Mail, User, CheckCircle2, AlertCircle, 
  Terminal, Image as ImageIcon, Globe, Share2, BarChart3, Zap, FileText, ExternalLink, Star, Edit,
  BookOpen, Tag, Calendar, Clock, Sparkles, Link as LinkIcon, Check, Copy, MousePointerClick,
  FileCheck, FileUp, ShieldCheck, Compass, GraduationCap, MapPin, Smile, MessageSquareQuote, Music
} from 'lucide-react';
import { parseSpotifyTrackId } from '@/lib/spotify-embed';
import { HIGHLIGHT_ICONS, HIGHLIGHT_PRESETS, getHighlightIcon } from '@/lib/highlight-icons';
import { translateContent } from '@/ai/flows/translate-content';
import { generatePortfolioDescriptionSuggestion } from '@/ai/flows/generate-portfolio-description-suggestion';
import { generateCertificateDescription } from '@/ai/flows/generate-certificate-description';
import { AIAdvisorPanel } from '@/components/admin/AIAdvisorPanel';
import { useToast } from '@/hooks/use-toast';
import { ProfileData, Project, Certificate, Experience, PortfolioStats, TechSkill, BlogPost, ShortLink, Testimonial, GuestbookEntry } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase, useFirebaseApp } from '@/firebase';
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
const MAX_JOURNEY_IMAGE_BYTES = 500 * 1024;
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
  const [activeTab, setActiveTab] = useState<string>('advisor');

  useEffect(() => {
    setMounted(true);
  }, []);
  const [isGeneratingProjectDesc, setIsGeneratingProjectDesc] = useState(false);
  const [isGeneratingCertDesc, setIsGeneratingCertDesc] = useState(false);
  const [isTranslating, setIsTranslating] = useState<string | null>(null);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const [isDraggingCv, setIsDraggingCv] = useState(false);
  const [isDeletingCv, setIsDeletingCv] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    title: string;
    detail: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isSavingCvLink, setIsSavingCvLink] = useState(false);
  const [cvLinkInput, setCvLinkInput] = useState('');
  const [cvFileNameInput, setCvFileNameInput] = useState('');
  const [cvInputMode, setCvInputMode] = useState<'link' | 'upload'>('link');
  const [isOnline, setIsOnline] = useState(true);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cvFileInputRef = useRef<HTMLInputElement>(null);
  const journeyFileInputRef = useRef<HTMLInputElement>(null);
  const [journeyImgError, setJourneyImgError] = useState(false);

  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [editingJourneyId, setEditingJourneyId] = useState<string | null>(null);

  const [isSavingProject, setIsSavingProject] = useState(false);
  const [isSavingCert, setIsSavingCert] = useState(false);
  const [isSavingJourney, setIsSavingJourney] = useState(false);
  const [isSavingTechSkill, setIsSavingTechSkill] = useState(false);
  const [isSavingBlog, setIsSavingBlog] = useState(false);
  const [isSavingTestimonial, setIsSavingTestimonial] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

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
    shortDescriptionId: '', shortDescriptionEn: '', fullDescriptionId: '', fullDescriptionEn: '',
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

  const [projectForm, setProjectForm] = useState(initialProjectState);
  const [certForm, setCertForm] = useState(initialCertState);
  const [journeyForm, setJourneyForm] = useState(initialJourneyState);
  const [techSkillForm, setTechSkillForm] = useState(initialTechSkillState);
  const [blogForm, setBlogForm] = useState(initialBlogState);
  const [testimonialForm, setTestimonialForm] = useState(initialTestimonialState);
  const [shortLinkForm, setShortLinkForm] = useState(initialShortLinkState);
  const [editingTechSkillId, setEditingTechSkillId] = useState<string | null>(null);
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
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

  const requestDelete = (title: string, detail: string, onConfirm: () => Promise<void>) => {
    setPendingDelete({ title, detail, onConfirm });
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || isConfirmingDelete) return;
    setIsConfirmingDelete(true);
    try {
      await pendingDelete.onConfirm();
      setPendingDelete(null);
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Gagal Menghapus',
        description: err?.message || 'Terjadi kesalahan saat menghapus data.',
      });
    } finally {
      setIsConfirmingDelete(false);
    }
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
        toast({ title: 'Pesan Terhapus', description: 'Pesan telah dihapus dari buku tamu.' });
      }
    );
  };

  const [editingShortLinkId, setEditingShortLinkId] = useState<string | null>(null);
  const [copiedShortSlug, setCopiedShortSlug] = useState<string | null>(null);
  const [profileFormData, setProfileFormData] = useState<ProfileData>(profile);
  const [statsFormData, setStatsFormData] = useState<PortfolioStats>(stats);
  const [typewriterIdInput, setTypewriterIdInput] = useState<string>('');
  const [typewriterEnInput, setTypewriterEnInput] = useState<string>('');
  const contentStore = useContentStore();
  const [contentFormData, setContentFormData] = useState({
    portfolioTitleId: profile?.portfolioTitleId || contentStore.portfolioTitleId,
    portfolioTitleEn: profile?.portfolioTitleEn || contentStore.portfolioTitleEn,
    portfolioSubtitleId: profile?.portfolioSubtitleId || contentStore.portfolioSubtitleId,
    portfolioSubtitleEn: profile?.portfolioSubtitleEn || contentStore.portfolioSubtitleEn,
    certificatesTitleId: profile?.certificatesTitleId || contentStore.certificatesTitleId,
    certificatesTitleEn: profile?.certificatesTitleEn || contentStore.certificatesTitleEn,
    certificatesSubtitleId: profile?.certificatesSubtitleId || contentStore.certificatesSubtitleId,
    certificatesSubtitleEn: profile?.certificatesSubtitleEn || contentStore.certificatesSubtitleEn,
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

  useEffect(() => { 
    if (profile) {
      setProfileFormData(profile);
      if (profile.cvUrl) {
        setCvLinkInput(profile.cvUrl);
        setCvFileNameInput(profile.cvFileName || '');
      }
      if (Array.isArray(profile.typewriterRolesId) && profile.typewriterRolesId.length > 0) {
        setTypewriterIdInput(profile.typewriterRolesId.join(', '));
      } else {
        setTypewriterIdInput('Pengembang Full-Stack, Desainer UI/UX, Ahli Firebase, Siswa PPLG');
      }
      if (Array.isArray(profile.typewriterRolesEn) && profile.typewriterRolesEn.length > 0) {
        setTypewriterEnInput(profile.typewriterRolesEn.join(', '));
      } else {
        setTypewriterEnInput('Full-Stack Developer, UI/UX Designer, Firebase Expert, Software Engineering Student');
      }
    }
  }, [profile]);
  useEffect(() => { if (stats) setStatsFormData(stats); }, [stats]);
  useEffect(() => {
    setContentFormData({
      portfolioTitleId: profile?.portfolioTitleId || contentStore.portfolioTitleId,
      portfolioTitleEn: profile?.portfolioTitleEn || contentStore.portfolioTitleEn,
      portfolioSubtitleId: profile?.portfolioSubtitleId || contentStore.portfolioSubtitleId,
      portfolioSubtitleEn: profile?.portfolioSubtitleEn || contentStore.portfolioSubtitleEn,
      certificatesTitleId: profile?.certificatesTitleId || contentStore.certificatesTitleId,
      certificatesTitleEn: profile?.certificatesTitleEn || contentStore.certificatesTitleEn,
      certificatesSubtitleId: profile?.certificatesSubtitleId || contentStore.certificatesSubtitleId,
      certificatesSubtitleEn: profile?.certificatesSubtitleEn || contentStore.certificatesSubtitleEn,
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
  }, [contentStore, profile]);

  const handleAITranslate = async (formType: string, data: any, setter: Function, direction: 'id-to-en' | 'en-to-id' = 'id-to-en') => {
    setIsTranslating(formType);
    try {
      const updated = { ...data };
      const sourceSuffix = direction === 'id-to-en' ? 'Id' : 'En';
      const targetSuffix = direction === 'id-to-en' ? 'En' : 'Id';
      const targetLang = direction === 'id-to-en' ? 'en' : 'id' as 'en' | 'id';

      // Auto-fallback: If shortDescriptionId is empty for projects, derive from problem/solution/title
      if (formType === 'projects' && !updated.shortDescriptionId?.trim()) {
        const fallbackText = updated.solutionId || updated.problemId || `${updated.titleId || 'Proyek'} adalah aplikasi web modern.`;
        const firstSentence = fallbackText.split('.')[0] + '.';
        updated.shortDescriptionId = firstSentence.length > 15 ? firstSentence : fallbackText.slice(0, 150);
      }
      
      const fieldsToTranslate = Object.keys(updated).filter(key => key.endsWith(sourceSuffix));
      
      const translationResults = await Promise.all(
        fieldsToTranslate.map(async (sourceField) => {
          const targetField = sourceField.replace(sourceSuffix, targetSuffix);
          if (updated[sourceField] && typeof updated[sourceField] === 'string' && updated[sourceField].trim() !== '') {
            try {
              const res = await translateContent({ text: updated[sourceField], targetLang }, await adminIdToken());
              return { field: targetField, text: res.translatedText };
            } catch (err) {
              console.error(`Gagal menerjemahkan kolom ${sourceField}:`, err);
              return null;
            }
          }
          return null;
        })
      );

      translationResults.forEach(result => {
        if (result) updated[result.field] = result.text;
      });

      setter(updated);
      toast({ title: "Sinkronisasi AI Berhasil", description: "Seluruh konten bahasa Inggris telah diterjemahkan secara otomatis." });
    } catch (e) {
      console.error("AI Sync Error:", e);
      toast({ variant: "destructive", title: "Gagal Sinkronisasi AI", description: "Terjadi kesalahan pada layanan kecerdasan buatan." });
    } finally {
      setIsTranslating(null);
    }
  };

  const handleGenerateProjectDescription = async () => {
    if (!projectForm.titleId.trim()) {
      toast({ variant: "destructive", title: "Judul Proyek Diperlukan", description: "Masukkan nama/judul proyek terlebih dahulu." });
      return;
    }
    setIsGeneratingProjectDesc(true);
    try {
      const existingSummary = projects
        .filter(p => p.id !== editingProjectId)
        .slice(0, 5)
        .map(p => `- ${p.titleId} (${p.type}): ${(p.technologies || []).join(', ')}`)
        .join('\n');
      const profileSummary = `${profile?.name || 'Nara Andra Tyaga'} - ${profile?.roleId || 'Full-Stack Developer'} (${profile?.roleEn || 'Full-Stack Developer'}). Bio: ${profile?.aboutMeId || ''}. Top skills: ${techSkills.slice(0, 6).map(s => s.name).join(', ')}`;

      const techArray = typeof projectForm.technologies === 'string'
        ? projectForm.technologies.split(',').map(s => s.trim()).filter(Boolean)
        : (projectForm.technologies || []);

      const res = await generatePortfolioDescriptionSuggestion({
        title: projectForm.titleId,
        projectType: projectForm.type,
        technologiesUsed: techArray.length > 0 ? techArray : ['Next.js', 'React', 'TypeScript'],
        problemSolved: projectForm.problemId || undefined,
        keyFeatures: projectForm.solutionId || undefined,
        existingProjectsContext: existingSummary,
        developerProfileContext: profileSummary,
      }, await adminIdToken());

      if (res) {
        setProjectForm(prev => ({
          ...prev,
          shortDescriptionId: res.shortDescriptionId || prev.shortDescriptionId || (res.descriptionSuggestion ? res.descriptionSuggestion.split('.')[0] + '.' : ''),
          shortDescriptionEn: res.shortDescriptionEn || prev.shortDescriptionEn || '',
          problemId: res.problemId || prev.problemId || '',
          problemEn: res.problemEn || prev.problemEn || '',
          solutionId: res.solutionId || res.descriptionSuggestion || prev.solutionId || '',
          solutionEn: res.solutionEn || prev.solutionEn || '',
          impactStats: res.impactStats || prev.impactStats || '+45% Efisiensi Alur Kerja',
        }));
        toast({ 
          title: "Saran Deskripsi AI Lengkap Berhasil", 
          description: "Ringkasan, Tantangan Masalah, Solusi Arsitektur, dan Metrik Dampak (ID & EN) telah terisi otomatis!" 
        });
      }
    } catch (err: any) {
      console.error("Generate project desc error:", err);
      toast({ variant: "destructive", title: "Gagal Menghasilkan Deskripsi", description: err.message });
    } finally {
      setIsGeneratingProjectDesc(false);
    }
  };

  const handleGenerateCertDescription = async () => {
    if (!certForm.titleId.trim()) {
      toast({ variant: "destructive", title: "Judul Sertifikat Diperlukan", description: "Masukkan judul sertifikat terlebih dahulu." });
      return;
    }
    setIsGeneratingCertDesc(true);
    try {
      const existingCertsSummary = certificates
        .filter(c => c.id !== editingCertId)
        .slice(0, 5)
        .map(c => `- ${c.titleId} (${c.issuer}, ${c.year})`)
        .join('\n');
      const profileSummary = `${profile?.name || 'Nara Andra Tyaga'} - ${profile?.roleId || 'Full-Stack Developer'} (${profile?.roleEn || 'Full-Stack Developer'}). Skills: ${techSkills.slice(0, 6).map(s => s.name).join(', ')}`;

      const res = await generateCertificateDescription({
        title: certForm.titleId,
        issuer: certForm.issuer || 'Lembaga Sertifikasi',
        shortDescription: certForm.shortDescriptionId || undefined,
        existingCertificatesContext: existingCertsSummary,
        developerProfileContext: profileSummary,
      }, await adminIdToken());

      if (res) {
        setCertForm(prev => ({
          ...prev,
          shortDescriptionId: res.shortDescriptionId || prev.shortDescriptionId || '',
          shortDescriptionEn: res.shortDescriptionEn || prev.shortDescriptionEn || '',
          fullDescriptionId: res.fullDescriptionId || res.descriptionSuggestion || prev.fullDescriptionId || '',
          fullDescriptionEn: res.fullDescriptionEn || prev.fullDescriptionEn || '',
        }));
        toast({ 
          title: "Deskripsi Kredensial AI Lengkap Berhasil", 
          description: "Ringkasan dan deskripsi kompetensi teknis mendalam (ID & EN) telah digenerate!" 
        });
      }
    } catch (err: any) {
      console.error("Generate cert desc error:", err);
      toast({ variant: "destructive", title: "Gagal Menghasilkan Deskripsi", description: err.message });
    } finally {
      setIsGeneratingCertDesc(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    if (profileFormData.songUrl?.trim() && !parseSpotifyTrackId(profileFormData.songUrl)) {
      setIsSavingProfile(false);
      toast({ variant: "destructive", title: "Link lagu tidak dikenali", description: "Tempel link lagu dari Spotify, misalnya https://open.spotify.com/track/..." });
      return;
    }
    if (parseSpotifyTrackId(profileFormData.songUrl) && (!profileFormData.songTitle?.trim() || !profileFormData.songArtist?.trim())) {
      setIsSavingProfile(false);
      toast({ variant: "destructive", title: "Lengkapi data lagu", description: "Isi judul lagu dan penyanyinya juga." });
      return;
    }
    try {
      const rolesIdArray = typewriterIdInput.split(',').map(s => s.trim()).filter(Boolean);
      const rolesEnArray = typewriterEnInput.split(',').map(s => s.trim()).filter(Boolean);
      const dataToSave = {
        ...profileFormData,
        typewriterRolesId: rolesIdArray.length > 0 ? rolesIdArray : profileFormData.typewriterRolesId,
        typewriterRolesEn: rolesEnArray.length > 0 ? rolesEnArray : profileFormData.typewriterRolesEn,
      };
      await updateProfileAndStats(dataToSave, statsFormData);
      toast({ 
        title: "Profil Berhasil Diperbarui", 
        description: "Perubahan profil, kartu sorotan, narasi, dan statistik telah disimpan ke Firestore & disinkronkan." 
      });
    } catch (err: any) {
      console.error('[Admin] Profile update error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Memperbarui Profil", 
        description: err.message || "Terjadi kesalahan sistem." 
      });
    } finally {
      setIsSavingProfile(false);
    }
  };
  
  const handleContentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    try {
      await updateProfileAndStats({
        ...profileFormData,
        ...contentFormData,
      }, statsFormData);
      toast({ 
        title: "Konten Berhasil Diperbarui",
        description: "Judul dan subjudul seluruh seksi telah disimpan ke Firestore & diperbarui secara global."
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Gagal Menyimpan Konten",
        description: err.message || "Terjadi kesalahan saat menyimpan ke database."
      });
    }
  };

  const handleTechSkillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingTechSkill(true);
    try {
      const skillData = { ...techSkillForm };
      if (!editingTechSkillId) skillData.id = Date.now().toString();
      else skillData.id = editingTechSkillId;
      await addTechSkill(skillData as any);
      setTechSkillForm(initialTechSkillState);
      setEditingTechSkillId(null);
      toast({ title: editingTechSkillId ? "Skill Diperbarui" : "Skill Ditambahkan" });
    } catch (err: any) {
      console.error('[Admin] Tech skill submit error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Skill", 
        description: err.message || "Terjadi kesalahan sistem." 
      });
    } finally {
      setIsSavingTechSkill(false);
    }
  };

  const handleBlogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.titleId.trim() || !blogForm.contentId.trim()) {
      toast({ variant: "destructive", title: "Data Belum Lengkap", description: "Judul dan Konten (ID) wajib diisi." });
      return;
    }
    setIsSavingBlog(true);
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
      setBlogForm(initialBlogState);
      setEditingBlogId(null);
      toast({ title: editingBlogId ? "Artikel Berhasil Diperbarui" : "Artikel Berhasil Dipublikasikan" });
    } catch (err: any) {
      console.error('[Admin] Blog submit error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Artikel", 
        description: err.message || "Terjadi kesalahan sistem." 
      });
    } finally {
      setIsSavingBlog(false);
    }
  };

  const startEditTechSkill = (s: TechSkill) => {
    setEditingTechSkillId(s.id);
    setTechSkillForm(s);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJourneyImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    // ponytail: inline base64 capped at 500KB (~667KB encoded) to stay under Firestore's 1MB doc limit; move to Storage `experience/` once rules are deployed.
    if (file.size > MAX_JOURNEY_IMAGE_BYTES) {
      toast({
        variant: "destructive",
        title: "Berkas Terlalu Besar",
        description: "Ukuran maksimal foto/logo adalah 500KB. Harap kompres gambar terlebih dahulu."
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = typeof event.target?.result === 'string' ? event.target.result : '';
      if (!safeExperienceImageUrl(result)) {
        toast({
          variant: "destructive",
          title: "Berkas Tidak Valid",
          description: "Gagal memproses data gambar."
        });
        return;
      }
      setJourneyImgError(false);
      setJourneyForm(prev => ({ ...prev, imageUrl: result }));
    };
    reader.onerror = () => {
      toast({
        variant: "destructive",
        title: "Gagal Membaca Berkas",
        description: "Silakan coba unggah gambar lain."
      });
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 1 * 1024 * 1024) { // 1MB size limit
      toast({ 
        variant: "destructive", 
        title: "Berkas Terlalu Besar", 
        description: "Ukuran maksimal berkas adalah 1MB. Harap kompres gambar Anda."
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const url = event.target?.result as string;
      setter(url);
    };
    reader.readAsDataURL(file);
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
        ...profile,
        cvUrl: downloadUrl,
        cvFileName: safeName,
        cvUpdatedAt: new Date().toISOString(),
        cvStoragePath: newStoragePath,
      };

      await updateProfileAndStats(updatedProfile, stats);
      setProfileFormData(updatedProfile);
      setCvLinkInput(downloadUrl);
      setCvFileNameInput(safeName);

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
        description: err?.message || "Terjadi kesalahan saat menyimpan berkas CV.",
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
    if (!cvLinkInput.trim()) {
      toast({
        variant: "destructive",
        title: "Tautan Wajib Diisi",
        description: "Harap masukkan URL tautan CV yang valid (cth: link Google Drive atau URL berkas PDF).",
      });
      return;
    }

    const finalUrl = normalizeSafeCvLinkUrl(cvLinkInput);
    if (!finalUrl) {
      toast({
        variant: "destructive",
        title: "Tautan Tidak Valid",
        description: "Gunakan URL http:// atau https:// yang valid. Skema berbahaya (javascript:, data:, vbscript:, file:) tidak diizinkan.",
      });
      return;
    }

    const finalName = cvFileNameInput.trim() || 'Curriculum_Vitae_Nara_Andra_Tyaga.pdf';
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
      setProfileFormData(updatedProfile);
      setCvLinkInput(finalUrl);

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
      console.error('[Admin] Save CV link error:', err);
      toast({
        variant: "destructive",
        title: "Gagal Menyimpan Tautan CV",
        description: err.message || "Terjadi kesalahan saat menyimpan ke Firestore.",
      });
    } finally {
      setIsSavingCvLink(false);
    }
  };

  const handleDeleteCv = async () => {
    if (!profile?.cvUrl && !profile?.cvStoragePath) {
      toast({ variant: "destructive", title: "Tidak Ada CV", description: "Belum ada berkas atau tautan CV yang tersimpan." });
      return;
    }

    setIsDeletingCv(true);
    const storagePathToDelete = profile?.cvStoragePath;

    try {
      if (storagePathToDelete) {
        try {
          await cleanupOldCvStorage(storagePathToDelete, { deleteMetaDoc: true });
        } catch (storageErr) {
          console.warn('[Admin] CV storage delete warning:', storageErr);
        }
      }

      const updatedProfile: ProfileData = {
        ...profile,
        cvUrl: '',
        cvFileName: '',
        cvUpdatedAt: '',
        cvStoragePath: '',
      };

      await updateProfileAndStats(updatedProfile, stats);
      setProfileFormData(updatedProfile);
      setCvLinkInput('');
      setCvFileNameInput('');

      await revalidateCvSafely();

      toast({
        title: "CV Berhasil Dihapus",
        description: "Tautan/berkas CV telah dihapus dari sistem & tombol di halaman utama telah dinonaktifkan.",
      });
    } catch (err: any) {
      console.error('[Admin] Delete CV error:', err);
      toast({
        variant: "destructive",
        title: "Gagal Menghapus CV",
        description: err.message || "Terjadi kesalahan saat menghapus berkas/tautan.",
      });
    } finally {
      setIsDeletingCv(false);
    }
  };

  const startEditProject = (p: Project) => {
    setEditingProjectId(p.id);
    setProjectForm({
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
    } as any);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.titleId.trim()) {
      toast({ variant: "destructive", title: "Nama Proyek Wajib Diisi", description: "Harap masukkan nama proyek dalam bahasa Indonesia." });
      return;
    }
    setIsSavingProject(true);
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
      toast({ 
        title: editingProjectId ? "Proyek Berhasil Diperbarui" : "Unit Proyek Berhasil Disimpan",
        description: `Proyek "${projectPayload.titleId}" telah tersimpan ke basis data & cache portofolio telah direvalidasi.` 
      });
      setProjectForm(initialProjectState);
      setEditingProjectId(null);
    } catch (err: any) {
      console.error('[Admin] Submit project error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Proyek", 
        description: err.message || "Terjadi kesalahan saat menyimpan data ke Firestore." 
      });
    } finally {
      setIsSavingProject(false);
    }
  };

  const startEditCert = (c: Certificate) => {
    setEditingCertId(c.id);
    setCertForm({
      titleId: c.titleId || '',
      titleEn: c.titleEn || '',
      issuer: c.issuer || '',
      year: c.year || '',
      validUntil: c.validUntil || '',
      imageUrl: c.imageUrl || '',
      shortDescriptionId: c.shortDescriptionId || '',
      shortDescriptionEn: c.shortDescriptionEn || '',
      fullDescriptionId: c.fullDescriptionId || '',
      fullDescriptionEn: c.fullDescriptionEn || '',
      credentialUrl: c.credentialUrl || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certForm.titleId.trim()) {
      toast({ variant: "destructive", title: "Judul Kredensial Wajib Diisi", description: "Harap masukkan judul sertifikat." });
      return;
    }
    setIsSavingCert(true);
    try {
      const certPayload: Certificate = {
        id: editingCertId || Date.now().toString(),
        titleId: certForm.titleId.trim(),
        titleEn: certForm.titleEn?.trim() || certForm.titleId.trim(),
        issuer: certForm.issuer?.trim() || '',
        year: certForm.year?.trim() || '',
        validUntil: certForm.validUntil?.trim() || '',
        imageUrl: certForm.imageUrl?.trim() || '',
        shortDescriptionId: certForm.shortDescriptionId?.trim() || '',
        shortDescriptionEn: certForm.shortDescriptionEn?.trim() || '',
        fullDescriptionId: certForm.fullDescriptionId?.trim() || '',
        fullDescriptionEn: certForm.fullDescriptionEn?.trim() || '',
        credentialUrl: certForm.credentialUrl?.trim() || '',
      };
      await addCertificate(certPayload);
      toast({ 
        title: editingCertId ? "Kredensial Diperbarui" : "Kredensial Berhasil Disimpan",
        description: `Sertifikat "${certPayload.titleId}" berhasil disimpan.` 
      });
      setCertForm(initialCertState);
      setEditingCertId(null);
    } catch (err: any) {
      console.error('[Admin] Submit certificate error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Kredensial", 
        description: err.message || "Terjadi kesalahan sistem." 
      });
    } finally {
      setIsSavingCert(false);
    }
  };

  const startEditJourney = (e: Experience) => {
    setEditingJourneyId(e.id);
    setJourneyImgError(false);
    setJourneyForm({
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
    setIsSavingJourney(true);
    try {
      const expPayload: Experience = {
        id: editingJourneyId || Date.now().toString(),
        year: journeyForm.year.trim(),
        titleId: journeyForm.titleId.trim(),
        titleEn: journeyForm.titleEn?.trim() || journeyForm.titleId.trim(),
        company: journeyForm.company?.trim() || '',
        type: journeyForm.type?.trim() || '',
        imageUrl,
        descriptionId: journeyForm.descriptionId?.trim() || '',
        descriptionEn: journeyForm.descriptionEn?.trim() || '',
        activitiesId: toLines(journeyForm.activitiesId),
        activitiesEn: toLines(journeyForm.activitiesEn),
      };
      await addExperience(expPayload);
      toast({ 
        title: editingJourneyId ? "Perjalanan Karir Diperbarui" : "Perjalanan Karir Berhasil Disimpan",
        description: `Catatan timeline "${expPayload.titleId}" berhasil disimpan.` 
      });
      setJourneyImgError(false);
      setJourneyForm(initialJourneyState);
      setEditingJourneyId(null);
    } catch (err: any) {
      console.error('[Admin] Submit journey error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Karir", 
        description: err.message || "Terjadi kesalahan sistem." 
      });
    } finally {
      setIsSavingJourney(false);
    }
  };

  const startEditBlog = (b: BlogPost) => {
    setEditingBlogId(b.id);
    setBlogForm({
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
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startEditTestimonial = (t: Testimonial) => {
    setEditingTestimonialId(t.id);
    setTestimonialForm({
      name: t.name || '',
      roleId: t.roleId || '',
      roleEn: t.roleEn || '',
      contentId: t.contentId || '',
      contentEn: t.contentEn || '',
      avatarUrl: t.avatarUrl || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTestimonialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testimonialForm.name.trim() || !testimonialForm.contentId.trim()) {
      toast({ variant: 'destructive', title: 'Data Belum Lengkap', description: 'Nama dan Isi Testimoni (ID) wajib diisi.' });
      return;
    }
    setIsSavingTestimonial(true);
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
      toast({
        title: editingTestimonialId ? 'Testimoni Diperbarui' : 'Testimoni Ditambahkan',
        description: `Testimoni dari "${testimonialForm.name}" berhasil disimpan.`,
      });
      setTestimonialForm(initialTestimonialState);
      setEditingTestimonialId(null);
    } catch (err: any) {
      console.error('[Admin] Submit testimonial error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Testimoni", 
        description: err.message || "Terjadi kesalahan sistem." 
      });
    } finally {
      setIsSavingTestimonial(false);
    }
  };

  const cancelEdit = () => {
    setEditingProjectId(null); setEditingCertId(null); setEditingJourneyId(null); setEditingTechSkillId(null); setEditingBlogId(null); setEditingShortLinkId(null); setEditingTestimonialId(null);
    setJourneyImgError(false);
    setProjectForm(initialProjectState); setCertForm(initialCertState); setJourneyForm(initialJourneyState); setTechSkillForm(initialTechSkillState); setBlogForm(initialBlogState); setShortLinkForm(initialShortLinkState); setTestimonialForm(initialTestimonialState);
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
      toast({ title: editingShortLinkId ? 'Short Link Diperbarui' : 'Short Link Dibuat', description: `/l/${cleanSlug}` });
      setShortLinkForm(initialShortLinkState);
      setEditingShortLinkId(null);
    } catch (err: any) {
      console.error('[Admin] Short link submit error:', err);
      toast({ 
        variant: "destructive", 
        title: "Gagal Menyimpan Short Link", 
        description: err.message || "Terjadi kesalahan sistem." 
      });
    }
  };

  const startEditShortLink = (link: ShortLink) => {
    setEditingShortLinkId(link.slug);
    setShortLinkForm({
      slug: link.slug,
      originalUrl: link.originalUrl,
      title: link.title || '',
      description: link.description || '',
      isActive: link.isActive,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    router.push('/');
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
        <div className="bg-destructive text-destructive-foreground py-2 px-6 flex items-center justify-center gap-2 sticky top-0 z-[60]">
          <WifiOff className="h-4 w-4" /><span className="text-[10px] font-black uppercase tracking-widest">Sistem Berjalan Offline</span>
        </div>
      )}

      <header className={cn(
        "bg-background/80 backdrop-blur-sm border-b h-16 sm:h-20 sticky top-0 z-50 flex items-center justify-between px-4 sm:px-8 transition-transform duration-500",
        isHeaderVisible ? "translate-y-0" : "-translate-y-full"
      )}>
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <Button variant="ghost" size="icon" onClick={() => router.push('/')} className="rounded-xl h-9 w-9 sm:h-10 sm:w-10 shrink-0"><ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" /></Button>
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
              className="rounded-xl h-9 sm:h-10 px-2.5 sm:px-3 text-[9px] sm:text-[10px] font-black uppercase tracking-wider gap-1.5"
            >
              {isSendingVerification ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />}
              <span className="hidden sm:inline">Verifikasi Email</span>
            </Button>
          )}
          <Button variant="ghost" onClick={handleLogout} className="text-foreground hover:bg-muted rounded-xl h-9 sm:h-10 px-2 sm:px-4 text-[10px] font-black uppercase tracking-widest gap-2 shrink-0">
            <LogOut className="h-4 w-4" /><span className="hidden sm:inline">KELUAR</span>
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-3 sm:px-6 py-6 sm:py-12">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8 sm:space-y-12">
          <div className={cn("flex justify-center sticky z-40 transition-all duration-500", isHeaderVisible ? "top-[68px] sm:top-24" : "top-4")}>
            <TabsList className="bg-card border border-border shadow-2xl p-1.5 sm:p-2 rounded-2xl sm:rounded-[2.5rem] w-full max-w-5xl grid grid-cols-6 sm:flex sm:flex-wrap sm:justify-center gap-1 h-auto">
              <TabsTrigger value="advisor" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row border-2 border-primary/20 data-[state=active]:border-primary"><Sparkles className="h-4 w-4 text-primary data-[state=active]:text-primary-foreground" /><span className="hidden sm:inline">AI ADVISOR</span><span className="sm:hidden text-[7px]">ADVISOR</span></TabsTrigger>
              <TabsTrigger value="profile" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><UserCircle className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">IDENTITAS</span><span className="sm:hidden text-[7px]">PROFIL</span></TabsTrigger>
              <TabsTrigger value="resume" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><FileText className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">CV / RESUME</span><span className="sm:hidden text-[7px]">RESUME</span></TabsTrigger>
              <TabsTrigger value="content" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><Edit className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">KONTEN</span><span className="sm:hidden text-[7px]">KONTEN</span></TabsTrigger>
              <TabsTrigger value="projects" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><Briefcase className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">PROYEK</span><span className="sm:hidden text-[7px]">PROYEK</span></TabsTrigger>
              <TabsTrigger value="certificates" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><Award className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">SERTIFIKAT</span><span className="sm:hidden text-[7px]">SERTIF</span></TabsTrigger>
              <TabsTrigger value="journey" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><History className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">JOURNEY</span><span className="sm:hidden text-[7px]">KARIR</span></TabsTrigger>
              <TabsTrigger value="techstack" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><Terminal className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">TECH STACK</span><span className="sm:hidden text-[7px]">TECH</span></TabsTrigger>
              <TabsTrigger value="blogs" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><BookOpen className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">BLOG</span><span className="sm:hidden text-[7px]">BLOG</span></TabsTrigger>
              <TabsTrigger value="testimonials" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><Star className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">TESTIMONI</span><span className="sm:hidden text-[7px]">TESTI</span></TabsTrigger>
              <TabsTrigger value="links" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><LinkIcon className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">SHORT LINK</span><span className="sm:hidden text-[7px]">LINK</span></TabsTrigger>
              <TabsTrigger value="guestbook" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row">
                <BookOpen className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">BUKU TAMU</span><span className="sm:hidden text-[7px]">TAMU</span>
              </TabsTrigger>
              <TabsTrigger value="messages" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row relative">
                <Mail className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">PESAN</span><span className="sm:hidden text-[7px]">PESAN</span>
                {messages.length > 0 && <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-2 h-2 bg-destructive rounded-full animate-pulse" />}
              </TabsTrigger>
              <TabsTrigger value="system" className="rounded-xl sm:rounded-[1.8rem] font-black uppercase text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest gap-1 sm:gap-2 px-2 sm:px-5 py-3 sm:py-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all flex-col sm:flex-row"><Settings className="h-4 w-4 sm:h-4 sm:w-4" /><span className="hidden sm:inline">SISTEM</span><span className="sm:hidden text-[7px]">SISTEM</span></TabsTrigger>
            </TabsList>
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
                onNavigateTab={(tab) => {
                  setActiveTab(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </TabsContent>
          )}

          {activeTab === 'profile' && (
            <TabsContent value="profile" className="animate-in fade-in slide-in-from-bottom-8 duration-500">
              <form onSubmit={handleProfileSubmit} className="space-y-20">
                <div className="grid lg:grid-cols-12 gap-10">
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
                         <div className="grid gap-4">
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
                                     className="text-[9px] text-primary hover:underline font-bold uppercase"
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
                            profile?.cvUrl ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"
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
                          onClick={() => { setActiveTab('resume'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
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
                              parseSpotifyTrackId(profileFormData.songUrl) ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-destructive/15 text-destructive"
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
                            className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-primary hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" /> Cek lagunya di Spotify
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
                              <h4 className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">Profil Masih Bernilai &quot;Portfolio Owner&quot;</h4>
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
                              setTypewriterIdInput('Pengembang Full-Stack, Desainer UI/UX, Ahli Firebase, Siswa PPLG');
                              setTypewriterEnInput('Full-Stack Developer, UI/UX Designer, Firebase Expert, Software Engineering Student');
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
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleAITranslate('profile', profileFormData, setProfileFormData)}
                            className="rounded-xl bg-primary/10 text-primary h-11 px-5 font-black uppercase gap-2 hover:bg-primary hover:text-primary-foreground transition-all shrink-0"
                            disabled={isTranslating === 'profile'}
                          >
                            {isTranslating === 'profile' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                            <span>SINKRONISASI AI (OTOMATIS)</span>
                          </Button>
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
                              value={typewriterIdInput}
                              onChange={e => setTypewriterIdInput(e.target.value)}
                              className="h-16 rounded-2xl bg-muted/30 border-none px-6 font-mono text-xs"
                              placeholder="Pengembang Full-Stack, Desainer UI/UX, Ahli Firebase, Siswa PPLG"
                            />
                          </div>
                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1">Daftar Peran Bergulir (EN)</label>
                            <Input
                              value={typewriterEnInput}
                              onChange={e => setTypewriterEnInput(e.target.value)}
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
                              className="h-8 px-3 rounded-xl text-xs font-bold border-border/80 hover:border-primary/50 hover:bg-primary/10 transition-all"
                            >
                              {preset.name}
                            </Button>
                          ))}
                        </div>

                        {/* 4 Cards Grid */}
                        <div className="grid md:grid-cols-2 gap-6">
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
                                <div className="flex items-center justify-between gap-3">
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
                <Button type="submit" className="w-full h-14 rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-2xl hover:scale-[1.01] transition-all">MUTAKHIRKAN SELURUH IDENTITAS DIGITAL</Button>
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
                    profile?.cvUrl ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30" : "bg-muted text-muted-foreground"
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
                      <div className="flex items-center gap-5 min-w-0">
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
                        className="rounded-xl text-[10px] font-black uppercase tracking-wider gap-1.5 h-9 flex-1 sm:flex-initial"
                      >
                        <LinkIcon className="h-3.5 w-3.5" />
                        <span>Tautan / Link (Instan)</span>
                      </Button>
                      <Button
                        type="button"
                        variant={cvInputMode === 'upload' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setCvInputMode('upload')}
                        className="rounded-xl text-[10px] font-black uppercase tracking-wider gap-1.5 h-9 flex-1 sm:flex-initial"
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

                      <div className="grid gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                            <span>URL Tautan CV / Resume (Wajib)</span>
                            <span className="text-[9px] text-primary font-normal">cth: link Google Drive, Dropbox, Notion, Direct PDF</span>
                          </label>
                          <Input
                            value={cvLinkInput}
                            onChange={(e) => setCvLinkInput(e.target.value)}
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
                            value={cvFileNameInput}
                            onChange={(e) => setCvFileNameInput(e.target.value)}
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
                        className="w-full h-14 rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-xl hover:scale-[1.01] transition-all gap-2"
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

                      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-600 dark:text-amber-400 space-y-1">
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
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-2">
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
                    className="rounded-xl font-black text-xs uppercase gap-2 h-11 px-5 border-border/80 hover:bg-primary/10 hover:text-primary transition-all"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Pratinjau /resume ↗</span>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="p-6 sm:p-10 pt-4 space-y-6">
                <form onSubmit={handleProfileSubmit} className="space-y-6">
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
                    disabled={isSavingProfile}
                    className="w-full h-12 rounded-xl font-black uppercase text-xs tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg transition-all"
                  >
                    {isSavingProfile ? 'Menyimpan...' : 'Simpan Kustomisasi Resume ATS'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          )}
          
          {activeTab === 'content' && (
            <TabsContent value="content" className="animate-in fade-in slide-in-from-bottom-8 duration-500">
            <form onSubmit={handleContentSubmit} className="max-w-4xl mx-auto space-y-12">
              <Card className="rounded-[2.5rem] shadow-none border-none bg-transparent">
                <CardHeader className="p-0 pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <CardTitle className="font-black text-3xl uppercase tracking-normal">Manajemen Konten Halaman</CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">Sunting teks judul &amp; narasi seluruh bagian situs.</CardDescription>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleAITranslate('content', contentFormData, setContentFormData)}
                    className="rounded-xl bg-primary/10 text-primary h-11 px-5 font-black uppercase gap-2 hover:bg-primary hover:text-primary-foreground transition-all shrink-0"
                    disabled={isTranslating === 'content'}
                  >
                    {isTranslating === 'content' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                    <span>SINKRONISASI AI (OTOMATIS)</span>
                  </Button>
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
              <Button type="submit" className="w-full h-14 rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-2xl hover:scale-[1.01] transition-all">SIMPAN PERUBAHAN KONTEN</Button>
            </form>
          </TabsContent>
          )}

          {activeTab === 'projects' && (
            <TabsContent value="projects" className="grid xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="xl:col-span-8">
               <Card className="rounded-[2.5rem] shadow-none border-none bg-transparent">
                <CardHeader className="p-0 pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <CardTitle className="font-black  text-3xl uppercase tracking-normal">{editingProjectId ? 'Ubah Data Proyek' : 'Deploy Proyek Baru'}</CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">Arsip Arsitektur Sistem & Rekayasa Kode</CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="button" size="sm" onClick={handleGenerateProjectDescription} className="rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground h-12 px-5 font-black uppercase gap-2 transition-all" disabled={isGeneratingProjectDesc}>
                      {isGeneratingProjectDesc ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                      <span>SARANKAN DESKRIPSI (AI)</span>
                    </Button>
                    <Button type="button" size="sm" onClick={() => handleAITranslate('projects', projectForm, setProjectForm)} className="rounded-xl bg-primary/10 text-primary h-12 px-6 font-black uppercase" disabled={isTranslating === 'projects'}>
                      {isTranslating === 'projects' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} SINKRONISASI AI (OTOMATIS)
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {editingProjectId && (
                    <div className="mb-6 flex items-center justify-between p-4 rounded-2xl bg-primary/10 border border-primary/20 animate-in fade-in">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-primary text-primary-foreground font-black uppercase text-[10px]">
                          Mode Ubah Proyek
                        </Badge>
                        <span className="text-xs font-bold text-foreground truncate max-w-md">
                          Sedang menyunting: <span className="text-primary font-black">&quot;{projectForm.titleId || 'Tanpa Judul'}&quot;</span>
                        </span>
                      </div>
                      <Button type="button" variant="ghost" size="sm" onClick={cancelEdit} className="text-xs font-black uppercase text-muted-foreground hover:text-foreground">
                        <X className="h-3.5 w-3.5 mr-1" /> Batalkan
                      </Button>
                    </div>
                  )}
                  <form onSubmit={handleProjectSubmit} className="space-y-12">
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-primary/20 text-primary text-[9px] font-black">ID</span>
                          Nama Proyek (Indonesia) *
                        </label>
                        <Input required value={projectForm.titleId} onChange={e => setProjectForm({...projectForm, titleId: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="Contoh: Portofolio Pribadi" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-primary/20 text-primary text-[9px] font-black">EN</span>
                          Project Name (English)
                        </label>
                        <Input value={projectForm.titleEn} onChange={e => setProjectForm({...projectForm, titleEn: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" placeholder="Example: Personal Portfolio Website" />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-primary/20 text-primary text-[9px] font-black">ID</span>
                          Ringkasan Singkat (Indonesia) (Tampil di Kartu Proyek)
                        </label>
                        <Textarea placeholder="Deskripsi ringkas 1-2 kalimat untuk kartu portofolio..." value={projectForm.shortDescriptionId} onChange={e => setProjectForm({...projectForm, shortDescriptionId: e.target.value})} className="h-28 rounded-2xl bg-muted/30 border-none p-5" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-primary/20 text-primary text-[9px] font-black">EN</span>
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
                    <div className="flex gap-4">
                      <Button type="submit" disabled={isSavingProject} className="flex-1 h-14 rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-xl">
                        {isSavingProject ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {editingProjectId ? 'MENYIMPAN PERUBAHAN...' : 'MEMUBLIKASIKAN...'}
                          </>
                        ) : (
                          editingProjectId ? 'SIMPAN PERUBAHAN PROYEK' : 'PUBLIKASIKAN PROYEK'
                        )}
                      </Button>
                      {editingProjectId && <Button type="button" variant="outline" onClick={cancelEdit} className="h-14 rounded-2xl font-black uppercase"><X className="h-4 w-4 mr-2" /> BATALKAN</Button>}
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
            <div className="xl:col-span-4 space-y-8">
               <h3 className="font-black text-[11px] uppercase tracking-[0.4em] px-4 text-primary">REPOSITORI AKTIF ({projects.length})</h3>
               <div className="grid gap-4">
                  {projects.map(p => {
                    const hasDemo = p.demoUrl && p.demoUrl.startsWith('http');
                    return (
                      <Card key={p.id} className="p-5 flex gap-5 items-center group bg-card border-none hover:bg-muted/30 transition-all rounded-2xl shadow-sm overflow-hidden">
                        <div className="w-16 h-16 rounded-xl bg-muted overflow-hidden shrink-0 flex items-center justify-center">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.titleId} loading="lazy" decoding="async" />
                          ) : (
                            <Laptop className="h-6 w-6 text-muted-foreground/30" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          {hasDemo ? (
                            <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 group/link hover:text-primary transition-colors">
                              <h4 className="font-black truncate text-sm group-hover/link:underline">{p.titleId}</h4>
                              <ExternalLink className="h-3 w-3 text-muted-foreground group-hover/link:text-primary transition-all shrink-0" />
                            </a>
                          ) : (
                            <h4 className="font-black truncate text-sm">{p.titleId}</h4>
                          )}
                          <p className="text-[9px] font-bold text-muted-foreground uppercase">{p.type}</p>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          <Button variant="ghost" size="icon" onClick={() => setFeaturedProject(p.id)} className={cn("h-10 w-10 rounded-xl", p.featured ? "text-primary" : "text-muted-foreground")}><Star className={cn("h-4 w-4", p.featured && "fill-current")} /></Button>
                          <Button variant="ghost" size="icon" onClick={() => startEditProject(p)} className="text-primary h-10 w-10 rounded-xl"><Edit3 className="h-4 w-4" /></Button>
                          {isSuper && <Button variant="ghost" size="icon" onClick={() => requestDelete('Hapus proyek ini?', `Proyek "${p.titleId}" akan dihapus permanen.`, () => deleteProject(p.id))} aria-label={`Hapus proyek ${p.titleId}`} title="Hapus Proyek" className="text-destructive h-10 w-10 rounded-xl"><Trash2 className="h-4 w-4" /></Button>}
                        </div>
                      </Card>
                    )
                  })}
               </div>
            </div>
          </TabsContent>
          )}

          {activeTab === 'certificates' && (
            <TabsContent value="certificates" className="grid xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="xl:col-span-8">
               <Card className="rounded-[2.5rem] shadow-none border-none bg-transparent">
                <CardHeader className="p-0 pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <CardTitle className="font-black  text-3xl uppercase tracking-normal">{editingCertId ? 'Mutakhirkan Kredensial' : 'Daftarkan Kredensial'}</CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">Validasi Validitas & Akreditasi Industri</CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="button" size="sm" onClick={handleGenerateCertDescription} className="rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground h-12 px-5 font-black uppercase gap-2 transition-all" disabled={isGeneratingCertDesc}>
                      {isGeneratingCertDesc ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                      <span>DESKRIPSI AI</span>
                    </Button>
                    <Button type="button" size="sm" onClick={() => handleAITranslate('certificates', certForm, setCertForm)} className="rounded-xl bg-primary/10 text-primary h-12 px-6 font-black uppercase" disabled={isTranslating === 'certificates'}>
                      {isTranslating === 'certificates' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} SINKRONISASI AI
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <form onSubmit={handleCertSubmit} className="space-y-12">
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
                    <div className="flex gap-4">
                      <Button type="submit" disabled={isSavingCert} className="flex-1 h-14 rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-xl">
                        {isSavingCert ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {editingCertId ? 'MENYIMPAN PERUBAHAN...' : 'MENYIMPAN...'}
                          </>
                        ) : (
                          editingCertId ? 'SIMPAN PERUBAHAN KREDENSIAL' : 'SIMPAN KREDENSIAL'
                        )}
                      </Button>
                      {editingCertId && <Button type="button" variant="outline" onClick={cancelEdit} className="h-14 rounded-2xl font-black uppercase"><X className="h-4 w-4 mr-2" /> BATAL</Button>}
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
            <div className="xl:col-span-4 space-y-8">
               <h3 className="font-black text-[11px] uppercase tracking-[0.4em] px-4 text-primary">PUSAT KREDENSIAL ({certificates.length})</h3>
               <div className="grid gap-4">
                  {certificates.map(c => (
                    <Card key={c.id} className="p-5 flex gap-5 items-center group bg-card border-none hover:bg-muted/30 transition-all rounded-2xl shadow-sm overflow-hidden">
                      <div className="w-16 h-16 rounded-xl bg-muted overflow-hidden shrink-0 flex items-center justify-center">
                        {c.imageUrl && !c.imageUrl.includes('application/pdf') ? (
                          <img src={c.imageUrl} className="w-full h-full object-cover" alt={c.titleId} loading="lazy" decoding="async" />
                        ) : (
                          <FileText className="h-6 w-6 text-primary" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0"><h4 className="font-black truncate text-sm">{c.titleId}</h4><p className="text-[9px] font-bold text-muted-foreground uppercase">{c.issuer}</p></div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <Button variant="ghost" size="icon" onClick={() => startEditCert(c)} className="text-primary h-10 w-10 rounded-xl"><Edit3 className="h-4 w-4" /></Button>
                        {isSuper && <Button variant="ghost" size="icon" onClick={() => requestDelete('Hapus sertifikat ini?', `Sertifikat "${c.titleId}" akan dihapus permanen.`, () => deleteCertificate(c.id))} aria-label={`Hapus sertifikat ${c.titleId}`} title="Hapus Sertifikat" className="text-destructive h-10 w-10 rounded-xl"><Trash2 className="h-4 w-4" /></Button>}
                      </div>
                    </Card>
                  ))}
               </div>
            </div>
          </TabsContent>
          )}

          {activeTab === 'journey' && (
            <TabsContent value="journey" className="grid xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="xl:col-span-8">
               <Card className="rounded-[2.5rem] shadow-none border-none bg-transparent">
                <CardHeader className="p-0 pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <CardTitle className="font-black  text-3xl uppercase tracking-normal">{editingJourneyId ? 'Ubah Milestone' : 'Catat Milestone Karir'}</CardTitle>
                    <CardDescription className="text-[10px] uppercase font-bold tracking-[0.3em]">Log Kronologis Riwayat Profesional & Akademik</CardDescription>
                  </div>
                  <Button type="button" size="sm" onClick={() => handleAITranslate('journey', journeyForm, setJourneyForm)} className="rounded-xl bg-primary/10 text-primary h-12 px-6 font-black uppercase" disabled={isTranslating === 'journey'}>
                    {isTranslating === 'journey' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} SINKRONISASI AI
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <form onSubmit={handleJourneySubmit} className="space-y-12">
                    <div className="grid md:grid-cols-3 gap-8">
                      <div className="space-y-3"><label htmlFor="journey-year" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Periode Waktu</label><Input id="journey-year" required placeholder="Cth: 2023 - Sekarang" value={journeyForm.year} onChange={e => setJourneyForm({...journeyForm, year: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                      <div className="space-y-3"><label htmlFor="journey-company" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Entitas Organisasi</label><Input id="journey-company" required value={journeyForm.company} onChange={e => setJourneyForm({...journeyForm, company: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                      <div className="space-y-3"><label htmlFor="journey-type" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Tipe (opsional)</label><Input id="journey-type" placeholder="Cth: Sekolah, Magang, Kerja, Organisasi" value={journeyForm.type} onChange={e => setJourneyForm({...journeyForm, type: e.target.value})} className="h-16 rounded-2xl bg-muted/30 border-none px-6" /></div>
                    </div>
                    <div className="space-y-3">
                      <label htmlFor="journey-image-url" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Foto / Logo Sekolah atau Perusahaan (opsional)</label>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Input id="journey-image-url" placeholder="https://... atau unggah file" value={journeyForm.imageUrl} onChange={e => { setJourneyImgError(false); setJourneyForm({...journeyForm, imageUrl: e.target.value}); }} className="h-16 flex-1 rounded-2xl bg-muted/30 border-none px-6" />
                        <input
                          ref={journeyFileInputRef}
                          id="journey-image-file"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                          className="hidden"
                          onChange={handleJourneyImageUpload}
                        />
                        <Button type="button" variant="outline" onClick={() => journeyFileInputRef.current?.click()} className="h-16 rounded-2xl px-6 font-black uppercase text-xs shrink-0">
                          <Upload className="h-4 w-4 mr-2" /> Unggah Foto
                        </Button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">Format PNG, JPG, WebP, AVIF, atau GIF. Maksimal 500KB bila diunggah langsung.</p>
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
                            className="text-destructive hover:text-destructive rounded-xl font-bold text-xs"
                          >
                            <X className="h-4 w-4 mr-1" /> Hapus foto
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
                    <div className="flex gap-4">
                      <Button type="submit" disabled={isSavingJourney} className="flex-1 h-14 rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-xl">
                        {isSavingJourney ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {editingJourneyId ? 'MENYIMPAN PERUBAHAN...' : 'MENYIMPAN...'}
                          </>
                        ) : (
                          editingJourneyId ? 'SIMPAN PERUBAHAN JALUR KARIR' : 'CATAT MILESTONE'
                        )}
                      </Button>
                      {editingJourneyId && <Button type="button" variant="outline" onClick={cancelEdit} className="h-14 rounded-2xl font-black uppercase"><X className="h-4 w-4 mr-2" /> BATAL</Button>}
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
            <div className="xl:col-span-4 space-y-8">
               <h3 className="font-black text-[11px] uppercase tracking-[0.4em] px-4 text-primary">KRONOLOGI ({experiences.length})</h3>
               <div className="grid gap-4">
                  {[...experiences].sort((a,b) => b.year.localeCompare(a.year)).map(exp => (
                    <Card key={exp.id} className="p-5 flex gap-5 items-center group bg-card border-none hover:bg-muted/30 transition-all rounded-2xl shadow-sm overflow-hidden">
                      {exp.imageUrl ? (
                        <ExperienceThumb exp={exp} className="h-12 w-12 rounded-xl border border-border" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0"><History className="h-6 w-6" /></div>
                      )}
                      <div className="flex-1 min-w-0"><h4 className="font-black truncate text-sm">{exp.titleId}</h4><p className="text-[9px] font-bold text-muted-foreground uppercase">{exp.year} @ {exp.company}</p></div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <Button variant="ghost" size="icon" onClick={() => startEditJourney(exp)} className="text-primary h-10 w-10 rounded-xl"><Edit3 className="h-4 w-4" /></Button>
                        {isSuper && <Button variant="ghost" size="icon" onClick={() => requestDelete('Hapus riwayat ini?', `Riwayat "${exp.titleId}" (${exp.year}) akan dihapus permanen.`, () => deleteExperience(exp.id))} aria-label={`Hapus riwayat ${exp.titleId}`} title="Hapus Riwayat" className="text-destructive h-10 w-10 rounded-xl"><Trash2 className="h-4 w-4" /></Button>}
                      </div>
                    </Card>
                  ))}
               </div>
            </div>
          </TabsContent>
          )}

          {activeTab === 'guestbook' && (
            <TabsContent value="guestbook" className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
              <div className="flex flex-wrap items-center justify-between gap-4 px-6">
                <div>
                  <h3 className="text-3xl font-black tracking-normal uppercase">Moderasi Buku Tamu</h3>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">Baca Langsung dari Firestore (Termasuk Catatan Tersembunyi)</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-primary/10 text-primary border-primary/20 h-8 px-4 font-black rounded-xl">{adminGuestbookEntries.length} Catatan</Badge>
                  <Button variant="outline" size="sm" onClick={fetchAdminGuestbook} disabled={isLoadingGuestbook} className="rounded-xl h-8 text-[10px] font-black uppercase tracking-widest">
                    {isLoadingGuestbook ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Muat Ulang'}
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
                <div className="flex flex-col items-center justify-center py-32 space-y-4 opacity-40">
                  <BookOpen className="h-16 w-16" />
                  <p className="text-xs font-black uppercase tracking-widest">Belum ada catatan di buku tamu.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {adminGuestbookEntries.map((entry) => {
                    const isVisible = entry.isApproved !== false;
                    return (
                      <Card key={entry.id} className="rounded-[2rem] border border-border/50 bg-card/60 shadow-lg">
                        <CardContent className="p-6 space-y-4">
                          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-black text-base">{entry.name}</h4>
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
                            <div className="flex items-center gap-2 shrink-0">
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={togglingGuestbookId === entry.id}
                                onClick={() => handleToggleGuestbookApproval(entry)}
                                className="rounded-xl text-[10px] font-black uppercase tracking-wider"
                              >
                                {togglingGuestbookId === entry.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : isVisible ? (
                                  'Sembunyikan'
                                ) : (
                                  'Tampilkan'
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteGuestbook(entry.id, entry.name)}
                                className="h-9 w-9 rounded-xl text-destructive hover:bg-destructive/10"
                                aria-label="Hapus catatan buku tamu"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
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
             <div className="flex items-center justify-between px-6">
                <div>
                  <h3 className="text-3xl font-black  tracking-normal uppercase">Inbound Messages</h3>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em]">Log Transmisi Pesan Pengunjung</p>
                </div>
                <Badge className="bg-primary/10 text-primary border-primary/20 h-8 px-4 font-black rounded-xl">{messages.length} Records</Badge>
             </div>
             
             {messages.length === 0 ? (
               <div className="flex flex-col items-center justify-center py-32 space-y-4 opacity-30">
                  <Mail className="h-16 w-16" />
                  <p className="text-xs font-black uppercase tracking-widest">Belum ada transmisi pesan masuk</p>
               </div>
             ) : (
               <div className="grid gap-6">
                 {[...messages].sort((a,b) => (new Date(b.createdAt || 0).getTime()) - (new Date(a.createdAt || 0).getTime())).map(msg => (
                    <Card key={msg.id} className="rounded-[2rem] border-none bg-card/50 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all group overflow-hidden">
                       <CardContent className="p-8">
                          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                             <div className="flex gap-4 items-center">
                                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                   <User className="h-7 w-7" />
                                </div>
                                <div>
                                   <h4 className="font-black text-lg">{msg.name}</h4>
                                   <p className="text-xs font-bold text-primary tracking-widest uppercase">{msg.email}</p>
                                </div>
                             </div>
                             <div className="flex items-center gap-4">
                                <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest bg-muted px-3 py-1.5 rounded-lg">
                                   {new Date(msg.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                </span>
                                {isSuper && (
                                   <Button variant="ghost" size="icon" onClick={() => requestDelete('Hapus pesan ini?', `Pesan dari "${msg.name}" akan dihapus permanen.`, () => deleteMessage(msg.id))} aria-label={`Hapus pesan dari ${msg.name}`} title="Hapus Pesan" className="h-10 w-10 rounded-xl text-destructive hover:bg-destructive/10">
                                      <Trash2 className="h-5 w-5" />
                                   </Button>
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
                <CardHeader className="px-0 pt-0">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <CardTitle className="text-2xl sm:text-3xl font-black uppercase tracking-tight">Katalog Teknologi</CardTitle>
                      <CardDescription className="mt-1">Manajemen skill dan teknologi yang dikuasai.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      <Badge className="h-8 px-4 rounded-full text-xs font-black bg-primary/10 text-primary border-primary/20">
                        {techSkills.length} Skill{techSkills.length !== 1 ? 's' : ''}
                      </Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await seedDefaultTechSkills();
                          toast({ title: "12 Skill Bawaan Dimuat", description: "Skill bawaan portofolio berhasil dimasukkan ke basis data." });
                        }}
                        className="rounded-xl text-xs font-black uppercase tracking-wider h-8 border-primary/30 text-primary hover:bg-primary/10"
                      >
                        <Sparkles className="h-3.5 w-3.5 mr-1.5" /> Muat 12 Skill Bawaan
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-0 pt-6 space-y-10">
                   {/* ── Add/Edit Form ── */}
                   <form onSubmit={handleTechSkillSubmit} className="space-y-6 p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-muted/30 border border-border/50">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs sm:text-sm font-black uppercase tracking-widest flex items-center gap-2">
                           <Terminal className="h-4 w-4 text-primary" /> {editingTechSkillId ? 'Edit Skill' : 'Tambah Skill Baru'}
                        </h3>
                        {editingTechSkillId && (
                          <Button type="button" variant="ghost" size="sm" onClick={cancelEdit} className="rounded-xl text-[10px] font-black uppercase gap-1 h-8">
                            <X className="h-3 w-3" /> Batal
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
                                className="flex-1 accent-primary h-2 cursor-pointer" 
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
                             <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl border-2 border-primary/20 hover:border-primary/50 overflow-hidden shrink-0 cursor-pointer flex items-center justify-center bg-background group transition-all shadow-sm hover:shadow-md" title="Pilih Warna">
                               <input 
                                 type="color" 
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
                                   "px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase transition-all",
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
                         {editingTechSkillId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                         {editingTechSkillId ? 'Simpan Perubahan' : 'Tambahkan Skill'}
                      </Button>
                   </form>

                   {/* ── Skills List ── */}
                   {techSkills.length === 0 ? (
                     <div className="text-center py-16 space-y-4">
                       <Terminal className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                       <p className="text-sm text-muted-foreground">Belum ada skill tersimpan di database. Tambahkan dari form di atas atau muat 12 skill bawaan.</p>
                       <Button
                         type="button"
                         onClick={async () => {
                           await seedDefaultTechSkills();
                           toast({ title: "12 Skill Bawaan Dimuat", description: "12 skill bawaan portofolio berhasil dimasukkan ke basis data." });
                         }}
                         className="rounded-xl font-black uppercase tracking-wider gap-2 h-11"
                       >
                         <Sparkles className="h-4 w-4" /> Muat 12 Skill Bawaan Portofolio
                       </Button>
                     </div>
                   ) : (
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        {techSkills.map(skill => (
                           <div key={skill.id} className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-muted/30 border border-border/50 relative group hover:border-primary/20 transition-colors">
                              <div className="flex items-start gap-3 mb-3">
                                 <div
                                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm border border-border/60 bg-slate-50 text-slate-900 overflow-hidden"
                                 >
                                    <SkillIcon icon={skill.icon} name={skill.name} size={22} className="w-6 h-6 object-contain" />
                                 </div>
                                 <div className="flex-1 min-w-0">
                                    <h4 className="font-bold text-sm leading-tight truncate">{skill.name}</h4>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className="text-[9px] font-black uppercase text-muted-foreground">{skill.category}</span>
                                      <span className="text-[9px] font-bold text-primary tabular-nums">{skill.level}%</span>
                                    </div>
                                 </div>
                                 <div className="flex gap-1.5 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                                    <Button size="icon" variant="secondary" className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg shadow-md" onClick={() => startEditTechSkill(skill)}><Edit3 className="h-3 w-3" /></Button>
                                    <Button size="icon" variant="destructive" className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg shadow-md" onClick={() => requestDelete('Hapus skill ini?', `Teknologi "${skill.name}" akan dihapus permanen.`, () => deleteTechSkill(skill.id!))} aria-label={`Hapus skill ${skill.name}`} title="Hapus Skill"><Trash2 className="h-3 w-3" /></Button>
                                 </div>
                              </div>
                              <div className="w-full bg-muted rounded-full h-1.5">
                                <div className={`h-1.5 rounded-full bg-gradient-to-r ${skill.color} transition-all duration-500`} style={{ width: `${skill.level}%` }} />
                              </div>
                           </div>
                        ))}
                     </div>
                   )}
                </CardContent>
             </Card>
          </TabsContent>
          )}

          {/* ── BLOGS TAB ── */}
          {activeTab === 'blogs' && (
            <TabsContent value="blogs" className="grid xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="xl:col-span-8">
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
                  <Button 
                    type="button" 
                    size="sm" 
                    onClick={() => handleAITranslate('blogs', blogForm, setBlogForm)} 
                    className="rounded-xl bg-primary/10 text-primary hover:bg-primary/20 h-12 px-6 font-black uppercase" 
                    disabled={isTranslating === 'blogs'}
                  >
                    {isTranslating === 'blogs' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} 
                    SINKRONISASI AI (OTOMATIS)
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <form onSubmit={handleBlogSubmit} className="space-y-10">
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
                          placeholder="Full article content in English (or use AI Sync to translate automatically)..." 
                          value={blogForm.contentEn} 
                          onChange={e => setBlogForm({...blogForm, contentEn: e.target.value})} 
                          className="h-72 rounded-[2rem] bg-muted/30 border-none p-6 font-mono text-sm" 
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-muted/30 w-fit cursor-pointer" onClick={() => setBlogForm({...blogForm, featured: !blogForm.featured})}>
                      <input 
                        type="checkbox" 
                        id="blog-featured" 
                        checked={blogForm.featured} 
                        onChange={e => setBlogForm({...blogForm, featured: e.target.checked})} 
                        className="h-5 w-5 accent-primary rounded cursor-pointer" 
                      />
                      <label htmlFor="blog-featured" className="text-xs font-black uppercase tracking-wider cursor-pointer select-none">
                        Tandai sebagai Artikel Unggulan (Featured)
                      </label>
                    </div>

                    <div className="flex gap-4">
                      <Button type="submit" className="flex-1 h-14 rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-xl">
                        {editingBlogId ? 'SIMPAN PERUBAHAN ARTIKEL' : 'PUBLIKASIKAN ARTIKEL'}
                      </Button>
                      {editingBlogId && (
                        <Button type="button" variant="outline" onClick={cancelEdit} className="h-14 rounded-2xl font-black uppercase">
                          <X className="h-4 w-4 mr-2" /> BATALKAN
                        </Button>
                      )}
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="xl:col-span-4 space-y-8">
              <h3 className="font-black text-[11px] uppercase tracking-[0.4em] px-4 text-primary">
                ARTIKEL TERPUBLIKASI ({blogs.length})
              </h3>
              {blogs.length === 0 ? (
                <div className="text-center py-16 space-y-4 border border-dashed rounded-3xl p-8">
                  <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                  <p className="text-sm text-muted-foreground">Belum ada artikel. Publikasikan artikel pertama dari formulir di samping.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {blogs.map(b => (
                    <Card key={b.id} className="p-5 flex gap-5 items-center group bg-card border-none hover:bg-muted/30 transition-all rounded-2xl shadow-sm overflow-hidden">
                      <div className="w-16 h-16 rounded-xl bg-muted overflow-hidden shrink-0 flex items-center justify-center">
                        {b.coverImage ? (
                          <img src={b.coverImage} className="w-full h-full object-cover" alt={b.titleId} loading="lazy" decoding="async" />
                        ) : (
                          <BookOpen className="h-6 w-6 text-primary" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-black truncate text-sm">{b.titleId}</h4>
                          {b.featured && <Star className="h-3 w-3 fill-primary text-primary shrink-0" />}
                        </div>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase flex items-center gap-2 mt-0.5">
                          <span>{b.readingTime || '3 min'}</span>
                          <span>•</span>
                          <span className="truncate">{b.tags?.[0] || 'Article'}</span>
                        </p>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => window.open(`/blog/${b.slug}`, '_blank')} 
                          className="h-10 w-10 rounded-xl text-muted-foreground hover:text-primary"
                          title="Lihat Halaman Artikel"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => startEditBlog(b)} 
                          className="text-primary h-10 w-10 rounded-xl"
                          title="Edit Artikel"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        {isSuper && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => requestDelete('Hapus artikel ini?', `Artikel "${b.titleId}" akan dihapus permanen.`, () => deleteBlog(b.id))}
                            aria-label={`Hapus artikel ${b.titleId}`}
                            className="text-destructive h-10 w-10 rounded-xl"
                            title="Hapus Artikel"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
          )}

          {/* ── TESTIMONIALS TAB ── */}
          {activeTab === 'testimonials' && (
            <TabsContent value="testimonials" className="grid xl:grid-cols-12 gap-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="xl:col-span-8">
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
                  <Button 
                    type="button" 
                    size="sm" 
                    onClick={() => handleAITranslate('testimonials', testimonialForm, setTestimonialForm)} 
                    className="rounded-xl bg-primary/10 text-primary hover:bg-primary/20 h-12 px-6 font-black uppercase" 
                    disabled={isTranslating === 'testimonials'}
                  >
                    {isTranslating === 'testimonials' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} 
                    SINKRONISASI AI (OTOMATIS)
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <form onSubmit={handleTestimonialSubmit} className="space-y-8">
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

                    <div className="flex gap-4 pt-4">
                      {editingTestimonialId && (
                        <Button type="button" variant="outline" onClick={cancelEdit} className="h-16 rounded-2xl px-8 font-black uppercase text-xs">
                          Batal
                        </Button>
                      )}
                      <Button type="submit" className="h-16 flex-1 rounded-2xl font-black uppercase text-xs tracking-widest gap-2 shadow-xl shadow-primary/10">
                        {editingTestimonialId ? <Edit3 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        {editingTestimonialId ? 'Perbarui Testimoni' : 'Simpan Testimoni'}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="xl:col-span-4 space-y-8">
              <h3 className="font-black text-[11px] uppercase tracking-[0.4em] px-4 text-primary">
                DAFTAR TESTIMONI ({testimonials.length})
              </h3>
              {testimonials.length === 0 ? (
                <div className="text-center py-16 space-y-4 border border-dashed rounded-3xl p-8">
                  <Star className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                  <p className="text-sm text-muted-foreground">Belum ada testimoni. Tambahkan testimoni dari formulir di samping.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {testimonials.map(test => (
                    <Card key={test.id} className="p-6 bg-card border-none hover:bg-muted/30 transition-all rounded-2xl shadow-sm overflow-hidden group space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-black text-primary overflow-hidden">
                            {test.avatarUrl ? (
                              <img src={test.avatarUrl} alt={test.name} className="w-full h-full object-cover" loading="lazy" decoding="async" />
                            ) : (
                              test.name ? test.name[0].toUpperCase() : 'U'
                            )}
                          </div>
                          <div>
                            <h4 className="font-black text-sm">{test.name}</h4>
                            <p className="text-[10px] text-muted-foreground font-semibold">{test.roleId}</p>
                          </div>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => startEditTestimonial(test)} 
                            className="text-primary h-8 w-8 rounded-lg"
                            title="Edit Testimoni"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          {isSuper && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => requestDelete('Hapus testimoni ini?', `Testimoni dari "${test.name}" akan dihapus permanen.`, () => deleteTestimonial(test.id))}
                              aria-label={`Hapus testimoni dari ${test.name}`}
                              className="text-destructive h-8 w-8 rounded-lg"
                              title="Hapus Testimoni"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground italic leading-relaxed line-clamp-3">
                        &ldquo;{test.contentId}&rdquo;
                      </p>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
          )}

          {activeTab === 'links' && (
            <TabsContent value="links" className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
            <Card className="rounded-[2.5rem] p-8 sm:p-12 bg-card border-none shadow-2xl relative overflow-hidden">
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
                <form onSubmit={handleShortLinkSubmit} className="space-y-8">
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
                    <div className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        id="linkActiveCheck" 
                        checked={shortLinkForm.isActive} 
                        onChange={e => setShortLinkForm({...shortLinkForm, isActive: e.target.checked})}
                        className="w-5 h-5 rounded accent-primary cursor-pointer"
                      />
                      <label htmlFor="linkActiveCheck" className="text-xs font-bold uppercase tracking-wider text-muted-foreground cursor-pointer">
                        Aktifkan Link (Dapat diakses publik)
                      </label>
                    </div>

                    <div className="flex items-center gap-3">
                      {editingShortLinkId && (
                        <Button type="button" variant="outline" onClick={cancelEdit} className="h-12 px-6 rounded-2xl font-black uppercase">
                          Batal
                        </Button>
                      )}
                      <Button type="submit" className="h-12 px-8 rounded-2xl font-black uppercase bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90">
                        {editingShortLinkId ? 'Simpan Perubahan' : 'Buat Short Link'}
                      </Button>
                    </div>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* List Existing Short Links */}
            <div className="space-y-6">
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
                <div className="grid gap-4">
                  {shortLinks.map(link => (
                    <Card key={link.slug} className="p-5 sm:p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-sm text-primary bg-primary/10 px-2.5 py-0.5 rounded-lg border border-primary/20">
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

                      <div className="flex items-center gap-1.5 shrink-0 self-end md:self-center">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => copyShortLinkUrl(link.slug)} 
                          className="h-10 px-3 rounded-xl text-xs font-mono gap-1.5"
                          title="Salin Short Link"
                        >
                          {copiedShortSlug === link.slug ? (
                            <>
                              <Check className="h-4 w-4 text-emerald-500" />
                              <span className="text-emerald-500 font-sans">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" />
                              <span className="font-sans">Salin</span>
                            </>
                          )}
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => window.open(`/l/${link.slug}`, '_blank')} 
                          className="h-10 w-10 rounded-xl text-muted-foreground hover:text-primary"
                          title="Buka Preview Link"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => startEditShortLink(link)} 
                          className="text-primary h-10 w-10 rounded-xl"
                          title="Edit Link"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        {isSuper && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => requestDelete('Hapus short link ini?', `Tautan "/l/${link.slug}" akan dihapus permanen.`, () => deleteShortLink(link.slug))}
                            aria-label={`Hapus short link ${link.slug}`}
                            className="text-destructive h-10 w-10 rounded-xl"
                            title="Hapus Link"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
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
                <CardContent className="px-0 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <Button variant="outline" onClick={backupData} className="h-32 sm:h-40 flex-col gap-4 sm:gap-5 rounded-2xl sm:rounded-[2.5rem] bg-muted/20 border border-border/50 hover:bg-muted/40 hover:border-primary/20 transition-all">
                    <Download className="h-7 w-7 sm:h-8 sm:w-8 text-primary" />
                    <div className="text-center">
                      <span className="text-[10px] font-black uppercase block">Ekspor Seluruh Data (JSON)</span>
                      <p className="text-[8px] text-muted-foreground mt-1">Unduh cadangan data portofolio</p>
                    </div>
                  </Button>
                  <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="h-32 sm:h-40 flex-col gap-4 sm:gap-5 rounded-2xl sm:rounded-[2.5rem] bg-muted/20 border border-border/50 hover:bg-muted/40 hover:border-accent/20 transition-all">
                    <Upload className="h-7 w-7 sm:h-8 sm:w-8 text-accent" />
                    <div className="text-center">
                      <span className="text-[10px] font-black uppercase block">Pulihkan Arsitektur</span>
                      <p className="text-[8px] text-muted-foreground mt-1">Impor data dari berkas eksternal</p>
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={(e) => { const f = e.target.files?.[0]; if(f) { const r = new FileReader(); r.onload = (ev) => restoreData(ev.target?.result as string); r.readAsText(f); } }} />
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open && !isConfirmingDelete) setPendingDelete(null);
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{pendingDelete?.title || 'Konfirmasi Hapus'}</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete?.detail || 'Data yang dihapus tidak dapat dikembalikan.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isConfirmingDelete}>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={isConfirmingDelete}
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmDelete();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isConfirmingDelete ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                'Ya, Hapus'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
