"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import {
  Search, Globe, ArrowRight,
  BookOpen, Briefcase, Award, History, Mail, User,
  X, Download, Copy, Check, Volume2, VolumeX,
  Terminal, Trophy, Code2, Filter, MessageSquare, FileText
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useAchievements } from '@/components/providers/AchievementContext';
import { resolveSafeCvUrl } from '@/lib/cv-storage';
import { cn } from '@/lib/utils';

const CLI_TRIGGERS = [
  'help', '?', 'neofetch', 'fastfetch', 'sysinfo', 'skills', 'tech',
  'projects', 'experience', 'journey', 'certificates', 'certs', 'blog',
  'posts', 'contact', 'cv', 'resume', 'theme', 'sound', 'matrix',
  'scanlines', 'crt', 'weather', 'cuaca', 'date', 'time', 'repo',
  'achievements', 'badges', 'lencana', 'guestbook', 'buku tamu',
  'github', 'cat', 'sudo hire', 'sudo', 'clear', 'cls', 'whoami', 'about'
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const store = useProjectStore();
  const projects = useMemo(() => store?.projects || [], [store?.projects]);
  const blogs = useMemo(() => store?.blogs || [], [store?.blogs]);
  const profile = store?.profile;
  const { language } = useLanguage();
  const { soundEnabled, toggleSound, play } = useAudioFX();
  const { setModalOpen: setAchievementModalOpen, progress: achievementProgress } = useAchievements();
  const inputRef = useRef<HTMLInputElement>(null);

  // Toggle on Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) play('modal');
          return next;
        });
      }
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };

    const handleOpenCommandPalette = () => {
      play('modal');
      setOpen(true);
    };

    window.addEventListener('open-command-palette', handleOpenCommandPalette);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('open-command-palette', handleOpenCommandPalette);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, play]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [open]);

  // Open Developer Terminal and execute optional command
  const handleOpenDevTerminal = useCallback((cmd?: string) => {
    setOpen(false);
    play('tab');
    window.dispatchEvent(new CustomEvent('open-dev-terminal', {
      detail: cmd ? { command: cmd } : undefined,
    }));
  }, [play]);

  const handleDownloadCv = useCallback(() => {
    const cvUrl = resolveSafeCvUrl(profile?.cvUrl);
    if (cvUrl) {
      const link = document.createElement('a');
      link.href = cvUrl;
      link.download = profile?.cvFileName || 'CV_Nara_Andra_Tyaga.pdf';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({
        title: language === 'id' ? 'Mengunduh CV...' : 'Downloading CV...',
        description: profile?.cvFileName || 'CV_Nara_Andra_Tyaga.pdf',
      });
      play('success');
    } else {
      toast({
        title: language === 'id' ? 'CV Belum Tersedia' : 'CV Not Available',
        description: language === 'id' ? 'Dokumen CV belum diunggah oleh pemilik portofolio.' : 'CV document has not been uploaded yet.',
        variant: 'destructive',
      });
    }
    setOpen(false);
  }, [profile, language, toast, play]);

  const handleCopyPortfolioUrl = useCallback(async () => {
    try {
      await navigator.clipboard.writeText('https://naraandratyaga.my.id');
      setCopiedLink(true);
      play('success');
      toast({
        title: language === 'id' ? 'Tautan Disalin!' : 'Link Copied!',
        description: 'https://naraandratyaga.my.id',
      });
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast({
        title: 'Error',
        description: language === 'id' ? 'Gagal menyalin tautan.' : 'Failed to copy link.',
        variant: 'destructive',
      });
    }
  }, [language, toast, play]);

  const handleNavigate = (href: string) => {
    play('click');
    setOpen(false);
    router.push(href);
  };

  const q = query.toLowerCase().trim();
  const cleanQ = q.replace(/^>\s*/, '');

  // Detect if user is typing a CLI command
  const isCliQuery = useMemo(() => {
    if (!cleanQ) return false;
    return q.startsWith('>') || CLI_TRIGGERS.some(cmd => cleanQ === cmd || cmd.startsWith(cleanQ));
  }, [q, cleanQ]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && isCliQuery) {
      e.preventDefault();
      handleOpenDevTerminal(cleanQ);
    }
  }, [isCliQuery, handleOpenDevTerminal, cleanQ]);

  // Navigation Items
  const navItems = [
    { label: language === 'id' ? 'Beranda' : 'Home', href: '/', icon: Globe, section: 'Navigasi' },
    { label: language === 'id' ? 'Semua Proyek' : 'Projects', href: '/projects', icon: Briefcase, section: 'Navigasi' },
    { label: language === 'id' ? 'Perjalanan Karir' : 'Career Timeline', href: '/experience', icon: History, section: 'Navigasi' },
    { label: language === 'id' ? 'Sertifikat & Kredensial' : 'Certificates', href: '/certificates', icon: Award, section: 'Navigasi' },
    { label: language === 'id' ? 'Curriculum Vitae / Resume ATS' : 'Curriculum Vitae / ATS Resume', href: '/resume', icon: FileText, section: 'Navigasi' },
    { label: language === 'id' ? 'Buku Tamu Digital' : 'Live Guestbook', href: '/guestbook', icon: MessageSquare, section: 'Navigasi' },
    { label: language === 'id' ? 'Blog & Insights' : 'Blog & Insights', href: '/blog', icon: BookOpen, section: 'Navigasi' },
    { label: language === 'id' ? 'Tentang Saya' : 'About Me', href: '/about', icon: User, section: 'Navigasi' },
    { label: language === 'id' ? 'Hubungi Saya' : 'Contact Me', href: '/contact', icon: Mail, section: 'Navigasi' },
  ].filter(item => !cleanQ || item.label.toLowerCase().includes(cleanQ));

  // Projects Search
  const filteredProjects = useMemo(() => {
    if (!cleanQ) return projects.slice(0, 4);
    return projects.filter(p => {
      const title = language === 'id' ? (p.titleId || p.titleEn) : (p.titleEn || p.titleId);
      const desc = language === 'id' ? (p.shortDescriptionId || p.shortDescriptionEn) : (p.shortDescriptionEn || p.shortDescriptionId);
      return (
        title.toLowerCase().includes(cleanQ) ||
        (desc && desc.toLowerCase().includes(cleanQ)) ||
        (p.technologies || []).some(t => t.toLowerCase().includes(cleanQ))
      );
    }).slice(0, 4);
  }, [projects, cleanQ, language]);

  // Blogs Search
  const filteredBlogs = useMemo(() => {
    if (!cleanQ) return blogs.slice(0, 3);
    return blogs.filter(b => {
      const title = language === 'id' ? (b.titleId || b.titleEn) : (b.titleEn || b.titleId);
      const summary = language === 'id' ? (b.summaryId || b.summaryEn) : (b.summaryEn || b.summaryId);
      return (
        title.toLowerCase().includes(cleanQ) ||
        (summary && summary.toLowerCase().includes(cleanQ)) ||
        (b.tags || []).some(t => t.toLowerCase().includes(cleanQ))
      );
    }).slice(0, 3);
  }, [blogs, cleanQ, language]);

  // Tech filter quick actions
  const techFilters = ['React', 'Next.js', 'Laravel', 'TypeScript', 'Firebase', 'Tailwind'];
  const showTechFilters = !cleanQ || ['filter', 'teknologi', 'tech', 'stack'].some(k => cleanQ.includes(k));

  const itemButtonClass =
    'group flex w-full items-center gap-3 rounded-lg border-2 border-transparent p-2.5 text-left text-ink transition-colors hover:border-ink/20 hover:bg-line/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-sheet';
  const itemIconBoxClass =
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-ink/20 bg-line/50 text-ink transition-colors group-hover:border-ink group-hover:bg-pop group-hover:text-ink';
  const rowButtonClass =
    'group flex w-full items-center justify-between rounded-lg border-2 border-transparent p-2.5 text-left text-ink transition-colors hover:border-ink/20 hover:bg-line/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-sheet';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        hideCloseButton
        overlayClassName="bg-brand-deep/75"
        className="ink-box max-w-2xl gap-0 overflow-hidden rounded-xl border-2 border-ink bg-sheet p-0 text-ink shadow-ink-lg sm:rounded-xl"
      >
        {/* Theme Header Strip */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-ink bg-brand px-4 py-2.5 text-white">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex shrink-0 items-center rounded border border-ink bg-pop px-1.5 py-0.5 font-code text-[11px] font-extrabold text-ink">
              Ctrl+K
            </span>
            <DialogTitle className="truncate font-display text-sm font-extrabold tracking-tight text-white">
              {language === 'id' ? 'Perintah Cepat' : 'Quick Commands'}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {language === 'id'
                ? 'Navigasi cepat dan pencarian instan portofolio'
                : 'Quick portfolio navigation and instant search'}
            </DialogDescription>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={language === 'id' ? 'Tutup perintah cepat' : 'Close quick commands'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border-2 border-white/30 bg-brand-deep text-white transition-colors hover:border-pop hover:bg-pop hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b-2 border-ink/15 bg-sheet px-4 py-3 transition-colors focus-within:border-ink">
          <Search className="h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label={language === 'id' ? 'Cari halaman, proyek, artikel' : 'Search pages, projects, articles'}
            placeholder={language === 'id' ? "Cari halaman, proyek, artikel..." : "Search pages, projects, articles..."}
            className="w-full bg-transparent text-sm font-medium text-ink placeholder:text-ink-muted focus:outline-none focus-visible:outline-none focus-visible:shadow-none sm:text-base"
          />
          <div className="flex shrink-0 items-center gap-1.5">
            {/* Developer Terminal Quick Trigger */}
            <button
              type="button"
              onClick={() => handleOpenDevTerminal()}
              aria-label={language === 'id' ? 'Buka Developer Terminal (`)' : 'Open Developer Terminal (`)'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border-2 border-ink bg-brand-deep text-white transition-colors hover:bg-pop hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
              title={language === 'id' ? 'Buka Developer Terminal (`)' : 'Open Developer Terminal (`)'}
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={language === 'id' ? 'Bersihkan pencarian' : 'Clear search'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-ink/20 text-ink-muted transition-colors hover:border-ink hover:bg-line/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <kbd className="hidden shrink-0 items-center rounded border border-ink/30 bg-line/60 px-1.5 py-0.5 font-code text-[11px] font-bold text-ink sm:inline-flex">
              ESC
            </kbd>
          </div>
        </div>

        {/* Results Container */}
        <div className="no-scrollbar max-h-[60vh] space-y-4 overflow-y-auto p-3 sm:p-4">

          {/* Highlighted CLI Execution Card when typing CLI command */}
          {isCliQuery && (
            <div className="mb-2">
              <button
                type="button"
                onClick={() => handleOpenDevTerminal(cleanQ)}
                className="group flex w-full cursor-pointer items-center justify-between rounded-lg border-2 border-ink bg-brand-deep p-3 text-left text-white shadow-ink transition-colors hover:bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-pop bg-pop text-ink transition-transform group-hover:scale-105">
                    <Terminal className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-code text-xs font-bold text-white">
                      <span className="mr-1.5 text-pop">&gt;_</span>
                      {language === 'id' ? `Jalankan "${cleanQ}" di Developer Terminal` : `Execute "${cleanQ}" in Developer Terminal`}
                    </p>
                    <p className="text-[11px] text-brand-soft">
                      {language === 'id' ? 'Buka di jendela zsh interaktif' : 'Launch in interactive zsh terminal window'}
                    </p>
                  </div>
                </div>
                <kbd className="hidden rounded border border-ink bg-pop px-2 py-0.5 font-code text-[11px] font-bold text-ink sm:inline-flex">
                  Enter ↵
                </kbd>
              </button>
            </div>
          )}

          {/* Quick Actions */}
          <div>
            <p className="mb-1.5 px-2 font-code text-xs font-bold uppercase tracking-wider text-ink-muted">
              {language === 'id' ? 'Aksi Cepat' : 'Quick Actions'}
            </p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleDownloadCv}
                className={itemButtonClass}
              >
                <div className={itemIconBoxClass}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold leading-tight text-ink">
                    {language === 'id' ? 'Unduh Resume / CV' : 'Download CV / Resume'}
                  </p>
                  <p className="truncate text-[11px] text-ink-muted">
                    {profile?.cvFileName || 'CV_Nara_Andra_Tyaga.pdf'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={handleCopyPortfolioUrl}
                className={itemButtonClass}
              >
                <div className={itemIconBoxClass}>
                  {copiedLink ? <Check className="h-4 w-4 text-brand group-hover:text-ink" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold leading-tight text-ink">
                    {copiedLink ? (language === 'id' ? 'Tautan Disalin!' : 'Link Copied!') : (language === 'id' ? 'Salin Tautan Portofolio' : 'Copy Portfolio URL')}
                  </p>
                  <p className="truncate text-[11px] text-ink-muted">
                    naraandratyaga.my.id
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  toggleSound();
                  if (!soundEnabled) {
                    setTimeout(() => play('success'), 50);
                  }
                  toast({
                    title: !soundEnabled ? (language === 'id' ? 'Suara UI Aktif' : 'UI Sound Enabled') : (language === 'id' ? 'Suara UI Dimatikan' : 'UI Sound Muted'),
                    description: language === 'id' ? 'Tekan M di keyboard untuk toggle cepat.' : 'Press M on your keyboard for quick toggle.',
                  });
                }}
                className={itemButtonClass}
              >
                <div className={itemIconBoxClass}>
                  {soundEnabled ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold leading-tight text-ink">
                    {soundEnabled
                      ? (language === 'id' ? 'Matikan Suara UI (M)' : 'Mute UI Sound (M)')
                      : (language === 'id' ? 'Nyalakan Suara UI (M)' : 'Enable UI Sound (M)')}
                  </p>
                  <p className="truncate text-[11px] text-ink-muted">
                    {soundEnabled
                      ? (language === 'id' ? 'Efek audio sintetis Web Audio aktif' : 'Synthesized Web Audio FX active')
                      : (language === 'id' ? 'Efek audio saat ini dibisukan' : 'Audio effects currently muted')}
                  </p>
                </div>
              </button>

              {/* Developer Terminal Mode Entry */}
              <button
                type="button"
                onClick={() => handleOpenDevTerminal()}
                className={itemButtonClass}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-brand text-white transition-colors group-hover:bg-pop group-hover:text-ink">
                  <Terminal className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold leading-tight text-ink">
                      {language === 'id' ? 'Buka Developer Terminal' : 'Open Developer Terminal'}
                    </p>
                    <kbd className="min-w-[24px] rounded border border-ink/30 bg-line/60 px-1.5 py-0.5 text-center font-code text-[11px] font-bold text-ink">
                      `
                    </kbd>
                  </div>
                  <p className="truncate text-[11px] text-ink-muted">
                    {language === 'id' ? 'Mode hacker: zsh window, neofetch, matrix, & audio fx' : 'Hacker mode: zsh window, neofetch, matrix, & audio fx'}
                  </p>
                </div>
              </button>

              {/* Achievement Badges Gallery Entry */}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  play('modal');
                  setAchievementModalOpen(true);
                }}
                className="group flex w-full items-center gap-3 rounded-lg border-2 border-ink bg-sheet p-2.5 text-left text-ink transition-colors hover:bg-pop focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-sheet sm:col-span-2"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-ink bg-pop text-ink transition-colors group-hover:bg-sheet">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold leading-tight text-ink">
                      {language === 'id' ? 'Galeri Lencana & Pencapaian' : 'Achievement Badges'}
                    </p>
                    <span className="rounded-full border border-ink bg-line/60 px-2 py-0.5 font-code text-[11px] font-bold text-ink group-hover:bg-sheet">
                      {achievementProgress.unlocked}/{achievementProgress.total} ({achievementProgress.percentage}%)
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-ink-muted group-hover:text-ink">
                    {language === 'id' ? 'Buka galeri pencapaian rahasia & progres eksplorasi portofolio' : 'Open secret achievement gallery & portfolio exploration progress'}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Tech Filter Quick Actions */}
          {showTechFilters && (
            <div>
              <p className="mb-1.5 flex items-center justify-between px-2 font-code text-xs font-bold uppercase tracking-wider text-ink-muted">
                <span>{language === 'id' ? 'Filter Teknologi' : 'Tech Filter'}</span>
                <Filter className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              </p>
              <div className="flex flex-wrap gap-1.5 px-1">
                {techFilters.map(tech => {
                  const matchCount = projects.filter(p =>
                    (p.technologies || []).some(t => t.toLowerCase().includes(tech.toLowerCase()))
                  ).length;
                  const isSelected = cleanQ.includes(tech.toLowerCase());
                  return (
                    <button
                      type="button"
                      key={tech}
                      onClick={() => setQuery(tech)}
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1 font-code text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-sheet",
                        isSelected
                          ? "border-ink bg-pop text-ink"
                          : "border-ink/25 bg-line/40 text-ink hover:border-ink hover:bg-line/70"
                      )}
                    >
                      <span>{tech}</span>
                      {matchCount > 0 && (
                        <span className={cn("text-[11px]", isSelected ? "text-ink" : "text-ink-muted")}>({matchCount})</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Navigasi Cepat */}
          {navItems.length > 0 && (
            <div>
              <p className="mb-1.5 px-2 font-code text-xs font-bold uppercase tracking-wider text-ink-muted">
                {language === 'id' ? 'Navigasi Cepat' : 'Navigation'}
              </p>
              <div className="space-y-0.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.href}
                      onClick={() => handleNavigate(item.href)}
                      className={rowButtonClass}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-7 w-7 items-center justify-center rounded-md border border-ink/20 bg-line/50 text-ink transition-colors group-hover:border-ink group-hover:bg-pop group-hover:text-ink">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <span className="text-xs font-semibold text-ink">
                          {item.label}
                        </span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-all group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Proyek Portofolio */}
          {filteredProjects.length > 0 && (
            <div>
              <p className="mb-1.5 px-2 font-code text-xs font-bold uppercase tracking-wider text-ink-muted">
                {language === 'id' ? 'Proyek Portofolio' : 'Portfolio Projects'}
              </p>
              <div className="space-y-0.5">
                {filteredProjects.map((project) => (
                  <button
                    type="button"
                    key={project.id}
                    onClick={() => handleNavigate(project.demoUrl || `/projects/${project.id}`)}
                    className={rowButtonClass}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="truncate text-xs font-bold text-ink">
                        {language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId)}
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId)}
                      </p>
                      {project.technologies && project.technologies.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {project.technologies.slice(0, 3).map((tech, i) => (
                            <span key={i} className="rounded border border-ink/20 bg-line/50 px-1.5 py-0.5 font-code text-[10px] font-semibold text-ink">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-all group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Artikel Blog */}
          {filteredBlogs.length > 0 && (
            <div>
              <p className="mb-1.5 px-2 font-code text-xs font-bold uppercase tracking-wider text-ink-muted">
                {language === 'id' ? 'Artikel & Wawasan' : 'Articles & Insights'}
              </p>
              <div className="space-y-0.5">
                {filteredBlogs.map((blog) => (
                  <button
                    type="button"
                    key={blog.id}
                    onClick={() => handleNavigate(`/blog/${blog.slug}`)}
                    className={rowButtonClass}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="truncate text-xs font-bold text-ink">
                        {language === 'id' ? (blog.titleId || blog.titleEn) : (blog.titleEn || blog.titleId)}
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {language === 'id' ? (blog.summaryId || blog.summaryEn) : (blog.summaryEn || blog.summaryId)}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted transition-all group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer info bar */}
        <div className="flex items-center justify-between border-t-2 border-ink/15 bg-line/40 px-4 py-2.5 text-[11px] font-medium text-ink-muted">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-ink/30 bg-sheet px-1.5 py-0.5 font-code text-[11px] font-bold text-ink">↵</kbd> {language === 'id' ? 'Buka' : 'Open'}
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-ink/30 bg-sheet px-1.5 py-0.5 font-code text-[11px] font-bold text-ink">`</kbd> Terminal
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-ink/30 bg-sheet px-1.5 py-0.5 font-code text-[11px] font-bold text-ink">ESC</kbd> {language === 'id' ? 'Tutup' : 'Close'}
            </span>
          </div>
          <span className="font-display font-extrabold text-ink">Nara Andra Tyaga</span>
        </div>

      </DialogContent>
    </Dialog>
  );
}
