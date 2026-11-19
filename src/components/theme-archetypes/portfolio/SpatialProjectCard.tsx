"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { Globe, ArrowRight, Sparkles } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const SpatialProjectCard: React.FC<ThemeProjectCardProps> = ({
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
    <div className="rounded-[2rem] bg-white/70 backdrop-blur-2xl border border-white/90 p-5 shadow-[0_15px_35px_rgba(0,122,255,0.08)] hover:shadow-[0_20px_45px_rgba(0,122,255,0.16)] hover:scale-[1.02] transition-all flex flex-col justify-between group">
      <div>
        {/* Spatial Card Top Bar */}
        <div className="flex justify-between items-center mb-3 px-1 text-xs">
          <span className="font-bold text-blue-600 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span>{language === 'id' ? `Proyek Spasial N° 0${index + 1}` : `Spatial App #${index + 1}`}</span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 font-bold text-[10px]">
            {project.type.toUpperCase()}
          </span>
        </div>

        {/* Squircle Preview Image */}
        <div 
          onClick={handleOpenDetail}
          className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 mb-4 shadow-sm cursor-pointer"
          title={language === 'id' ? 'Klik untuk melihat detail & live sandbox' : 'Click to view details & live sandbox'}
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
          className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors cursor-pointer"
        >
          {title}
        </h3>

        <p className="text-xs text-slate-600 leading-relaxed font-sans line-clamp-2 mt-1.5">
          {desc}
        </p>

        {/* Squircle Tech Badges */}
        <div className="flex flex-wrap gap-1.5 pt-3">
          {project.technologies.slice(0, 3).map((tech, i) => (
            <span key={i} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-700">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Capsule Action Button */}
      <div className="pt-4 mt-3 border-t border-slate-200/60 flex items-center justify-between">
        {onSelectProject ? (
          <button
            type="button"
            onClick={handleOpenDetail}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 cursor-pointer"
          >
            <span>{language === 'id' ? 'Buka Tampilan Spasial' : 'Open Spatial View'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            href={`/projects`}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5"
            onClick={() => play('click')}
          >
            <span>{language === 'id' ? 'Buka Tampilan Spasial' : 'Open Spatial View'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}

        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs hover:shadow-md transition-all"
            onClick={() => play('click')}
          >
            {language === 'id' ? 'Buka Demo' : 'Launch'}
          </a>
        )}
      </div>
    </div>
  );
};
