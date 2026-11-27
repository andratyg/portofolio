"use client";

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { m as motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Compass, Download, ExternalLink, Sparkles, Star } from 'lucide-react';
import { springs } from '@/components/motion/motion-config';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { AnimeOceanAtmosphere } from '@/components/motion/AmbientSceneMotion';
import { Button } from '@/components/ui/button';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ProjectDetailModal } from '@/components/common/ProjectDetailModal';
import { ThemeAvailabilityBadge } from '@/components/common/ThemeAvailabilityBadge';

/**
 * SwissHero (Sunlit Coastal Voyage - 1:1 Origin Reference Choreography)
 * - Scroll-linked parallax layers via Framer Motion useScroll / useTransform
 * - Centered bold white display title, subtitle, and coral-rose EXPLORE action
 * - Seamless bottom dive transition directly into deep underwater cerulean ocean
 */
export const SwissHero: React.FC<ThemeHeroVariantProps> = ({
  profile,
  language,
  localTime,
  displayText,
  cvUrl,
  featuredProject,
}) => {
  const { play } = useAudioFX();
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  const bgY = useTransform(smoothProgress, [0, 1], [0, 110]);
  const bgScale = useTransform(smoothProgress, [0, 1], [1.01, 1.08]);
  const contentY = useTransform(smoothProgress, [0, 1], [0, -76]);
  const contentScale = useTransform(smoothProgress, [0, 1], [1, 0.94]);
  const contentOpacity = useTransform(smoothProgress, [0, 0.78], [1, 0]);

  const name = profile?.name || 'Nara Andra Tyaga';
  const headline =
    language === 'id'
      ? (profile?.heroSubtitleId || '')
      : (profile?.heroSubtitleEn || profile?.heroSubtitleId || '');

  const projectTitle = featuredProject
    ? (language === 'id'
        ? (featuredProject.titleId || featuredProject.titleEn)
        : (featuredProject.titleEn || featuredProject.titleId))
    : '';

  return (
    <div
      ref={heroRef}
      className="relative w-full min-h-[100dvh] flex flex-col justify-between overflow-hidden bg-[#0f5ba8] text-white"
    >
      {/* 1. Scroll-Parallax Daytime Coastal Sailboat & Lighthouse Scene */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: bgY, scale: bgScale }}
        className="absolute inset-0 z-0 pointer-events-none select-none will-change-transform"
      >
        <Image
          src="/media/themes/light-coastal-hero.webp"
          alt={
            language === 'id'
              ? 'Ilustrasi pesisir cerah dengan kapal layar dan mercusuar di atas samudra biru'
              : 'Sunlit coastal voyage illustration with sailboat, lighthouse, and sparkling cerulean sea'
          }
          fill
          priority
          sizes="100vw"
          className="object-cover object-[28%_center] sm:object-[36%_center] lg:object-center"
        />

        {/* Animated Underwater Surface Shimmer & Bubbles along bottom */}
        <AnimeOceanAtmosphere rayDirection="right" className="opacity-65" />

        {/* Top Navy-Sky Vignette Scrim for transparent white Navbar legibility */}
        <div
          className="absolute top-0 inset-x-0 h-32 sm:h-36 bg-gradient-to-b from-[#08244f]/82 via-[#092b5e]/48 to-transparent"
          aria-hidden="true"
        />

        {/* Balanced Center Scrim matching Origin clean sky contrast */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_44%,rgba(8,36,80,0.52)_0%,rgba(12,52,110,0.28)_52%,rgba(15,91,168,0.16)_100%)]"
          aria-hidden="true"
        />

        {/* Seamless Underwater Dive Gradient melting directly into About section (#0f5ba8) */}
        <div
          className="absolute bottom-0 inset-x-0 h-36 sm:h-44 bg-gradient-to-b from-transparent via-[#0f5ba8]/82 to-[#0f5ba8]"
          aria-hidden="true"
        />
      </motion.div>

      {/* 2. Centered Origin Display Typography Stage with Dive Dissolution */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: contentY, scale: contentScale, opacity: contentOpacity }}
        className="relative z-10 container mx-auto px-4 sm:px-6 max-w-5xl pt-24 sm:pt-32 pb-8 sm:pb-12 flex-1 flex flex-col items-center justify-center text-center will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={springs.smooth}
          className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-5"
        >
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#092854]/65 backdrop-blur-md border border-white/25 text-white text-xs font-bold tracking-wide shadow-sm">
            <Compass className="w-3.5 h-3.5 text-[#ff9bb0] shrink-0" />
            <span>{language === 'id' ? 'Bogor, Indonesia' : 'Bogor, ID'}</span>
            <span className="text-white/40 font-normal">·</span>
            <span className="text-sky-200 font-semibold tabular-nums">{localTime || 'WIB'}</span>
          </span>
          <ThemeAvailabilityBadge theme="light" language={language} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...springs.smooth, delay: 0.06 }}
          className="font-headline font-black tracking-tight text-white drop-shadow-[0_6px_26px_rgba(7,24,54,0.65)] max-w-4xl"
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 4.85rem)',
            lineHeight: 1.04,
          }}
        >
          {name}
        </motion.h1>

        {/* Rotating Role Pill */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...springs.smooth, delay: 0.12 }}
          className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#092854]/55 backdrop-blur-md border border-white/20 text-sky-100 text-sm sm:text-base font-bold shadow-sm"
        >
          <Sparkles className="w-4 h-4 text-[#ff9bb0] shrink-0" />
          <span>
            {displayText?.replace(/\u2014/g, '/') ||
              (language === 'id' ? 'Pengembang Full-Stack & UI/UX' : 'Full-Stack Developer & UI/UX')}
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...springs.smooth, delay: 0.18 }}
          className="mt-5 max-w-2xl text-sm sm:text-base md:text-lg text-white/95 font-medium leading-relaxed drop-shadow-[0_2px_12px_rgba(7,24,54,0.75)]"
        >
          {headline ||
            (language === 'id'
              ? 'Merancang aplikasi web modern, arsitektur perangkat lunak yang bersih, dan antarmuka digital berkecepatan tinggi.'
              : 'Crafting modern web applications, clean software architectures, and fast human-centered digital interfaces.')}
        </motion.p>

        {/* Centered Origin Coral EXPLORE CTA + Secondary Action */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...springs.smooth, delay: 0.24 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4"
        >
          <MagneticButton strength={0.2} maxOffset={8}>
            <Button
              asChild
              className="min-h-[46px] px-8 py-3 rounded-lg bg-[#d13252] hover:bg-[#c82848] text-white font-bold text-xs uppercase tracking-[0.16em] shadow-[0_12px_30px_rgba(209,50,82,0.45)] border border-[#ff8fa3]/30 transition-all hover:-translate-y-0.5 cursor-pointer"
              onClick={() => play('click')}
            >
              <Link href="#portfolio" className="flex items-center gap-2">
                <span>{language === 'id' ? 'Jelajahi Karya' : 'Explore Works'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </MagneticButton>

          {cvUrl ? (
            <MagneticButton strength={0.18} maxOffset={6}>
              <Button
                asChild
                variant="outline"
                className="min-h-[46px] px-7 py-3 rounded-lg bg-[#092854]/60 hover:bg-white hover:text-[#0f1f38] text-white border border-white/45 backdrop-blur-md font-bold text-xs uppercase tracking-[0.14em] transition-all hover:-translate-y-0.5 cursor-pointer"
                onClick={() => play('click')}
              >
                <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  <span>{language === 'id' ? 'Unduh CV' : 'Resume / CV'}</span>
                </a>
              </Button>
            </MagneticButton>
          ) : (
            <MagneticButton strength={0.18} maxOffset={6}>
              <Button
                asChild
                variant="outline"
                className="min-h-[46px] px-7 py-3 rounded-lg bg-[#092854]/60 hover:bg-white hover:text-[#0f1f38] text-white border border-white/45 backdrop-blur-md font-bold text-xs uppercase tracking-[0.14em] transition-all hover:-translate-y-0.5 cursor-pointer"
                onClick={() => play('click')}
              >
                <Link href="#contact">
                  <span>{language === 'id' ? 'Mulai Kolaborasi' : 'Start Conversation'}</span>
                </Link>
              </Button>
            </MagneticButton>
          )}
        </motion.div>
      </motion.div>

      {/* 3. Subtle Featured Project Highlight Strip near Waterline */}
      {featuredProject && (
        <motion.div
          style={shouldReduceMotion ? undefined : { opacity: contentOpacity }}
          className="relative z-10 container mx-auto px-4 sm:px-6 pb-8 sm:pb-10 max-w-4xl"
        >
          <div className="rounded-2xl bg-[#092957]/72 backdrop-blur-xl border border-white/25 px-4 py-3 sm:px-6 sm:py-3.5 shadow-[0_18px_45px_rgba(6,24,58,0.45)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              {featuredProject.imageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    play('modal');
                    setIsProjectModalOpen(true);
                  }}
                  className="relative w-16 h-11 sm:w-20 sm:h-12 rounded-xl overflow-hidden border border-white/30 shrink-0 cursor-pointer group"
                  aria-label={projectTitle}
                >
                  <Image
                    src={featuredProject.imageUrl}
                    alt={projectTitle}
                    fill
                    sizes="80px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              )}
              <div className="min-w-0 text-left">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-200">
                  <Star className="w-3.5 h-3.5 fill-[#ff8fa3] text-[#ff8fa3] shrink-0" />
                  <span>{language === 'id' ? 'Sorotan Karya Utama' : 'Featured Case Study'}</span>
                </div>
                <p className="text-sm sm:text-base font-bold text-white truncate">
                  {projectTitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  play('modal');
                  setIsProjectModalOpen(true);
                }}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[#d13252] hover:bg-[#c82848] text-white text-xs font-bold tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{language === 'id' ? 'Detail Karya' : 'Case Study'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {featuredProject.demoUrl && (
                <a
                  href={featuredProject.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => play('click')}
                  className="min-h-[44px] min-w-[44px] px-3.5 rounded-lg bg-white/15 hover:bg-white hover:text-[#0f1f38] text-white border border-white/30 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  aria-label={language === 'id' ? 'Buka Demo Langsung' : 'Open Live Demo'}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Live</span>
                </a>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Project Detail Modal */}
      {featuredProject && (
        <ProjectDetailModal
          project={featuredProject}
          isOpen={isProjectModalOpen}
          onClose={() => setIsProjectModalOpen(false)}
          language={language}
          currentTheme="light"
        />
      )}
    </div>
  );
};
