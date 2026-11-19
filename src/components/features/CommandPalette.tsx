"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useTheme, themes, THEME_CONFIGS, Theme } from '@/components/providers/ThemeContext';
import {
  Search, Globe, Palette, ArrowRight,
  BookOpen, Briefcase, Award, History, Mail, User,
  X, Download, Copy, Check, Volume2, VolumeX,
  Terminal, Trophy, Code2, Filter, MessageSquare, FileText
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useAchievements } from '@/components/providers/AchievementContext';
import { notifyDynamicIsland } from '@/components/features/DynamicIslandNotification';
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
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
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
    const cvUrl = profile?.cvUrl;
    if (cvUrl) {
      const link = document.createElement('a');
      link.href = cvUrl;
      link.download = profile?.cvFileName || 'CV_Nara_Andra_Tyaga.pdf';
      link.target = '_blank';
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

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme, true);
    play('toggle');
    const cfg = THEME_CONFIGS[newTheme];
    notifyDynamicIsland({
      title: cfg.name[language] || cfg.name.en,
      subtitle: cfg.description[language] || cfg.description.en,
      icon: "theme",
      emoji: cfg.emoji,
      themeId: newTheme,
      colors: cfg.colors,
      duration: 3800,
    });
    setOpen(false);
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

  // Themes Search Filter
  const filteredThemes = useMemo(() => {
    const themeList = Object.values(THEME_CONFIGS);
    const isThemeQuery = ['theme', 'tema', 'warna', 'color', 'mode', 'tampilan', 'gelap', 'terang', 'dark', 'light', 'ramadan', 'imlek', 'natal', 'catppuccin', 'mocha', 'cappuccino', 'coffee', 'kopi', 'amber', 'modern', 'sunset', 'beach', 'senja', 'pantai', 'liquid', 'glass', 'kaca', 'visionos', 'antigravity', 'bogor', 'hujan', 'rain', 'rainforest', 'botanical', 'sanctuary'].some(k => cleanQ.includes(k));
    if (!cleanQ) return themeList.slice(0, 6);
    if (isThemeQuery) return themeList;
    return themeList.filter(tItem => {
      const nameId = tItem.name.id.toLowerCase();
      const nameEn = tItem.name.en.toLowerCase();
      const idStr = tItem.id.toLowerCase();
      const category = tItem.category.toLowerCase();
      const desc = (language === 'id' ? tItem.description.id : tItem.description.en).toLowerCase();
      return nameId.includes(cleanQ) || nameEn.includes(cleanQ) || idStr.includes(cleanQ) || category.includes(cleanQ) || desc.includes(cleanQ);
    });
  }, [cleanQ, language]);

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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden bg-card/95 backdrop-blur-xl border border-border/80 shadow-2xl rounded-3xl gap-0">
        <DialogTitle className="sr-only">Command Palette Navigation</DialogTitle>
        <DialogDescription className="sr-only">Navigasi cepat dan pencarian instan portofolio</DialogDescription>

        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border/60 bg-muted/20">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={language === 'id' ? "Cari halaman, proyek, artikel, tema tampilan..." : "Search pages, projects, articles, theme appearance..."}
            className="w-full bg-transparent text-sm sm:text-base outline-none placeholder:text-muted-foreground font-medium text-foreground"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Developer Terminal Quick Trigger */}
            <button
              onClick={() => handleOpenDevTerminal()}
              className="p-1.5 rounded-lg transition-all text-xs font-mono border bg-muted/50 border-border/60 text-muted-foreground hover:text-emerald-400 hover:border-emerald-500/40"
              title={language === 'id' ? 'Buka Developer Terminal (`)' : 'Open Developer Terminal (`)'}
            >
              <Terminal className="h-3.5 w-3.5 text-emerald-500" />
            </button>
            {query && (
              <button
                onClick={() => setQuery('')}
                className="p-1 rounded-md text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-muted text-[10px] font-mono text-muted-foreground border border-border/60 shrink-0">
              ESC
            </kbd>
          </div>
        </div>

        {/* Results Container */}
        <div className="max-h-[60vh] overflow-y-auto p-3 sm:p-4 space-y-4 no-scrollbar">

          {/* Highlighted CLI Execution Card when typing CLI command */}
          {isCliQuery && (
            <div className="mb-2">
              <button
                onClick={() => handleOpenDevTerminal(cleanQ)}
                className="w-full flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-950/50 hover:border-emerald-400/60 transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
                    <Terminal className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold font-mono text-emerald-300">
                      {language === 'id' ? `Jalankan "${cleanQ}" di Developer Terminal` : `Execute "${cleanQ}" in Developer Terminal`}
                    </p>
                    <p className="text-[10px] text-emerald-500/80">
                      {language === 'id' ? 'Buka di jendela zsh window interaktif' : 'Launch in interactive zsh terminal window'}
                    </p>
                  </div>
                </div>
                <kbd className="hidden sm:inline-flex px-2 py-0.5 rounded-lg bg-emerald-950 text-[10px] font-mono border border-emerald-500/40 text-emerald-300">
                  Enter ↵
                </kbd>
              </button>
            </div>
          )}

          {/* Quick Actions */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-3 mb-1.5">
              {language === 'id' ? 'Aksi Cepat' : 'Quick Actions'}
            </p>
            <div className="grid sm:grid-cols-2 gap-1.5">
              <button
                onClick={handleDownloadCv}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors text-left group w-full"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Download className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold leading-tight truncate">
                    {language === 'id' ? 'Unduh Resume / CV' : 'Download CV / Resume'}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {profile?.cvFileName || 'CV_Nara_Andra_Tyaga.pdf'}
                  </p>
                </div>
              </button>

              <button
                onClick={handleCopyPortfolioUrl}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors text-left group w-full"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {copiedLink ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold leading-tight truncate">
                    {copiedLink ? (language === 'id' ? 'Tautan Disalin!' : 'Link Copied!') : (language === 'id' ? 'Salin Tautan Portofolio' : 'Copy Portfolio URL')}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    naraandratyaga.my.id
                  </p>
                </div>
              </button>

              <button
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
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors text-left group w-full"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold leading-tight truncate">
                    {soundEnabled
                      ? (language === 'id' ? 'Matikan Suara UI (M)' : 'Mute UI Sound (M)')
                      : (language === 'id' ? 'Nyalakan Suara UI (M)' : 'Enable UI Sound (M)')}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {soundEnabled
                      ? (language === 'id' ? 'Efek audio sintetis Web Audio aktif' : 'Synthesized Web Audio FX active')
                      : (language === 'id' ? 'Efek audio saat ini dibisukan' : 'Audio effects currently muted')}
                  </p>
                </div>
              </button>

              {/* Developer Terminal Mode Entry */}
              <button
                onClick={() => handleOpenDevTerminal()}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors text-left group w-full"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  <Terminal className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold leading-tight truncate">
                      {language === 'id' ? 'Buka Developer Terminal' : 'Open Developer Terminal'}
                    </p>
                    <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-muted text-muted-foreground border border-border/60">
                      `
                    </kbd>
                  </div>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {language === 'id' ? 'Mode hacker: zsh window, neofetch, matrix, & audio fx' : 'Hacker mode: zsh window, neofetch, matrix, & audio fx'}
                  </p>
                </div>
              </button>

              {/* Achievement Badges Gallery Entry */}
              <button
                onClick={() => {
                  setOpen(false);
                  play('modal');
                  setAchievementModalOpen(true);
                }}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-amber-500/10 hover:text-amber-500 transition-colors text-left group w-full sm:col-span-2 border border-amber-500/20 bg-amber-500/5"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-500 shrink-0 group-hover:bg-amber-500 group-hover:text-amber-950 transition-colors">
                  <Trophy className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold leading-tight truncate text-foreground group-hover:text-amber-500 transition-colors">
                      {language === 'id' ? 'Galeri Lencana & Pencapaian' : 'Achievement Badges'}
                    </p>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                      {achievementProgress.unlocked}/{achievementProgress.total} ({achievementProgress.percentage}%)
                    </span>
                  </div>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {language === 'id' ? 'Buka galeri pencapaian rahasia & progres eksplorasi portofolio' : 'Open secret achievement gallery & portfolio exploration progress'}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Tech Filter Quick Actions */}
          {showTechFilters && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-3 mb-1.5 flex items-center justify-between">
                <span>{language === 'id' ? 'Filter Teknologi' : 'Tech Filter'}</span>
                <Filter className="h-3 w-3 text-primary" />
              </p>
              <div className="flex flex-wrap gap-1.5 px-1">
                {techFilters.map(tech => {
                  const matchCount = projects.filter(p =>
                    (p.technologies || []).some(t => t.toLowerCase().includes(tech.toLowerCase()))
                  ).length;
                  return (
                    <button
                      key={tech}
                      onClick={() => setQuery(tech)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 border",
                        cleanQ.includes(tech.toLowerCase())
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted/50 border-border/40 text-muted-foreground hover:text-foreground hover:border-primary/40"
                      )}
                    >
                      <span>{tech}</span>
                      {matchCount > 0 && (
                        <span className="text-[10px] opacity-60">({matchCount})</span>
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
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-3 mb-1.5">
                {language === 'id' ? 'Navigasi Cepat' : 'Navigation'}
              </p>
              <div className="space-y-0.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      onClick={() => handleNavigate(item.href)}
                      className="flex items-center justify-between w-full p-2.5 rounded-xl hover:bg-muted/60 transition-colors text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-medium text-foreground group-hover:text-primary transition-colors">
                          {item.label}
                        </span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Proyek Portofolio */}
          {filteredProjects.length > 0 && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-3 mb-1.5">
                {language === 'id' ? 'Proyek Portofolio' : 'Portfolio Projects'}
              </p>
              <div className="space-y-0.5">
                {filteredProjects.map((project) => (
                  <button
                    key={project.id}
                    onClick={() => handleNavigate(project.demoUrl || `/projects/${project.id}`)}
                    className="flex items-center justify-between w-full p-2.5 rounded-xl hover:bg-muted/60 transition-colors text-left group"
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                        {language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId)}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId)}
                      </p>
                      {project.technologies && project.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {project.technologies.slice(0, 3).map((tech, i) => (
                            <span key={i} className="text-[9px] px-1.5 py-0.2 rounded bg-muted text-muted-foreground font-mono">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary shrink-0 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Artikel Blog */}
          {filteredBlogs.length > 0 && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-3 mb-1.5">
                {language === 'id' ? 'Artikel & Wawasan' : 'Articles & Insights'}
              </p>
              <div className="space-y-0.5">
                {filteredBlogs.map((blog) => (
                  <button
                    key={blog.id}
                    onClick={() => handleNavigate(`/blog/${blog.slug}`)}
                    className="flex items-center justify-between w-full p-2.5 rounded-xl hover:bg-muted/60 transition-colors text-left group"
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                        {language === 'id' ? (blog.titleId || blog.titleEn) : (blog.titleEn || blog.titleId)}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {language === 'id' ? (blog.summaryId || blog.summaryEn) : (blog.summaryEn || blog.summaryId)}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary shrink-0 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tema Tampilan */}
          {filteredThemes.length > 0 && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-3 mb-1.5 flex items-center justify-between">
                <span>{language === 'id' ? 'Tema Tampilan' : 'Color Themes'}</span>
                <Palette className="h-3 w-3 text-muted-foreground" />
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {filteredThemes.map((tConfig) => {
                  const isActive = theme === tConfig.id;
                  return (
                    <button
                      key={tConfig.id}
                      onClick={() => handleThemeChange(tConfig.id)}
                      className={cn(
                        "flex items-center justify-between p-2.5 rounded-xl border transition-all text-left group",
                        isActive
                          ? "bg-primary/10 border-primary/40 text-primary"
                          : "border-border/40 hover:bg-muted/60 hover:border-border"
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">{tConfig.emoji}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate leading-tight">
                            {tConfig.name[language] || tConfig.name.en}
                          </p>
                          <p className="text-[10px] text-muted-foreground truncate">
                            {tConfig.category}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-1">
                        <span className="w-2.5 h-2.5 rounded-full border border-black/20" style={{ backgroundColor: tConfig.colors.bg }} />
                        <span className="w-2.5 h-2.5 rounded-full border border-black/20" style={{ backgroundColor: tConfig.colors.primary }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Footer info bar */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-border/40 bg-muted/30 text-[10px] text-muted-foreground font-medium">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-background border border-border/60 font-mono text-[9px]">↵</kbd> {language === 'id' ? 'Buka' : 'Open'}
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-background border border-border/60 font-mono text-[9px]">`</kbd> Terminal
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-background border border-border/60 font-mono text-[9px]">ESC</kbd> {language === 'id' ? 'Tutup' : 'Close'}
            </span>
          </div>
          <span className="font-bold text-primary">Nara Andra Tyaga</span>
        </div>

      </DialogContent>
    </Dialog>
  );
}
