"use client";

import React, { useState, useEffect, useRef } from 'react';
import { m as motion, useInView } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Project } from '@/lib/types';
import Image from 'next/image';
import { TerminalProjectCard } from './TerminalProjectCard';
import { springs } from '@/components/motion/motion-config';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { cn } from '@/lib/utils';

interface DarkFocalDeckStageProps {
  projects: Project[];
  language: 'id' | 'en';
  onSelectProject: (project: Project) => void;
}

// Side cards show the neighbouring project's real screenshot, so every card on
// the stage is actual work rather than a decorative emblem.
const FlankPreview: React.FC<{ project: Project; indexLabel: string; title: string }> = ({
  project,
  indexLabel,
  title,
}) => (
  <div className="relative w-full h-full bg-[#140e24] flex flex-col">
    <div className="relative flex-1">
      <Image
        src={project.imageUrl}
        alt=""
        fill
        loading="lazy"
        className="object-cover opacity-60"
        sizes="270px"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#140e24] via-[#140e24]/40 to-transparent" />
    </div>
    <div className="relative px-4 pb-5 pt-2 text-left">
      <span className="block text-[11px] font-semibold text-[#b5acd1] tabular-nums">{indexLabel}</span>
      <span className="block mt-1 text-sm font-headline font-bold text-white line-clamp-2">{title}</span>
    </div>
  </div>
);

/**
 * DarkFocalDeckStage
 * - Desktop: focused project card in the centre, previous/next projects at the sides.
 * - Mobile: a single card with Previous/Next buttons.
 */
