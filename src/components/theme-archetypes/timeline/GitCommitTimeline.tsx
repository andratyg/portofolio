"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';
import { Briefcase, Calendar, Building2, Sparkles } from 'lucide-react';

export const GitCommitTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full font-sans text-slate-200 space-y-12">
      {/* Header Status */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-primary/30 text-xs text-primary shadow-[0_0_15px_rgba(59,130,246,0.15)]">
          <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-semibold">
            {language === 'id' ? 'Perjalanan Karir & Pendidikan' : 'Career & Education Journey'}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-sans">
          {language === 'id' ? 'Pengalaman & Jejak Langkah' : 'Experience & Milestones'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
          {language === 'id'
            ? 'Rekam jejak pembelajaran di SMK Wikrama Bogor, pengalaman proyek praktis, dan komitmen profesional.'
            : 'Track record of education, practical project deliveries, and professional commitments.'}
        </p>
      </div>

      {/* Central Timeline Spine */}
      <div className="relative max-w-4xl mx-auto">
        {/* Central Vertical Trunk Line */}
        <div className="absolute top-0 bottom-0 left-6 md:left-1/2 md:-translate-x-1/2 w-0.5 bg-gradient-to-b from-primary via-emerald-400 to-purple-500 shadow-[0_0_10px_rgba(59,130,246,0.4)]" />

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
                  <div className="p-5 sm:p-6 rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-primary/70 shadow-[0_0_20px_rgba(0,0,0,0.8)] hover:shadow-[0_0_25px_rgba(59,130,246,0.15)] transition-all group">
                    {/* Top Date & Status Bar */}
                    <div className="flex items-center justify-between text-xs pb-2 mb-3 border-b border-slate-800 text-slate-400">
                      <span className="flex items-center gap-1.5 text-sky-400 font-semibold">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{exp.year}</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-emerald-400 font-medium text-[11px]">
                        {language === 'id' ? 'Terverifikasi' : 'Verified'}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-primary transition-colors">
                      {title}
                    </h3>

                    <div className="text-xs sm:text-sm text-sky-300 font-medium mt-1 mb-3 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>{exp.company}</span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-line font-normal">
                      {desc}
                    </p>
                  </div>
                </div>

                {/* Central Step Node Icon */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-slate-950 border-2 border-primary flex items-center justify-center text-primary shadow-[0_0_15px_rgba(59,130,246,0.6)] z-20">
                  <span className="text-xs font-bold text-white">{idx + 1}</span>
                </div>

                {/* Empty Spacer on other side for desktop zig-zag */}
                <div className="hidden md:block md:w-[calc(50%-2rem)]" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
