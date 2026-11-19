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
          {language === 'id' ? 'REKAM JEJAK KARIR' : 'CHRONOLOGICAL CAREER INDEX'}
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-foreground">
          {language === 'id' ? 'Garis Waktu Karir' : 'Career Timeline'}
        </h2>
        <p className="text-xs font-mono text-foreground/60 uppercase">
          {language === 'id' ? 'TONGGAK PENCAPAIAN & PERAN PROFESIONAL' : 'PROFESSIONAL MILESTONES & ROLES'}
        </p>
      </div>

      {/* Editorial Chronological Stream */}
      <div className="max-w-3xl mx-auto divide-y divide-foreground/15 border-y border-foreground/20">
        {experiences.map((exp, idx) => {
          const title = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
          const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);

          return (
            <div 
              key={exp.id || idx}
              className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-baseline hover:bg-foreground/[0.02] transition-colors px-4"
            >
              {/* Year & Company (4 Cols) */}
              <div className="md:col-span-4 space-y-1">
                <span className="font-mono text-xl sm:text-2xl font-black text-foreground block">
                  {exp.year}
                </span>
                <span className="text-xs font-mono font-bold tracking-wider uppercase text-foreground/60 block">
                  {exp.company}
                </span>
              </div>

              {/* Title & Description (8 Cols) */}
              <div className="md:col-span-8 space-y-2">
                <h3 className="text-lg font-bold uppercase tracking-tight text-foreground font-sans">
                  {title}
                </h3>
                <p className="text-sm text-foreground/80 leading-relaxed font-sans whitespace-pre-line">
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
