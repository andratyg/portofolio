"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Download, Sparkles, Moon, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ThemeAvailabilityBadge } from '@/components/common/ThemeAvailabilityBadge';

export const PalaceHero: React.FC<ThemeHeroVariantProps> = ({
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
    <div className="w-full text-amber-50">
      {/* Palace Court Top Ribbon */}
      <div className="flex items-center justify-between pb-3 mb-6 border-b border-yellow-500/30 text-xs font-serif text-yellow-300">
        <div className="flex items-center gap-2">
          <Moon className="w-4 h-4 text-yellow-400 fill-yellow-400/40" />
          <span className="tracking-widest uppercase">
            {language === 'id' ? 'DIWAN AL-HIKMAH // MAJLIS KARYA' : 'DIWAN OF WISDOM // ROYAL SUITE'}
          </span>
        </div>
        <div className="flex items-center gap-3 text-yellow-200/70">
          <span>{language === 'id' ? 'Suaka Bogor' : 'Bogor Sanctuary'}</span>
          <span>·</span>
          <span>{localTime || 'WIB (GMT+7)'}</span>
        </div>
      </div>

      {/* Ornate Mihrab Arch Framing Container */}
      <div className="relative rounded-[2.5rem] bg-gradient-to-b from-emerald-950/90 via-emerald-900/80 to-slate-950/95 p-8 sm:p-12 border-2 border-yellow-500/40 shadow-[0_20px_60px_rgba(6,78,59,0.4),0_0_30px_rgba(234,179,8,0.15)] overflow-hidden">
        
        {/* Ornate Arch Silhouette Background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(234,179,8,0.12)_0%,_transparent_70%)] pointer-events-none" />

        {/* Twin Swaying Royal Brass Lanterns */}
        <div className="absolute top-2 left-6 z-20 pointer-events-none hidden sm:block">
          <div className="lantern-sway flex flex-col items-center">
            <div className="w-0.5 h-10 bg-yellow-500/60" />
            <div className="w-6 h-8 rounded-[40%_40%_35%_35%] bg-gradient-to-b from-amber-400 via-amber-500 to-yellow-600 shadow-[0_0_14px_rgba(234,179,8,0.7)] border border-amber-300/60 relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-3 h-1.5 bg-amber-700 rounded-t-sm" />
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1 w-3 h-1 bg-amber-700 rounded-b-sm" />
            </div>
          </div>
        </div>
        <div className="absolute top-2 right-6 z-20 pointer-events-none hidden sm:block">
          <div className="lantern-sway flex flex-col items-center [animation-delay:1.2s]">
            <div className="w-0.5 h-10 bg-yellow-500/60" />
            <div className="w-6 h-8 rounded-[40%_40%_35%_35%] bg-gradient-to-b from-amber-400 via-amber-500 to-yellow-600 shadow-[0_0_14px_rgba(234,179,8,0.7)] border border-amber-300/60 relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-3 h-1.5 bg-amber-700 rounded-t-sm" />
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1 w-3 h-1 bg-amber-700 rounded-b-sm" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left: Bio & Islamic Geometry Details (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <ThemeAvailabilityBadge theme="ramadan" language={language} />
              </div>

              <h1 className="font-display-hero text-white leading-tight font-serif">
                {name}
              </h1>

              <div className="flex items-center gap-2 text-xl sm:text-2xl font-bold text-yellow-400 min-h-[36px]">
                <span className="text-yellow-500/60">۞</span>
                <span>{displayText?.replace(/—/g, '/') || role}</span>
              </div>
            </div>

            <p className="text-base sm:text-lg text-emerald-100/90 max-w-xl leading-relaxed font-sans">
              {headline || (language === 'id'
                ? 'Menghadirkan keindahan rancang bangun digital yang amanah, presisi tinggi, dan bermanfaat luas bagi peradaban teknologi modern.'
                : 'Architecting honorable digital solutions with utmost precision, enduring performance, and benevolent craft for modern technology.')}
            </p>

            {/* Gilded Royal Buttons */}
            <div className="flex flex-wrap gap-4 pt-2">
              <Button
                asChild
                className="rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-emerald-950 font-bold px-7 py-3 shadow-[0_10px_25px_rgba(234,179,8,0.35)] transition-all hover:scale-105 active:scale-95"
                onClick={() => play('click')}
              >
                <Link href="#portfolio" className="flex items-center gap-2">
                  <span>{language === 'id' ? 'Jelajahi Karya ۞' : 'Explore Portfolio ۞'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>

              {cvUrl ? (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl border-yellow-400/50 hover:border-yellow-400 text-yellow-300 font-bold px-6 py-3 bg-emerald-950/60 backdrop-blur-md"
                  onClick={() => play('click')}
                >
                  <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-yellow-400" />
                    <span>{language === 'id' ? 'Piagam CV' : 'Download CV Charter'}</span>
                  </a>
                </Button>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl border-yellow-400/50 hover:border-yellow-400 text-yellow-300 font-bold"
                >
                  <Link href="#contact">
                    <span>{language === 'id' ? 'Silaturahmi' : 'Connect / Majlis'}</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {/* Right: Mihrab Medallion Card (4 Cols) */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="w-full max-w-[280px] rounded-3xl bg-emerald-900/60 border-2 border-yellow-500/40 p-6 shadow-[0_15px_40px_rgba(0,0,0,0.5)] text-center space-y-4 relative">
              <div className="w-24 h-24 mx-auto rounded-2xl p-1 bg-gradient-to-br from-yellow-400 via-amber-500 to-yellow-600 shadow-[0_0_20px_rgba(234,179,8,0.3)]">
                <div className="w-full h-full rounded-2xl overflow-hidden relative">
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
                <h3 className="font-bold text-white text-base font-serif">{name}</h3>
                <p className="text-xs text-yellow-400 font-semibold">{role}</p>
              </div>

              <div className="pt-3 border-t border-yellow-500/30 text-xs text-yellow-200/80 italic font-serif">
                {language === 'id'
                  ? '“Sebaik-baik manusia adalah yang paling bermanfaat bagi sesamanya.”'
                  : '“The best of people are those that bring the most benefit to others.”'}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
