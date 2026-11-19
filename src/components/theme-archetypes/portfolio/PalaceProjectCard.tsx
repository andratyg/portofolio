"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { Moon, ArrowRight, Star } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const PalaceProjectCard: React.FC<ThemeProjectCardProps> = ({
  project,
  language,
  index,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
  const desc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);

  return (
    <div className="rounded-2xl bg-emerald-950/80 border-2 border-yellow-500/35 hover:border-yellow-400 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_15px_40px_rgba(234,179,8,0.2)] transition-all flex flex-col justify-between group font-serif text-amber-50">
      <div>
        {/* Palace Window Header */}
        <div className="flex justify-between items-center pb-2 mb-3 border-b border-yellow-500/30 text-xs">
          <span className="font-bold text-yellow-300 flex items-center gap-1.5">
            <span>۞</span>
            <span>{language === 'id' ? `KARYA MAJLIS #${index + 1}` : `ROYAL DECREE #${index + 1}`}</span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-yellow-500/15 border border-yellow-400/40 text-yellow-300 font-bold text-[10px] font-sans">
            {project.type.toUpperCase()}
          </span>
        </div>

        {/* Ornate Window Preview Image */}
        <div
          onClick={() => {
            play('click');
            onSelectProject?.(project);
          }}
          className="relative aspect-video w-full rounded-xl overflow-hidden bg-emerald-900 border border-yellow-500/30 mb-4 shadow-md cursor-pointer"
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
          className="text-lg font-bold text-white group-hover:text-yellow-300 transition-colors cursor-pointer"
        >
          {title}
        </h3>

        <p className="text-xs text-emerald-100/90 leading-relaxed font-sans line-clamp-2 mt-1.5">
          {desc}
        </p>

        {/* Zellij Style Badges */}
        <div className="flex flex-wrap gap-1.5 pt-3">
          {project.technologies.slice(0, 3).map((tech, i) => (
            <span key={i} className="px-2.5 py-0.5 rounded-lg bg-emerald-900/60 border border-yellow-500/30 text-[10px] font-sans font-semibold text-yellow-200">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-3 mt-4 border-t border-yellow-500/30 flex justify-between items-center text-xs">
        {onSelectProject ? (
          <button
            type="button"
            className="font-bold text-yellow-300 hover:text-yellow-400 flex items-center gap-1 cursor-pointer bg-transparent border-none p-0"
            onClick={() => {
              play('click');
              onSelectProject(project);
            }}
          >
            <span>{language === 'id' ? 'Buka Spesifikasi ۞' : 'Examine Specs ۞'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            href={`/projects`}
            className="font-bold text-yellow-300 hover:text-yellow-400 flex items-center gap-1"
            onClick={() => play('click')}
          >
            <span>{language === 'id' ? 'Buka Spesifikasi ۞' : 'Examine Specs ۞'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}

        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-emerald-950 font-sans text-xs font-bold shadow-xs transition-all"
            onClick={() => play('click')}
          >
            {language === 'id' ? 'Akses Live Demo' : 'Live Demo'}
          </a>
        )}
      </div>
    </div>
  );
};
