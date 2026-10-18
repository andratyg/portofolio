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
          <span className="italic">Career Chronicle // Chapters</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#3b2b1b] dark:text-[#cdd6f4]">
          {language === 'id' ? 'Catatan Perjalanan' : 'Journey Chronicles'}
        </h2>
      </div>

      {/* Central Ribbon Spine */}
      <div className="relative max-w-4xl mx-auto">
        {/* Central Vertical Ribbon Line */}
        <div className="absolute top-0 bottom-0 left-6 md:left-1/2 md:-translate-x-1/2 w-1 bg-amber-800/30 dark:bg-amber-300/30 rounded-full" />

        <div className="space-y-12 relative z-10">
          {experiences.map((exp, idx) => {
            const isEven = idx % 2 === 0;
            const title = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
            const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);

            return (
              <div 
                key={exp.id || idx}
                className={`flex flex-col md:flex-row items-start ${isEven ? 'md:flex-row-reverse' : ''} gap-8`}
              >
                {/* Content Card (Half Width) */}
                <div className="w-full md:w-[calc(50%-2rem)] pl-14 md:pl-0">
                  <div className={`p-6 rounded-2xl bg-[#fffcf7] dark:bg-[#1e1e2e] border border-amber-900/20 dark:border-amber-200/15 shadow-sm hover:border-amber-800 transition-all ${isEven ? 'rotate-0.5' : '-rotate-0.5'} hover:rotate-0`}>
                    <div className="flex justify-between items-baseline mb-2 border-b border-amber-900/10 dark:border-amber-200/10 pb-2">
                      <span className="text-xs font-serif italic text-amber-800 dark:text-amber-300">
                        {exp.company}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 text-xs font-bold font-sans">
                        {exp.year}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#3b2b1b] dark:text-[#cdd6f4] mb-2 font-serif">
                      {title}
                    </h3>

                    <p className="text-sm text-[#5c4a38] dark:text-[#a6adc8] leading-relaxed whitespace-pre-line font-serif">
                      {desc}
                    </p>
                  </div>
                </div>

                {/* Central Bookmark Tag Node */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#fffcf7] dark:bg-[#181825] border-2 border-amber-800 dark:border-amber-400 flex items-center justify-center text-amber-800 dark:text-amber-300 font-sans text-xs font-bold shadow-md z-20">
                  {idx + 1}
                </div>

                {/* Spacer */}
                <div className="hidden md:block md:w-[calc(50%-2rem)]" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
