"use client";

import React from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion } from 'framer-motion';
import { SkillIcon } from './SkillIcon';

export const SpatialSquircleVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  language = 'id',
  onHoverSkill,
}) => {
  return (
    <div className="w-full text-slate-800 dark:text-slate-100 space-y-6">
      {/* VisionOS Spatial Sub-header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-white/15 text-xs font-mono shadow-xs">
        <span className="font-bold text-blue-600 dark:text-blue-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
          <span className="tracking-wide">{language === 'id' ? 'EKOSISTEM APLIKASI SPASIAL' : 'SPATIAL APP ECOSYSTEM'}</span>
          <span className="text-[10.5px] px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-300 font-black">
            {skills.length} {language === 'id' ? 'Aplikasi' : 'Apps'}
          </span>
        </span>
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-semibold text-[11px]">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          <span>VisionOS Spatial Engine</span>
        </div>
      </div>

      {/* 4-Column Spatial App Squircle Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {skills.map((tech, idx) => (
          <motion.div
            key={tech.id || idx}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.04 }}
            whileHover={{ y: -5, scale: 1.02 }}
            onMouseEnter={onHoverSkill}
            className="p-6 sm:p-7 rounded-[2rem] bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-2 border-white/95 dark:border-white/20 shadow-[0_16px_40px_-10px_rgba(0,122,255,0.12),inset_0_1.5px_1px_rgba(255,255,255,1)] hover:shadow-[0_24px_50px_-8px_rgba(0,122,255,0.25)] hover:border-blue-400/80 transition-all flex flex-col items-center text-center justify-between group cursor-default min-h-[210px] relative"
          >
            {/* VisionOS App Icon Squircle */}
            <div className="w-16 h-16 rounded-[1.25rem] bg-gradient-to-br from-blue-500/15 via-indigo-500/20 to-blue-600/25 dark:from-blue-500/25 dark:to-indigo-500/35 border-2 border-blue-400/40 p-3 text-blue-600 dark:text-blue-300 flex items-center justify-center mb-3.5 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_6px_16px_rgba(0,122,255,0.15)] ring-4 ring-blue-500/10 group-hover:scale-110 group-hover:rotate-2 group-hover:border-blue-500 transition-all">
              <SkillIcon
                icon={tech.icon}
                name={tech.name}
                size={32}
                className="w-8 h-8 object-contain drop-shadow"
                fallbackEmoji=""
              />
            </div>

            <div className="w-full px-1">
              <div className="text-base font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate font-sans">
                {tech.name}
              </div>
              <div className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider truncate mt-0.5">
                {tech.category || 'System Core'}
              </div>
            </div>

            {/* VisionOS Proficiency Meter */}
            <div className="w-full mt-3.5 space-y-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-[11px] font-mono text-slate-600 dark:text-slate-300 px-0.5">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-slate-500 dark:text-slate-400">
                  {language === 'id' ? 'Tingkat Kemahiran' : 'Proficiency'}
                </span>
                <span className="text-blue-600 dark:text-blue-400 font-black">{tech.level}%</span>
              </div>
              <div className="w-full h-2 bg-blue-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-blue-200/60 dark:border-blue-900/40 shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 via-sky-400 to-indigo-500 rounded-full shadow-[0_0_10px_rgba(0,122,255,0.5)] transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, tech.level))}%` }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
