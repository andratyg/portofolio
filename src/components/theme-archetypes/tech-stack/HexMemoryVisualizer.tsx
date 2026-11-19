"use client";

import React from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { Layers, Activity, CheckCircle2 } from 'lucide-react';
import { m as motion } from 'framer-motion';
import { SkillIcon } from './SkillIcon';
import { useLanguage } from '@/components/providers/LanguageContext';

export const HexMemoryVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  onHoverSkill,
}) => {
  const { language } = useLanguage();
  return (
    <div className="w-full font-sans text-slate-200 space-y-6">
      {/* Header Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500/20 to-primary/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.25)] shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs sm:text-sm font-bold text-slate-100 tracking-wide block">
              {language === 'id' ? 'Katalog Keahlian & Teknologi yang Dikuasai' : 'Technical Skills & Production Ecosystem'}
            </span>
            <span className="text-[10px] text-slate-400 font-mono tracking-wider flex items-center gap-1.5">
              <Activity className="w-2.5 h-2.5 text-sky-400" />
              <span>{language === 'id' ? 'STACK PRODUKSI & EKOSISTEM WEB' : 'PRODUCTION STACK & WEB ECOSYSTEM'}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/25 text-sky-300 font-semibold shadow-xs">
            {skills.length} {language === 'id' ? 'Teknologi Terdaftar' : 'Registered Technologies'}
          </span>
          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-semibold flex items-center gap-1.5 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{language === 'id' ? 'Aktif Digunakan' : 'Actively Deployed'}</span>
          </span>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {skills.map((tech, idx) => {
          return (
            <motion.div
              key={tech.id || idx}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              whileHover={{ y: -4, scale: 1.02 }}
              onMouseEnter={onHoverSkill}
              className="relative p-4 sm:p-5 rounded-2xl bg-gradient-to-b from-slate-900/90 via-slate-950/95 to-slate-950/98 border border-slate-800/90 hover:border-sky-500/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08),0_10px_30px_-10px_rgba(0,0,0,0.8)] hover:shadow-[0_12px_35px_-5px_rgba(14,165,233,0.22),inset_0_1px_1px_rgba(255,255,255,0.18)] transition-all flex flex-col justify-between group min-h-[155px] overflow-hidden"
            >
              {/* Ambient inner card gradient on hover */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,0.12)_0%,transparent_60%)] group-hover:bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,0.22)_0%,transparent_60%)] transition-colors duration-300 pointer-events-none" />

              {/* Category & Percentage Header */}
              <div className="flex justify-between items-center text-xs mb-3 relative z-10">
                <span className="text-sky-300 font-mono text-[10px] px-2.5 py-0.5 rounded-md bg-slate-800/80 border border-slate-700/60 font-semibold truncate max-w-[120px] shadow-xs">
                  {tech.category || (language === 'id' ? 'Teknologi' : 'Technology')}
                </span>
                <span className="text-emerald-400 font-mono font-bold text-xs flex items-center gap-1">
                  <span>{tech.level}%</span>
                </span>
              </div>

              {/* Icon & Title */}
              <div className="flex items-center gap-3.5 my-1.5 relative z-10">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-slate-800/90 to-slate-900/90 border border-slate-700/60 flex items-center justify-center p-2 shrink-0 group-hover:border-sky-400/60 group-hover:shadow-[0_0_15px_rgba(56,189,248,0.25)] group-hover:scale-105 transition-all duration-300 shadow-inner">
                  <SkillIcon
                    icon={tech.icon}
                    name={tech.name}
                    size={26}
                    className="w-6 h-6 object-contain"
                    fallbackText="DEV"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors block truncate">
                    {tech.name}
                  </span>
                  <span className="text-[11px] text-slate-400 block truncate mt-0.5">
                    {language === 'id' ? 'Kemampuan Praktik' : 'Practical Competency'}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full mt-3.5 space-y-1 relative z-10">
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/90 p-px">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 via-primary to-emerald-400 transition-all duration-500 rounded-full shadow-[0_0_10px_rgba(56,189,248,0.6)]"
                    style={{ width: `${Math.min(100, Math.max(0, tech.level))}%` }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
