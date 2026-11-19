"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';
import { Bookmark, Coffee } from 'lucide-react';

export const JournalRibbonTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full font-serif text-[#4c3b2b] dark:text-[#f2e9e1] space-y-12">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-xs text-amber-900 dark:text-amber-200">
          <Bookmark className="w-3.5 h-3.5 text-amber-700" />
          <span className="italic">
            {language === 'id' ? 'Kronik Karir & Babak Perjalanan' : 'Career Chronicle & Life Chapters'}
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#3b2b1b] dark:text-[#cdd6f4]">
          {language === 'id' ? 'Catatan Perjalanan' : 'Journey Chronicles'}
        </h2>
        <p className="text-xs sm:text-sm text-[#5c4a38] dark:text-[#a6adc8] font-serif max-w-md mx-auto italic">
          {language === 'id'
            ? 'Lembaran perjalanan karir dan pencapaian yang tertulis dalam kriya rekayasa.'
            : 'Chronicle of career journeys and milestones scripted through craftsmanship.'}
        </p>
      </div>

      {/* Linear Journal Stream */}
      <div className="max-w-3xl mx-auto space-y-8 relative before:absolute before:inset-0 before:left-3.5 md:before:left-5 before:w-0.5 before:bg-amber-900/20 dark:before:bg-amber-200/20">
        {experiences.map((exp, idx) => {
          const title = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
          const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);

          return (
            <div key={exp.id || idx} className="relative pl-9 md:pl-12 group">
              {/* Bookmark Node */}
              <div className="absolute left-3.5 md:left-5 -translate-x-1/2 top-2.5 w-3.5 h-3.5 rounded-full bg-[#fffcf7] dark:bg-[#181825] border-2 border-amber-800 dark:border-amber-400 group-hover:scale-125 transition-all shadow-xs" />

              <div className="p-6 rounded-2xl bg-[#fffcf7] dark:bg-[#1e1e2e] border border-amber-900/20 dark:border-amber-200/15 shadow-xs hover:border-amber-800 transition-all">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 mb-3 border-b border-amber-900/10 dark:border-amber-200/10 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-sans font-bold text-amber-900 dark:text-amber-200 px-2.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/40 text-xs">
                      {exp.year}
                    </span>
                    <span className="text-amber-800/80 dark:text-amber-300/80 font-serif italic text-sm">
                      {exp.company}
                    </span>
                  </div>
                  <span className="text-[11px] font-sans text-amber-800/60 dark:text-amber-300/60 uppercase tracking-widest">
                    {language === 'id' ? 'TERVERIFIKASI' : 'VERIFIED'}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#3b2b1b] dark:text-[#cdd6f4] font-serif">
                  {title}
                </h3>

                <p className="text-sm text-[#5c4a38] dark:text-[#a6adc8] leading-relaxed font-serif whitespace-pre-line mt-2">
                  {desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
