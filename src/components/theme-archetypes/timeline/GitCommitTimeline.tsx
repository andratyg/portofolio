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

      {/* Linear Engineering Milestones Stream */}
      <div className="max-w-3xl mx-auto space-y-8 relative before:absolute before:inset-0 before:left-3.5 md:before:left-5 before:w-0.5 before:bg-slate-800">
        {experiences.map((exp, idx) => {
          const title = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
          const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);

          return (
            <div key={exp.id || idx} className="relative pl-9 md:pl-12 group">
              {/* Git Release Node */}
              <div className="absolute left-3.5 md:left-5 -translate-x-1/2 top-2.5 w-3.5 h-3.5 rounded-full bg-slate-950 border-2 border-primary group-hover:border-sky-400 group-hover:scale-125 transition-all shadow-[0_0_10px_rgba(59,130,246,0.6)]" />

              <div className="terminal-card p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-950/80 hover:border-slate-700 transition-all">
                {/* Year Badge & Status */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-3 border-b border-slate-800/80 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sky-400 px-2.5 py-0.5 rounded-md bg-sky-950/60 border border-sky-500/30 text-xs">
                      {exp.year}
                    </span>
                    <span className="text-slate-400 font-medium">
                      {exp.company}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400 font-medium bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    {language === 'id' ? 'TERVERIFIKASI' : 'VERIFIED'}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-primary transition-colors">
                  {title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-line font-normal mt-2">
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
