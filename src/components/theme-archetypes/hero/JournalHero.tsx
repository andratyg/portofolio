"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Download, Coffee, Sparkles, Bookmark, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { ThemeAvailabilityBadge } from '@/components/common/ThemeAvailabilityBadge';

export const JournalHero: React.FC<ThemeHeroVariantProps> = ({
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
    <div className="w-full font-serif text-[#4c3b2b] dark:text-[#f2e9e1]">
      {/* Journal Ribbon Header */}
      <div className="flex items-center justify-between pb-3 mb-6 border-b border-amber-900/15 dark:border-amber-200/15 text-xs italic">
        <div className="flex items-center gap-2">
          <Coffee className="w-4 h-4 text-amber-700 dark:text-amber-300" />
          <span>{language === 'id' ? 'Jurnal Studio Kriya · Catatan Pengembang' : 'Artisan Studio Journal · Developer Notes'}</span>
        </div>
        <div className="flex items-center gap-3">
          <span>Bogor Atelier</span>
          <span>·</span>
          <span>{localTime || 'WIB (GMT+7)'}</span>
        </div>
      </div>

      {/* Two-Page Open Notebook Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#fffcf7] dark:bg-[#1e1e2e] rounded-3xl p-6 sm:p-10 border border-amber-900/20 dark:border-amber-200/15 shadow-[0_12px_36px_rgba(90,60,40,0.08)] relative overflow-hidden">
        
        {/* Subtle Stitched Seam Center Line for Desktop */}
        <div className="hidden lg:block absolute top-0 bottom-0 left-1/2 w-0 border-r-2 border-dashed border-amber-900/20 dark:border-amber-200/20 pointer-events-none" />

        {/* Page 1 (Left - 7 Cols): Handwritten Bio & Narrative */}
        <div className="lg:col-span-7 space-y-6 lg:pr-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <ThemeAvailabilityBadge theme="catppuccin" language={language} />
            </div>

            <h1 className="font-display-hero font-bold tracking-tight text-[#3b2b1b] dark:text-[#cdd6f4]">
              {name}
            </h1>

            <div className="flex items-center gap-2 text-lg sm:text-xl italic text-amber-800 dark:text-amber-300 min-h-[32px]">
              <span className="font-mono text-amber-700/60 dark:text-amber-400/60 font-bold">~</span>
              <span>{displayText?.replace(/—/g, '/') || role}</span>
            </div>
          </div>

          <p className="text-base sm:text-lg leading-relaxed text-[#5c4a38] dark:text-[#a6adc8] font-normal">
            {headline || (language === 'id'
              ? 'Mencurahkan kehangatan seni dan ketelitian rekayasa dalam setiap baris kode, membangun ruang digital yang bermakna dan menyenangkan.'
              : 'Infusing artisan warmth and engineering rigor into every line of code, creating digital spaces that are meaningful and delightful.')}
          </p>

          {/* Buttons styled like craft tags */}
          <div className="flex flex-wrap gap-4 pt-2">
            <Button
              asChild
              className="rounded-xl bg-amber-800 hover:bg-amber-900 text-amber-50 font-medium px-6 py-2.5 shadow-md transition-all hover:-translate-y-0.5"
              onClick={() => play('click')}
            >
              <Link href="#portfolio" className="flex items-center gap-2">
                <span>{language === 'id' ? 'Buka Buku Sketsa' : 'Browse Sketchbook'}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>

            {cvUrl ? (
              <Button
                asChild
                variant="outline"
                className="rounded-xl border-amber-800/30 hover:border-amber-800 text-amber-900 dark:text-amber-200 font-medium px-5 py-2.5 bg-amber-50/50 dark:bg-amber-950/40"
                onClick={() => play('click')}
              >
                <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <span>{language === 'id' ? 'Ringkasan Resume' : 'Resume Brief'}</span>
                </a>
              </Button>
            ) : (
              <Button
                asChild
                variant="outline"
                className="rounded-xl border-amber-800/30 hover:border-amber-800 text-amber-900 dark:text-amber-200 font-medium"
              >
                <Link href="#contact">
                  <span>{language === 'id' ? 'Kirim Surat' : 'Send Letter'}</span>
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Page 2 (Right - 5 Cols): Tilted Polaroid Card with Washi Tape */}
        <div className="lg:col-span-5 flex justify-center lg:pl-6">
          <div className="relative rotate-1 hover:rotate-0 transition-transform duration-300 p-4 bg-white dark:bg-[#181825] rounded-xl shadow-[0_15px_30px_rgba(90,60,40,0.12)] border border-amber-900/10 max-w-[280px] w-full">
            
            {/* Top Washi Tape Strip */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-6 bg-amber-200/80 dark:bg-amber-400/40 backdrop-blur-xs -rotate-2 border-y border-amber-300/60 shadow-xs z-20 pointer-events-none" />

            {/* Vintage Postal Stamp in Corner */}
            <div className="absolute top-2 right-2 w-10 h-12 border-2 border-dashed border-amber-700/40 flex flex-col items-center justify-center text-[8px] font-sans font-bold text-amber-800/70 dark:text-amber-200/70 rotate-3 z-10 bg-amber-50/80 dark:bg-amber-900/40">
              <span>BOGOR</span>
              <span className="text-[10px]">26¢</span>
              <span>AIR MAIL</span>
            </div>

            {/* Polaroid Photo Frame */}
            <div className="w-full aspect-square rounded-md overflow-hidden bg-amber-100 dark:bg-slate-800 relative mb-3">
              <Image
                src={profile?.profilePictureUrl || '/foto-profil.webp'}
                alt={name}
                fill
                className="object-cover"
                sizes="280px"
                priority
              />
            </div>

            {/* Polaroid Handwritten Caption */}
            <div className="text-center space-y-1 font-serif italic text-xs text-[#5c4a38] dark:text-[#bac2de]">
              <div className="font-bold not-italic">{name}</div>
              <div className="text-[11px] text-amber-800/70 dark:text-amber-300/70">
                {language === 'id' ? '“Kriya digital dengan kehangatan & kode”' : '“Handcrafted with warmth & code”'}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
