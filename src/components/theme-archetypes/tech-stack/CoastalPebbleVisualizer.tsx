"use client";

import React from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion } from 'framer-motion';
import { SkillIcon } from './SkillIcon';

export const CoastalPebbleVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  language = 'id',
  onHoverSkill,
}) => {
  return (
    <div className="w-full text-slate-800 dark:text-slate-100 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border border-white/60 dark:border-slate-800 text-xs font-mono shadow-xs">
        <span className="font-bold text-orange-600 dark:text-orange-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-orange-500 inline-block" />
          <span className="tracking-wide">
            {language === 'id' ? 'PERALATAN SELANCAR // KOTAK PERANGKAT' : 'PACIFIC SURF CO. // QUIVER & TOOLS'}
          </span>
          <span className="text-[10.5px] font-mono px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-700 dark:text-orange-300 font-black">
            {skills.length} {language === 'id' ? 'perangkat' : 'gears'}
          </span>
        </span>
        <span className="text-slate-700 dark:text-orange-200 font-bold flex items-center gap-1.5">
          <span>● {language === 'id' ? 'Teruji Ombak' : 'Swell Certified'}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {skills.map((tech, idx) => (
          <motion.div
            key={tech.id || idx}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.04 }}
            whileHover={{ y: -4, scale: 1.02 }}
            onMouseEnter={onHoverSkill}
            className="p-5 sm:p-6 rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-2 border-white/80 dark:border-slate-800/80 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.16)] hover:shadow-[0_20px_40px_-10px_rgba(249,115,22,0.25)] hover:border-orange-400 dark:hover:border-orange-500 transition-all flex flex-col items-center text-center justify-between group cursor-default min-h-[195px] relative"
          >
            {/* Sunrise Wave Pebble Icon */}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center p-3 mb-3 shadow-md group-hover:rotate-6 group-hover:scale-105 transition-all ring-4 ring-orange-500/15">
              <SkillIcon
                icon={tech.icon}
                name={tech.name}
                size={30}
                className="w-8 h-8 object-contain drop-shadow"
                fallbackEmoji=""
              />
            </div>

            <div className="w-full px-1">
              <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors truncate font-sans">
                {tech.name}
              </div>
              <div className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400 truncate mt-0.5 uppercase tracking-wider">
                {tech.category || 'Surfing Tech'}
              </div>
            </div>

            <div className="w-full mt-3 space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-[11px] text-slate-700 dark:text-slate-300 font-mono px-0.5">
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  {language === 'id' ? 'KEMAHIRAN ALUR' : 'WAVE RIDE'}
                </span>
                <span className="font-black text-orange-600 dark:text-orange-400">{tech.level}%</span>
              </div>
              <div className="w-full h-2 bg-orange-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-500 shadow-xs"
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