export const DarkFocalDeckStage: React.FC<DarkFocalDeckStageProps> = ({
  projects,
  language,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<number>(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(stageRef, { once: true, amount: 0.12 });

  useEffect(() => {
    if (activeIndex >= projects.length && projects.length > 0) {
      setActiveIndex(0);
    }
  }, [projects.length, activeIndex]);

  if (projects.length === 0) return null;

  const count = projects.length;
  const activeProject = projects[activeIndex] || projects[0];
  const prevIndex = (activeIndex - 1 + count) % count;
  const nextIndex = (activeIndex + 1) % count;

  const prevProject = count >= 3 ? projects[prevIndex] : null;
  const nextProject = count >= 2 ? projects[nextIndex] : null;

  const goPrev = () => {
    play('tab');
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    play('tab');
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const getTitle = (p: Project) =>
    language === 'id' ? p.titleId || p.titleEn : p.titleEn || p.titleId;

  return (
    <div
      ref={stageRef}
      className="w-full max-w-6xl mx-auto space-y-8 focus:outline-none"
      onKeyDown={handleStageKeyDown}
      aria-roledescription="carousel"
      aria-label={language === 'id' ? 'Etalase Proyek Fokus 3 Kartu' : '3-Card Focal Project Showcase'}
    >
      {/* 3-Card Interactive 3D Deck Stage with Subtle Recessed Horizontal Ledge */}
      <div className="relative flex items-center justify-center gap-4 lg:gap-8 py-4 perspective-1200">
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-x-4 lg:inset-x-10 top-1/2 -translate-y-1/2 h-[300px] lg:h-[330px] rounded-3xl bg-[#18102b]/85 border border-[#4c3d75]/60 shadow-[inset_0_2px_22px_rgba(6,3,15,0.65)] pointer-events-none"
        />

        {/* LEFT FLANKING CARD (Desktop md+ only when >= 3 items) */}
        {prevProject && (
          <motion.button
            key={`prev-${prevProject.id}`}
            type="button"
            onClick={goPrev}
            initial={{ opacity: 0, x: -36, scale: 0.9 }}
            animate={isInView ? { opacity: 0.92, x: 0, scale: 1 } : undefined}
            whileHover={{ scale: 0.97, y: -6, rotateY: 6 }}
            whileTap={{ scale: 0.92 }}
            transition={springs.snappy}
            className="hidden md:block relative z-10 w-[240px] lg:w-[270px] h-[380px] shrink-0 rounded-2xl border-2 border-[#6b57a8]/65 overflow-hidden shadow-[0_18px_40px_rgba(6,4,14,0.85)] hover:opacity-100 hover:border-[#c23c6f] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
            aria-label={
              language === 'id'
                ? `Lihat proyek sebelumnya: ${getTitle(prevProject)}`
                : `View previous project: ${getTitle(prevProject)}`
            }
          >
            <FlankPreview
              project={prevProject}
              indexLabel={`${String(prevIndex + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`}
              title={getTitle(prevProject)}
            />
          </motion.button>
        )}

        {/* Centre: the focused project */}
        <div className="w-full max-w-[440px] md:w-[400px] lg:w-[440px] shrink-0 relative z-20 perspective-1200">
          <TerminalProjectCard
            key={activeProject.id}
            project={activeProject}
            index={activeIndex}
            totalCount={count}
            isFocalCenter={true}
            isDeckRevealed={isInView}
            enterDirection={direction}
            language={language}
            currentTheme="dark"
            layoutFamily="terminal"
            onSelectProject={onSelectProject}
          />
        </div>

        {/* RIGHT FLANKING CARD (Desktop md+ only when >= 2 items) */}
        {nextProject && (
          <motion.button
            key={`next-${nextProject.id}`}
            type="button"
            onClick={goNext}
            initial={{ opacity: 0, x: 36, scale: 0.9 }}
            animate={isInView ? { opacity: 0.92, x: 0, scale: 1 } : undefined}
            whileHover={{ scale: 0.97, y: -6, rotateY: -6 }}
            whileTap={{ scale: 0.92 }}
            transition={springs.snappy}
            className="hidden md:block relative z-10 w-[240px] lg:w-[270px] h-[380px] shrink-0 rounded-2xl border-2 border-[#6b57a8]/65 overflow-hidden shadow-[0_18px_40px_rgba(6,4,14,0.85)] hover:opacity-100 hover:border-[#c23c6f] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
            aria-label={
              language === 'id'
                ? `Lihat proyek selanjutnya: ${getTitle(nextProject)}`
                : `View next project: ${getTitle(nextProject)}`
            }
          >
            <FlankPreview
              project={nextProject}
              indexLabel={`${String(nextIndex + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`}
              title={getTitle(nextProject)}
            />
          </motion.button>
        )}
      </div>

      {/* Bottom Signature Controls: [ <- ] PREVIOUS  --- === ---  NEXT [ -> ] */}
      {count > 1 && (
        <div className="flex items-center justify-between gap-4 max-w-3xl mx-auto px-2 pt-2">
          <button
            type="button"
            onClick={goPrev}
            className="inline-flex items-center gap-2.5 pr-4 pl-1.5 py-1.5 min-h-[44px] rounded-md bg-[#17112b] hover:bg-[#231942] border border-[#5b4891]/60 hover:border-[#c23c6f] text-xs font-bold uppercase tracking-[0.16em] text-white transition-all cursor-pointer group"
          >
            <span className="w-8 h-8 rounded-sm bg-[#b83868] group-hover:bg-[#d1477a] flex items-center justify-center text-white transition-colors shadow-sm">
              <ChevronLeft className="w-4 h-4" />
            </span>
            <span>{language === 'id' ? 'Sebelumnya' : 'Previous'}</span>
          </button>

          {/* Horizontal Dash Pagination with Accessible Hitbox */}
          <div className="hidden sm:flex items-center gap-1" role="tablist" aria-label="Slide navigation">
            {projects.map((proj, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={proj.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`${language === 'id' ? 'Pilih proyek' : 'Select project'} ${idx + 1}: ${getTitle(proj)}`}
                  onClick={() => {
                    play('tab');
                    setDirection(idx >= activeIndex ? 1 : -1);
                    setActiveIndex(idx);
                  }}
                  className="min-h-[44px] px-1.5 flex items-center justify-center cursor-pointer group focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <span
                    className={cn(
                      "block h-1.5 rounded-full transition-all duration-300",
                      isCurrent
                        ? "w-9 bg-[#c23c6f] shadow-[0_0_10px_rgba(194,60,111,0.55)]"
                        : "w-5 bg-[#4c3d75] group-hover:bg-[#7c66bd]"
                    )}
                  />
                </button>
              );
            })}
          </div>

          <span className="sm:hidden text-xs font-bold tracking-widest text-[#d9d2ec] tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 min-h-[44px] rounded-md bg-[#17112b] hover:bg-[#231942] border border-[#5b4891]/60 hover:border-[#c23c6f] text-xs font-bold uppercase tracking-[0.16em] text-white transition-all cursor-pointer group"
          >
            <span>{language === 'id' ? 'Berikutnya' : 'Next'}</span>
            <span className="w-8 h-8 rounded-sm bg-[#b83868] group-hover:bg-[#d1477a] flex items-center justify-center text-white transition-colors shadow-sm">
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
