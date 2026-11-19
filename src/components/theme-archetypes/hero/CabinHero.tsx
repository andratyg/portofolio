"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Download, Snowflake, Flame, Gift, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ThemeAvailabilityBadge } from '@/components/common/ThemeAvailabilityBadge';

export const CabinHero: React.FC<ThemeHeroVariantProps> = ({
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
    <div className="w-full text-slate-100">
      {/* Winter Cabin Top Ribbon */}
      <div className="flex items-center justify-between pb-3 mb-6 border-b border-emerald-500/20 text-xs font-semibold text-emerald-300">
        <div className="flex items-center gap-2">
          <Snowflake className="w-4 h-4 text-cyan-300 animate-spin-slow" />
          <span>
            {language === 'id' ? 'PONDOK PINUS MUSIM DINGIN // ARSIP PERAPIAN' : 'WINTER PINE CABIN // HEARTH ARCHIVE'}
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-400">
          <span className="flex items-center gap-1 text-amber-400">
            <Flame className="w-3.5 h-3.5 fill-amber-400" /> {language === 'id' ? 'Perapian Bogor' : 'Fireside Bogor'}
          </span>
          <span>·</span>
          <span>{localTime || 'WIB (GMT+7)'}</span>
        </div>
      </div>

      {/* 4-Pane Cross-Mullion Frosted Window Frame */}
      <div className="relative rounded-[2.5rem] bg-gradient-to-br from-slate-950/95 via-emerald-950/80 to-slate-900/90 p-8 sm:p-12 border-2 border-cyan-400/30 shadow-[0_20px_60px_rgba(6,78,59,0.3),0_0_40px_rgba(6,182,212,0.15)] overflow-hidden">
        
        {/* Warm Hearth Ambient Glow Behind the Window */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_50%,rgba(245,158,11,0.08)_0%,transparent_60%)] pointer-events-none" />

        {/* Frosted Mullion Crosshairs Accent (Desktop) */}
        <div className="hidden lg:block absolute inset-0 pointer-events-none">
          <div className="absolute top-0 bottom-0 left-1/2 w-px bg-cyan-300/15" />
          <div className="absolute left-0 right-0 top-1/2 h-px bg-cyan-300/15" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left: Bio & Holiday Narrative (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <ThemeAvailabilityBadge theme="natal" language={language} />
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display-hero font-black tracking-tight text-white leading-tight">
                {name}
              </h1>

              <div className="flex items-center gap-2.5 text-xl sm:text-2xl font-bold text-rose-400 min-h-[36px]">
                <Snowflake className="w-5 h-5 text-cyan-300 animate-spin-slow shrink-0" />
                <span>{displayText?.replace(/—/g, '/') || role}</span>
              </div>
            </div>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              {headline || (language === 'id'
                ? 'Menghangatkan suasana dengan kode yang andal, antarmuka yang penuh keajaiban visual, dan performa mulus sehalus salju musim dingin.'
                : 'Bringing fireside warmth with reliable software engineering, magical visual crafts, and snow-smooth modern performance.')}
            </p>

            {/* Cranberry & Pine Buttons */}
            <div className="flex flex-wrap gap-4 pt-2">
              <Button
                asChild
                className="rounded-2xl bg-gradient-to-r from-rose-600 via-rose-700 to-rose-800 hover:from-rose-500 hover:to-rose-700 text-white font-bold px-7 py-3 shadow-[0_10px_25px_rgba(225,29,72,0.35)] transition-all hover:scale-105 active:scale-95 border border-rose-400/30"
                onClick={() => play('click')}
              >
                <Link href="#portfolio" className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-rose-200" />
                  <span>{language === 'id' ? 'Lihat Portofolio Proyek' : 'Explore Featured Projects'}</span>
                  <ArrowRight className="w-4 h-4 text-rose-200" />
                </Link>
              </Button>

              {cvUrl ? (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-2xl border-cyan-400/40 hover:border-cyan-300 text-cyan-200 font-bold px-6 py-3 bg-slate-900/60 backdrop-blur-md hover:bg-cyan-950/40 transition-all hover:scale-105 active:scale-95"
                  onClick={() => play('click')}
                >
                  <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-cyan-300" />
                    <span>{language === 'id' ? 'Unduh CV / Resume' : 'Download CV / Resume'}</span>
                  </a>
                </Button>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-2xl border-cyan-400/40 hover:border-cyan-300 text-cyan-200 font-bold px-6 py-3 bg-slate-900/60 backdrop-blur-md hover:bg-cyan-950/40 transition-all hover:scale-105 active:scale-95"
                >
                  <Link href="#contact" className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span>{language === 'id' ? 'Hubungi Saya' : 'Get in Touch'}</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {/* Right: Frost Window Card (4 Cols) with Gentle Ambient Float */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="w-full max-w-[290px] rounded-3xl bg-slate-900/75 border-2 border-cyan-400/35 p-6 shadow-[0_15px_40px_rgba(0,0,0,0.6),0_0_25px_rgba(6,182,212,0.15)] text-center space-y-4 relative overflow-hidden backdrop-blur-md animate-ornament-sway hover:border-cyan-300 transition-colors">
              <div className="w-24 h-24 mx-auto rounded-full p-1 bg-gradient-to-br from-cyan-400 via-rose-500 to-amber-400 shadow-[0_0_20px_rgba(6,182,212,0.35)]">
                <div className="w-full h-full rounded-full overflow-hidden relative">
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
                <h3 className="font-bold text-white text-base tracking-wide">{name}</h3>
                <p className="text-xs text-cyan-300 font-semibold mt-0.5">{role}</p>
              </div>

              <div className="pt-3 border-t border-cyan-400/20 text-xs text-slate-300 flex items-center justify-between px-2">
                <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'id' ? 'Karya Berdedikasi' : 'Dedicated Craft'}</span>
                </span>
                <span className="text-[11px] text-cyan-300/80 font-mono">Bogor, ID</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
