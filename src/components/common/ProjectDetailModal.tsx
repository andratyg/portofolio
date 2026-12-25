"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Project } from '@/lib/types';
import { 
  X, 
  ExternalLink, 
  Github, 
  Globe, 
  Star, 
  CheckCircle2, 
  Layers, 
  Sparkles, 
  TrendingUp, 
  AlertCircle, 
  Lightbulb, 
  FolderGit2,
  Smartphone,
  Tablet,
  Monitor,
  RotateCw,
  ImageIcon,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { cn } from '@/lib/utils';
import { SkillIcon } from '@/components/common/SkillIcon';
import { EnhancedTooltip } from '@/components/interactive/EnhancedTooltip';

interface ProjectDetailModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  language: 'id' | 'en';
  currentTheme?: string;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  isOpen,
  onClose,
  language,
  currentTheme = 'dark',
}) => {
  const { play } = useAudioFX();
  const [activeTab, setActiveTab] = useState<'overview' | 'preview'>('overview');
  const [viewport, setViewport] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoading, setIframeLoading] = useState(true);

  // Reset states when project or open status changes
  useEffect(() => {
    if (isOpen) {
      setActiveTab('overview');
      setViewport('desktop');
      setIframeKey(0);
      setIframeLoading(true);
    }
  }, [isOpen, project?.id]);

  if (!project) return null;

  const isId = language === 'id';

  const title = isId 
    ? (project.titleId || project.titleEn) 
    : (project.titleEn || project.titleId);

  const shortDesc = isId 
    ? (project.shortDescriptionId || project.shortDescriptionEn) 
    : (project.shortDescriptionEn || project.shortDescriptionId);

  const fullDesc = isId 
    ? (project.fullDescriptionId || project.fullDescriptionEn || shortDesc) 
    : (project.fullDescriptionEn || project.fullDescriptionId || shortDesc);

  const problem = isId ? project.problemId : project.problemEn;
  const solution = isId ? project.solutionId : project.solutionEn;

  const categoryLabel = project.type === 'web' 
    ? (isId ? 'Aplikasi Web' : 'Web Application')
    : project.type === 'ui'
      ? (isId ? 'Desain Antarmuka' : 'UI/UX Design')
      : project.type === 'backend'
        ? (isId ? 'Sistem Backend' : 'Backend System')
        : (project.type || (isId ? 'Proyek Pilihan' : 'Featured Project'));

  const handleClose = () => {
    play('click');
    onClose();
  };

  const handleReloadIframe = () => {
    play('click');
    setIframeLoading(true);
    setIframeKey(prev => prev + 1);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); }}>
      <DialogContent 
        className={cn(
          "w-[95vw] max-h-[92vh] p-0 flex flex-col overflow-hidden shadow-2xl transition-all duration-300 border",
          activeTab === 'preview' 
            ? "sm:max-w-[880px] lg:max-w-[1020px]" 
            : "sm:max-w-[760px]",
          currentTheme === 'dark' 
            ? "bg-[#140f26]/98 border-[#6b57a8]/55 text-[#f7f5fc] shadow-[0_0_50px_rgba(139,92,246,0.24)] backdrop-blur-2xl rounded-2xl"
            : currentTheme === 'light'
              ? "bg-white/98 border-[#93c5fd] text-[#0f1f38] shadow-[0_24px_60px_-14px_rgba(15,91,168,0.24)] backdrop-blur-2xl rounded-2xl"
              : currentTheme === 'liquid'
                ? "bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border-white/60 dark:border-white/20 text-slate-900 dark:text-white shadow-2xl rounded-[2.5rem]"
                : currentTheme === 'catppuccin'
                  ? "bg-[#fffcf7] border-2 border-amber-900/20 text-[#4c4f69] rounded-3xl shadow-xl craft-stitched-border"
                  : currentTheme === 'sunset'
                    ? "bg-white/95 border border-orange-300 text-slate-900 shadow-2xl rounded-3xl"
                    : currentTheme === 'ramadan'
                      ? "bg-emerald-950/95 border-2 border-yellow-500/40 text-yellow-100 shadow-2xl rounded-3xl"
                      : currentTheme === 'imlek'
                        ? "bg-red-950/95 border-2 border-amber-500/40 text-amber-100 shadow-2xl rounded-2xl"
                        : currentTheme === 'natal'
                          ? "bg-slate-950/95 border-2 border-cyan-500/40 text-sky-100 shadow-2xl rounded-2xl"
                          : currentTheme === 'dossier'
                            ? "bg-[#e6dac1] border-2 border-[#8a7b68] text-[#2c2825] shadow-2xl rounded-lg font-mono"
                            : currentTheme === 'bogor'
                              ? "bg-[#0d130f]/98 border-white/15 text-[#f2f6f3] backdrop-blur-2xl rounded-sm shadow-2xl"
                              : "bg-card text-card-foreground border-border rounded-2xl"
        )}
      >
        {/* Modal Header */}
        <div className={cn(
          "p-5 sm:p-6 pb-3 border-b flex flex-col gap-3 shrink-0 relative",
          currentTheme === 'dark' ? "border-[#3d2f66] bg-[#1a1330]/90" : currentTheme === 'bogor' ? "border-white/12 bg-[#060907]/95" : "border-border/40 bg-muted/20"
        )}>
          <div className="space-y-1.5 pr-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn(
                "text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1",
                currentTheme === 'dark' 
                  ? "bg-primary/20 text-primary border border-primary/30" 
                  : "bg-primary text-primary-foreground"
              )}>
                <FolderGit2 className="w-3 h-3" />
                <span>{categoryLabel}</span>
              </span>

              {project.impactStats && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>{project.impactStats}</span>
                </span>
              )}

              {project.featured && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400" />
                  <span>{isId ? 'Karya Unggulan' : 'Featured'}</span>
                </span>
              )}
            </div>

            <DialogTitle className={cn(
              "text-lg sm:text-2xl font-bold tracking-tight text-foreground mt-1",
              currentTheme === 'light' && "font-black uppercase tracking-normal"
            )}>
              {title}
            </DialogTitle>
          </div>

          {/* Tab Switcher: Overview vs Live Sandbox */}
          {project.demoUrl && (
            <div className="flex items-center gap-2 pt-1 border-t border-border/30">
              <button
                type="button"
                onClick={() => { play('tab'); setActiveTab('overview'); }}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer",
                  activeTab === 'overview'
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{isId ? 'Galeri & Detail' : 'Overview & Details'}</span>
              </button>

              <button
                type="button"
                onClick={() => { play('tab'); setActiveTab('preview'); }}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer",
                  activeTab === 'preview'
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{isId ? 'Pratinjau Langsung (Live Sandbox)' : 'Live Interactive Sandbox'}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 no-scrollbar">
          
          {/* TAB 1: OVERVIEW & SPECIFICATIONS */}
          {activeTab === 'overview' && (
            <>
              {/* Main Visual Image Showcase */}
              {project.imageUrl && (
                <div className={cn(
                  "relative aspect-video w-full rounded-xl overflow-hidden border shadow-lg group bg-slate-900",
                  currentTheme === 'dark' ? "border-slate-800" : "border-border/40"
                )}>
                  <Image
                    src={project.imageUrl}
                    alt={title}
                    fill
                    priority
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 95vw, 760px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                  
                  {/* Floating Quick Action over image */}
                  {project.demoUrl && (
                    <button
                      type="button"
                      onClick={() => { play('click'); setActiveTab('preview'); }}
                      className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-black/80 hover:bg-primary text-white text-xs font-semibold backdrop-blur-md border border-white/20 transition-all flex items-center gap-1.5 shadow-md hover:scale-105 cursor-pointer"
                    >
                      <span>{isId ? 'Uji Coba Langsung di Sini' : 'Try Live Sandbox Here'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {/* Quick Metrics Bar */}
              <div className={cn("grid grid-cols-2 gap-2.5", project.impactStats && "sm:grid-cols-4")}>
                <div className={cn(
                  "p-3 rounded-xl border text-center space-y-0.5",
                  currentTheme === 'dark' ? "bg-slate-900/60 border-slate-800" : "bg-muted/40 border-border/40"
                )}>
                  <div className="text-[10px] text-muted-foreground uppercase font-semibold">
                    {isId ? 'Kategori' : 'Category'}
                  </div>
                  <div className="text-xs sm:text-sm font-bold truncate">
                    {categoryLabel}
                  </div>
                </div>

                <div className={cn(
                  "p-3 rounded-xl border text-center space-y-0.5",
                  currentTheme === 'dark' ? "bg-slate-900/60 border-slate-800" : "bg-muted/40 border-border/40"
                )}>
                  <div className="text-[10px] text-muted-foreground uppercase font-semibold">
                    {isId ? 'Status' : 'Status'}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-emerald-400 flex items-center justify-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>{isId ? 'Siap Pakai' : 'Production'}</span>
                  </div>
                </div>

                {project.impactStats && (
                  <div className={cn(
                    "p-3 rounded-xl border text-center space-y-0.5 col-span-2 sm:col-span-2",
                    currentTheme === 'dark' ? "bg-slate-900/60 border-slate-800" : "bg-muted/40 border-border/40"
                  )}>
                    <div className="text-[10px] text-muted-foreground uppercase font-semibold">
                      {isId ? 'Efisiensi / Dampak' : 'Impact / Efficiency'}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-primary truncate">
                      {project.impactStats}
                    </div>
                  </div>
                )}
              </div>

              {/* Full Narrative Description */}
              <div className={cn(
                "p-4 sm:p-5 rounded-xl border space-y-2",
                currentTheme === 'dark' ? "bg-slate-900/50 border-slate-800/80" : "bg-card border-border/40"
              )}>
                <h4 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span>{isId ? 'Tentang Proyek Ini' : 'About This Project'}</span>
                </h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line font-sans font-normal">
                  {fullDesc}
                </p>
              </div>

              {/* Problem & Solution (if available) */}
              {(problem || solution) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {problem && (
                    <div className={cn(
                      "p-4 rounded-xl border space-y-1.5",
                      currentTheme === 'dark' ? "bg-slate-900/40 border-red-500/20" : "bg-red-500/5 border-red-200"
                    )}>
                      <div className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{isId ? 'Tantangan / Masalah' : 'Challenge / Problem'}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {problem}
                      </p>
                    </div>
                  )}

                  {solution && (
                    <div className={cn(
                      "p-4 rounded-xl border space-y-1.5",
                      currentTheme === 'dark' ? "bg-slate-900/40 border-emerald-500/20" : "bg-emerald-500/5 border-emerald-200"
                    )}>
                      <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>{isId ? 'Solusi yang Diterapkan' : 'Implemented Solution'}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {solution}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Technologies Stack Grid */}
              <div className="space-y-2.5">
                <h4 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" />
                  <span>{isId ? 'Teknologi & Alat yang Digunakan' : 'Technologies & Tools Used'}</span>
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech, idx) => (
                    <EnhancedTooltip
                      key={idx}
                      content={{
                        en: `Tech stack: ${tech}`,
                        id: `Stack teknologi: ${tech}`,
                      }}
                    >
                      <div
                        className={cn(
                          "px-3 py-1 rounded-lg border text-xs font-medium flex items-center gap-2 cursor-help",
                          currentTheme === 'dark' 
                            ? "bg-slate-900 border-slate-800 text-slate-200" 
                            : "bg-muted/50 border-border/50 text-foreground"
                        )}
                      >
                        <SkillIcon
                          icon=""
                          name={tech}
                          size={16}
                          className="w-3.5 h-3.5 object-contain"
                          fallbackEmoji=""
                        />
                        <span>{tech}</span>
                      </div>
                    </EnhancedTooltip>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: LIVE INTERACTIVE SANDBOX */}
          {activeTab === 'preview' && project.demoUrl && (
            <div className="space-y-4">
              {/* Simulator Toolbar */}
              <div className={cn(
                "p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3",
                currentTheme === 'dark' ? "bg-slate-900/80 border-slate-800" : "bg-muted/40 border-border/40"
              )}>
                {/* Viewport Switcher */}
                <div className="flex items-center gap-1 bg-background/80 p-1 rounded-lg border border-border/50">
                  <button
                    type="button"
                    onClick={() => { play('click'); setViewport('mobile'); }}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer",
                      viewport === 'mobile' 
                        ? "bg-primary text-primary-foreground shadow-xs" 
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    title={isId ? 'Simulasi Layar Ponsel (375px)' : 'Simulate Mobile (375px)'}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Mobile (375px)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { play('click'); setViewport('tablet'); }}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer",
                      viewport === 'tablet' 
                        ? "bg-primary text-primary-foreground shadow-xs" 
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    title={isId ? 'Simulasi Layar Tablet (768px)' : 'Simulate Tablet (768px)'}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Tablet (768px)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { play('click'); setViewport('desktop'); }}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer",
                      viewport === 'desktop' 
                        ? "bg-primary text-primary-foreground shadow-xs" 
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    title={isId ? 'Tampilan Desktop Lebar Penuh' : 'Full Width Desktop'}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Desktop</span>
                  </button>
                </div>

                {/* Right Action Controls */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReloadIframe}
                    className="p-2 rounded-lg border border-border/50 bg-background/80 hover:bg-muted text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                    title={isId ? 'Muat Ulang Halaman Sandbox' : 'Reload Sandbox'}
                  >
                    <RotateCw className={cn("w-3.5 h-3.5", iframeLoading && "animate-spin text-primary")} />
                  </button>

                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => play('click')}
                    className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  >
                    <span>{isId ? 'Buka di Tab Baru' : 'Open in New Tab'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Sandbox Frame Container */}
              <div className="flex justify-center w-full min-h-[500px] p-2 sm:p-4 bg-slate-950/40 rounded-2xl border border-border/40 relative overflow-hidden">
                {/* Fallback & Loading Overlay */}
                {iframeLoading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/70 backdrop-blur-xs z-10 gap-3">
                    <Loader2 className="w-7 h-7 text-primary animate-spin" />
                    <p className="text-xs text-slate-300 font-medium">
                      {isId ? 'Memuat pratinjau interaktif...' : 'Loading interactive sandbox...'}
                    </p>
                  </div>
                )}

                <div 
                  className={cn(
                    "transition-all duration-300 relative bg-white overflow-hidden shadow-2xl flex flex-col",
                    viewport === 'mobile' && "w-[375px] h-[540px] max-w-full rounded-[2.5rem] border-8 border-slate-800 shadow-2xl",
                    viewport === 'tablet' && "w-[768px] h-[540px] max-w-full rounded-2xl border-4 border-slate-800 shadow-xl",
                    viewport === 'desktop' && "w-full h-[540px] rounded-xl border border-slate-700/60 shadow-lg"
                  )}
                >
                  {/* Smartphone Top Notch simulation */}
                  {viewport === 'mobile' && (
                    <div className="w-full h-5 bg-slate-800 flex justify-center items-center shrink-0">
                      <div className="w-16 h-3 bg-black rounded-full" />
                    </div>
                  )}

                  <iframe
                    key={iframeKey}
                    src={project.demoUrl}
                    title={title}
                    onLoad={() => setIframeLoading(false)}
                    className="w-full flex-1 border-0 bg-white"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                    loading="lazy"
                  />
                </div>
              </div>

              {/* Informative Security Notice for X-Frame-Options */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5 text-xs text-amber-300">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {isId
                    ? 'Catatan Keamanan: Beberapa website membatasi akses penanaman iframe langsung (X-Frame-Options / CSP). Jika tampilan kosong atau terblokir, Anda dapat mengeklik tombol "Buka di Tab Baru" di atas.'
                    : 'Security Notice: Some external domains restrict direct iframe embedding (X-Frame-Options / CSP). If the frame appears blank, click the "Open in New Tab" button above.'}
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Actions */}
        <div className={cn(
          "p-4 sm:p-5 border-t flex flex-wrap items-center justify-between gap-3 shrink-0",
          currentTheme === 'dark' ? "border-slate-800 bg-slate-900/90" : currentTheme === 'bogor' ? "border-white/12 bg-[#060907]/95" : "border-border/40 bg-muted/30"
        )}>
          <div className="flex items-center gap-2">
            {project.demoUrl && (
              <Button
                asChild
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs sm:text-sm h-10 px-4 rounded-xl gap-2 shadow-md cursor-pointer transition-all hover:scale-102"
                onClick={() => play('click')}
              >
                <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                  <Globe className="w-4 h-4" />
                  <span>{isId ? 'Buka Website Langsung' : 'Open Live Demo'}</span>
                  <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
                </a>
              </Button>
            )}

            {project.githubUrl && (
              <Button
                asChild
                variant="outline"
                className="border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-semibold text-xs sm:text-sm h-10 px-4 rounded-xl gap-2 cursor-pointer transition-all hover:border-primary"
                onClick={() => play('click')}
              >
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Github className="w-4 h-4" />
                  <span>{isId ? 'Kode Sumber' : 'Source Code'}</span>
                </a>
              </Button>
            )}
          </div>

          <Button
            variant="ghost"
            onClick={handleClose}
            className="text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground h-10 px-4 rounded-xl cursor-pointer"
          >
            {isId ? 'Tutup Jendela' : 'Close Window'}
          </Button>
        </div>

      </DialogContent>
    </Dialog>
  );
};
