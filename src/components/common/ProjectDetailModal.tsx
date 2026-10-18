"use client";

import React from 'react';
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
  FolderGit2 
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { cn } from '@/lib/utils';
import { SkillIcon } from '@/components/theme-archetypes/tech-stack/SkillIcon';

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

  if (!project) return null;

  const title = language === 'id' 
    ? (project.titleId || project.titleEn) 
    : (project.titleEn || project.titleId);

  const shortDesc = language === 'id' 
    ? (project.shortDescriptionId || project.shortDescriptionEn) 
    : (project.shortDescriptionEn || project.shortDescriptionId);

  const fullDesc = language === 'id' 
    ? (project.fullDescriptionId || project.fullDescriptionEn || shortDesc) 
    : (project.fullDescriptionEn || project.fullDescriptionId || shortDesc);

  const problem = language === 'id' ? project.problemId : project.problemEn;
  const solution = language === 'id' ? project.solutionId : project.solutionEn;
  const result = language === 'id' ? project.resultId : project.resultEn;

  const categoryLabel = project.type === 'web' 
    ? (language === 'id' ? 'Aplikasi Web' : 'Web Application')
    : project.type === 'ui'
      ? (language === 'id' ? 'Desain Antarmuka' : 'UI/UX Design')
      : project.type === 'backend'
        ? (language === 'id' ? 'Sistem Backend' : 'Backend System')
        : (project.type || (language === 'id' ? 'Proyek Pilihan' : 'Featured Project'));

  const handleClose = () => {
    play('click');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); }}>
      <DialogContent 
        className={cn(
          "w-[95vw] sm:max-w-[760px] max-h-[92vh] p-0 flex flex-col overflow-hidden shadow-2xl transition-all border",
          currentTheme === 'dark' 
            ? "bg-slate-950/95 border-primary/40 text-slate-100 shadow-[0_0_50px_rgba(59,130,246,0.35)] backdrop-blur-2xl rounded-2xl"
            : currentTheme === 'light'
              ? "bg-white border-2 border-foreground text-foreground shadow-[12px_12px_0px_rgba(0,0,0,0.9)] rounded-none"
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
                            : "bg-card text-card-foreground border-border rounded-2xl"
        )}
      >
        {/* Modal Header */}
        <div className={cn(
          "p-5 sm:p-6 pb-4 border-b flex items-start justify-between gap-4 shrink-0 relative",
          currentTheme === 'dark' ? "border-slate-800 bg-slate-900/80" : "border-border/40 bg-muted/20"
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
                  <span>{language === 'id' ? 'Karya Unggulan' : 'Featured'}</span>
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
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 no-scrollbar">
          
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
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => play('click')}
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-black/80 hover:bg-primary text-white text-xs font-semibold backdrop-blur-md border border-white/20 transition-all flex items-center gap-1.5 shadow-md hover:scale-105"
                >
                  <span>{language === 'id' ? 'Buka Website Langsung' : 'Open Live Demo'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className={cn(
              "p-3 rounded-xl border text-center space-y-0.5",
              currentTheme === 'dark' ? "bg-slate-900/60 border-slate-800" : "bg-muted/40 border-border/40"
            )}>
              <div className="text-[10px] text-muted-foreground uppercase font-semibold">
                {language === 'id' ? 'Kategori' : 'Category'}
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
                {language === 'id' ? 'Status' : 'Status'}
              </div>
              <div className="text-xs sm:text-sm font-bold text-emerald-400 flex items-center justify-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>{language === 'id' ? 'Siap Pakai' : 'Production'}</span>
              </div>
            </div>

            <div className={cn(
              "p-3 rounded-xl border text-center space-y-0.5 col-span-2 sm:col-span-2",
              currentTheme === 'dark' ? "bg-slate-900/60 border-slate-800" : "bg-muted/40 border-border/40"
            )}>
              <div className="text-[10px] text-muted-foreground uppercase font-semibold">
                {language === 'id' ? 'Efisiensi / Dampak' : 'Impact / Efficiency'}
              </div>
              <div className="text-xs sm:text-sm font-bold text-primary truncate">
                {project.impactStats || (language === 'id' ? 'Optimasi 100% Responsif' : '100% Fully Responsive')}
              </div>
            </div>
          </div>

          {/* Full Narrative Description */}
          <div className={cn(
            "p-4 sm:p-5 rounded-xl border space-y-2",
            currentTheme === 'dark' ? "bg-slate-900/50 border-slate-800/80" : "bg-card border-border/40"
          )}>
            <h4 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>{language === 'id' ? 'Tentang Proyek Ini' : 'About This Project'}</span>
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
                    <span>{language === 'id' ? 'Tantangan / Masalah' : 'Challenge / Problem'}</span>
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
                    <span>{language === 'id' ? 'Solusi yang Diterapkan' : 'Implemented Solution'}</span>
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
              <span>{language === 'id' ? 'Teknologi & Alat yang Digunakan' : 'Technologies & Tools Used'}</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "px-3 py-1 rounded-lg border text-xs font-medium flex items-center gap-2",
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
                    fallbackEmoji="⚡"
                  />
                  <span>{tech}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className={cn(
          "p-4 sm:p-5 border-t flex flex-wrap items-center justify-between gap-3 shrink-0",
          currentTheme === 'dark' ? "border-slate-800 bg-slate-900/90" : "border-border/40 bg-muted/30"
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
                  <span>{language === 'id' ? 'Buka Demo Website' : 'Open Live Demo'}</span>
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
                  <span>{language === 'id' ? 'Kode Sumber' : 'Source Code'}</span>
                </a>
              </Button>
            )}
          </div>

          <Button
            variant="ghost"
            onClick={handleClose}
            className="text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground h-10 px-4 rounded-xl cursor-pointer"
          >
            {language === 'id' ? 'Tutup Jendela' : 'Close Window'}
          </Button>
        </div>

      </DialogContent>
    </Dialog>
  );
};
