"use client";

import React, { useState, useEffect } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Project } from '@/lib/types';
import { SwissProjectCard } from './SwissProjectCard';
import { springs } from '@/components/motion/motion-config';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { cn } from '@/lib/utils';

interface LightOceanDeckStageProps {
  projects: Project[];
  language: 'id' | 'en';
  onSelectProject: (project: Project) => void;
}

/**
 * LightOceanDeckStage (1:1 Origin Video Continuous Gliding 3-Card Cobalt Carousel)
 * - Displays 3 tall cobalt-blue cards side-by-side on desktop (2 on tablet, 1 focused on mobile)
 * - Clicking Previous / Next glides the entire card strip horizontally along x with Framer Motion physics
 * - Features solid coral-rose Previous / Next rectangular-pill buttons & progress track bar echoing 00:02 - 00:04
 */
export const LightOceanDeckStage: React.FC<LightOceanDeckStageProps> = ({
  projects,
  language,
  onSelectProject,
}) => {
  const { play } = useAudioFX();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<number>(1);

  useEffect(() => {
    if (activeIndex >= projects.length && projects.length > 0) {
      setActiveIndex(0);
    }
  }, [projects.length, activeIndex]);

  if (projects.length === 0) return null;

  const count = projects.length;
  const visibleSlots = Math.min(3, count);
  const slotItems = Array.from({ length: visibleSlots }, (_, slotIdx) => {
    const projectIndex = (activeIndex + slotIdx) % count;
    return {
      slotIdx,
      projectIndex,
      project: projects[projectIndex],
    };
  });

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

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? '36%' : '-36%',
      opacity: 0,
      scale: 0.985,
    }),
    center: {
      x: '0%',
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? '-36%' : '36%',
      opacity: 0,
      scale: 0.985,
    }),
  };

  return (
    <div
      className="w-full max-w-6xl mx-auto space-y-8 focus:outline-none overflow-hidden px-1"
      onKeyDown={handleStageKeyDown}
      aria-roledescription="carousel"
      aria-label={language === 'id' ? 'Etalase Proyek Samudra 3 Kartu' : 'Oceanic 3-Card Project Carousel'}
    >
      {/* Continuous Directional Sliding Cobalt Card Track */}
      <div className="relative overflow-hidden py-2 grid">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={`${activeIndex}-${count}`}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            style={{ gridArea: '1 / 1' }}
            transition={{
              x: { type: 'spring', stiffness: 250, damping: 28, mass: 0.9 },
              opacity: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
              scale: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
            }}
            className={cn(
              'grid gap-5 sm:gap-6 items-stretch will-change-transform w-full',
              visibleSlots === 1
                ? 'grid-cols-1 max-w-md mx-auto'
                : visibleSlots === 2
                  ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            )}
          >
          {slotItems.map(({ slotIdx, projectIndex, project }) => (
            <motion.div
              key={`${project.id}-${projectIndex}`}
              whileHover={{ y: -8, scale: 1.015 }}
              transition={springs.snappy}
              className={cn(
                'h-full will-change-transform',
                slotIdx === 1 && 'hidden md:block',
                slotIdx === 2 && 'hidden lg:block'
              )}
            >
              <SwissProjectCard
                project={project}
                index={projectIndex}
                isFocalCenter={visibleSlots === 1 || slotIdx === 1}
                language={language}
                currentTheme="light"
                layoutFamily="editorial"
                onSelectProject={onSelectProject}
              />
            </motion.div>
          ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls echoing Origin 00:02 - 00:04: Solid Coral Buttons + Track Progress Bar */}
      {count > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto pt-2">
          <button
            type="button"
            onClick={goPrev}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#d13252] hover:bg-[#c82848] text-white text-xs font-bold uppercase tracking-wider shadow-[0_10px_24px_rgba(209,50,82,0.42)] transition-all hover:-translate-x-0.5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span>{language === 'id' ? 'Sebelumnya' : 'Previous'}</span>
          </button>

          {/* Horizontal Hairline Track with Coral Progress Segments */}
          <div className="flex items-center justify-center gap-1.5 flex-wrap" role="tablist" aria-label="Navigasi Proyek">
            {projects.map((p, idx) => {
              const active = idx === activeIndex;
              const title = language === 'id' ? (p.titleId || p.titleEn) : (p.titleEn || p.titleId);
              return (
                <button
                  key={p.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={title}
                  onClick={() => {
                    play('tab');
                    setDirection(idx >= activeIndex ? 1 : -1);
                    setActiveIndex(idx);
                  }}
                  className="min-h-[44px] px-1 flex items-center justify-center cursor-pointer group focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span
                    className={cn(
                      'block h-1.5 rounded-full transition-all duration-300',
                      active
                        ? 'w-9 bg-[#ff8fa3] shadow-[0_0_10px_rgba(255,143,163,0.75)]'
                        : 'w-5 bg-white/30 group-hover:bg-white/60'
                    )}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#d13252] hover:bg-[#c82848] text-white text-xs font-bold uppercase tracking-wider shadow-[0_10px_24px_rgba(209,50,82,0.42)] transition-all hover:translate-x-0.5 cursor-pointer"
          >
            <span>{language === 'id' ? 'Berikutnya' : 'Next'}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      )}
    </div>
  );
};
