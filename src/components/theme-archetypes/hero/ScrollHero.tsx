"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Download, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ThemeAvailabilityBadge } from '@/components/common/ThemeAvailabilityBadge';

export const ScrollHero: React.FC<ThemeHeroVariantProps> = ({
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
    <div className="w-full text-amber-100">
      {/* Imperial Court Top Header */}
      <div className="flex items-center justify-between pb-3 mb-6 border-b border-red-500/30 text-xs font-bold text-amber-400">
        <div className="flex items-center gap-2">
          <span className="w-4 h-5 rounded-[40%_40%_35%_35%] bg-gradient-to-b from-amber-400 to-amber-600 border border-amber-300/60 shadow-[0_0_8px_rgba(234,179,8,0.5)] inline-block" />
          <span className="tracking-widest uppercase">
            {language === 'id' ? '大吉大利 // ARSIP SUTRA KEKAISARAN' : '大吉大利 // IMPERIAL SILK ARCHIVE'}
          </span>
        </div>
        <div className="flex items-center gap-3 text-amber-200/70">
          <span>{language === 'id' ? '茂物 · BOGOR' : 'BOGOR · 茂物'}</span>
          <span>·</span>
          <span>{localTime || 'WIB (GMT+7)'}</span>
        </div>
      </div>

      {/* Imperial Silk Scroll Canvas Container */}
      <div className="relative rounded-3xl bg-gradient-to-b from-red-950 via-red-900 to-red-950 p-8 sm:p-12 border-2 border-amber-400/50 shadow-[0_20px_60px_rgba(153,27,27,0.4),0_0_30px_rgba(251,191,36,0.2)] overflow-hidden">
        
        {/* Top Scroll Wooden Roller Rod with Brass Caps */}
        <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-r from-amber-700 via-amber-400 to-amber-700 border-b border-amber-300/60 shadow-sm flex items-center justify-between px-2">
          <div className="w-4 h-4 rounded-full bg-amber-300 shadow-xs border border-amber-800" />
          <div className="w-4 h-4 rounded-full bg-amber-300 shadow-xs border border-amber-800" />
        </div>

        {/* Bottom Scroll Wooden Roller Rod */}
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-r from-amber-700 via-amber-400 to-amber-700 border-t border-amber-300/60 shadow-sm flex items-center justify-between px-2">
          <div className="w-4 h-4 rounded-full bg-amber-300 shadow-xs border border-amber-800" />
          <div className="w-4 h-4 rounded-full bg-amber-300 shadow-xs border border-amber-800" />
        </div>

        {/* Hanging Chinese Silk Knot Tassels (Desktop) */}
        <div className="absolute top-6 right-6 hidden md:flex flex-col items-center pointer-events-none z-20">
          <div className="w-10 h-10 rounded-full bg-red-800 border-2 border-amber-400 flex items-center justify-center text-amber-300 font-bold text-lg shadow-md">
            福
          </div>
          <div className="w-0.5 h-6 bg-red-600" />
          <div className="w-6 h-8 rounded-[40%_40%_35%_35%] bg-gradient-to-b from-amber-400 via-amber-500 to-amber-700 border border-amber-300/50 shadow-[0_0_12px_rgba(234,179,8,0.5)] relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-3 h-1 bg-amber-700 rounded-t-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10 pt-2 pb-2">
          {/* Left: Bio & Auspicious Narrative (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <ThemeAvailabilityBadge theme="imlek" language={language} />
              </div>

              <h1 className="font-display-hero text-white leading-tight">
                {name}
              </h1>

              <div className="flex items-center gap-2 text-xl sm:text-2xl font-bold text-amber-400 min-h-[36px]">
                <span className="text-amber-500">✦</span>
                <span>{displayText?.replace(/—/g, '/') || role}</span>
              </div>
            </div>

            <p className="text-base sm:text-lg text-amber-100/90 max-w-xl leading-relaxed">
              {headline || (language === 'id'
                ? 'Menghamparkan karya teknologi berkecepatan tinggi dengan sentuhan seni yang mendalam, menghadirkan keberuntungan dan kemakmuran bagi setiap proyek.'
                : 'Unrolling high-velocity digital craft with deep artistic heritage, engineering prosperity and perfection into modern web applications.')}
            </p>

            {/* Hongbao Crimson & Gold Buttons */}
            <div className="flex flex-wrap gap-4 pt-2">
              <Button
                asChild
                className="rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-red-950 font-bold px-7 py-3 shadow-[0_10px_25px_rgba(251,191,36,0.35)] transition-all hover:scale-105 active:scale-95"
                onClick={() => play('click')}
              >
                <Link href="#portfolio" className="flex items-center gap-2">
                  <span>{language === 'id' ? 'Lihat Karya (作品)' : 'Explore Works (作品)'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>

              {cvUrl ? (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl border-amber-400/50 hover:border-amber-400 text-amber-300 font-bold px-6 py-3 bg-red-950/60 backdrop-blur-md"
                  onClick={() => play('click')}
                >
                  <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-amber-400" />
                    <span>{language === 'id' ? 'Unduh CV (履历)' : 'Download CV (履历)'}</span>
                  </a>
                </Button>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl border-amber-400/50 hover:border-amber-400 text-amber-300 font-bold"
                >
                  <Link href="#contact">
                    <span>{language === 'id' ? 'Jalin Hubungan (合作)' : 'Connect (合作)'}</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {/* Right: Golden Seal Medallion (4 Cols) */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="w-full max-w-[280px] rounded-3xl bg-red-900/60 border-2 border-amber-400/50 p-6 shadow-[0_15px_40px_rgba(0,0,0,0.5)] text-center space-y-4">
              <div className="w-24 h-24 mx-auto rounded-full p-1.5 bg-gradient-to-tr from-amber-300 via-yellow-400 to-amber-600 shadow-[0_0_25px_rgba(251,191,36,0.4)]">
                <div className="w-full h-full rounded-full overflow-hidden relative border-2 border-red-900">
                  <Image
                    src={profile?.profilePictureUrl || '/foto-profil.webp'}
                    alt={name}
                    fill
                    className="object-cover"
                    sizes="96px"
                    priority
                  />
                </div>
              </div>

              <div>
                <h3 className="font-bold text-white text-base">{name}</h3>
                <p className="text-xs text-amber-300 font-semibold">{role}</p>
              </div>

              <div className="pt-3 border-t border-amber-400/30 text-xs text-amber-200/80">
                <span className="font-bold text-amber-300">岁岁平安 · 万事如意</span>
                <p className="text-[10px] text-amber-200/60 mt-1">High Performance &amp; Golden Standard</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
