"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { Globe, ArrowRight, ExternalLink } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const SwissProjectCard: React.FC<ThemeProjectCardProps> = ({
  project,
  language,
  index,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
  const desc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);

  const handleOpenDetail = () => {
    if (onSelectProject) {
      play('modal');
      onSelectProject(project);
    }
  };

  return (
    <div className="swiss-card border border-foreground/20 p-4 transition-all duration-300 flex flex-col justify-between group">
      <div>
        {/* Editorial Index Header */}
        <div className="flex justify-between items-baseline pb-2 mb-3 border-b border-foreground/15 text-xs font-mono">
          <span className="font-bold uppercase tracking-widest text-foreground/60">
            N° {String(index + 1).padStart(2, '0')} · {language === 'id' ? 'PROYEK' : 'WORK'}
          </span>
          <span className="font-bold text-primary uppercase tracking-wider text-[11px]">
            {project.type}
          </span>
        </div>

        {/* 16:9 Visual Showcase */}
        <div 
          onClick={handleOpenDetail}
          className="relative aspect-video w-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-4 cursor-pointer border border-foreground/10 group-hover:border-foreground/30 transition-colors"
          title={language === 'id' ? 'Klik untuk melihat detail & live sandbox' : 'Click to view details & live sandbox'}
        >
          <Image
            src={project.imageUrl}
            alt={title}
            fill
            loading="lazy"
            className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-102"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>

        {/* Project Meta */}
        <h3 
          onClick={handleOpenDetail}
          className="text-lg font-black uppercase tracking-tight text-foreground group-hover:underline cursor-pointer"
        >
          {title}
        </h3>

        <p className="text-xs text-foreground/75 leading-relaxed font-sans line-clamp-2 mt-2">
          {desc}
        </p>

        {/* Tech Stack Hairline Pills */}
        <div className="flex flex-wrap gap-1.5 pt-3">
          {project.technologies.slice(0, 4).map((tech, i) => (
            <span key={i} className="px-2 py-0.5 border border-foreground/20 text-[10px] font-mono uppercase tracking-wider text-foreground/70">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Swiss Bottom Actions */}
      <div className="pt-4 mt-4 border-t border-foreground/15 flex justify-between items-center text-xs font-mono">
        {onSelectProject ? (
          <button
            type="button"
            onClick={handleOpenDetail}
            className="font-bold uppercase tracking-wider hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{language === 'id' ? 'TELUSURI KARYA' : 'VIEW CASE STUDY'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            href={`/projects`}
            className="font-bold uppercase tracking-wider hover:underline flex items-center gap-1"
            onClick={() => play('click')}
          >
            <span>{language === 'id' ? 'TELUSURI KARYA' : 'VIEW CASE STUDY'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}

        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 hover:bg-foreground hover:text-background transition-colors"
            title="Launch Project"
            onClick={() => play('click')}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>
    </div>
  );
};
