"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { m as motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import { animate, stagger } from 'animejs';
import { ArrowDown, ArrowUpRight, Maximize2, Minimize2 } from 'lucide-react';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ProjectDetailModal } from '@/components/common/ProjectDetailModal';
import { AnimeForestMist } from '@/components/motion/AmbientSceneMotion';

interface BogorStripChapter {
  index: string;
  letter: string;
  image: string;
  altId: string;
  altEn: string;
  chapterId: string;
  chapterEn: string;
  captionId: string;
  captionEn: string;
}

const BOGOR_CHAPTERS: BogorStripChapter[] = [
  {
    index: '01',
    letter: 'B',
    image: '/media/themes/bogor-strip-1.webp',
    altId: 'Jalan setapak batu berlumut di tengah kabut rimbun Kebun Raya Bogor',
    altEn: 'Moss-lined cobblestone forest footpath in misty Kebun Raya Bogor',
    chapterId: 'Botani & Ketahanan',
    chapterEn: 'Botanical Resilience',
    captionId:
      'Berakar dari ketelitian struktur dan ekosistem web modern. Merancang arsitektur Next.js berdaya tahan tinggi dengan performa sejuk, presisi, dan mudah dirawat.',
    captionEn:
      'Rooted in structural discipline and modern web ecosystems. Architecting resilient Next.js interfaces designed for clarity, responsiveness, and longevity.',
  },
  {
    index: '02',
    letter: 'O',
    image: '/media/themes/bogor-strip-2.webp',
    altId: 'Ngarai basal gelap dan air terjun berkabut di dataran tinggi Sentul Bogor',
    altEn: 'Volcanic basalt gorge and highland waterfall in Sentul, Bogor',
    chapterId: 'Ornamen & Presisi',
    chapterEn: 'Sculpted Precision',
    captionId:
      'Mengolah detail antarmuka taktil dan animasi berakselerasi GPU agar setiap transisi halaman terasa mengalir alami sehalus aliran curug pegunungan.',
    captionEn:
      'Shaping tactile interface craft and GPU-accelerated choreography so every state transition flows naturally with deliberate kinetic weight.',
  },
  {
    index: '03',
    letter: 'G',
    image: '/media/themes/bogor-strip-3.webp',
    altId: 'Perkebunan teh berkabut dan lereng pinus di kawasan Puncak Bogor',
    altEn: 'Misty highland tea terraces and pine ridges in Puncak, Bogor',
    chapterId: 'Gunung & Skala',
    chapterEn: 'Highland Scale',
    captionId:
      'Dari fondasi kode TypeScript hingga penyajian data serverless Firebase yang cepat, setiap baris dirancang untuk menghadapi skenario produksi nyata.',
    captionEn:
      'From strict TypeScript foundations to lean Firebase serverless telemetry, every layer is engineered for production stability at scale.',
  },
  {
    index: '04',
    letter: 'O',
    image: '/media/themes/bogor-strip-4.webp',
    altId: 'Siluet monumen bersejarah Tugu Kujang Bogor dalam balutan kabut senja',
    altEn: 'Architectural silhouette of Tugu Kujang monument in evening Bogor mist',
    chapterId: 'Orienta & Identitas',
    chapterEn: 'Local Heritage',
    captionId:
      'Identitas lokal Bogor menyatu dalam disiplin rekayasa global. Karya ini dibangun dari SMK Wikrama Bogor sebagai bukti standar kualitas berkelas industri.',
    captionEn:
      'Grounded in Bogor heritage while building to global engineering standards. Crafted from SMK Wikrama Bogor with measurable Web Vitals discipline.',
  },
  {
    index: '05',
    letter: 'R',
    image: '/media/themes/bogor-strip-5.webp',
    altId: 'Puncak Gunung Salak berselimut kabut keemasan dan siluet hutan hujan',
    altEn: 'Mount Salak jagged ridges wrapped in golden-olive clouds and forest mist',
    chapterId: 'Rekayasa Kota Hujan',
    chapterEn: 'Rain City Craft',
    captionId:
      'Di bawah langit Gunung Salak dan sejuknya Kota Hujan, setiap produk web disusun selapis demi selapis hingga mencapai standar antarmuka bermakna.',
    captionEn:
      'Beneath Mount Salak and cool tropical rain, digital products are layered thoughtfully until typography, speed, and utility align as one.',
  },
];

