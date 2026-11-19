"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';
import { Snowflake, Bell } from 'lucide-react';

export const CabinSnowyTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full text-slate-100 space-y-12">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900 border border-cyan-400/30 text-xs font-bold text-cyan-300">
          <Snowflake className="w-3.5 h-3.5" />
          <span>
            {language === 'id'
              ? 'JEJAK PINUS SALJU // PERJALANAN MUSIM DINGIN'
              : 'SNOWY PINE TRAIL // WINTER JOURNEY'}
          </span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
          {language === 'id' ? 'Jejak Langkah Salju' : 'Snowy Pine Trail'}
        </h2>
        <p className="text-sm text-slate-300/80 leading-relaxed font-sans">
          {language === 'id'
            ? 'Rekam jejak dedikasi rekayasa perangkat lunak dan pencapaian teknologi di tengah kehangatan perapian.'
            : 'A chronicle of dedicated engineering craftsmanship and technological milestones by the fireside.'}
        </p>
      </div>

      {/* Central Snow Trail Spine */}
      <div className="relative max-w-4xl mx-auto">
        {/* Ice Frost Center Line */}
        <div className="absolute top-0 bottom-0 left-6 md:left-1/2 md:-translate-x-1/2 w-1 bg-gradient-to-b from-cyan-400 via-rose-500 to-cyan-400 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.4)]" />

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
                  <div className="p-6 rounded-2xl bg-slate-900/80 border border-cyan-400/30 hover:border-cyan-300 shadow-[0_10px_30px_rgba(0,0,0,0.6)] transition-all relative group">
                    <Snowflake className="absolute top-2.5 right-2.5 w-3.5 h-3.5 text-cyan-400/30 group-hover:text-cyan-200 group-hover:rotate-45 transition-all" />

                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-cyan-300">
                        {exp.company}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-400/40 text-cyan-200 font-bold text-xs">
                        {exp.year}
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-white mb-2">
                      {title}
                    </h3>

                    <p className="text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-line">
                      {desc}
                    </p>
                  </div>
                </div>

                {/* Central Snowflake Node with Slow Spin */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-slate-900 border-2 border-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.5)] flex items-center justify-center text-cyan-200 z-20">
                  <Snowflake className="w-4 h-4 text-cyan-200 animate-spin-slow" />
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
