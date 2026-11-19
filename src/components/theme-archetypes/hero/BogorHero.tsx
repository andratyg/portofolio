"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Download, FolderGit2, Award, BookOpen, MapPin, Clock, CloudRain } from 'lucide-react';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ProjectDetailModal } from '@/components/common/ProjectDetailModal';

export const BogorHero: React.FC<ThemeHeroVariantProps> = ({
  profile,
  language,
  localTime,
  displayText,
  cvUrl,
  featuredProject,
}) => {
  const { play } = useAudioFX();
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  const name = profile?.name || 'Nara Andra Tyaga';
  const role = language === 'id' ? (profile?.roleId || 'Web Developer') : (profile?.roleEn || 'Web Developer');

  const headline = language === 'id' ? (
    <>
      Menempa{' '}
      <span className="italic font-serif text-[#a7f3d0] drop-shadow-[0_2px_12px_rgba(31,122,82,0.6)]">
        arsitektur web modern
      </span>{' '}
      di bawah kabut sejuk Kota Hujan.
    </>
  ) : (
    <>
      Crafting{' '}
      <span className="italic font-serif text-[#a7f3d0] drop-shadow-[0_2px_12px_rgba(31,122,82,0.6)]">
        robust web systems
      </span>{' '}
      beneath the cool mist of the Rain City.
    </>
  );

  const subhead = language === 'id'
    ? 'Portofolio rekayasa perangkat lunak, arsitektur Next.js berdaya tahan tinggi, dan pengalaman digital presisi karya Nara Andra Tyaga.'
    : 'Software engineering portfolio, resilient Next.js architectures, and tactile digital craft by Nara Andra Tyaga.';

  return (
    <div className="w-full relative overflow-hidden bg-[#0e1d15] min-h-[92vh] lg:min-h-screen flex flex-col justify-between pt-24 sm:pt-28 pb-8 sm:pb-12">
      {/* ── Cinematic Backdrop Image & Multi-Layered Atmosphere ───────── */}
      <div className="absolute inset-0 select-none pointer-events-none">
        <Image
          src="/media/themes/bogor-hero.webp"
          alt="Pemandangan Megah Monumen Asli Tugu Kujang dan Lawang Salapan di Kota Hujan Bogor"
          fill
          priority
          quality={92}
          sizes="100vw"
          className="object-cover object-[22%_center] md:object-[25%_center] lg:object-center scale-[1.01]"
        />
        {/* Top Vignette Scrim (Ensures 100% white navbar contrast without darkening the landmark) */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-36 sm:h-44 bg-gradient-to-b from-black/80 via-black/35 to-transparent" />
        {/* Balanced Center Scrim (Subtle photographic exposure for maximum clarity) */}
        <div aria-hidden="true" className="absolute inset-0 bg-black/5" />
        <div aria-hidden="true" className="absolute inset-0 bg-radial-gradient from-transparent via-transparent to-black/25" />
        {/* Bottom Seamless Gradient Fade into Page Canvas #f0f4f1 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-40 bg-gradient-to-t from-[#f0f4f1] via-[#f0f4f1]/60 to-transparent"
        />
      </div>

      {/* ── Main Hero Content (Vertically Balanced) ──────────────────── */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 my-auto text-center flex flex-col items-center justify-center">
        {/* Kicker / Eyebrow Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-[#52b788]/50 shadow-md mb-5">
          <CloudRain className="w-3.5 h-3.5 text-[#52b788] animate-pulse" />
          <span className="text-[11px] font-bold tracking-[0.2em] text-[#a7f3d0] uppercase">
            {language === 'id' ? 'TUGU KUJANG & LAWANG SALAPAN · KOTA HUJAN BOGOR' : 'TUGU KUJANG & LAWANG SALAPAN · BOGOR RAIN CITY'}
          </span>
        </div>

        {/* Luxury Editorial Headline in Fraunces Serif */}
        <h1 className="font-fraunces text-3xl sm:text-5xl md:text-6xl lg:text-[4.2rem] font-normal tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)] leading-[1.12] max-w-4xl">
          {headline}
        </h1>

        {/* Subtitle */}
        <p className="mt-5 max-w-2xl text-sm sm:text-base md:text-lg text-emerald-50 drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)] leading-relaxed font-normal">
          {subhead}
        </p>

        {/* Lawang Salapan Heritage Inscription Badge */}
        <div className="mt-4 px-3.5 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-[#52b788]/30 max-w-xl text-[11px] text-[#d1fae5] italic drop-shadow-sm flex items-center justify-center gap-1.5">
          <span>
            {language === 'id'
              ? '"Di Nu Kiwari Ngancik Nu Bihari, Seja Ayeuna Sampeureun Jaga"'
              : '"From the foundations of yesterday, we engineer the digital craft of tomorrow"'}
          </span>
        </div>

        {/* Dynamic Telemetry & Live Status Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-xs text-white font-medium">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/20 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#52b788]" />
            <span>{language === 'id' ? 'Fokus:' : 'Focus:'}</span>
            <span className="text-[#a7f3d0] font-semibold">
              {displayText?.replace(/-/g, '/') || role}
            </span>
          </div>

          <div className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/20 shadow-xs">
            <MapPin className="w-3.5 h-3.5 text-[#52b788]" />
            <span>Bogor, Jawa Barat (Kota Hujan)</span>
          </div>

          <div className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/20 shadow-xs">
            <Clock className="w-3.5 h-3.5 text-[#52b788]" />
            <span>{localTime || 'WIB (GMT+7)'}</span>
          </div>
        </div>
      </div>

      {/* ── Signature Floating Feature Dock (2 Spacious Columns) ───────── */}
      <div className="relative z-20 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        <div className="rounded-3xl md:rounded-full bg-white/95 backdrop-blur-xl border border-[#cfded4] shadow-[0_24px_50px_rgba(14,29,21,0.18)] p-2 sm:p-2.5 transition-all duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#cfded4]">
            {/* Dock 1: Portfolio Works */}
            <a
              href="#portfolio"
              onClick={() => play('tab')}
              className="group flex items-center gap-4 p-3.5 sm:px-6 sm:py-4 transition-all duration-200 active:scale-[0.98] rounded-2xl md:rounded-l-full hover:bg-[#f0f4f1]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#cfded4] bg-[#f0f4f1] text-[#1f7a52] transition-all duration-200 group-hover:scale-105 group-hover:bg-[#1f7a52] group-hover:text-white shadow-xs">
                <FolderGit2 className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5b7165]">
                    {language === 'id' ? 'KATALOG KARYA' : 'FEATURED WORKS'}
                  </span>
                  <span className="text-[10px] font-semibold text-[#1f7a52] bg-[#1f7a52]/10 px-1.5 py-0.5 rounded">
                    {language === 'id' ? '12+ Kasus' : '12+ Cases'}
                  </span>
                </div>
                <span className="block text-xs sm:text-sm font-bold text-[#14271e] transition-colors group-hover:text-[#1f7a52] truncate">
                  {language === 'id' ? 'Studi Kasus Proyek' : 'Project Case Studies'}
                </span>
              </div>
            </a>

            {/* Dock 2: Verified Official Credentials */}
            <a
              href="#certificates"
              onClick={() => play('tab')}
              className="group flex items-center gap-4 p-3.5 sm:px-6 sm:py-4 transition-all duration-200 active:scale-[0.98] rounded-2xl md:rounded-r-full hover:bg-[#f0f4f1]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#cfded4] bg-[#f0f4f1] text-[#1f7a52] transition-all duration-200 group-hover:scale-105 group-hover:bg-[#1f7a52] group-hover:text-white shadow-xs">
                <Award className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5b7165]">
                    {language === 'id' ? 'KREDENSIAL RESMI' : 'CREDENTIALS'}
                  </span>
                  <span className="text-[10px] font-semibold text-[#1f7a52] bg-[#1f7a52]/10 px-1.5 py-0.5 rounded">
                    {language === 'id' ? 'Terverifikasi' : 'Verified'}
                  </span>
                </div>
                <span className="block text-xs sm:text-sm font-bold text-[#14271e] transition-colors group-hover:text-[#1f7a52] truncate">
                  {language === 'id' ? 'Sertifikasi Terverifikasi' : 'Verified Certificates'}
                </span>
              </div>
            </a>
          </div>
        </div>

        {/* Secondary Quick Action Utility Ribbon */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-xs font-semibold">
          {cvUrl ? (
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => play('click')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/95 backdrop-blur-md border border-[#cfded4] text-[#14271e] hover:border-[#1f7a52] hover:text-[#1f7a52] shadow-xs transition-all active:scale-95 min-h-[44px]"
            >
              <Download className="w-3.5 h-3.5 text-[#1f7a52]" />
              <span>{language === 'id' ? 'Unduh Resume CV' : 'Download CV'}</span>
            </a>
          ) : (
            <Link
              href="/resume"
              onClick={() => play('click')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/95 backdrop-blur-md border border-[#cfded4] text-[#14271e] hover:border-[#1f7a52] hover:text-[#1f7a52] shadow-xs transition-all active:scale-95 min-h-[44px]"
            >
              <Download className="w-3.5 h-3.5 text-[#1f7a52]" />
              <span>{language === 'id' ? 'Lihat Resume CV' : 'View Resume CV'}</span>
            </Link>
          )}

          <Link
            href="/guestbook"
            onClick={() => play('tab')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/95 backdrop-blur-md border border-[#cfded4] text-[#14271e] hover:border-[#1f7a52] hover:text-[#1f7a52] shadow-xs transition-all active:scale-95 min-h-[44px]"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#1f7a52]" />
            <span>{language === 'id' ? 'Buku Tamu Pengunjung' : 'Guestbook Notes'}</span>
          </Link>

          <a
            href="#contact"
            onClick={() => play('tab')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1f7a52] text-white hover:bg-[#186342] shadow-sm transition-all active:scale-95 min-h-[44px]"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>{language === 'id' ? 'Mulai Kolaborasi' : 'Start Collaboration'}</span>
          </a>
        </div>
      </div>

      {/* Featured Project Modal if open */}
      {featuredProject && (
        <ProjectDetailModal
          project={featuredProject}
          language={language}
          isOpen={isProjectModalOpen}
          onClose={() => setIsProjectModalOpen(false)}
        />
      )}
    </div>
  );
};
