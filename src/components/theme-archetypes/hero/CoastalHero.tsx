"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Download, Waves, Sun, Sparkles, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ThemeAvailabilityBadge } from '@/components/common/ThemeAvailabilityBadge';

export const CoastalHero: React.FC<ThemeHeroVariantProps> = ({
  profile,
  language,
  localTime,
  displayText,
  cvUrl,
}) => {
  const { play } = useAudioFX();
  const name = profile?.name || 'Nara Andra Tyaga';
  const role = language === 'id' ? (profile?.roleId || 'Full-Stack Developer') : (profile?.roleEn || 'Full-Stack Developer');
  const headline = language === 'id' ? (profile?.heroSubtitleId || '') : (profile?.heroSubtitleEn || profile?.heroSubtitleId || '');

  return (
    <div className="w-full text-slate-800 dark:text-slate-100">
      {/* Upper Sunset Horizon Badge */}
      <div className="flex items-center justify-between pb-3 mb-6 border-b border-orange-500/20 text-xs font-semibold">
        <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
          <Sun className="w-4 h-4 animate-spin-slow" />
          <span>{language === 'id' ? 'CAKRAWALA PASIFIK // PANTAI SENJA' : 'PACIFIC HORIZON // SUNSET SHORES'}</span>
        </div>
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
          <span>{language === 'id' ? 'Stasiun Pesisir Bogor' : 'Bogor Coastal Node'}</span>
          <span>·</span>
          <span>{localTime || 'WIB (GMT+7)'}</span>
        </div>
      </div>

      <div className="relative rounded-[2.5rem] bg-gradient-to-br from-orange-500/10 via-rose-500/10 to-amber-500/5 dark:from-orange-950/40 dark:via-rose-950/30 dark:to-slate-900/60 p-8 sm:p-12 border border-orange-500/20 shadow-[0_20px_50px_rgba(249,115,22,0.1)] overflow-hidden">
        
        {/* Palm Silhouette Ambient Accent in Background */}
        <div className="absolute top-0 right-0 w-80 h-80 opacity-10 pointer-events-none text-orange-500">
          <svg viewBox="0 0 100 100" fill="currentColor">
            <path d="M50 95 C 48 60 30 40 10 35 C 35 35 45 50 48 95 Z M50 95 C 52 55 70 35 90 30 C 70 35 55 55 52 95 Z" />
          </svg>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left: Bio & Headings (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <ThemeAvailabilityBadge theme="sunset" language={language} />
              </div>

              <h1 className="font-display-hero text-slate-900 dark:text-white leading-[1.05]">
                {name}
              </h1>

              <div className="flex items-center gap-2 text-xl sm:text-2xl font-bold text-orange-600 dark:text-orange-400 min-h-[36px]">
                <span className="text-slate-400 font-normal">~</span>
                <span>{displayText?.replace(/—/g, '/') || role}</span>
              </div>
            </div>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              {headline || (language === 'id'
                ? 'Mengalirkan harmoni antara estetika hangat dan performa web modern, menciptakan pengalaman digital yang santai, responsif, dan memukau.'
                : 'Channeling seamless harmony between warm coastal aesthetics and modern web performance, crafting relaxing, responsive, and stunning digital journeys.')}
            </p>

            {/* Coral Gradient Buttons */}
            <div className="flex flex-wrap gap-4 pt-2">
              <Button
                asChild
                className="rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-bold px-7 py-3 shadow-[0_10px_25px_rgba(249,115,22,0.35)] transition-all hover:scale-105 active:scale-95"
                onClick={() => play('click')}
              >
                <Link href="#portfolio" className="flex items-center gap-2">
                  <span>{language === 'id' ? 'Jelajahi Proyek Pilihan' : 'Catch the Wave (Projects)'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>

              {cvUrl ? (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-2xl border-orange-400/40 hover:border-orange-500 text-slate-800 dark:text-slate-200 font-bold px-6 py-3 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md"
                  onClick={() => play('click')}
                >
                  <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-orange-500" />
                    <span>{language === 'id' ? 'Unduh Dokumen CV' : 'Download CV'}</span>
                  </a>
                </Button>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-2xl border-orange-400/40 hover:border-orange-500 text-slate-800 dark:text-slate-200 font-bold"
                >
                  <Link href="#contact">
                    <span>{language === 'id' ? 'Sapa Saya' : 'Say Aloha'}</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {/* Right: Surfboard / Coastal Deck Widget (4 Cols) */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="w-full max-w-[280px] rounded-[2.5rem] bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-2 border-orange-300/40 p-6 shadow-[0_15px_35px_rgba(249,115,22,0.15)] text-center space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full p-1 bg-gradient-to-br from-orange-400 to-rose-500 shadow-md">
                <div className="w-full h-full rounded-full overflow-hidden relative">
                  <Image
                    src={profile?.profilePictureUrl || '/foto-profil.webp'}
                    alt={name}
                    fill
                    className="object-cover"
                    sizes="80px"
                    priority
                  />
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">{name}</h3>
                <p className="text-xs text-orange-600 dark:text-orange-400 font-semibold">{role}</p>
              </div>

              <div className="pt-3 border-t border-orange-200/50 dark:border-slate-800 flex justify-around text-xs text-slate-600 dark:text-slate-400">
                <div>
                  <span className="block font-bold text-slate-900 dark:text-white">100%</span>
                  <span className="text-[10px]">{language === 'id' ? 'Tingkat Alur' : 'Flow Rate'}</span>
                </div>
                <div className="w-px h-6 bg-orange-200/50 dark:bg-slate-800" />
                <div>
                  <span className="block font-bold text-slate-900 dark:text-white">0.000</span>
                  <span className="text-[10px]">{language === 'id' ? 'Stabilitas CLS' : 'CLS Wave'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
