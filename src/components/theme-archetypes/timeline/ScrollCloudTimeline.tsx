"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';

export const ScrollCloudTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  const auspiciousChars = ['福', '祿', '壽', '禧', '吉', '祥'];

  return (
    <div className="w-full text-amber-100 space-y-12">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-950 border border-amber-400/40 text-xs font-bold text-amber-300">
          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
          <span className="tracking-widest">
            {language === 'id' ? '祥云卷轴 // JEJAK AWAN KEBERUNTUNGAN' : '祥云卷轴 // AUSPICIOUS CLOUD MILESTONES'}
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
          {language === 'id' ? 'Alur Jejak Keberuntungan' : 'Auspicious Cloud Path'}
        </h2>
        <p className="text-sm text-amber-200/80 leading-relaxed font-sans">
          {language === 'id'
            ? 'Gulungan perjalanan karir penuh dedikasi dan tonggak pencapaian arsitektur teknologi.'
            : 'Auspicious chronicle of engineering milestones and career accomplishments.'}
        </p>
      </div>

      {/* Central Red Cloud Spine */}
      <div className="relative max-w-4xl mx-auto">
        {/* Vermillion Red Thread Center Line */}
        <div className="absolute top-0 bottom-0 left-6 md:left-1/2 md:-translate-x-1/2 w-1 bg-gradient-to-b from-red-600 via-amber-400 to-red-600 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.5)]" />

        <div className="space-y-12 relative z-10">
          {experiences.map((exp, idx) => {
            const isEven = idx % 2 === 0;
            const char = auspiciousChars[idx % auspiciousChars.length];
            const title = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
            const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);

            return (
              <div 
                key={exp.id || idx}
                className={`flex flex-col md:flex-row items-start ${isEven ? 'md:flex-row-reverse' : ''} gap-8`}
              >
                {/* Content Card (Half Width) */}
                <div className="w-full md:w-[calc(50%-2rem)] pl-14 md:pl-0">
                  <div className="p-6 rounded-2xl bg-red-950/80 border-2 border-amber-400/35 hover:border-amber-400 shadow-[0_10px_30px_rgba(153,27,27,0.4)] transition-all relative group">
                    <span className="absolute top-2 right-2 text-xs font-serif px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                      {char}
                    </span>

                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-amber-300">
                        {exp.company}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-red-900 border border-amber-400/40 text-amber-300 font-bold text-xs">
                        {exp.year}
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-white mb-2">
                      {title}
                    </h3>

                    <p className="text-sm text-amber-100/90 leading-relaxed font-sans whitespace-pre-line">
                      {desc}
                    </p>
                  </div>
                </div>

                {/* Central Lantern Node */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-red-900 border-2 border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.5)] flex items-center justify-center text-amber-300 font-bold text-sm z-20">
                  {char}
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
