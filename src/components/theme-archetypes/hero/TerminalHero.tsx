"use client";

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { m as motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Download,
  FolderGit2,
  Mail,
  Star,
} from 'lucide-react';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ProjectDetailModal } from '@/components/common/ProjectDetailModal';
import { ThemeAvailabilityBadge } from '@/components/common/ThemeAvailabilityBadge';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { AnimeAmbientPetals } from '@/components/motion/AmbientSceneMotion';
import { springs } from '@/components/motion/motion-config';

const DynamicParticleCanvas = dynamic(
  () => import('@/components/features/ParticleCanvas').then((mod) => mod.ParticleCanvas),
  { ssr: false, loading: () => null }
);

/**
 * TerminalHero (Nocturnal Twilight Sanctuary - 1:1 Kamui Video Choreography)
 * - Scroll-linked parallax layers via Framer Motion useScroll / useTransform
 * - Ambient drifting twilight petals & golden embers via Anime.js v4
 * - Double-framed Kamui CTA aesthetics
 */
export const TerminalHero: React.FC<ThemeHeroVariantProps> = ({
  profile,
  language,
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

  const bgY = useTransform(smoothProgress, [0, 1], [0, 118]);
  const bgScale = useTransform(smoothProgress, [0, 1], [1.01, 1.09]);
  const fgY = useTransform(smoothProgress, [0, 1], [0, -78]);
  const fgOpacity = useTransform(smoothProgress, [0, 0.78], [1, 0]);

  const name = profile?.name || 'Nara Andra Tyaga';
  const role =
    language === 'id'
      ? profile?.roleId || 'Full-Stack Developer'
      : profile?.roleEn || 'Full-Stack Developer';

  const heroSubtitle =
    language === 'id'
      ? profile?.heroSubtitleId ||
        'Membangun arsitektur web berkinerja tinggi, sistem terstruktur, dan pengalaman interaktif yang presisi.'
      : profile?.heroSubtitleEn ||
        'Building high-performance web architectures, resilient systems, and tactile digital experiences.';

  const featuredTitle = featuredProject
    ? language === 'id'
      ? featuredProject.titleId || featuredProject.titleEn
      : featuredProject.titleEn || featuredProject.titleId
    : '';

  return (
    <div
      ref={heroRef}
      className="w-full relative overflow-hidden bg-[#0e0a1a] min-h-[90dvh] lg:min-h-[94dvh] flex flex-col justify-between pt-24 sm:pt-28 pb-10 sm:pb-14"
    >
      {/* 1. Multi-Layer Parallax Atmospheric Twilight Shrine Backdrop */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: bgY, scale: bgScale }}
        className="absolute inset-0 select-none pointer-events-none will-change-transform"
      >
        <Image
          src="/media/themes/dark-twilight-hero.webp"
          alt="Ilustrasi suasana malam senja kuil pegunungan dan lentera hangat untuk tema gelap portofolio"
          fill
          priority
          fetchPriority="high"
          quality={90}
          sizes="100vw"
          className="object-cover object-[24%_center] md:object-[32%_center] lg:object-center"
        />

        {/* Floating golden fireflies & sakura petals driven by ParticleCanvas + Anime.js */}
        <DynamicParticleCanvas density={9500} className="opacity-55 pointer-events-none" />
        <AnimeAmbientPetals />

        {/* Top Navbar Contrast Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-36 sm:h-44 bg-gradient-to-b from-[#0e0a1a]/85 via-[#0e0a1a]/35 to-transparent"
        />

        {/* Directional Right-Weighted Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#0e0a1a]/45 lg:bg-transparent lg:bg-gradient-to-l lg:from-[#0e0a1a]/90 lg:via-[#0e0a1a]/55 lg:to-transparent"
        />

        {/* Seamless Bottom Melt into Section 2 (#0e0a1a) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-48 bg-gradient-to-t from-[#0e0a1a] via-[#0e0a1a]/80 to-transparent"
        />
      </motion.div>

      {/* 2. Foreground Content Stage with Scroll Drift & Dissolution */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: fgY, opacity: fgOpacity }}
        className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl my-auto will-change-transform"
      >
        <div className="lg:ml-auto lg:max-w-xl text-center lg:text-left flex flex-col items-center lg:items-start space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={springs.smooth}
          >
            <ThemeAvailabilityBadge theme="dark" language={language} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...springs.smooth, delay: 0.08 }}
            className="space-y-2.5"
          >
            <h1 className="font-display-hero font-headline font-black uppercase tracking-[0.06em] text-white drop-shadow-[0_6px_28px_rgba(8,5,18,0.85)]">
              {name}
            </h1>

            <p className="text-base sm:text-xl text-[#e2dcf2] font-light tracking-wide flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span>{role}</span>
              <span className="text-amber-400 font-semibold">·</span>
              <span className="text-amber-300 font-medium">
                {displayText?.replace(/\u2014/g, '/') || role}
              </span>
            </p>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...springs.smooth, delay: 0.14 }}
            className="text-sm sm:text-base text-[#c4bddb] leading-relaxed max-w-lg drop-shadow-xs"
          >
            {heroSubtitle}
          </motion.p>

          {/* Signature Kamui-Inspired Double-Bordered Action Bar */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...springs.smooth, delay: 0.22 }}
            className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2"
          >
            <MagneticButton strength={0.22} maxOffset={8}>
              <Link
                href="#portfolio"
                onClick={() => play('click')}
                className="inline-flex items-center justify-center p-1 border border-white/45 hover:border-amber-400 rounded-sm transition-colors group"
              >
                <span className="inline-flex items-center justify-center gap-2.5 px-7 py-3 min-h-[44px] bg-white text-[#0e0a1a] group-hover:bg-amber-400 text-xs font-bold uppercase tracking-[0.18em] transition-colors shadow-[0_8px_28px_rgba(0,0,0,0.45)]">
                  <FolderGit2 className="w-4 h-4" />
                  <span>{language === 'id' ? 'Lihat Karya' : 'Explore Works'}</span>
                </span>
              </Link>
            </MagneticButton>

            {cvUrl ? (
              <MagneticButton strength={0.2} maxOffset={6}>
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => play('click')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-sm border border-[#6b57a8]/65 bg-[#17112b]/85 hover:border-amber-400/80 hover:text-amber-300 text-[#f7f5fc] backdrop-blur-md text-xs font-bold uppercase tracking-[0.14em] transition-all duration-300 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>{language === 'id' ? 'Unduh CV' : 'Download CV'}</span>
                </a>
              </MagneticButton>
            ) : (
              <MagneticButton strength={0.2} maxOffset={6}>
                <Link
                  href="#contact"
                  onClick={() => play('click')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-sm border border-[#6b57a8]/65 bg-[#17112b]/85 hover:border-amber-400/80 hover:text-amber-300 text-[#f7f5fc] backdrop-blur-md text-xs font-bold uppercase tracking-[0.14em] transition-all duration-300 cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-amber-400" />
                  <span>{language === 'id' ? 'Hubungi Saya' : 'Contact Me'}</span>
                </Link>
              </MagneticButton>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* Subtle Bottom Featured Project Peek Strip */}
      {featuredProject && (
        <motion.div
          style={shouldReduceMotion ? undefined : { opacity: fgOpacity }}
          className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl pt-8"
        >
          <div className="lg:ml-auto lg:max-w-xl flex justify-center lg:justify-start">
            <button
              type="button"
              onClick={() => {
                play('modal');
                setIsProjectModalOpen(true);
              }}
              className="group inline-flex items-center gap-3 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#17112b]/85 hover:bg-[#21183d] border border-[#6b57a8]/45 hover:border-amber-400/60 backdrop-blur-xl text-left transition-all duration-300 shadow-[0_12px_32px_rgba(8,5,16,0.65)] cursor-pointer max-w-full"
            >
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-400/35 text-amber-400 shrink-0">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">
                  {language === 'id' ? 'Sorotan Karya' : 'Featured Highlight'}
                </span>
                <span className="block text-xs sm:text-sm font-bold text-white truncate max-w-[230px] sm:max-w-xs group-hover:text-amber-300 transition-colors">
                  {featuredTitle}
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-[#b5acd1] group-hover:text-amber-400 group-hover:translate-x-1 transition-all shrink-0 ml-1" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Thematic Project Detail Pop-up Modal */}
      {featuredProject && (
        <ProjectDetailModal
          project={featuredProject}
          isOpen={isProjectModalOpen}
          onClose={() => setIsProjectModalOpen(false)}
          language={language}
          currentTheme="dark"
        />
      )}
    </div>
  );
};
