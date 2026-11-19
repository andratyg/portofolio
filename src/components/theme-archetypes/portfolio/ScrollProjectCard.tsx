"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const ScrollProjectCard: React.FC<ThemeProjectCardProps> = ({
  project,
  language,
  index,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
  const desc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);

  return (
    <div className="rounded-2xl bg-red-950/80 border-2 border-amber-400/40 hover:border-amber-400 p-5 shadow-[0_10px_30px_rgba(153,27,27,0.4)] hover:shadow-[0_15px_40px_rgba(251,191,36,0.25)] transition-all flex flex-col justify-between group text-amber-100 relative overflow-hidden">
      
      {/* Hongbao Top Triangular Flap Accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 rounded-b-xl shadow-md flex items-center justify-center text-[10px] font-bold text-red-950 pointer-events-none z-10">
        福 HONGBAO
      </div>

      <div className="pt-3">
        {/* Header */}
        <div className="flex justify-between items-center pb-2 mb-3 border-b border-amber-400/30 text-xs">
          <span className="font-bold text-amber-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
            <span>{language === 'id' ? `Lukisan Terpilih #${index + 1}` : `精选画卷 #${index + 1}`}</span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-red-900 border border-amber-400/40 text-amber-300 font-bold text-[10px]">
            {project.type.toUpperCase()}
          </span>
        </div>

        {/* Preview Image */}
        <div
          onClick={() => {
            play('click');
            onSelectProject?.(project);
          }}
          className="relative aspect-video w-full rounded-xl overflow-hidden bg-red-900 border border-amber-400/30 mb-4 shadow-md cursor-pointer"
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
          className="text-lg font-black text-white group-hover:text-amber-300 transition-colors cursor-pointer"
        >
          {title}
        </h3>

        <p className="text-xs text-amber-100/90 leading-relaxed font-sans line-clamp-2 mt-1.5">
          {desc}
        </p>

        {/* Auspicious Tech Pills */}
        <div className="flex flex-wrap gap-1.5 pt-3">
          {project.technologies.slice(0, 3).map((tech, i) => (
            <span key={i} className="px-2.5 py-0.5 rounded-lg bg-red-900/60 border border-amber-400/30 text-[10px] font-sans font-semibold text-amber-200">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-3 mt-4 border-t border-amber-400/30 flex justify-between items-center text-xs">
        {onSelectProject ? (
          <button
            type="button"
            className="font-bold text-amber-300 hover:text-amber-400 flex items-center gap-1 cursor-pointer bg-transparent border-none p-0"
            onClick={() => {
              play('click');
              onSelectProject(project);
            }}
          >
            <span>{language === 'id' ? 'Buka Detail Spesifikasi' : '查看详情 · VIEW'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            href={`/projects`}
            className="font-bold text-amber-300 hover:text-amber-400 flex items-center gap-1"
            onClick={() => play('click')}
          >
            <span>{language === 'id' ? 'Buka Detail Spesifikasi' : '查看详情 · VIEW'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}

        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-red-950 font-sans text-xs font-bold shadow-xs transition-all"
            onClick={() => play('click')}
          >
            {language === 'id' ? 'Uji Coba Langsung' : '开启演示'}
          </a>
        )}
      </div>
    </div>
  );
};
