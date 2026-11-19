"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { ExternalLink, Github, FolderGit2, ArrowRight } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { TapeStrip } from '@/components/common/TapeStrip';
import { StampBadge } from '@/components/common/StampBadge';

export const DossierProjectCard: React.FC<ThemeProjectCardProps> = ({
  project,
  language,
  index,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
  const desc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const caseNumber = `CASE-00${index + 1}`;

  return (
    <div className="relative rounded-xs border-2 border-stone-800/20 bg-white shadow-[0_6px_20px_rgba(0,0,0,0.06)] hover:border-stone-800/40 hover:shadow-[0_12px_30px_rgba(0,0,0,0.12)] transition-all flex flex-col justify-between overflow-hidden font-mono group">
      {/* Corner Tape Strip on top right */}
      <TapeStrip position="top-right" width="w-20" />

      {/* Case Evidence File Header Bar */}
      <div className="bg-stone-100 px-4 py-2 border-b border-stone-300 flex items-center justify-between text-xs text-stone-700">
        <div className="flex items-center gap-2">
          <span className="font-black bg-stone-900 text-stone-100 px-1.5 py-0.2 rounded-xs text-[10px]">
            {caseNumber}
          </span>
          <span className="text-[11px] font-bold uppercase text-amber-950 truncate max-w-[160px]">
            {language === 'id' ? `LAMPIRAN // ${project.type || 'SISTEM'}` : `ATTACHMENT // ${project.type || 'SYS'}`}
          </span>
        </div>
        <span className="text-[10px] text-emerald-800 font-bold uppercase">
          {language === 'id' ? '[TERGELAR]' : '[DEPLOYED]'}
        </span>
      </div>

      {/* Screenshot Evidence Image */}
      <div
        onClick={() => {
          play('tab');
          onSelectProject?.(project);
        }}
        className="relative aspect-video w-full bg-stone-200 overflow-hidden border-b border-stone-200 cursor-pointer"
      >
        <Image
          src={project.imageUrl || '/media/projects/case-001.png'}
          alt={title}
          fill
          loading="lazy"
          className="object-cover contrast-[1.05] sepia-[0.06] group-hover:scale-105 transition-all duration-300"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

        {/* Tech tags over bottom image */}
        <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
          {project.technologies.slice(0, 3).map((tech, i) => (
            <span key={i} className="px-1.5 py-0.5 rounded-xs bg-stone-900/90 text-[10px] font-mono text-stone-100">
              #{tech}
            </span>
          ))}
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3
            onClick={() => {
              play('tab');
              onSelectProject?.(project);
            }}
            className="font-mono text-base sm:text-lg font-black uppercase text-stone-900 leading-snug group-hover:text-red-800 transition-colors cursor-pointer"
          >
            {title}
          </h3>
          <p className="font-sans text-xs text-stone-700 line-clamp-3 leading-relaxed mt-1.5">
            {desc}
          </p>
        </div>

        {/* Action Link Dispatch */}
        <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-2 text-xs">
          {onSelectProject ? (
            <button
              type="button"
              onClick={() => {
                play('tab');
                onSelectProject(project);
              }}
              className="font-bold text-stone-900 hover:text-red-800 flex items-center gap-1 transition-colors uppercase text-[11px] bg-transparent border-none p-0 cursor-pointer"
            >
              <span>{language === 'id' ? 'Buka Bukti Kasus' : 'View File Evidence'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Link
              href={`/projects/${slug}`}
              onClick={() => play('tab')}
              className="font-bold text-stone-900 hover:text-red-800 flex items-center gap-1 transition-colors uppercase text-[11px]"
            >
              <span>{language === 'id' ? 'Buka Bukti Kasus' : 'View File Evidence'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}

          <div className="flex items-center gap-2">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play('click')}
                className="p-1.5 rounded-xs bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors"
                title="Live Demo"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play('click')}
                className="p-1.5 rounded-xs bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors"
                title="Source Code"
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
