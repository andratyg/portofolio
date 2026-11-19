"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { Waves, ArrowRight, Sun } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const CoastalProjectCard: React.FC<ThemeProjectCardProps> = ({
  project,
  language,
  index,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
  const desc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);

  return (
    <div className="rounded-3xl bg-white/90 dark:bg-slate-900/90 border-2 border-orange-200 dark:border-slate-800 p-5 shadow-xs hover:border-orange-400 hover:shadow-lg hover:shadow-orange-500/10 hover:-translate-y-1 transition-all flex flex-col justify-between group text-slate-800 dark:text-slate-100">
      <div>
        {/* Coastal Header */}
        <div className="flex justify-between items-center pb-2 mb-3 border-b border-orange-200/50 dark:border-slate-800 text-xs">
          <span className="font-bold text-orange-600 dark:text-orange-400 flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5" />
            <span>{language === 'id' ? `Gelombang Pesisir #${index + 1}` : `Pacific Swell #${index + 1}`}</span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 text-orange-700 dark:text-orange-300 font-bold text-[10px]">
            {project.type.toUpperCase()}
          </span>
        </div>

        {/* Ocean Preview Image */}
        <div
          onClick={() => {
            play('click');
            onSelectProject?.(project);
          }}
          className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-4 shadow-sm cursor-pointer"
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
          onClick={() => {
            play('click');
            onSelectProject?.(project);
          }}
          className="text-lg font-black text-slate-900 dark:text-white group-hover:text-orange-600 transition-colors cursor-pointer"
        >
          {title}
        </h3>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans line-clamp-2 mt-1.5">
          {desc}
        </p>

        {/* Beach Pebble Tags */}
        <div className="flex flex-wrap gap-1.5 pt-3">
          {project.technologies.slice(0, 3).map((tech, i) => (
            <span key={i} className="px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-slate-800 border border-orange-200/60 dark:border-slate-700 text-[10px] font-semibold text-orange-700 dark:text-orange-300">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-3 mt-4 border-t border-orange-200/50 dark:border-slate-800 flex justify-between items-center text-xs">
        {onSelectProject ? (
          <button
            type="button"
            className="font-bold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-none p-0"
            onClick={() => {
              play('click');
              onSelectProject(project);
            }}
          >
            <span>{language === 'id' ? 'Detail Spesifikasi' : 'Catch Wave Specs'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            href={`/projects`}
            className="font-bold text-orange-600 dark:text-orange-400 hover:underline flex items-center gap-1"
            onClick={() => play('click')}
          >
            <span>{language === 'id' ? 'Detail Spesifikasi' : 'Catch Wave Specs'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}

        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white text-xs font-bold shadow-xs transition-all"
            onClick={() => play('click')}
          >
            {language === 'id' ? 'Coba Live Demo' : 'Ride Demo'}
          </a>
        )}
      </div>
    </div>
  );
};
