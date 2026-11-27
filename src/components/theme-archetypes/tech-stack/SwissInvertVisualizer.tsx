"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, Layers } from 'lucide-react';
import { m as motion, AnimatePresence, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { springs, scrollViewportConfig } from '@/components/motion/motion-config';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { AnimeStagger } from '@/components/motion/AnimeStagger';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { SkillIcon } from './SkillIcon';
import { cn } from '@/lib/utils';

/**
 * SwissInvertVisualizer (Oceanic Sanctuary Stack Split - 1:1 Origin Reference Section 4)
 * - Features paired coral solid button + crisp white-outlined button echoing Origin
 * - Illuminated cerulean frosted cards with Anime.js staggered reveal & live detail switcher
 */
export const SwissInvertVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  onHoverSkill,
  language,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  const showcaseY = useTransform(smoothProgress, [0, 1], [28, -24]);

  useEffect(() => {
    if (selectedIdx >= skills.length && skills.length > 0) {
      setSelectedIdx(0);
    }
  }, [skills.length, selectedIdx]);

  const safeSelected = skills[selectedIdx] || skills[0];

  return (
    <div ref={containerRef} className="w-full text-white space-y-8">
      {/* Split Deep-Sea Sunlit Sanctuary Container echoing Origin 00:05 */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: showcaseY }}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={scrollViewportConfig}
        transition={springs.smooth}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-[#0c316b]/72 backdrop-blur-xl border border-white/25 p-6 sm:p-8 shadow-[0_24px_60px_rgba(6,24,58,0.45)] will-change-transform"
      >
        {/* Left: Highlighted Technology Readout & Paired Origin CTA Buttons (5 Cols) */}
        <div className="lg:col-span-5 space-y-5 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/25 text-xs font-bold uppercase tracking-wider text-sky-100">
            <Compass className="w-3.5 h-3.5 text-[#ff8fa3]" />
            <span>
              {language === 'id'
                ? `${skills.length} Teknologi Teruji`
                : `${skills.length} Verified Technologies`}
            </span>
          </div>

          {safeSelected ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={safeSelected.id || safeSelected.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={springs.snappy}
                className="space-y-3"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-white/12 border border-white/25 flex items-center justify-center p-2.5 shrink-0 shadow-sm">
                    <SkillIcon
                      icon={safeSelected.icon}
                      name={safeSelected.name}
                      size={36}
                      className="w-9 h-9 object-contain"
                      fallbackText="DEV"
                    />
                  </div>
                  <div>
                    <h3 className="font-headline text-2xl sm:text-3xl font-black text-white tracking-tight">
                      {safeSelected.name}
                    </h3>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#ff9bb0]">
                      {safeSelected.category || 'Engineering'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-sky-100">
                    <span>{language === 'id' ? 'Tingkat Kemahiran' : 'Proficiency Level'}</span>
                    <span className="tabular-nums text-white">{safeSelected.level}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.max(0, safeSelected.level))}%` }}
                      transition={springs.smooth}
                      className="h-full rounded-full bg-gradient-to-r from-[#ff8fa3] to-[#d13252]"
                    />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          ) : null}

          {/* Paired Coral Solid & White Outlined Buttons matching Origin 00:05 */}
          <div className="flex flex-wrap gap-3 pt-2">
            <MagneticButton strength={0.18} maxOffset={6}>
              <Link
                href="#portfolio"
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#d13252] hover:bg-[#c82848] text-white text-xs font-bold tracking-wide inline-flex items-center gap-1.5 shadow-[0_8px_22px_rgba(209,50,82,0.4)] transition-all"
              >
                <span>{language === 'id' ? 'Lihat Implementasi' : 'See Implementation'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </MagneticButton>

            <MagneticButton strength={0.18} maxOffset={6}>
              <Link
                href="#contact"
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-transparent hover:bg-white text-white hover:text-[#123d7a] border border-white/55 text-xs font-bold tracking-wide inline-flex items-center justify-center transition-colors"
              >
                {language === 'id' ? 'Diskusikan Sistem' : 'Discuss Architecture'}
              </Link>
            </MagneticButton>
          </div>
        </div>

        {/* Right: Anime.js Staggered Interactive Ocean Stack Grid (7 Cols) */}
        <AnimeStagger staggerDelay={45} translateY={12} className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {skills.map((tech, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <motion.button
                key={tech.id || idx}
                type="button"
                whileHover={{ y: -3, scale: 1.02 }}
                transition={springs.snappy}
                onMouseEnter={() => {
                  onHoverSkill?.();
                  setSelectedIdx(idx);
                }}
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  'p-4 rounded-2xl border text-left flex flex-col justify-between min-h-[124px] transition-all duration-200 cursor-pointer',
                  isSelected
                    ? 'bg-[#223b9c] border-[#ff8fa3] shadow-[0_12px_28px_rgba(8,22,64,0.45)]'
                    : 'bg-[#113b7b]/75 hover:bg-[#194894] border-white/15 hover:border-white/35'
                )}
              >
                <div className="flex items-center justify-between gap-2 w-full mb-2">
                  <div className="w-9 h-9 rounded-xl bg-white/12 border border-white/15 flex items-center justify-center p-1.5 shrink-0">
                    <SkillIcon
                      icon={tech.icon}
                      name={tech.name}
                      size={24}
                      className="w-6 h-6 object-contain"
                      fallbackText="DEV"
                    />
                  </div>
                  <span className="text-[11px] font-bold text-sky-200 tabular-nums">
                    {tech.level}%
                  </span>
                </div>

                <div className="min-w-0 w-full">
                  <div className="text-xs sm:text-sm font-bold text-white truncate">
                    {tech.name}
                  </div>
                  <div className="text-[11px] font-medium text-sky-200/80 truncate flex items-center gap-1 mt-0.5">
                    <Layers className="w-3 h-3 shrink-0 opacity-75" />
                    <span className="truncate">{tech.category || 'Core'}</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </AnimeStagger>
      </motion.div>
    </div>
  );
};