export const BogorHero: React.FC<ThemeHeroVariantProps> = ({
  profile,
  language,
  cvUrl,
  featuredProject,
}) => {
  const { play } = useAudioFX();
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const stripsContainerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 24,
    restDelta: 0.001,
  });
  const curtainImgY = useTransform(smoothProgress, [0, 1], ['0%', '14%']);

  const activeChapter = BOGOR_CHAPTERS[activeChapterIdx] || BOGOR_CHAPTERS[0];
  const displayName = profile?.name || 'Nara Andra Tyaga';
  const totalLabel = String(BOGOR_CHAPTERS.length).padStart(2, '0');

  const socialLinks = [
    {
      label: 'GitHub.',
      href: profile?.github || 'https://github.com/andratyg',
    },
    {
      label: 'LinkedIn.',
      href: profile?.linkedin || 'https://www.linkedin.com/in/nara-andra-tyaga-657488382',
    },
    {
      label: 'Instagram.',
      href: profile?.instagram || 'https://www.instagram.com/andra_tyg',
    },
    {
      label: 'TikTok.',
      href: profile?.tiktok || 'https://www.tiktok.com/@andra.tyg',
    },
  ];

  // Staggered entrance for the 5 vertical B-O-G-O-R strips via Anime.js v4
  useEffect(() => {
    const el = stripsContainerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const stripNodes = el.querySelectorAll<HTMLElement>('[data-bogor-strip]');
    const letterNodes = el.querySelectorAll<HTMLElement>('[data-bogor-letter]');

    const stripAnim = animate(Array.from(stripNodes), {
      translateY: [36, 0],
      opacity: [0, 1],
      delay: stagger(75),
      duration: 780,
      ease: 'outExpo',
    });

    const letterAnim = animate(Array.from(letterNodes), {
      translateY: [22, 0],
      opacity: [0, 1],
      delay: stagger(75, { start: 180 }),
      duration: 720,
      ease: 'outExpo',
    });

    return () => {
      stripAnim.pause();
      letterAnim.pause();
    };
  }, []);

  // Support Escape key to retract the scenic curtain back to the index strips
  useEffect(() => {
    if (!isExpanded) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        play('click');
        setIsExpanded(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isExpanded, play]);

  const handleOpenCurtain = (idx?: number) => {
    play('tab');
    if (typeof idx === 'number') {
      setActiveChapterIdx(idx);
    }
    setIsExpanded(true);
  };

  const handleCloseCurtain = () => {
    play('click');
    setIsExpanded(false);
  };

  const handleStepChapter = (delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    play('tab');
    setActiveChapterIdx((prev) => (prev + delta + BOGOR_CHAPTERS.length) % BOGOR_CHAPTERS.length);
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full min-h-[100dvh] bg-[#060907] text-[#f2f6f3] overflow-hidden flex flex-col justify-center"
    >
      <AnimeForestMist className="opacity-70" />

      {/* Top-Anchored Expanding Scenic Curtain (Exact 1:1 Choreography) */}
      <motion.div
        initial={false}
        animate={{
          height: isExpanded ? '100%' : '124px',
        }}
        transition={{
          duration: 0.92,
          ease: [0.76, 0, 0.24, 1],
        }}
        onClick={() => {
          if (isExpanded) handleCloseCurtain();
        }}
        className={`absolute top-0 inset-x-0 z-20 overflow-hidden bg-[#0b100c] ${
          isExpanded ? 'cursor-pointer' : ''
        }`}
      >
        {/* Full-bleed Gunung Salak & Bogor mist backdrop */}
        <motion.div
          style={{ y: curtainImgY }}
          className="absolute inset-0 w-full h-[116%] -top-[4%] pointer-events-none select-none"
        >
          <Image
            src="/media/themes/bogor-curtain-hero.webp"
            alt={
              language === 'id'
                ? 'Lanskap Gunung Salak dan lembah hutan hujan Bogor berselimut kabut pagi'
                : 'Mount Salak and misty tropical rainforest valleys of Bogor, West Java'
            }
            fill
            priority
            quality={88}
            sizes="100vw"
            className="object-cover object-center brightness-[0.86]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#060907]/70 via-[#060907]/15 to-[#060907]/80"
          />
        </motion.div>

        {/* Centered Monumental Title Reveal (Visible inside expanded curtain like "Nature.") */}
        <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-4 text-center pointer-events-none">
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                key="bogor-curtain-title"
                initial={{ opacity: 0, y: -40, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -32, scale: 0.96 }}
                transition={{
                  duration: 0.8,
                  delay: 0.14,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="pointer-events-auto flex flex-col items-center max-w-2xl"
              >
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.28em] text-[#6ee7b7] mb-2">
                  {activeChapter.index} / {language === 'id' ? activeChapter.chapterId : activeChapter.chapterEn}
                </span>

                <h1 className="font-bold tracking-tight text-white text-5xl sm:text-7xl md:text-8xl lg:text-[6.25rem] leading-none drop-shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
                  Bogor.
                </h1>

                <p className="mt-4 text-xs sm:text-sm text-[#e7ede9] max-w-lg leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                  {displayName} &bull; {language === 'id' ? activeChapter.captionId : activeChapter.captionEn}
                </p>

                <div
                  className="mt-6 flex flex-wrap items-center justify-center gap-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={handleCloseCurtain}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-sm bg-[#060907]/85 border border-white/25 text-xs font-bold uppercase tracking-[0.16em] text-[#f2f6f3] hover:bg-white hover:text-[#060907] transition-colors cursor-pointer"
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>{language === 'id' ? 'Kembali ke Indeks' : 'Return to Index'}</span>
                  </button>

                  <a
                    href="#portfolio"
                    onClick={() => play('tab')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-sm bg-[#34d399] text-[#05120b] text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#6ee7b7] transition-colors"
                  >
                    <span>{language === 'id' ? 'Jelajahi Karya' : 'Explore Works'}</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Gliding HUD Bar: Rides seamlessly between Top (Collapsed) and Bottom (Expanded) */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-3 sm:bottom-5 inset-x-0 z-20 px-4 sm:px-8 lg:px-12 flex items-end justify-between gap-4 pointer-events-auto"
        >
          {/* Left Editorial Counter 01 / 05 */}
          <div className="flex items-baseline gap-2.5">
            <div className="flex items-baseline gap-1 font-bold tracking-tight tabular-nums leading-none">
              <span className="text-2xl sm:text-3xl md:text-4xl text-white">
                {activeChapter.index}
              </span>
              <span className="text-xs font-semibold text-[#c7d4cb]">
                /{totalLabel}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1 ml-1">
              <button
                type="button"
                onClick={(e) => handleStepChapter(-1, e)}
                aria-label={language === 'id' ? 'Bab sebelumnya' : 'Previous chapter'}
                className="px-2 py-1 min-h-[36px] text-[11px] font-bold uppercase tracking-wider text-[#9eb2a4] hover:text-white transition-colors cursor-pointer"
              >
                &larr;
              </button>
              <button
                type="button"
                onClick={(e) => handleStepChapter(1, e)}
                aria-label={language === 'id' ? 'Bab berikutnya' : 'Next chapter'}
                className="px-2 py-1 min-h-[36px] text-[11px] font-bold uppercase tracking-wider text-[#9eb2a4] hover:text-white transition-colors cursor-pointer"
              >
                &rarr;
              </button>
            </div>
          </div>

          {/* Right Social Links Row matching "Instagram. Facebook. Dribbble. Twitter." */}
          <div className="flex flex-wrap items-center justify-end gap-3 sm:gap-5">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play('click')}
                className="text-[11px] sm:text-xs font-medium text-[#e7ede9] hover:text-[#6ee7b7] transition-colors inline-flex items-center min-h-[44px]"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Main Lower Stage: 5 Vertical Portrait Strips Spelling B O G O R + Editorial Copy */}
      <motion.div
        initial={false}
        animate={{
          y: isExpanded ? 150 : 0,
          opacity: isExpanded ? 0 : 1,
        }}
        transition={{
          duration: 0.72,
          ease: [0.16, 1, 0.3, 1],
        }}
        aria-hidden={isExpanded}
        className={`relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-36 sm:pt-40 pb-12 flex flex-col items-center justify-center ${
          isExpanded ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        {/* 5 Vertical Portrait Cards: B - O - G - O - R */}
        <div
          ref={stripsContainerRef}
          className="grid grid-cols-5 gap-2 sm:gap-5 md:gap-7 w-full max-w-md sm:max-w-3xl lg:max-w-4xl mx-auto"
        >
          {BOGOR_CHAPTERS.map((strip, idx) => {
            const isSelected = activeChapterIdx === idx;
            return (
              <motion.button
                key={`${strip.index}-${strip.letter}`}
                type="button"
                data-bogor-strip
                onClick={() => handleOpenCurtain(idx)}
                onMouseEnter={() => {
                  play('hover');
                  setActiveChapterIdx(idx);
                }}
                whileHover={{ y: -8 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                aria-label={`${strip.letter} - ${language === 'id' ? strip.chapterId : strip.chapterEn}`}
                className="group relative text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34d399] cursor-pointer"
              >
                <div
                  className={`relative w-full aspect-[2/3] min-h-[112px] sm:min-h-[210px] md:min-h-[260px] overflow-hidden bg-[#0d130f] transition-all duration-300 ${
                    isSelected
                      ? 'ring-1 ring-[#34d399]/70 shadow-[0_20px_48px_rgba(0,0,0,0.85)]'
                      : 'ring-1 ring-white/10 hover:ring-white/30'
                  }`}
                >
                  <Image
                    src={strip.image}
                    alt={language === 'id' ? strip.altId : strip.altEn}
                    fill
                    priority={idx < 3}
                    quality={84}
                    sizes="(max-width: 640px) 20vw, 180px"
                    className={`object-cover transition-all duration-700 group-hover:scale-105 ${
                      isSelected ? 'brightness-100 saturate-105' : 'brightness-[0.78] group-hover:brightness-95'
                    }`}
                  />
                  {/* Bottom vignette so stencil display letter never loses contrast */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#060907]/90 via-[#060907]/35 to-transparent"
                  />
                </div>

                {/* Monumental Stencil Display Letter at Bottom-Left Corner */}
                <span
                  data-bogor-letter
                  className={`pointer-events-none absolute -bottom-3 sm:-bottom-5 -left-1 sm:-left-2.5 z-10 font-light leading-none tracking-normal text-2xl sm:text-5xl md:text-6xl select-none transition-colors duration-300 drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] ${
                    isSelected ? 'text-[#f2f6f3]' : 'text-[#c7d4cb] group-hover:text-white'
                  }`}
                >
                  {strip.letter}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Centered Editorial Copy Below Strips (Matches Video Caption Rhythm) */}
        <div className="mt-10 sm:mt-14 max-w-2xl mx-auto text-center space-y-5">
          <div className="min-h-[68px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={activeChapter.index}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28 }}
                className="text-xs sm:text-[13px] text-[#c7d4cb] leading-relaxed font-normal px-2"
              >
                {language === 'id' ? activeChapter.captionId : activeChapter.captionEn}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Minimal Architectural Navigation Bar (All functional, zero dead links, >=44px hit height) */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 pt-2">
            <button
              type="button"
              onClick={() => handleOpenCurtain()}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-sm bg-[#f2f6f3] text-[#060907] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#34d399] hover:text-[#05120b] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{language === 'id' ? 'Buka Panorama Bogor.' : 'Reveal Bogor Panorama'}</span>
            </button>

            <a
              href="#portfolio"
              onClick={() => play('tab')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-sm border border-white/20 text-xs font-bold uppercase tracking-[0.12em] text-[#f2f6f3] hover:border-[#34d399] hover:text-[#6ee7b7] transition-colors"
            >
              <span>{language === 'id' ? 'Studi Kasus' : 'Case Studies'}</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </a>

            {cvUrl ? (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play('click')}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] text-xs font-semibold text-[#9eb2a4] hover:text-white underline underline-offset-4 decoration-white/25 hover:decoration-[#34d399] transition-colors"
              >
                <span>{language === 'id' ? 'Unduh CV' : 'Resume CV'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <Link
                href="/resume"
                onClick={() => play('click')}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] text-xs font-semibold text-[#9eb2a4] hover:text-white underline underline-offset-4 decoration-white/25 hover:decoration-[#34d399] transition-colors"
              >
                <span>{language === 'id' ? 'Resume CV' : 'Resume CV'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}

            <Link
              href="/guestbook"
              onClick={() => play('tab')}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] text-xs font-semibold text-[#9eb2a4] hover:text-white underline underline-offset-4 decoration-white/25 hover:decoration-[#34d399] transition-colors"
            >
              <span>{language === 'id' ? 'Buku Tamu' : 'Guestbook'}</span>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Bottom Seamless Edge Gradient Into About Section (#060907) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#060907] to-transparent z-10"
      />

      {featuredProject && (
        <ProjectDetailModal
          project={featuredProject}
          language={language}
          isOpen={isProjectModalOpen}
          onClose={() => setIsProjectModalOpen(false)}
          currentTheme="bogor"
        />
      )}
    </div>
  );
};
