"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { Coffee, Bookmark, Feather } from 'lucide-react';

export const JournalScrapbookBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';

  return (
    <div className="w-full font-serif text-[#4c3b2b] dark:text-[#f2e9e1] space-y-8">
      {/* Scrapbook Section Header */}
      <div className="flex items-center justify-between pb-3 border-b border-amber-900/15 dark:border-amber-200/15">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-xs text-amber-900 dark:text-amber-200">
          <Feather className="w-3.5 h-3.5 text-amber-700" />
          <span className="italic">
            {language === 'id' ? 'Catatan Studio & Filosofi Berkarya' : 'Studio Notes & Craft Philosophy'}
          </span>
        </div>
        <div className="text-xs italic text-amber-800/60 dark:text-amber-300/60">
          {language === 'id' ? 'Atelier Bogor · Catatan Pribadi' : 'Bogor Atelier · Personal Notes'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Tilted Polaroid with Washi Tape (5 Cols) */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative rotate-1 hover:rotate-0 transition-transform duration-300 p-4 bg-[#fffcf7] dark:bg-[#1e1e2e] rounded-2xl shadow-[0_15px_35px_rgba(90,60,40,0.1)] border border-amber-900/15 max-w-sm w-full">
            {/* Top Washi Tape */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-6 bg-amber-200/80 dark:bg-amber-400/30 backdrop-blur-xs -rotate-1 border-y border-amber-300/60 shadow-xs pointer-events-none" />

            <div className="relative aspect-[4/5] w-full rounded-xl overflow-hidden bg-amber-50 shadow-inner">
              <Image
                src={profileImage}
                alt={name}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 90vw, 420px"
              />
            </div>

            <div className="mt-3 text-center space-y-0.5">
              <div className="font-bold text-base text-[#3b2b1b] dark:text-[#cdd6f4]">{name}</div>
              <div className="text-xs text-amber-800/80 dark:text-amber-300/80 italic">{role}</div>
            </div>
          </div>
        </div>

        {/* Right: Diary Pages & Stitched Bento Cards (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-[#fffcf7] dark:bg-[#1e1e2e] border border-amber-900/20 dark:border-amber-200/15 shadow-sm space-y-3">
            <h3 className="text-2xl font-bold tracking-tight text-[#3b2b1b] dark:text-[#cdd6f4]">
              {language === 'id' 
                ? (profile.greetingHeadlineId || `Halo, Saya ${name}`)
                : (profile.greetingHeadlineEn || profile.greetingHeadlineId || `Hello, I'm ${name}`)}
            </h3>
            <p className="text-base text-[#5c4a38] dark:text-[#a6adc8] leading-relaxed whitespace-pre-line font-serif">
              {aboutText}
            </p>
          </div>

          {/* 4 Stitched Cells */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id || idx}
                  className={`p-4 rounded-xl bg-[#fffcf7] dark:bg-[#181825] border border-amber-900/20 dark:border-amber-200/15 shadow-xs hover:border-amber-800 transition-all ${idx % 2 === 0 ? '-rotate-0.5' : 'rotate-0.5'} hover:rotate-0`}
                >
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <Icon className="w-4 h-4 text-amber-700 dark:text-amber-300" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-800/70 dark:text-amber-200/70">
                      {stat.label}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#3b2b1b] dark:text-[#cdd6f4]">
                    {stat.val}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
