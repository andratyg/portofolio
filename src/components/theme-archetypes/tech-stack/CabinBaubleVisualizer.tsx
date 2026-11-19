"use client";

import React from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion } from 'framer-motion';
import { Snowflake, Sparkles } from 'lucide-react';
import { SkillIcon } from './SkillIcon';

export const CabinBaubleVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  onHoverSkill,
  language,
}) => {
  return (
    <div className="w-full text-slate-100 space-y-6">
      {/* Cabin Workshop Subheader Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-950/85 backdrop-blur-xl border border-rose-500/35 text-xs font-serif shadow-xs">
        <span className="font-bold text-rose-300 flex items-center gap-2">
          <Snowflake className="w-3.5 h-3.5 text-cyan-300 animate-spin-slow" />
          <span className="tracking-wide">
            {language === 'id' ? 'BENGKEL PONDOK // KOTAK PERKAKAS' : 'CABIN WORKSHOP // CRAFT TOOLBOX'}
          </span>
          <span className="text-[10.5px] px-2.5 py-0.5 rounded-full bg-emerald-900/90 border border-emerald-400/40 text-emerald-300 font-mono font-bold">
            {language === 'id' ? `${skills.length} keahlian` : `${skills.length} skills`}
          </span>
        </span>
        <span className="text-emerald-300 font-medium flex items-center gap-1.5 font-mono text-[11px]">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>{language === 'id' ? 'Keahlian & Presisi Kode' : 'Craft & Code Precision'}</span>
        </span>
      </div>

      {/* 4-Column Nordic Pine & Cranberry Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {skills.map((tech, idx) => (
          <motion.div
            key={tech.id || idx}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.04 }}
            whileHover={{ y: -5, rotate: [-1, 1, -0.5, 0], scale: 1.02 }}
            onMouseEnter={onHoverSkill}
            className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#133522]/95 via-[#0c2518]/95 to-[#07190f]/95 border-2 border-emerald-400/40 hover:border-rose-400 shadow-[0_16px_36px_rgba(7,25,15,0.7)] hover:shadow-[0_20px_45px_rgba(244,63,94,0.3)] transition-all flex flex-col items-center text-center justify-between group cursor-default min-h-[210px] relative overflow-hidden"
          >
            {/* Hanging bauble cap ornament */}
            <div className="w-4 h-1.5 bg-amber-400/90 rounded-t-sm mb-1 shadow-xs" />

            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-emerald-900/80 via-rose-950/60 to-slate-800/80 border-2 border-emerald-400/60 text-emerald-200 flex items-center justify-center p-3 mb-3.5 shadow-[0_6px_18px_rgba(16,185,129,0.25),inset_0_1px_2px_rgba(255,255,255,0.4)] ring-4 ring-rose-500/15 group-hover:scale-110 group-hover:rotate-6 group-hover:border-rose-400 transition-all">
              <SkillIcon
                icon={tech.icon}
                name={tech.name}
                size={32}
                className="w-8 h-8 object-contain drop-shadow"
                fallbackText="❄"
              />
            </div>

            <div className="w-full px-1">
              <div className="text-base font-bold text-slate-100 group-hover:text-rose-300 transition-colors truncate font-sans">
                {tech.name}
              </div>
              <div className="text-xs font-serif font-bold text-emerald-300/80 uppercase tracking-wider truncate mt-0.5">
                {tech.category || 'Winter Craft'}
              </div>
            </div>

            {/* Frost Craft Progress Bar */}
            <div className="w-full mt-3.5 space-y-1.5 pt-2.5 border-t border-emerald-500/20">
              <div className="flex justify-between text-[11px] font-mono text-emerald-300/80 px-0.5">
                <span className="font-semibold uppercase tracking-wider text-[10px] text-emerald-400/70">
                  {language === 'id' ? 'KEMAHIRAN ES' : 'FROST CRAFT'}
                </span>
                <span className="text-rose-400 font-black">{tech.level}%</span>
              </div>
              <div className="w-full h-2 bg-emerald-950/90 rounded-full overflow-hidden border border-emerald-900/50 shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 rounded-full shadow-[0_0_10px_rgba(244,63,94,0.5)] transition-all duration-500"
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
