"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';
import { Moon, Star } from 'lucide-react';

export const PalaceCrescentTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full text-amber-50 space-y-12 font-serif">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-yellow-500/15 border border-yellow-400/40 text-xs font-semibold text-yellow-300">
          <span>۞</span>
          <span className="tracking-widest uppercase">
            {language === 'id' ? 'MASIRAH AL-HAYAH // ALUR KARIR' : 'PATH OF LIFE // CAREER ORBIT'}
          </span>
          <span>۞</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
          {language === 'id' ? 'Alur Jejak Pengalaman' : 'Crescent Orbit Path'}
        </h2>
        <p className="text-xs sm:text-sm text-emerald-100/80 font-serif max-w-md mx-auto">
          {language === 'id'
            ? 'Napak tilas pengabdian keilmuan dan evolusi karya arsitektur sistem.'
            : 'Chronicle of honorable engineering deeds and architectural system trajectory.'}
        </p>
      </div>

      {/* Central Golden Spine */}
      <div className="relative max-w-4xl mx-auto">
        {/* Golden Thread Center Line */}
        <div className="absolute top-0 bottom-0 left-6 md:left-1/2 md:-translate-x-1/2 w-1 bg-gradient-to-b from-yellow-500 via-amber-400 to-yellow-600 rounded-full shadow-[0_0_15px_rgba(234,179,8,0.4)]" />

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
                  <div className="p-6 rounded-2xl bg-emerald-950/80 border-2 border-yellow-500/35 hover:border-yellow-400 shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all relative group">
                    <span className="absolute top-2 right-2 text-xs text-yellow-400/40 group-hover:text-yellow-300">
                      ۞
                    </span>

                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-yellow-400">
                        {exp.company}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-300 font-bold text-xs font-sans">
                        {exp.year}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2">
                      {title}
                    </h3>

                    <p className="text-sm text-emerald-100/90 leading-relaxed font-sans whitespace-pre-line">
                      {desc}
                    </p>
                  </div>
                </div>

                {/* Central 8-Pointed Star Node */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-emerald-950 border-2 border-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.5)] flex items-center justify-center text-yellow-400 font-bold text-sm z-20">
                  ۞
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
