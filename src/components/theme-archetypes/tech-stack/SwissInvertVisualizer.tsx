"use client";

import React from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion } from 'framer-motion';
import { SkillIcon } from './SkillIcon';

export const SwissInvertVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  onHoverSkill,
  language,
}) => {
  return (
    <div className="w-full text-foreground space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b-2 border-foreground text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-primary inline-block" />
          <span className="font-bold uppercase tracking-widest text-foreground">
            {language === 'id' ? 'MATRIKS KAPABILITAS REKAYASA' : 'ENGINEERING CAPABILITIES MATRIX'}
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-foreground/60 text-[11px]">
          <span className="px-2 py-0.5 border border-foreground/20 font-bold">
            {language === 'id' ? `[${skills.length} TEKNOLOGI TERUJI]` : `[${skills.length} VERIFIED STACK ITEMS]`}
          </span>
          <span className="font-bold">
            {language === 'id' ? 'STANDAR PRODUKSI' : 'PRODUCTION GRADE'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {skills.map((tech, idx) => (
          <motion.div
            key={tech.id || idx}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.04 }}
            whileHover={{ y: -3 }}
            onMouseEnter={onHoverSkill}
            className="p-5 sm:p-6 border-2 border-foreground/15 dark:border-foreground/25 bg-card/95 hover:bg-foreground hover:text-background transition-all duration-300 flex flex-col justify-between group cursor-default shadow-xs hover:shadow-xl min-h-[175px] relative"
          >
            {/* Top Registration Index */}
            <div className="flex justify-between items-center text-[11px] font-mono mb-3 opacity-70 group-hover:opacity-100 transition-opacity">
              <span className="font-black tracking-wider">№ {String(idx + 1).padStart(2, '0')}</span>
              <span className="font-black font-mono px-1.5 py-0.5 bg-foreground/5 group-hover:bg-background/20 rounded-xs">
                {tech.level}%
              </span>
            </div>

            {/* Icon + Title */}
            <div className="flex items-center gap-3.5 my-2">
              <div className="w-12 h-12 rounded-lg bg-foreground/5 border border-foreground/10 group-hover:bg-background/20 group-hover:border-background/30 flex items-center justify-center p-2.5 shrink-0 transition-all shadow-2xs group-hover:scale-105">
                <SkillIcon
                  icon={tech.icon}
                  name={tech.name}
                  size={28}
                  className="w-7 h-7 object-contain"
                  fallbackText="DEV"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm sm:text-base font-black uppercase tracking-tight font-sans truncate">
                  {tech.name}
                </div>
                <div className="text-[10.5px] font-mono font-bold tracking-wider text-primary group-hover:text-background/80 truncate mt-0.5">
                  {tech.category || 'TECHNICAL'}
                </div>
              </div>
            </div>

            {/* Swiss Progress Hairline */}
            <div className="w-full mt-3 pt-2.5 border-t border-foreground/10 group-hover:border-background/20">
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest opacity-60 group-hover:opacity-90 mb-1">
                <span>{language === 'id' ? 'Kemahiran' : 'Proficiency'}</span>
                <span className="font-bold">{tech.level}%</span>
              </div>
              <div className="w-full h-1 bg-foreground/15 group-hover:bg-background/30 overflow-hidden">
                <div
                  className="h-full bg-foreground group-hover:bg-background transition-all duration-500"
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
