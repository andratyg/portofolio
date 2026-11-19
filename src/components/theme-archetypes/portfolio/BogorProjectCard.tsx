"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { ArrowRight, ExternalLink, Sparkles, TrendingUp, Github } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';

export const BogorProjectCard: React.FC<ThemeProjectCardProps> = ({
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
    <div className="rounded-2xl border border-[#cfded4] bg-white p-5 sm:p-6 transition-all duration-300 flex flex-col justify-between group shadow-xs hover:shadow-[0_16px_36px_rgba(31,122,82,0.12)] hover:border-[#1f7a52]/60">
      <div>
        {/* Heritage Index Header */}
        <div className="flex justify-between items-baseline pb-3 mb-3.5 border-b border-[#cfded4] text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold uppercase tracking-wider text-[#5b7165]">
              N° {String(index + 1).padStart(2, '0')} · {language === 'id' ? 'DOKUMEN REKAYASA' : 'ENGINEERING CASE'}
            </span>
            {project.featured && (
              <span className="inline-flex items-center gap-1 font-bold text-[#1f7a52] bg-[#1f7a52]/10 border border-[#1f7a52]/20 px-2 py-0.5 rounded-full text-[10px]">
                <Sparkles className="w-2.5 h-2.5" />
                <span>{language === 'id' ? 'UNGGULAN' : 'FEATURED'}</span>
              </span>
            )}
          </div>
          <span className="font-bold text-[#1f7a52] bg-[#1f7a52]/10 border border-[#1f7a52]/20 px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider">
            {project.type || 'Web App'}
          </span>
        </div>

        {/* 16:9 Visual Showcase */}
        <div 
          onClick={handleOpenDetail}
          className="relative aspect-video w-full rounded-xl bg-[#e1ebe4] overflow-hidden mb-4 cursor-pointer border border-[#cfded4] group-hover:border-[#1f7a52]/40 transition-colors"
          title={language === 'id' ? 'Klik untuk melihat spesifikasi & live sandbox' : 'Click to view specifications & live sandbox'}
        >
          <Image
            src={project.imageUrl}
            alt={title}
            fill
            loading="lazy"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>

        {/* Project Title & Impact Readout */}
        <h3 
          onClick={handleOpenDetail}
          className="font-fraunces text-xl font-normal text-[#14271e] group-hover:text-[#1f7a52] transition-colors cursor-pointer leading-snug"
        >
          {title}
        </h3>

        {project.impactStats && (
          <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f0f4f1] border border-[#cfded4] text-xs font-semibold text-[#1f7a52]">
            <TrendingUp className="w-3.5 h-3.5 text-[#1f7a52]" />
            <span>{project.impactStats}</span>
          </div>
        )}

        <p className="mt-2 text-xs sm:text-sm text-[#3b5346] line-clamp-2 leading-relaxed">
          {desc}
        </p>

        {/* Technology Badges */}
        <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-[#cfded4]/70">
          {project.technologies.slice(0, 4).map((tech, i) => (
            <span
              key={i}
              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#f0f4f1] text-[#446051] border border-[#cfded4]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-5 pt-3.5 border-t border-[#cfded4] flex items-center justify-between gap-3 text-xs">
        <button
          type="button"
          onClick={handleOpenDetail}
          className="inline-flex items-center gap-1.5 font-bold text-[#1f7a52] hover:text-[#145337] transition-colors min-h-[44px] py-2"
        >
          <span>{language === 'id' ? 'Kaji Spesifikasi' : 'Review Specs'}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>

        <div className="flex items-center gap-3">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => play('click')}
              className="inline-flex items-center gap-1 text-[#5b7165] hover:text-[#14271e] transition-colors min-h-[44px] py-2"
              title="GitHub Repository"
            >
              <Github className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Repo</span>
            </a>
          )}
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => play('click')}
              className="inline-flex items-center gap-1 text-[#5b7165] hover:text-[#1f7a52] transition-colors min-h-[44px] py-2 font-medium"
            >
              <span>Demo</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

