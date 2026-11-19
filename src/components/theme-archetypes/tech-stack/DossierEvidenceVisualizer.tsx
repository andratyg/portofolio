"use client";

import React from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion } from 'framer-motion';
import { SkillIcon } from './SkillIcon';
import { StampBadge } from '@/components/common/StampBadge';

export const DossierEvidenceVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  language = 'id',
  onHoverSkill,
}) => {
  return (
    <div className="w-full font-mono text-stone-900 space-y-6">
      {/* Visualizer Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-50/90 border-2 border-stone-800/20 text-xs shadow-xs">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-red-700 rounded-xs inline-block" />
          <span className="font-black text-amber-950 uppercase tracking-wider">
            {language === 'id' ? '[BERKAS // EVALUASI KAPABILITAS TEKNIS]' : '[DOSSIER // TECHNICAL CAPABILITY EVALUATION]'}
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-xs bg-stone-900 text-stone-100 font-bold">
            {skills.length} {language === 'id' ? 'UNIT BUKTI' : 'EVIDENCE UNITS'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <StampBadge text={language === 'id' ? 'TERVERIFIKASI' : 'VERIFIED'} variant="red" size="sm" rotation={-3} />
        </div>
      </div>

      {/* 4-Column Manila Physical Evidence Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {skills.map((tech, idx) => {
          const modCode = `[EV-${idx + 1 < 10 ? `0${idx + 1}` : idx + 1}]`;

          return (
            <motion.div
              key={tech.id || idx}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              whileHover={{ y: -4, scale: 1.02 }}
              onMouseEnter={onHoverSkill}
              className="p-5 sm:p-6 rounded-xl bg-[#fffefb] border-2 border-stone-800/25 shadow-[0_8px_24px_rgba(78,53,36,0.12)] hover:border-red-700/80 hover:shadow-[0_14px_30px_rgba(78,53,36,0.22)] transition-all flex flex-col justify-between group min-h-[200px] relative"
            >
              {/* Evidence Registry Tag */}
              <div className="flex justify-between items-center text-[11px] text-stone-600 mb-2 font-mono">
                <span className="font-black text-amber-950 tracking-wider">{modCode}</span>
                <span className="text-red-700 font-black px-1.5 py-0.5 bg-red-50 border border-red-200 rounded-xs text-[10px]">
                  {tech.level}% {language === 'id' ? 'LULUS' : 'PASS'}
                </span>
              </div>

              {/* Icon Container & Title */}
              <div className="flex items-center gap-3.5 my-2">
                <div className="w-13 h-13 rounded-lg bg-stone-100 border-2 border-stone-300 flex items-center justify-center p-2.5 shrink-0 group-hover:border-red-700 transition-colors shadow-2xs">
                  <SkillIcon
                    icon={tech.icon}
                    name={tech.name}
                    size={28}
                    className="w-7 h-7 object-contain"
                    fallbackText="DEV"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-sm sm:text-base font-black text-stone-900 group-hover:text-red-800 transition-colors block truncate font-sans">
                    {tech.name}
                  </span>
                  <span className="text-[10.5px] text-stone-500 block uppercase font-mono font-bold tracking-wider truncate mt-0.5">
                    {tech.category || 'SYSTEM'}
                  </span>
                </div>
              </div>

              {/* Progress gauge */}
              <div className="mt-3 pt-2.5 border-t border-stone-200">
                <div className="flex justify-between text-[10px] text-stone-500 uppercase tracking-widest font-bold mb-1">
                  <span>{language === 'id' ? 'Tingkat Kemampuan' : 'Capability Level'}</span>
                  <span>{tech.level}%</span>
                </div>
                <div className="w-full h-2 bg-stone-200 rounded-xs overflow-hidden shadow-inner">
                  <div
                    className="h-full bg-gradient-to-r from-stone-700 to-red-800 rounded-xs transition-all duration-500"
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
