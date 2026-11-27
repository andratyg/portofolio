"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';

export const SwissResumeTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full text-[#0f1f38] space-y-12">
      {/* Coastal Daylight Section Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white border border-[#93c5fd] text-[#0f5ba8] text-xs font-bold tracking-widest uppercase shadow-2xs">
          {language === 'id' ? 'Rekam Jejak & Pengalaman' : 'Career Journey & Milestones'}
        </span>
        <h2 className="font-headline text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[#0f1f38]">
          {language === 'id' ? 'Garis Waktu Karir' : 'Career Timeline'}
        </h2>
        <p className="text-xs sm:text-sm text-[#3d5678]">
          {language === 'id'
            ? 'Tonggak pencapaian, peran profesional, dan kontribusi sistem nyata.'
            : 'Professional milestones, engineering roles, and impactful deliveries.'}
        </p>
      </div>

      {/* Coastal Card Stream */}
      <div className="max-w-4xl mx-auto space-y-4">
        {experiences.map((exp, idx) => {
          const title =
            language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
          const desc =
            language === 'id'
              ? (exp.descriptionId || exp.descriptionEn)
              : (exp.descriptionEn || exp.descriptionId);

          return (
            <div
              key={exp.id || idx}
              className="rounded-2xl bg-white border border-[#bfdbfe] p-6 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-5 items-start shadow-[0_10px_28px_-12px_rgba(15,91,168,0.1)] hover:border-[#0f5ba8]/50 transition-all"
            >
              {/* Year & Organization (4 Cols) */}
              <div className="md:col-span-4 space-y-1.5">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#e0f0fe] text-[#0f5ba8] text-xs sm:text-sm font-black tabular-nums">
                  {exp.year}
                </span>
                <div className="text-xs sm:text-sm font-bold text-[#d13252] pt-1">
                  {exp.company}
                </div>
              </div>

              {/* Title & Description (8 Cols) */}
              <div className="md:col-span-8 space-y-2">
                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#0f1f38]">
                  {title}
                </h3>
                <p className="text-xs sm:text-sm text-[#3d5678] leading-relaxed whitespace-pre-line">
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
