"use client";

import React from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion } from 'framer-motion';
import { SkillIcon } from './SkillIcon';

export const PalaceZellijVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  language = 'id',
  onHoverSkill,
}) => {
  return (
    <div className="w-full text-amber-100 space-y-6">
      {/* Moorish Palace Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-950/85 backdrop-blur-xl border border-amber-500/35 text-xs font-serif shadow-xs">
        <span className="font-bold text-amber-400 flex items-center gap-2">
          <span className="text-base select-none">۞</span>
          <span className="tracking-wide">MAJLIS HIKMAH // DIWAN AL-MAHARAH</span>
          <span className="text-[10.5px] px-2.5 py-0.5 rounded-full bg-emerald-900/90 border border-amber-500/40 text-amber-300 font-mono font-bold">
            {skills.length} {language === 'id' ? 'Keahlian' : 'Skills'}
          </span>
        </span>
        <span className="text-amber-300 font-medium flex items-center gap-1.5 font-mono text-[11px]">
          <span>● Mizan Al-Funun</span>
        </span>
      </div>

      {/* 4-Column Royal Emerald & Gold Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {skills.map((tech, idx) => (
          <motion.div
            key={tech.id || idx}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.04 }}
            whileHover={{ y: -5, scale: 1.02 }}
            onMouseEnter={onHoverSkill}
            className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#0c4030]/95 via-[#072d22]/95 to-[#042018]/95 border-2 border-amber-400/40 hover:border-amber-300 shadow-[0_16px_36px_rgba(2,30,22,0.8),0_0_25px_rgba(234,179,8,0.15)] hover:shadow-[0_20px_45px_rgba(234,179,8,0.3)] transition-all flex flex-col items-center text-center justify-between group cursor-default min-h-[210px] relative overflow-hidden"
          >
            {/* Rub el Hizb corner watermark */}
            <div className="absolute -top-3 -right-3 text-amber-400/10 text-4xl font-serif select-none pointer-events-none group-hover:text-amber-400/25 transition-colors">
              ۞
            </div>

            {/* Moorish Mihrab Icon Tile */}
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400/25 via-yellow-500/20 to-emerald-950/80 border-2 border-amber-400/60 text-amber-300 flex items-center justify-center p-3 mb-3.5 shadow-[0_6px_18px_rgba(234,179,8,0.25),inset_0_1px_2px_rgba(255,255,255,0.4)] ring-4 ring-amber-400/15 group-hover:scale-110 group-hover:rotate-2 group-hover:border-amber-300 transition-all">
              <SkillIcon
                icon={tech.icon}
                name={tech.name}
                size={32}
                className="w-8 h-8 object-contain drop-shadow"
                fallbackText="۞"
              />
            </div>

            <div className="w-full px-1">
              <div className="text-base font-bold text-amber-50 group-hover:text-amber-300 transition-colors truncate font-sans">
                {tech.name}
              </div>
              <div className="text-xs font-serif font-bold text-amber-300/90 uppercase tracking-wider truncate mt-0.5">
                {tech.category || 'Diwan Maharah'}
              </div>
            </div>

            {/* Luminous Gold Progress Bar */}
            <div className="w-full mt-3.5 space-y-1.5 pt-2.5 border-t border-amber-500/20">
              <div className="flex justify-between text-[11px] font-mono text-amber-200/80 px-0.5">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-amber-300/70">
                  {language === 'id' ? 'KEMAHIRAN' : 'PROFICIENCY'}
                </span>
                <span className="text-amber-400 font-black">{tech.level}%</span>
              </div>
              <div className="w-full h-2 bg-emerald-950/90 rounded-full overflow-hidden border border-amber-500/40 shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 rounded-full shadow-[0_0_12px_rgba(250,204,21,0.6)] transition-all duration-500"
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
