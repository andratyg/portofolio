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
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-white/15 shadow-xs text-xs font-bold text-blue-600 dark:text-blue-400">
          <Bell className="w-3.5 h-3.5" />
          <span>{language === 'id' ? 'Pusat Tonggak & Rekam Jejak' : 'Milestones & Notification Center'}</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
          {language === 'id' ? 'Jejak Perjalanan' : 'Journey Milestones'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-sans max-w-md mx-auto">
          {language === 'id'
            ? 'Kronik tonggak profesional dan evolusi rekayasa arsitektur sistem.'
            : 'Chronicle of professional milestones and architectural system evolution.'}
        </p>
      </div>

      {/* Linear VisionOS Notification Stream */}
      <div className="max-w-3xl mx-auto space-y-8 relative before:absolute before:inset-0 before:left-3.5 md:before:left-5 before:w-0.5 before:bg-gradient-to-b before:from-blue-500 before:via-sky-400 before:to-indigo-500 before:rounded-full">
        {experiences.map((exp, idx) => {
          const title = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
          const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);

          return (
            <div key={exp.id || idx} className="relative pl-9 md:pl-12 group">
              {/* VisionOS Squircle Node */}
              <div className="absolute left-3.5 md:left-5 -translate-x-1/2 top-3 w-4 h-4 rounded-xl bg-white dark:bg-slate-900 border-2 border-blue-500 shadow-[0_0_12px_rgba(37,99,235,0.4)] group-hover:scale-125 transition-all flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              </div>

              <div className="rounded-[2rem] bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/90 dark:border-white/15 p-6 sm:p-7 shadow-[0_15px_35px_rgba(0,122,255,0.08)] hover:shadow-[0_20px_45px_rgba(0,122,255,0.15)] hover:scale-[1.01] transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-3 border-b border-slate-200/60 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold text-xs font-mono">
                      {exp.year}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
                      {exp.company}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                    {language === 'id' ? 'TERVERIFIKASI' : 'AUTHENTICATED'}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mb-2">
                  {title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-line">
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
