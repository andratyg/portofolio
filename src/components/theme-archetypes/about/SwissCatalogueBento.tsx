"use client";

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { m as motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ChevronsDown } from 'lucide-react';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { AnimeStagger } from '@/components/motion/AnimeStagger';
import { springs, scrollViewportConfig } from '@/components/motion/motion-config';

/**
 * SwissCatalogueBento (Sunlit Cerulean Underwater - 1:1 Origin Reference Section 2)
 * - Features the centered bold Origin mission statement with glowing coral accent pill & animated MORE >> anchor
 * - Asymmetric sunlit porthole portrait with scroll-linked parallax + Anime.js staggered ocean glass pillars
 */
export const SwissCatalogueBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';
  const greeting =
    language === 'id'
      ? (profile.greetingHeadlineId || `Halo, Saya ${name}`)
      : (profile.greetingHeadlineEn || profile.greetingHeadlineId || `Hello, I'm ${name}`);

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

  const portraitY = useTransform(smoothProgress, [0, 1], [38, -38]);
  const statementY = useTransform(smoothProgress, [0, 1], [20, -16]);

  return (
    <div ref={sectionRef} className="w-full text-white space-y-12 sm:space-y-16">
      {/* 1. Centered Underwater Origin Statement with Coral Accent Highlight */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: statementY }}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={scrollViewportConfig}
        transition={springs.smooth}
        className="max-w-4xl mx-auto text-center space-y-5 will-change-transform"
      >
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/12 border border-white/25 text-sky-100 text-xs font-bold uppercase tracking-widest">
          {language === 'id' ? 'Profil & Filosofi' : 'Profile & Philosophy'}
        </span>

        <h2
          className="font-headline font-black tracking-tight text-white leading-[1.12]"
          style={{ fontSize: 'clamp(1.75rem, 4vw, 3.15rem)' }}
        >
          {greeting}{' '}
          <span className="inline-block px-3 py-0.5 rounded-lg bg-[#d13252] text-white shadow-[0_8px_24px_rgba(209,50,82,0.4)]">
            {role}
          </span>
        </h2>

        <p className="text-sm sm:text-base text-sky-100/90 max-w-2xl mx-auto leading-relaxed">
          {language === 'id'
            ? 'Eksplorasi arsitektur perangkat lunak modern untuk menciptakan sistem web yang jernih, cepat, dan mudah digunakan.'
            : 'Exploring resilient software architecture to build clear, fast, and human-friendly web experiences.'}
        </p>

        <div className="pt-1 flex justify-center">
          <Link
            href="#portfolio"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-sky-100 hover:text-[#ff9bb0] transition-colors group min-h-[44px] px-4"
          >
            <span>{language === 'id' ? 'Telusuri Karya' : 'More'}</span>
            <ChevronsDown className="w-4 h-4 text-[#ff8fa3] group-hover:translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </motion.div>

      {/* 2. Asymmetric Split: Parallax Porthole Portrait + Maritime Bio & AnimeStagger Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <motion.div
          style={shouldReduceMotion ? undefined : { y: portraitY }}
          className="lg:col-span-5 rounded-3xl bg-[#0b2f69]/75 backdrop-blur-xl border border-white/25 p-4 shadow-[0_24px_60px_rgba(6,24,58,0.45)] will-change-transform"
        >
          <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-[#0a2757]">
            <Image
              src={profileImage}
              alt={name}
              fill
              loading="lazy"
              className="object-cover transition-transform duration-500 hover:scale-[1.03]"
              sizes="(max-width: 640px) 92vw, 420px"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#08244f]/80 via-transparent to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-xl bg-[#08244f]/78 backdrop-blur-md border border-white/20 px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="text-sm font-black text-white truncate">{name}</div>
                <div className="text-xs font-medium text-sky-200 truncate">{role}</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#d13252] text-white text-[11px] font-bold shrink-0">
                {language === 'id' ? 'Kreator' : 'Creator'}
              </span>
            </div>
          </div>
        </motion.div>

        <div className="lg:col-span-7 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={scrollViewportConfig}
            transition={springs.smooth}
            className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6 sm:p-7 shadow-[0_16px_44px_rgba(6,24,58,0.28)]"
          >
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#ffb3c1] mb-3">
              {language === 'id' ? 'Tentang Perjalanan Saya' : 'Behind the Craft'}
            </h3>
            <p className="text-sm sm:text-base text-white/95 leading-relaxed whitespace-pre-line">
              {aboutText}
            </p>
          </motion.div>

          <AnimeStagger staggerDelay={70} translateY={14} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id || idx}
                  className="p-5 rounded-2xl bg-[#0c3572]/78 hover:bg-[#10418a]/90 border border-white/20 transition-all duration-300 shadow-sm"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="w-8 h-8 rounded-full bg-[#d13252] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
                      {stat.label}
                    </span>
                  </div>

                  <div className="text-sm sm:text-base font-bold text-white leading-snug">
                    {stat.val}
                  </div>
                </div>
              );
            })}
          </AnimeStagger>
        </div>
      </div>
    </div>
  );
};
