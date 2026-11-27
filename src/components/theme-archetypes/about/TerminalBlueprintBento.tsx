"use client";

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { m as motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { animate } from 'animejs';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { AnimeStagger } from '@/components/motion/AnimeStagger';
import { springs, scrollViewportConfig } from '@/components/motion/motion-config';

/**
 * TerminalBlueprintBento (Twilight Sanctuary About Split - 1:1 Kamui Section 2 Motion)
 * - Left: Staggered typography reveal + Anime.js staggered engineering pillars
 * - Right: Candlelit nocturnal portrait with scroll-linked vertical parallax & Anime.js candle breath
 */
export const TerminalBlueprintBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';
  const sectionRef = useRef<HTMLDivElement>(null);
  const candleGlowRef = useRef<HTMLDivElement>(null);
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

  const portraitY = useTransform(smoothProgress, [0, 1], [44, -44]);
  const textY = useTransform(smoothProgress, [0, 1], [18, -14]);

  useEffect(() => {
    const glowEl = candleGlowRef.current;
    if (!glowEl || shouldReduceMotion) return;

    const anim = animate(glowEl, {
      opacity: [0.55, 1],
      scale: [0.96, 1.06],
      duration: 2400,
      loop: true,
      alternate: true,
      ease: 'inOutSine',
    });

    return () => {
      anim.pause();
    };
  }, [shouldReduceMotion]);

  return (
    <div ref={sectionRef} className="w-full font-sans text-[#f7f5fc]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Column: Staggered Headline, Narrative & AnimeStagger Spec Pillars */}
        <motion.div
          style={shouldReduceMotion ? undefined : { y: textY }}
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={scrollViewportConfig}
          transition={springs.smooth}
          className="lg:col-span-7 space-y-6 will-change-transform"
        >
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b5acd1] block">
              {language === 'id' ? 'Dibangun dengan Arsitektur Modern' : 'Powered by Modern Architecture'}
            </span>
            <h2 className="font-headline text-3xl sm:text-5xl lg:text-[3.25rem] font-black uppercase tracking-wide text-white leading-[1.06]">
              {language === 'id' ? 'Rekayasa Web Presisi & Terstruktur' : 'Strategic Web Engineering'}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#c4bddb] leading-relaxed whitespace-pre-line max-w-2xl">
            {aboutText}
          </p>

          <AnimeStagger
            staggerDelay={75}
            translateY={16}
            className="pt-6 border-t border-[#342956]/70 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <SpotlightCard
                  key={stat.id || idx}
                  spotlightColor="rgba(245, 158, 11, 0.14)"
                  spotlightSize={220}
                  className="p-4 rounded-xl bg-[#17112b]/85 border border-[#4c3d75]/45 hover:border-amber-400/50 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#21183d] border border-[#6b57a8]/45 flex items-center justify-center text-amber-400 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[11px] uppercase tracking-wider text-[#b5acd1] font-semibold">
                        {stat.label}
                      </span>
                      <span className="block text-sm font-bold text-white truncate mt-0.5">
                        {stat.val}
                      </span>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </AnimeStagger>
        </motion.div>

        {/* Right Column: Candlelit Portrait with Scroll Parallax & Breathing Amber Glow */}
        <motion.div
          style={shouldReduceMotion ? undefined : { y: portraitY }}
          className="lg:col-span-5 will-change-transform"
        >
          <div className="relative rounded-2xl border border-[#6b57a8]/55 bg-[#17112b] p-3 shadow-[0_24px_60px_rgba(8,5,16,0.85)] overflow-hidden group">
            {/* Warm Candlelight Amber Rim Glow driven by Anime.js */}
            <div
              ref={candleGlowRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-[radial-gradient(ellipse_at_bottom,rgba(245,158,11,0.34),transparent_70%)] z-10 origin-bottom"
            />

            <div className="relative aspect-[4/5] w-full rounded-xl overflow-hidden bg-[#110c1e]">
              <Image
                src={profileImage}
                alt={name}
                fill
                loading="lazy"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                sizes="(max-width: 640px) 92vw, 440px"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0e0a1a] via-[#0e0a1a]/15 to-transparent pointer-events-none"
              />

              {/* Identity Plaque */}
              <div className="absolute bottom-3.5 inset-x-3.5 z-20 rounded-xl bg-[#110c1e]/90 border border-[#6b57a8]/45 px-4 py-3 flex items-center justify-between gap-3 backdrop-blur-md">
                <div className="min-w-0">
                  <div className="font-headline font-bold text-white text-sm tracking-wide uppercase truncate">
                    {name}
                  </div>
                  <div className="text-xs text-amber-300 font-medium truncate mt-0.5">
                    {role}
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#c4bddb] shrink-0 px-2.5 py-1 rounded-md bg-[#21183d] border border-[#5b4891]/40">
                  Bogor, ID
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
