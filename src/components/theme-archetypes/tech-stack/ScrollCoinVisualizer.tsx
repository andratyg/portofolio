"use client";

import React from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion } from 'framer-motion';
import { SkillIcon } from './SkillIcon';

export const ScrollCoinVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  language = 'id',
  onHoverSkill,
}) => {
  return (
    <div className="w-full text-amber-100 space-y-6">
      {/* Imperial Scroll Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-red-950/85 backdrop-blur-xl border border-amber-500/35 text-xs font-serif shadow-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
          <span className="font-bold text-amber-300 tracking-wider">
            {language === 'id' ? '百宝箱 // ENSIKLOPEDIA KEAHLIAN' : '百宝箱 // EIGHT TREASURES MASTERY'}
          </span>
          <span className="text-[10.5px] px-2.5 py-0.5 rounded-full bg-red-900/90 border border-amber-500/40 text-amber-200 font-mono font-bold">
            {skills.length} {language === 'id' ? 'Keahlian' : 'Skills'}
          </span>
        </div>
        <div className="text-amber-300 font-medium tracking-wide flex items-center gap-1.5 font-mono text-[11px]">
          <span>● Auspicious Mastery · 招财进宝</span>
        </div>
      </div>

      {/* 4-Column Imperial Lacquer & Gold Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {skills.map((tech, idx) => (
          <motion.div
            key={tech.id || idx}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.04 }}
            whileHover={{ y: -5, scale: 1.02 }}
            onMouseEnter={onHoverSkill}
            className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#7f1717]/95 via-[#5c1010]/95 to-[#3f0a0a]/95 border-2 border-amber-400/50 hover:border-yellow-300 shadow-[0_16px_36px_rgba(40,5,5,0.8),0_0_25px_rgba(245,158,11,0.2)] hover:shadow-[0_20px_45px_rgba(245,158,11,0.4)] transition-all flex flex-col items-center text-center justify-between group cursor-default min-h-[210px] relative overflow-hidden"
          >
            {/* Subtle Chinese Silk Corner Lattice Accent */}
            <div className="absolute top-2.5 left-2.5 text-xs text-amber-400/40 font-serif select-none pointer-events-none group-hover:text-amber-300 transition-colors">
              ╔
            </div>
            <div className="absolute top-2.5 right-2.5 text-xs text-amber-400/40 font-serif select-none pointer-events-none group-hover:text-amber-300 transition-colors">
              ╗
            </div>

            {/* Ancient Imperial Bronze & Gold Cash Coin (方孔钱) Medallion */}
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 border-2 border-yellow-200 p-3 text-red-950 flex items-center justify-center mb-3.5 shadow-[0_6px_20px_rgba(245,158,11,0.45),inset_0_2px_4px_rgba(255,255,255,0.6)] ring-4 ring-amber-400/20 group-hover:scale-110 group-hover:rotate-6 transition-all relative overflow-hidden">
              {/* Inner Square Coin Punch Hole (方孔) Watermark */}
              <div className="absolute inset-0 m-auto w-5 h-5 border-2 border-red-950/30 rotate-45 pointer-events-none" />

              <div className="relative z-10 w-8 h-8 flex items-center justify-center">
                <SkillIcon
                  icon={tech.icon}
                  name={tech.name}
                  size={32}
                  className="w-8 h-8 object-contain drop-shadow"
                  fallbackEmoji=""
                />
              </div>
            </div>

            {/* Skill Name */}
            <div className="w-full px-1">
              <div className="text-base font-bold text-amber-50 group-hover:text-yellow-200 transition-colors truncate font-sans">
                {tech.name}
              </div>
              <div className="text-xs font-serif font-bold text-amber-300/90 uppercase tracking-wider truncate mt-0.5">
                {tech.category || '精选技艺'}
              </div>
            </div>

            {/* Imperial Gold Mastery Progress Bar */}
            <div className="w-full mt-3.5 space-y-1.5 pt-2.5 border-t border-amber-500/20">
              <div className="flex justify-between items-center text-[11px] font-mono text-amber-200/80 px-0.5">
                <span className="font-serif text-amber-300/80 uppercase text-[10px] font-bold">
                  {language === 'id' ? '修为 · KEMAHIRAN' : '修为 · LEVEL'}
                </span>
                <span className="text-yellow-300 font-black">{tech.level}%</span>
              </div>
              <div className="w-full h-2 bg-red-950/90 rounded-full overflow-hidden border border-amber-400/40 shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-yellow-300 rounded-full shadow-[0_0_12px_rgba(250,204,21,0.6)] transition-all duration-500"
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
