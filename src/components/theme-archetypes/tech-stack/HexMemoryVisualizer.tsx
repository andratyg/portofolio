"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion, AnimatePresence, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { SkillIcon } from './SkillIcon';
import { useLanguage } from '@/components/providers/LanguageContext';
import { springs, scrollViewportConfig } from '@/components/motion/motion-config';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { AnimeStagger } from '@/components/motion/AnimeStagger';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * HexMemoryVisualizer (Twilight Summon Showcase - 1:1 Kamui Section 4 Motion)
 * - Left: Staggered skill selector tiles + double-bordered crisp white CTA button.
 * - Right: Tall beveled dark-plum frame with scroll-linked vertical parallax & lantern horizon glow.
 */
export const HexMemoryVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  onHoverSkill,
}) => {
  const { language } = useLanguage();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  const showcaseY = useTransform(smoothProgress, [0, 1], [46, -38]);

  useEffect(() => {
    if (selectedIdx >= skills.length && skills.length > 0) {
      setSelectedIdx(0);
    }
  }, [skills.length, selectedIdx]);

  const activeSkill = skills[selectedIdx] || skills[0];

  if (!activeSkill) return null;

  return (
    <div ref={sectionRef} className="w-full font-sans text-[#f7f5fc]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Staggered Header & Selector Grid */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={scrollViewportConfig}
          transition={springs.smooth}
          className="lg:col-span-6 space-y-6"
        >
          <div className="space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b5acd1] block">
              {language === 'id' ? `${skills.length} Teknologi Inti` : `${skills.length} Core Technologies`}
            </span>
            <h3 className="font-headline text-2xl sm:text-4xl font-black uppercase tracking-wide text-white leading-tight">
              {language === 'id' ? 'Pilih & Telusuri Keahlian' : 'Summon Production Stack'}
            </h3>
            <p className="text-xs sm:text-sm text-[#c4bddb] leading-relaxed">
              {language === 'id'
                ? 'Klik atau arahkan kursor ke teknologi di bawah ini untuk melihat tingkat penguasaan dan peran produksinya.'
                : 'Select or focus any technology below to inspect its mastery level and production role.'}
            </p>
          </div>

          <AnimeStagger staggerDelay={40} translateY={12} className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {skills.map((tech, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={tech.id || idx}
                  type="button"
                  onClick={() => {
                    setSelectedIdx(idx);
                    onHoverSkill?.();
                  }}
                  onMouseEnter={() => {
                    setSelectedIdx(idx);
                    onHoverSkill?.();
                  }}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2.5 min-h-[46px] rounded-xl border text-left transition-all cursor-pointer",
                    isSelected
                      ? "bg-[#241a44] border-amber-400/75 text-white shadow-[0_0_20px_rgba(245,158,11,0.18)]"
                      : "bg-[#17112b]/85 border-[#4c3d75]/45 text-[#c4bddb] hover:border-[#7c66bd] hover:text-white"
                  )}
                >
                  <div className="w-7 h-7 rounded-lg bg-[#0e0a1a] border border-[#342956] flex items-center justify-center p-1 shrink-0">
                    <SkillIcon
                      icon={tech.icon}
                      name={tech.name}
                      size={18}
                      className="w-4 h-4 object-contain"
                      fallbackText="DEV"
                    />
                  </div>
                  <span className="text-xs font-bold truncate">{tech.name}</span>
                </button>
              );
            })}
          </AnimeStagger>

          {/* Kamui Double-Bordered Crisp White Square CTA */}
          <div className="pt-2">
            <MagneticButton strength={0.2} maxOffset={8}>
              <Link
                href="#certificates"
                className="inline-flex items-center justify-center p-1 border border-white/40 rounded-sm hover:border-amber-400 transition-colors group"
              >
                <span className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[44px] bg-white text-[#0e0a1a] group-hover:bg-amber-400 font-bold text-xs uppercase tracking-[0.16em] transition-colors">
                  <span>{language === 'id' ? 'Lihat Sertifikasi Resmi' : 'View Verified Credentials'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            </MagneticButton>
          </div>
        </motion.div>

        {/* Right Column: Scroll-Parallax Beveled Summon Showcase Frame */}
        <motion.div
          style={shouldReduceMotion ? undefined : { y: showcaseY }}
          className="lg:col-span-6 will-change-transform"
        >
          <SpotlightCard
            spotlightColor="rgba(245, 158, 11, 0.16)"
            spotlightSize={380}
            className="relative rounded-2xl border-2 border-[#7c66bd]/75 bg-[#161029] p-6 sm:p-8 min-h-[380px] sm:min-h-[420px] flex flex-col justify-between overflow-hidden shadow-[0_24px_60px_rgba(6,4,14,0.85)]"
          >
            {/* Atmospheric Warm Lantern Horizon Glow */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_48%,rgba(245,158,11,0.22),rgba(194,60,111,0.12)_50%,transparent_80%)] pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0e0a1a] via-[#0e0a1a]/65 to-transparent pointer-events-none"
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSkill.id || activeSkill.name}
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -12 }}
                transition={springs.smooth}
                className="relative z-10 flex-1 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-xs border-b border-[#4c3d75]/50 pb-3">
                  <span className="font-bold uppercase tracking-[0.16em] text-amber-300">
                    {activeSkill.category || 'Technology'}
                  </span>
                  <span className="font-bold px-2.5 py-0.5 rounded-md bg-[#231942] border border-[#6b57a8]/60 text-white tabular-nums">
                    {activeSkill.level}%
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center py-8 text-center space-y-5">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#110c1e]/90 border border-amber-400/45 flex items-center justify-center p-5 shadow-[0_0_40px_rgba(245,158,11,0.25)]">
                    <SkillIcon
                      icon={activeSkill.icon}
                      name={activeSkill.name}
                      size={64}
                      className="w-16 h-16 object-contain"
                      fallbackText="DEV"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="font-headline text-2xl sm:text-3xl font-black uppercase tracking-wide text-white">
                      {activeSkill.name}
                    </h4>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[#4c3d75]/50">
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#b5acd1]">
                    <span>{language === 'id' ? 'Penilaian diri' : 'Self-assessed level'}</span>
                    <span className="text-amber-300 tabular-nums">{activeSkill.level} / 100</span>
                  </div>
                  <div className="w-full h-2 bg-[#0e0a1a] rounded-full overflow-hidden border border-[#4c3d75]/60">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.max(0, activeSkill.level))}%` }}
                      transition={springs.smooth}
                      className="h-full bg-gradient-to-r from-[#8b5cf6] via-amber-400 to-amber-300 rounded-full"
                    />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </SpotlightCard>
        </motion.div>
      </div>
    </div>
  );
};
