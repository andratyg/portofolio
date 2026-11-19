"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { Coffee, ArrowRight, Bookmark } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const JournalProjectCard: React.FC<ThemeProjectCardProps> = ({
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
    <div className="rounded-2xl bg-[#fffcf7] dark:bg-[#1e1e2e] border border-amber-900/20 dark:border-amber-200/15 p-5 shadow-xs hover:border-amber-800 transition-all flex flex-col justify-between group font-serif text-[#4c3b2b] dark:text-[#f2e9e1]">
      <div>
        {/* Recipe Card Header */}
        <div className="flex justify-between items-center pb-2 mb-3 border-b border-amber-900/10 dark:border-amber-200/10 text-xs">
          <span className="italic text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <Coffee className="w-3.5 h-3.5" />
            <span>{language === 'id' ? `Lembar Karya N° 0${index + 1}` : `Folio Entry N° 0${index + 1}`}</span>
          </span>
          <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 text-[10px] font-bold font-sans">
            {project.type.toUpperCase()}
          </span>
        </div>

        {/* Polaroid Picture Frame */}
        <div 
          onClick={handleOpenDetail}
          className="relative aspect-video w-full rounded-xl overflow-hidden bg-amber-50 shadow-inner mb-4 cursor-pointer"
          title={language === 'id' ? 'Klik untuk melihat detail proyek' : 'Click to view project details'}
        >
          <Image
            src={project.imageUrl}
            alt={title}
            fill
            loading="lazy"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>

        <h3 
          onClick={handleOpenDetail}
          className="text-lg font-bold text-[#3b2b1b] dark:text-[#cdd6f4] group-hover:text-amber-800 transition-colors cursor-pointer"
        >
          {title}
        </h3>

        <p className="text-xs text-[#5c4a38] dark:text-[#a6adc8] leading-relaxed line-clamp-2 mt-1.5 font-serif">
          {desc}
        </p>

        {/* Craft Tech Tags */}
        <div className="flex flex-wrap gap-1.5 pt-3">
          {project.technologies.slice(0, 3).map((tech, i) => (
            <span key={i} className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-900/20 text-[10px] text-amber-900 dark:text-amber-200 font-sans">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-3 mt-4 border-t border-amber-900/10 dark:border-amber-200/10 flex justify-between items-center text-xs">
        {onSelectProject ? (
          <button
            type="button"
            onClick={handleOpenDetail}
            className="font-medium text-amber-800 dark:text-amber-300 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{language === 'id' ? 'Buka Catatan Kriya' : 'Read Recipe Brief'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            href={`/projects`}
            className="font-medium text-amber-800 dark:text-amber-300 hover:underline flex items-center gap-1"
            onClick={() => play('click')}
          >
            <span>{language === 'id' ? 'Buka Catatan Kriya' : 'Read Recipe Brief'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}

        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 rounded-lg bg-amber-800 hover:bg-amber-900 text-amber-50 text-xs font-sans font-bold shadow-xs"
            onClick={() => play('click')}
          >
            {language === 'id' ? 'Kunjungi Studio' : 'Visit Studio'}
          </a>
        )}
      </div>
    </div>
  );
};
