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
}) => {
  const { play } = useAudioFX();
  const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
  const desc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);

  return (
    <div className="border border-foreground/20 bg-card p-4 hover:border-foreground transition-all duration-300 flex flex-col justify-between group shadow-xs">
      <div>
        {/* Editorial Index Header */}
        <div className="flex justify-between items-baseline pb-2 mb-3 border-b border-foreground/15 text-xs font-mono">
          <span className="font-bold uppercase tracking-widest text-foreground/50">
            INDEX 0{index + 1} {"//"} ARCHIVE
          </span>
          <span className="font-black text-foreground uppercase tracking-wider">
            {project.type}
          </span>
        </div>

        {/* 16:9 Visual Showcase */}
        <div className="relative aspect-video w-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-4">
          <Image
            src={project.imageUrl}
            alt={title}
            fill
            className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>

        {/* Project Meta */}
        <h3 className="text-lg font-black uppercase tracking-tight text-foreground group-hover:underline">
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
        <Link
          href={`/projects`}
          className="font-bold uppercase tracking-wider hover:underline flex items-center gap-1"
          onClick={() => play('click')}
        >
          <span>VIEW SPECIFICATION</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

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
