"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';
import { Waves, Sun } from 'lucide-react';

export const CoastalTideTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full text-slate-800 dark:text-slate-100 space-y-12">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-500/10 border border-orange-400/30 text-xs font-bold text-orange-600 dark:text-orange-400">
          <Waves className="w-3.5 h-3.5" />
          <span>{language === 'id' ? 'PELACAK GARIS PASANG // GELOMBANG PASIFIK' : 'TIDE-LINE TRACKER // PACIFIC SWELLS'}</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
          {language === 'id' ? 'Arus Pengalaman' : 'Career Tide-Line'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans max-w-md mx-auto">
          {language === 'id'
            ? 'Catatan kronologis pasang surut pengalaman dan tonggak pelayaran arsitektur perangkat lunak.'
            : 'Chronological tidal record of engineering experiences and architectural milestones.'}
        </p>
      </div>

      {/* Central Tide Spine */}
      <div className="relative max-w-4xl mx-auto">
        {/* Ocean Current Center Line */}
        <div className="absolute top-0 bottom-0 left-6 md:left-1/2 md:-translate-x-1/2 w-1 bg-gradient-to-b from-orange-400 via-rose-400 to-amber-500 rounded-full shadow-[0_0_12px_rgba(249,115,22,0.3)]" />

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
                  <div className="p-6 rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-orange-200 dark:border-slate-800 shadow-sm hover:border-orange-400 hover:shadow-md hover:shadow-orange-500/10 transition-all">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-orange-600 dark:text-orange-400">
                        {exp.company}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-orange-500/10 text-orange-700 dark:text-orange-300 font-bold text-xs">
                        {exp.year}
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">
                      {title}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-line">
                      {desc}
                    </p>
                  </div>
                </div>

                {/* Central Beach Pebble Node */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 border-2 border-white shadow-md flex items-center justify-center text-white text-xs font-bold z-20">
                  ~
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
