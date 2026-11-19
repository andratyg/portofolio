"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Download, Star, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ProjectDetailModal } from '@/components/common/ProjectDetailModal';
import { ThemeAvailabilityBadge } from '@/components/common/ThemeAvailabilityBadge';

export const SwissHero: React.FC<ThemeHeroVariantProps> = ({
  profile,
  language,
  localTime,
  displayText,
  cvUrl,
  featuredProject,
}) => {
  const { play } = useAudioFX();
  const [isProjectModalOpen, setIsProjectModalOpen] = React.useState(false);
  const name = profile?.name || 'Nara Andra Tyaga';
  const headline = language === 'id' ? (profile?.heroSubtitleId || '') : (profile?.heroSubtitleEn || profile?.heroSubtitleId || '');

  // Featured Project derived data
  const projectTitle = featuredProject
    ? (language === 'id' ? (featuredProject.titleId || featuredProject.titleEn) : (featuredProject.titleEn || featuredProject.titleId))
    : '';

  const projectDesc = featuredProject
    ? (language === 'id' 
        ? (featuredProject.shortDescriptionId || featuredProject.shortDescriptionEn || featuredProject.fullDescriptionId) 
        : (featuredProject.shortDescriptionEn || featuredProject.shortDescriptionId || featuredProject.fullDescriptionEn))
    : '';

  const techList = featuredProject?.technologies && featuredProject.technologies.length > 0
    ? featuredProject.technologies.slice(0, 4).join(' · ')
    : 'Next.js · TypeScript · React';

  return (
    <div className="w-full text-foreground">
      {/* Editorial Header Ribbon */}
      <div className="border-b border-foreground/20 pb-4 mb-8 flex flex-wrap items-center justify-between text-[11px] font-mono tracking-widest uppercase gap-3">
        <div className="flex items-center gap-3">
          <span className="font-bold bg-foreground text-background px-2.5 py-0.5">PORTFOLIO</span>
          <span className="text-foreground/70">
            {language === 'id' ? 'REKAYASA SISTEM & ARSITEKTUR PERANGKAT LUNAK' : 'SOFTWARE SYSTEMS & ARCHITECTURE'}
          </span>
        </div>
        <div className="flex items-center gap-4 text-foreground/60">
          <span>{language === 'id' ? 'DOMISILI: BOGOR, ID' : 'LOC: BOGOR, ID'}</span>
          <span>·</span>
          <span>{localTime || 'WIB (GMT+7)'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main Editorial Headline (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono text-[11px] font-bold tracking-wider uppercase select-none">
                <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block shrink-0" />
                <span>{language === 'id' ? 'ARSITEK PERANGKAT LUNAK & DESAINER' : 'SOFTWARE ARCHITECT & DESIGNER'}</span>
              </div>
              <ThemeAvailabilityBadge theme="light" language={language} />
            </div>

            <h1 className="font-display-hero font-black tracking-tighter uppercase text-foreground">
              {name}
            </h1>

            {/* Rotating Role with Editorial Hairline Underline */}
            <div className="pt-3 pb-2 border-b-2 border-foreground/30 inline-block min-w-[280px]">
              <span className="text-lg sm:text-2xl font-bold tracking-tight text-foreground/85 flex items-center gap-2">
                <span className="text-primary font-mono font-bold text-base select-none">/</span>
                <span>{displayText?.replace(/—/g, '/') || (language === 'id' ? 'Pengembang Full-Stack' : 'Full-Stack Developer')}</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 items-start">
            <div className="md:col-span-3 text-[11px] font-mono text-foreground/50 uppercase leading-snug">
              {language === 'id' ? 'FILOSOFI' : 'MANIFESTO'}
              <br />
              {language === 'id' ? 'KARYA INTENSIONAL' : 'CLEAN CRAFT'}
              <br />
              {language === 'id' ? 'DAMPAK TINGGI' : 'HIGH IMPACT'}
            </div>
            <div className="md:col-span-9">
              <p className="text-base sm:text-lg text-foreground/80 leading-relaxed font-normal">
                {headline || (language === 'id'
                  ? 'Membangun arsitektur perangkat lunak modern berkinerja tinggi, sistem cloud terukur, dan pengalaman antarmuka berkelas tanpa kompromi.'
                  : 'Architecting high-performance modern web systems, scalable cloud services, and impeccably crafted user interfaces with uncompromising precision.')}
              </p>
            </div>
          </div>

          {/* High-Contrast Swiss Buttons */}
          <div className="flex flex-wrap gap-4 pt-4 border-t border-foreground/15">
            <Button
              asChild
              className="bg-foreground text-background hover:bg-foreground/90 font-bold uppercase tracking-widest text-xs rounded-none px-6 py-3 transition-all hover:translate-x-1"
              onClick={() => play('click')}
            >
              <Link href="#portfolio" className="flex items-center gap-2">
                <span>{language === 'id' ? 'LIHAT KATALOG KARYA' : 'VIEW WORKS INDEX'}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>

            {cvUrl ? (
              <Button
                asChild
                variant="outline"
                className="border-foreground/30 hover:border-foreground text-foreground font-bold uppercase tracking-widest text-xs rounded-none px-6 py-3"
                onClick={() => play('click')}
              >
                <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  <span>{language === 'id' ? 'UNDUH CV LENGKAP' : 'CURRICULUM VITAE'}</span>
                </a>
              </Button>
            ) : (
              <Button
                asChild
                variant="outline"
                className="border-foreground/30 hover:border-foreground text-foreground font-bold uppercase tracking-widest text-xs rounded-none px-6 py-3"
              >
                <Link href="#contact">
                  <span>{language === 'id' ? 'MULAI KOLABORASI' : 'DISCUSS PROJECT'}</span>
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Right Column: Architectural Featured Work Showcase (4 Cols) */}
        <div className="lg:col-span-4 swiss-card border border-foreground/20 p-5 sm:p-6 relative flex flex-col justify-between">
          {/* Swiss Corner Crosshairs */}
          <span className="absolute -top-1.5 -left-1.5 text-xs text-foreground/50 font-mono select-none">+</span>
          <span className="absolute -top-1.5 -right-1.5 text-xs text-foreground/50 font-mono select-none">+</span>
          <span className="absolute -bottom-1.5 -left-1.5 text-xs text-foreground/50 font-mono select-none">+</span>
          <span className="absolute -bottom-1.5 -right-1.5 text-xs text-foreground/50 font-mono select-none">+</span>

          {featuredProject ? (
            <div className="space-y-4">
              {/* Header Badge */}
              <div className="border-b border-foreground/15 pb-2.5 font-mono text-xs flex justify-between items-center">
                <span className="font-bold text-foreground flex items-center gap-1.5 tracking-wider uppercase">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  <span>{language === 'id' ? 'KARYA UNGGULAN' : 'FEATURED WORK'}</span>
                </span>
                <span className="text-[10px] text-foreground/50 uppercase tracking-widest">
                  {featuredProject.type ? `N° 01 · ${featuredProject.type.toUpperCase()}` : 'N° 01 · UTAMA'}
                </span>
              </div>

              {/* Project Preview Image */}
              {featuredProject.imageUrl && (
                <div 
                  onClick={() => { play('modal'); setIsProjectModalOpen(true); }}
                  className="relative aspect-video w-full overflow-hidden border border-foreground/20 bg-muted/40 group/thumb cursor-pointer hover:border-primary transition-colors"
                  title={language === 'id' ? 'Klik untuk membuka detail proyek' : 'Click to view project details'}
                >
                  <Image
                    src={featuredProject.imageUrl}
                    alt={projectTitle}
                    fill
                    sizes="(max-width: 1024px) 100vw, 360px"
                    className="object-cover transition-transform duration-500 group-hover/thumb:scale-105"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-40 pointer-events-none" />
                  <span className="absolute bottom-2 left-2 text-[9px] font-mono uppercase bg-background/90 text-foreground px-2 py-0.5 border border-foreground/20 font-bold tracking-wider">
                    {language === 'id' ? 'STUDI KASUS AKTIF' : 'ACTIVE CASE STUDY'}
                  </span>
                </div>
              )}

              {/* Title & Description */}
              <div className="space-y-1.5">
                <h3 
                  onClick={() => { play('modal'); setIsProjectModalOpen(true); }}
                  className="text-base sm:text-lg font-black uppercase tracking-tight text-foreground font-sans cursor-pointer hover:text-primary transition-colors"
                  title={language === 'id' ? 'Klik untuk membuka detail' : 'Click to view details'}
                >
                  {projectTitle}
                </h3>
                <p className="text-xs text-foreground/80 leading-relaxed font-sans line-clamp-3">
                  {projectDesc}
                </p>
              </div>

              {/* Specification Table */}
              <div className="space-y-2 text-xs font-mono pt-3 border-t border-foreground/15">
                <div className="flex justify-between items-baseline gap-2">
                  <span className="text-foreground/50 shrink-0 text-[11px]">STACK:</span>
                  <span className="font-semibold text-foreground truncate text-right text-[11px]">
                    {techList}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="text-foreground/50 shrink-0 text-[11px]">IMPACT:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 text-right text-[11px]">
                    {featuredProject.impactStats || '100 / 100 LIGHTHOUSE'}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="text-foreground/50 shrink-0 text-[11px]">STATUS:</span>
                  <span className="font-semibold text-foreground text-right text-[11px] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>PRODUCTION READY</span>
                  </span>
                </div>
              </div>

              {/* Action Links Footer */}
              <div className="pt-3 border-t border-foreground/15 flex items-center justify-between text-xs font-mono gap-3">
                <button
                  type="button"
                  onClick={() => { play('modal'); setIsProjectModalOpen(true); }}
                  className="font-bold tracking-wider text-foreground hover:text-primary transition-colors uppercase flex items-center gap-1 group/btn text-[11px] cursor-pointer"
                >
                  <span>{language === 'id' ? 'TELUSURI KARYA' : 'EXPLORE CASE'}</span>
                  <span className="transition-transform group-hover/btn:translate-x-1">→</span>
                </button>

                {featuredProject.demoUrl && (
                  <a
                    href={featuredProject.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => play('click')}
                    className="font-bold text-foreground/70 hover:text-foreground transition-colors uppercase flex items-center gap-1 text-[11px]"
                  >
                    <span>LIVE DEMO</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            /* Fallback if no project is featured yet */
            <div className="space-y-4 text-xs font-mono">
              <div className="border-b border-foreground/15 pb-2 font-bold text-foreground flex justify-between">
                <span>SPECIFICATION</span>
                <span>INDEX: 2026.1</span>
              </div>

              <div className="space-y-2 text-foreground/70">
                <div className="flex justify-between">
                  <span className="text-foreground/40">SPECIALTY:</span>
                  <span className="font-semibold text-foreground">Full-Stack / Next.js</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground/40">TYPOGRAPHY:</span>
                  <span className="font-semibold text-foreground">Swiss Grotesk</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground/40">PERFORMANCE:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">100 / 100 LIGHTHOUSE</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground/40">LAYOUT SHIFT:</span>
                  <span className="font-semibold text-foreground">0.000 CLS</span>
                </div>
              </div>

              <div className="pt-4 border-t border-foreground/15">
                <div className="text-[10px] text-foreground/50 tracking-wider uppercase mb-1">
                  DISCIPLINE &amp; VALUES
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed font-sans">
                  Form follows function. Precision in engineering, elegance in structure, and empathy in human design.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Thematic Project Detail Pop-up Modal */}
      {featuredProject && (
        <ProjectDetailModal
          project={featuredProject}
          isOpen={isProjectModalOpen}
          onClose={() => setIsProjectModalOpen(false)}
          language={language}
          currentTheme="light"
        />
      )}
    </div>
  );
};
