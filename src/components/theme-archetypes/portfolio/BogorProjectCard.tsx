"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { ArrowRight, ExternalLink, TrendingUp, Github } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const BogorProjectCard: React.FC<ThemeProjectCardProps> = ({
  project,
  language,
  index,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
  const desc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);
  const numStr = String(index + 1).padStart(2, '0');

  const handleOpenDetail = () => {
    if (onSelectProject) {
      play('modal');
      onSelectProject(project);
    }
  };

  return (
    <article className="border border-white/12 bg-[#0d130f] hover:border-[#34d399]/55 transition-colors duration-300 flex flex-col justify-between group h-full relative">
      <div>
        {/* Minimal Editorial Top Header */}
        <div className="flex justify-between items-baseline px-5 py-3.5 border-b border-white/10 text-xs">
          <div className="flex items-center gap-2 font-bold uppercase tracking-[0.16em] text-[#9eb2a4]">
            <span className="text-[#f2f6f3]">{numStr}</span>
            <span>/ {language === 'id' ? 'Karya' : 'Case'}</span>
            {project.featured && (
              <span className="text-[10px] text-[#6ee7b7] font-bold">
                &bull; {language === 'id' ? 'Unggulan' : 'Featured'}
              </span>
            )}
          </div>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9eb2a4]">
            {project.type || 'Web App'}
          </span>
        </div>

        {/* Visual Showcase Frame */}
        <div
          role="button"
          tabIndex={0}
          onClick={handleOpenDetail}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenDetail();
            }
          }}
          className="relative aspect-[16/10] w-full bg-[#060907] overflow-hidden cursor-pointer border-b border-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34d399]"
          aria-label={language === 'id' ? `Buka detail ${title}` : `Open details for ${title}`}
        >
          <Image
            src={project.imageUrl}
            alt={title}
            fill
            loading="lazy"
            className="object-cover brightness-[0.88] group-hover:brightness-100 group-hover:scale-[1.04] transition-all duration-700"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#060907]/90 to-transparent pointer-events-none"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-4 text-3xl font-light text-white/85 leading-none select-none"
          >
            {numStr}
          </span>
        </div>

        {/* Card Content Body */}
        <div className="p-5 sm:p-6 space-y-3">
          <h3
            onClick={handleOpenDetail}
            className="text-lg sm:text-xl font-bold tracking-tight text-[#f2f6f3] group-hover:text-[#6ee7b7] transition-colors cursor-pointer leading-snug"
          >
            {title}
          </h3>

          {project.impactStats && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6ee7b7]">
              <TrendingUp className="w-3.5 h-3.5 text-[#34d399] shrink-0" />
              <span>{project.impactStats}</span>
            </div>
          )}

          <p className="text-xs sm:text-sm text-[#c7d4cb] line-clamp-2 leading-relaxed">
            {desc}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-2">
            {project.technologies.slice(0, 4).map((tech, i) => (
              <span
                key={i}
                className="text-[11px] font-medium px-2 py-0.5 bg-[#142019] text-[#d4ddd6] border border-white/10"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-5 sm:px-6 py-3.5 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
        <button
          type="button"
          onClick={handleOpenDetail}
          className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.12em] text-[#f2f6f3] hover:text-[#6ee7b7] transition-colors min-h-[44px] py-2 cursor-pointer"
        >
          <span>{language === 'id' ? 'Kaji Detail' : 'View Case'}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>

        <div className="flex items-center gap-3">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => play('click')}
              className="inline-flex items-center gap-1 text-[#9eb2a4] hover:text-white transition-colors min-h-[44px] py-2 px-1"
              title="GitHub Repository"
            >
              <Github className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Repo</span>
            </a>
          )}
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => play('click')}
              className="inline-flex items-center gap-1 text-[#9eb2a4] hover:text-[#6ee7b7] transition-colors min-h-[44px] py-2 px-1 font-medium"
            >
              <span>Demo</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
};
