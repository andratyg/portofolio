"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';

export const SwissResumeTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full text-foreground space-y-12">
      {/* Swiss Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs font-mono font-bold tracking-widest uppercase bg-foreground text-background px-3 py-1">
          CHRONOLOGICAL INDEX // 03
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-foreground">
          {language === 'id' ? 'Garis Waktu Karir' : 'Career Timeline'}
        </h2>
        <p className="text-xs font-mono text-foreground/60 uppercase">
          PROFESSIONAL MILESTONES &amp; ROLES
        </p>
      </div>

      {/* Central Architectural Spine */}
      <div className="relative max-w-4xl mx-auto">
        {/* Central Vertical Guide Line */}
        <div className="absolute top-0 bottom-0 left-6 md:left-1/2 md:-translate-x-1/2 w-px bg-foreground/25" />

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
                  <div className="p-6 border border-foreground/20 bg-card hover:border-foreground transition-all shadow-sm">
                    <div className="flex justify-between items-baseline mb-2">
                      <span className="text-xs font-mono font-bold tracking-widest uppercase text-foreground/50">
                        {exp.company}
                      </span>
                      <span className="text-sm font-mono font-black text-foreground">
                        {exp.year}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold uppercase tracking-tight text-foreground mb-2">
                      {title}
                    </h3>

                    <p className="text-sm text-foreground/80 leading-relaxed font-sans whitespace-pre-line">
                      {desc}
                    </p>
                  </div>
                </div>

                {/* Central Swiss Square Node */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-6 h-6 bg-background border-2 border-foreground flex items-center justify-center font-mono text-[9px] font-bold text-foreground z-20">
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
