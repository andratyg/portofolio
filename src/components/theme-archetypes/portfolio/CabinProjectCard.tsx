"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { Snowflake, ArrowRight, Gift } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const CabinProjectCard: React.FC<ThemeProjectCardProps> = ({
  project,
  language,
  index,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
  const desc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-cyan-400/30 hover:border-cyan-300 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.6)] hover:shadow-[0_15px_40px_rgba(6,182,212,0.2)] transition-all flex flex-col justify-between group text-slate-100 backdrop-blur-md">
      <div>
        {/* Header */}
        <div className="flex justify-between items-center pb-2 mb-3 border-b border-cyan-400/20 text-xs">
          <span className="font-bold text-cyan-300 flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-rose-400" />
            <span>{language === 'id' ? `Arsip Pondok #${index + 1}` : `Cabin Archive #${index + 1}`}</span>
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-400/40 text-cyan-200 font-bold text-[10px]">
            {project.type.toUpperCase()}
          </span>
        </div>

        {/* Frost Window Picture Frame */}
        <div
          onClick={() => {
            if (onSelectProject) {
              play('click');
              onSelectProject(project);
            }
          }}
          className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-cyan-300/20 mb-4 shadow-md cursor-pointer group/img"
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
            if (onSelectProject) {
              play('click');
              onSelectProject(project);
            }
          }}
          className="text-lg font-black text-white group-hover:text-cyan-200 transition-colors cursor-pointer"
        >
          {title}
        </h3>

        <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-2 mt-1.5">
          {desc}
        </p>

        {/* Frost Pills */}
        <div className="flex flex-wrap gap-1.5 pt-3">
          {project.technologies.slice(0, 3).map((tech, i) => (
            <span key={i} className="px-2.5 py-0.5 rounded-full bg-slate-950/60 border border-cyan-400/30 text-[10px] font-semibold text-cyan-200">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-3 mt-4 border-t border-cyan-400/20 flex justify-between items-center text-xs">
        {onSelectProject ? (
          <button
            type="button"
            onClick={() => {
              play('click');
              onSelectProject(project);
            }}
            className="font-bold text-cyan-300 hover:text-cyan-100 flex items-center gap-1.5 transition-colors group/link cursor-pointer text-left"
          >
            <Snowflake className="w-3.5 h-3.5 text-cyan-400 group-hover/link:rotate-45 transition-transform duration-300" />
            <span>{language === 'id' ? 'Kaji Spesifikasi' : 'Examine Specs'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-cyan-400 group-hover/link:translate-x-0.5 transition-transform" />
          </button>
        ) : (
          <Link
            href={`/projects`}
            className="font-bold text-cyan-300 hover:text-cyan-100 flex items-center gap-1.5 transition-colors group/link"
            onClick={() => play('click')}
          >
            <Snowflake className="w-3.5 h-3.5 text-cyan-400 group-hover/link:rotate-45 transition-transform duration-300" />
            <span>{language === 'id' ? 'Detail Selengkapnya' : 'View Project Details'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-cyan-400 group-hover/link:translate-x-0.5 transition-transform" />
          </Link>
        )}

        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white text-xs font-bold shadow-xs transition-all"
            onClick={() => play('click')}
          >
            {language === 'id' ? 'Demo Langsung' : 'Live Demo'}
          </a>
        )}
      </div>
    </div>
  );
};
