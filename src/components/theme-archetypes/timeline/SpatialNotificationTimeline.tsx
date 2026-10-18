"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';
import { Sparkles, Bell } from 'lucide-react';

export const SpatialNotificationTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full text-slate-800 space-y-12">
      {/* Header Pill */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur-xl border border-white/80 shadow-xs text-xs font-bold text-blue-600">
          <Bell className="w-3.5 h-3.5" />
          <span>SPATIAL NOTIFICATION CENTER // MILESTONES</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900">
          {language === 'id' ? 'Jejak Perjalanan' : 'Journey Milestones'}
        </h2>
      </div>

      {/* Central Spatial Spine */}
      <div className="relative max-w-4xl mx-auto">
        {/* Soft Glowing Blue Center Line */}
        <div className="absolute top-0 bottom-0 left-6 md:left-1/2 md:-translate-x-1/2 w-1 bg-gradient-to-b from-blue-400 via-sky-300 to-blue-500 rounded-full shadow-[0_0_12px_rgba(59,130,246,0.3)]" />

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
                  <div className="rounded-[2rem] bg-white/75 backdrop-blur-2xl border border-white/90 p-6 shadow-[0_15px_35px_rgba(0,122,255,0.08)] hover:shadow-[0_20px_45px_rgba(0,122,255,0.15)] hover:scale-[1.02] transition-all group">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-blue-600">
                        {exp.company}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 font-bold text-[11px]">
                        {exp.year}
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-slate-900 mb-2">
                      {title}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed font-sans whitespace-pre-line">
                      {desc}
                    </p>
                  </div>
                </div>

                {/* Central Squircle Node */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-2xl bg-white border-2 border-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.35)] flex items-center justify-center text-blue-600 z-20">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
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
