"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ExternalLink, Github } from 'lucide-react';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { cn } from '@/lib/utils';

interface SwissProjectCardProps extends ThemeProjectCardProps {
  isFocalCenter?: boolean;
}

/**
 * SwissProjectCard (1:1 Origin Video Tall Rounded Cobalt Deck Card)
 * - Smooth rounded-2xl cobalt-blue container matching Origin carousel (00:01 - 00:04)
 * - Top-right crisp index number (01, 02, 03), top showcase image window, bold white title & description
 * - Clean action button echoing Origin's high-contrast card CTA
 */
export const SwissProjectCard: React.FC<SwissProjectCardProps> = ({
  project,
  language,
  index,
  isFocalCenter = false,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const title =
    language === 'id'
      ? (project.titleId || project.titleEn)
      : (project.titleEn || project.titleId);
  const desc =
    language === 'id'
      ? (project.shortDescriptionId || project.shortDescriptionEn)
      : (project.shortDescriptionEn || project.shortDescriptionId);

  const handleOpenDetail = () => {
    if (onSelectProject) {
      play('modal');
      onSelectProject(project);
    }
  };

  const formattedNumber = String(index + 1).padStart(2, '0');

  return (
    <SpotlightCard
      spotlightColor="rgba(56, 189, 248, 0.16)"
      spotlightSize={340}
      className={cn(
        'h-full rounded-2xl bg-gradient-to-b from-[#2b48b5] via-[#213892] to-[#17286e] border p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 group relative overflow-hidden',
        isFocalCenter
          ? 'border-[#ff8fa3]/70 shadow-[0_24px_56px_-12px_rgba(6,19,58,0.72)]'
          : 'border-white/20 hover:border-[#ff8fa3]/70 shadow-[0_18px_44px_-12px_rgba(6,19,58,0.58)]'
      )}
    >
      {/* Top Row: Subtle Tag & Crisp Top-Right Origin Numeral (01, 02, 03) */}
      <div className="relative z-10 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-3 mb-4">
          <span className="px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[11px] font-bold uppercase tracking-wider text-sky-100">
            {project.type}
          </span>
          <span className="font-headline text-xl sm:text-2xl font-black text-white/90 tabular-nums tracking-tight">
            {formattedNumber}
          </span>
        </div>

        {/* Full-Color Rounded Project Showcase Window */}
        <button
          type="button"
          onClick={handleOpenDetail}
          className="relative aspect-[16/10] w-full rounded-xl overflow-hidden mb-5 border border-white/20 bg-[#12205a] cursor-pointer group/thumb text-left focus-visible:outline-2 focus-visible:outline-white"
          title={
            language === 'id'
              ? 'Klik untuk membuka pratinjau proyek'
              : 'Click to open project preview'
          }
        >
          <Image
            src={project.imageUrl}
            alt={title}
            fill
            loading="lazy"
            className="object-cover transition-transform duration-500 group-hover/thumb:scale-105"
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 360px"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#12205a]/55 via-transparent to-transparent opacity-60 group-hover/thumb:opacity-25 transition-opacity pointer-events-none"
            aria-hidden="true"
          />
          {project.impactStats && (
            <span className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-md bg-[#091b44]/90 border border-white/20 text-[10px] font-bold text-sky-100">
              {project.impactStats}
            </span>
          )}
        </button>

        {/* Bold White Title & Concise Copy */}
        <h3 className="font-headline text-lg sm:text-xl font-bold text-white leading-snug tracking-tight mb-2">
          <button
            type="button"
            onClick={handleOpenDetail}
            className="text-left hover:text-[#ffd6de] transition-colors cursor-pointer"
          >
            {title}
          </button>
        </h3>

        <p className="text-xs sm:text-sm text-[#dbeafe] leading-relaxed line-clamp-3 mb-4 flex-1">
          {desc}
        </p>

        {/* Compact Tech Chips */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {project.technologies.slice(0, 4).map((tech, i) => (
            <span
              key={i}
              className="px-2.5 py-0.5 rounded-full bg-white/12 border border-white/20 text-[11px] font-semibold text-sky-100"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Action Row echoing Origin rounded dark-navy / coral buttons */}
      <div className="relative z-10 pt-4 border-t border-white/15 flex items-center justify-between gap-2.5">
        {onSelectProject ? (
          <button
            type="button"
            onClick={handleOpenDetail}
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#d13252] hover:bg-[#c82848] text-white text-xs font-bold tracking-wide inline-flex items-center gap-1.5 shadow-[0_8px_22px_rgba(209,50,82,0.35)] transition-all hover:translate-x-0.5 cursor-pointer"
          >
            <span>{language === 'id' ? 'Detail Karya' : 'Learn More'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            href="/projects"
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#d13252] hover:bg-[#c82848] text-white text-xs font-bold tracking-wide inline-flex items-center gap-1.5 shadow-[0_8px_22px_rgba(209,50,82,0.35)] transition-all hover:translate-x-0.5"
            onClick={() => play('click')}
          >
            <span>{language === 'id' ? 'Detail Karya' : 'Learn More'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}

        <div className="flex items-center gap-2">
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] min-w-[44px] rounded-lg bg-white/12 hover:bg-white text-white hover:text-[#17286e] border border-white/25 inline-flex items-center justify-center transition-colors"
              title={language === 'id' ? 'Buka Demo Langsung' : 'Launch Project'}
              aria-label={language === 'id' ? `Buka demo ${title}` : `Launch ${title}`}
              onClick={() => play('click')}
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] min-w-[44px] rounded-lg bg-white/12 hover:bg-white text-white hover:text-[#17286e] border border-white/25 inline-flex items-center justify-center transition-colors"
              title={language === 'id' ? 'Lihat Kode Sumber' : 'View Source Code'}
              aria-label={language === 'id' ? `Repositori GitHub ${title}` : `GitHub repository for ${title}`}
              onClick={() => play('click')}
            >
              <Github className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </SpotlightCard>
  );
};
