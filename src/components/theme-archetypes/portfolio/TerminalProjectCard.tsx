"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { m as motion, useReducedMotion } from 'framer-motion';
import { ThemeProjectCardProps } from '@/types/theme-layout';
import { Globe, ArrowRight, Github } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { cn } from '@/lib/utils';

interface DarkTerminalCardProps extends ThemeProjectCardProps {
  totalCount?: number;
  isFocalCenter?: boolean;
  isDeckRevealed?: boolean;
  enterDirection?: number;
}

// Dark theme project card. The project screenshot carries the card; the old
// game-style crest, corner gems and flip-to-emblem back face were removed so the
// only thing on the card is the work itself.
export const TerminalProjectCard: React.FC<DarkTerminalCardProps> = ({
  project,
  language,
  index,
  totalCount,
  isFocalCenter = true,
  isDeckRevealed = true,
  enterDirection = 0,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const shouldReduceMotion = useReducedMotion();

  const title = language === 'id' ? (project.titleId || project.titleEn) : (project.titleEn || project.titleId);
  const desc = language === 'id' ? (project.shortDescriptionId || project.shortDescriptionEn) : (project.shortDescriptionEn || project.shortDescriptionId);

  const categoryLabel = project.type === 'web'
    ? (language === 'id' ? 'Aplikasi Web' : 'Web App')
    : project.type === 'ui'
      ? (language === 'id' ? 'Desain UI/UX' : 'UI/UX Design')
      : project.type === 'backend'
        ? (language === 'id' ? 'Sistem Backend' : 'Backend System')
        : (project.type || (language === 'id' ? 'Proyek' : 'Project'));

  const indexBadge = totalCount
    ? `${String(index + 1).padStart(2, '0')} / ${String(totalCount).padStart(2, '0')}`
    : `${String(index + 1).padStart(2, '0')}`;

  const handleOpenDetail = () => {
    if (onSelectProject) {
      play('modal');
      onSelectProject(project);
    }
  };

  const enterOffset = enterDirection > 0 ? 24 : enterDirection < 0 ? -24 : 0;

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, x: enterOffset, y: enterOffset === 0 ? 16 : 0 }}
      animate={isDeckRevealed || shouldReduceMotion ? { opacity: 1, x: 0, y: 0 } : undefined}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "h-full min-h-[455px] rounded-2xl bg-[#140e24] border flex flex-col overflow-hidden",
        isFocalCenter
          ? "border-[#7c66bd] shadow-[0_24px_56px_rgba(6,4,14,0.8)]"
          : "border-[#4c3d75]/75 shadow-[0_12px_30px_rgba(6,4,14,0.7)]"
      )}
    >
      <div className="px-4 py-3 flex items-center justify-between border-b border-[#342956]/75 text-xs">
        <span className="font-bold uppercase tracking-[0.12em] text-amber-300">{categoryLabel}</span>
        <span className="font-semibold text-[#b5acd1] tabular-nums">{indexBadge}</span>
      </div>

      <div className="p-3">
        <button
          type="button"
          onClick={handleOpenDetail}
          className="relative aspect-video w-full rounded-lg overflow-hidden border border-[#5b4891]/70 bg-[#0e0a1a] cursor-pointer block group/img focus-visible:outline-2 focus-visible:outline-amber-400"
          aria-label={language === 'id' ? `Buka detail ${title}` : `Open details for ${title}`}
        >
          <Image
            src={project.imageUrl}
            alt={title}
            fill
            loading="lazy"
            className="object-cover opacity-95 group-hover/img:opacity-100 transition-opacity duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
          />
          {project.impactStats && (
            <span className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-md bg-[#0e0a1a]/92 border border-amber-400/45 text-[11px] font-bold text-amber-300">
              {project.impactStats}
            </span>
          )}
        </button>
      </div>

      <div className="p-4 sm:p-5 bg-[#d7d3f5] flex-1 flex flex-col justify-between gap-4">
        <div>
          <h3 className="font-headline text-lg font-bold text-[#160e2e] leading-snug">
            <button
              type="button"
              onClick={handleOpenDetail}
              className="text-left hover:text-[#b83868] transition-colors cursor-pointer"
            >
              {title}
            </button>
          </h3>

          <p className="text-sm text-[#2e2054] leading-relaxed line-clamp-2 mt-1.5">
            {desc}
          </p>

          <ul className="flex flex-wrap gap-1.5 mt-3" aria-label={language === 'id' ? 'Teknologi' : 'Technologies'}>
            {project.technologies.slice(0, 4).map((tech, i) => (
              <li
                key={i}
                className="px-2.5 py-0.5 rounded-md bg-white/80 border border-[#8c78d4]/60 text-[11px] font-bold text-[#160e2e]"
              >
                {tech}
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-3 border-t border-[#9d8ae0]/55 flex items-center justify-between gap-3">
          {onSelectProject ? (
            <button
              type="button"
              onClick={handleOpenDetail}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg bg-[#b83868] hover:bg-[#9e2b57] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              <span>{language === 'id' ? 'Lihat detail' : 'View details'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href="/projects"
              onClick={() => play('click')}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg bg-[#b83868] hover:bg-[#9e2b57] text-white font-bold text-sm transition-colors"
            >
              <span>{language === 'id' ? 'Lihat detail' : 'View details'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          )}

          <div className="flex items-center gap-2">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play('click')}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-[#21183d] border border-[#5b4891] text-white hover:bg-[#b83868] hover:border-[#b83868] transition-colors"
                aria-label={language === 'id' ? `Demo langsung ${title}` : `Live demo of ${title}`}
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play('click')}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-[#21183d] border border-[#5b4891] text-white hover:bg-[#0e0a1a] transition-colors"
                aria-label={language === 'id' ? `Repositori GitHub ${title}` : `GitHub repository for ${title}`}
              >
                <Github className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};
