"use client";

import React from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion } from 'framer-motion';
import { SkillIcon } from './SkillIcon';
import { useLanguage } from '@/components/providers/LanguageContext';

export const JournalCoasterVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  onHoverSkill,
}) => {
  const { language } = useLanguage();
  return (
    <div className="w-full font-serif text-[#4c3b2b] dark:text-[#f2e9e1] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-[#fcf6ed]/90 dark:bg-[#181825]/90 border border-amber-900/20 dark:border-amber-200/20 text-xs italic shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-amber-800 dark:text-amber-300">✦</span>
          <span className="font-bold text-amber-950 dark:text-amber-100">
            {language === 'id' ? 'Kotak Perkakas Bengkel Kriya' : 'Artisan Workshop Toolkit'}
          </span>
          <span className="text-[10.5px] not-italic px-2.5 py-0.5 rounded-full bg-amber-200/60 dark:bg-amber-900/60 text-amber-950 dark:text-amber-200 font-mono font-bold">
            {language === 'id' ? `${skills.length} perkakas` : `${skills.length} tools`}
          </span>
        </div>
        <span className="text-amber-800/80 dark:text-amber-300/80 font-bold not-italic font-mono text-[11px]">
          ● {language === 'id' ? 'Bahan Buatan Tangan' : 'Handcrafted Materials'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {skills.map((tech, idx) => (
          <motion.div
            key={tech.id || idx}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.04 }}
            whileHover={{ y: -4, scale: 1.02 }}
            onMouseEnter={onHoverSkill}
            className="p-5 sm:p-6 rounded-2xl bg-[#fffefc] dark:bg-[#1e1e2e] border-2 border-amber-900/20 dark:border-amber-200/20 shadow-[0_4px_20px_rgba(120,53,15,0.08)] hover:shadow-[0_12px_28px_rgba(120,53,15,0.18)] hover:border-amber-800 dark:hover:border-amber-400 transition-all flex flex-col items-center text-center justify-between group cursor-default min-h-[195px] relative"
          >
            {/* Coffee Coaster Stamp Icon Tile */}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#f8f1e7] to-[#ebdccb] dark:from-amber-950 dark:to-stone-900 border-2 border-amber-900/25 dark:border-amber-400/25 text-amber-900 dark:text-amber-200 flex items-center justify-center p-3 mb-3 shadow-xs group-hover:rotate-6 group-hover:scale-105 transition-all ring-4 ring-amber-900/5">
              <SkillIcon
                icon={tech.icon}
                name={tech.name}
                size={30}
                className="w-8 h-8 object-contain"
                fallbackText="☕"
              />
            </div>

            <div className="w-full px-1">
              <div className="text-sm sm:text-base font-bold text-[#3b2b1b] dark:text-[#cdd6f4] truncate font-sans group-hover:text-amber-800 transition-colors">
                {tech.name}
              </div>
              <div className="text-xs font-mono font-bold text-amber-800 dark:text-amber-300 truncate mt-0.5 uppercase tracking-wider">
                {tech.category || 'Craft Tool'}
              </div>
            </div>

            <div className="w-full mt-3 space-y-1.5 pt-2 border-t border-amber-900/10 dark:border-amber-200/10">
              <div className="flex justify-between text-[11px] font-mono text-amber-900/80 dark:text-amber-200/80 px-0.5">
                <span className="font-semibold uppercase tracking-wider text-[10px]">
                  {language === 'id' ? 'Kemahiran' : 'Mastery'}
                </span>
                <span className="font-black">{tech.level}%</span>
              </div>
              <div className="w-full h-2 bg-amber-200/50 dark:bg-amber-950/60 rounded-full overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-amber-700 to-amber-900 dark:from-amber-400 dark:to-amber-500 rounded-full transition-all duration-500"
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
