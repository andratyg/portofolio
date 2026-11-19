"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { Globe, ArrowRight, Github, ExternalLink, Sparkles } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const TerminalProjectCard: React.FC<ThemeProjectCardProps> = ({
  project,
  language,
  index,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
  const desc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);

  const categoryLabel = project.type === 'web' 
    ? (language === 'id' ? 'Aplikasi Web' : 'Web Application')
    : project.type === 'ui'
      ? (language === 'id' ? 'Desain Antarmuka' : 'UI/UX Design')
      : project.type === 'backend'
        ? (language === 'id' ? 'Sistem Backend' : 'Backend System')
        : (project.type || (language === 'id' ? 'Proyek Unggulan' : 'Featured Project'));

  const handleOpenDetail = () => {
    if (onSelectProject) {
      play('modal');
      onSelectProject(project);
    }
  };

  return (
    <div className="rounded-2xl border border-primary/25 bg-slate-950/90 shadow-[0_0_20px_rgba(0,0,0,0.8)] hover:border-primary/70 hover:shadow-[0_0_30px_rgba(59,130,246,0.18)] transition-all flex flex-col justify-between overflow-hidden font-sans group">
      
      {/* Top Header Card Bar */}
      <div className="bg-slate-900/90 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="font-semibold text-sky-300 truncate max-w-[200px]">
            {categoryLabel}
          </span>
        </div>
        <span className="text-[11px] text-slate-400 font-medium">
          #{index + 1}
        </span>
      </div>

      {/* Image Preview */}
      <div 
        onClick={handleOpenDetail}
        className="relative aspect-video w-full bg-slate-900 overflow-hidden cursor-pointer"
        title={language === 'id' ? 'Klik untuk melihat detail proyek' : 'Click to view project details'}
      >
        <Image
          src={project.imageUrl}
          alt={title}
          fill
          loading="lazy"
          className="object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent pointer-events-none" />

        {/* Floating Tech Badges */}
        <div className="absolute bottom-2.5 left-3 flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 3).map((tech, i) => (
            <span key={i} className="px-2 py-0.5 rounded-md bg-slate-950/90 border border-slate-700/80 text-[11px] text-sky-200 font-medium backdrop-blur-sm">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 
            onClick={handleOpenDetail}
            className="text-base sm:text-lg font-bold text-white group-hover:text-primary transition-colors cursor-pointer"
            title={language === 'id' ? 'Klik untuk melihat detail' : 'Click to view details'}
          >
            {title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans line-clamp-2 mt-2 font-normal">
            {desc}
          </p>
        </div>

        {/* Action Buttons: Clear & Accessible */}
        <div className="pt-3.5 border-t border-slate-800/80 flex items-center justify-between">
          <button
            type="button"
            onClick={handleOpenDetail}
            className="text-xs font-semibold text-primary hover:text-sky-300 flex items-center gap-1.5 transition-colors cursor-pointer py-1"
          >
            <span>{language === 'id' ? 'Detail Selengkapnya' : 'View Case Details'}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>

          <div className="flex items-center gap-2">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-slate-300 hover:text-emerald-300 transition-colors"
                title={language === 'id' ? 'Buka Demo Website' : 'Open Live Demo'}
                onClick={() => play('click')}
              >
                <Globe className="w-4 h-4" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-primary text-slate-300 hover:text-white transition-colors"
                title={language === 'id' ? 'Lihat Kode Sumber' : 'View Source Code'}
                onClick={() => play('click')}
              >
                <Github className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
