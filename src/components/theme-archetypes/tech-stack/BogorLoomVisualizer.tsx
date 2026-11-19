"use client";

import React, { useState, useMemo } from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion, AnimatePresence } from 'framer-motion';
import { SkillIcon } from './SkillIcon';
import { Sparkles, Layers } from 'lucide-react';

export const BogorLoomVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  onHoverSkill,
  language,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Extract unique categories for filter tabs
  const categories = useMemo(() => {
    const set = new Set<string>();
    skills.forEach(s => {
      if (s.category) set.add(s.category);
    });
    return Array.from(set);
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (selectedCategory === 'all') return skills;
    return skills.filter(s => s.category?.toLowerCase() === selectedCategory.toLowerCase());
  }, [skills, selectedCategory]);

  return (
    <div className="w-full text-[#14271e] space-y-6">
      {/* Header bar */}
      <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-[#cfded4] text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#1f7a52] inline-block" />
          <span className="font-bold uppercase tracking-wider text-[#5b7165]">
            {language === 'id' ? 'KAPABILITAS TEKNOLOGI & FRAMEWORK' : 'ENGINEERING TOOLCHAIN & CAPABILITIES'}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[#5b7165] text-[11px]">
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#cfded4] font-bold">
            {language === 'id' ? `${skills.length} TEKNOLOGI AKTIF` : `${skills.length} PRODUCTION TOOLS`}
          </span>
          <span className="font-bold text-[#1f7a52] flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>{language === 'id' ? 'STANDAR PRODUKSI' : 'PRODUCTION READY'}</span>
          </span>
        </div>
      </div>

      {/* Category Filter Pills (if multiple categories available) */}
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1 pb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border min-h-[38px] ${
              selectedCategory === 'all'
                ? 'bg-[#1f7a52] text-white border-[#1f7a52] shadow-xs'
                : 'bg-white text-[#5b7165] border-[#cfded4] hover:border-[#1f7a52] hover:text-[#14271e]'
            }`}
          >
            {language === 'id' ? `Semua (${skills.length})` : `All (${skills.length})`}
          </button>
          {categories.map(cat => {
            const count = skills.filter(s => s.category === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border min-h-[38px] capitalize ${
                  isSelected
                    ? 'bg-[#1f7a52] text-white border-[#1f7a52] shadow-xs'
                    : 'bg-white text-[#5b7165] border-[#cfded4] hover:border-[#1f7a52] hover:text-[#14271e]'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Skills Grid */}
      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatePresence>
          {filteredSkills.map((tech, idx) => (
            <motion.div
              layout
              key={tech.id || idx}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              whileHover={{ y: -3 }}
              onMouseEnter={onHoverSkill}
              className="p-5 rounded-2xl border border-[#cfded4] bg-white hover:border-[#1f7a52]/60 hover:shadow-[0_12px_28px_rgba(31,122,82,0.10)] transition-all duration-300 flex flex-col justify-between group cursor-default shadow-xs min-h-[160px]"
            >
              {/* Top Registration Index */}
              <div className="flex justify-between items-center text-[11px] mb-3 text-[#5b7165]">
                <span className="font-bold tracking-wider">N° {String(idx + 1).padStart(2, '0')}</span>
                <span className="font-bold px-2 py-0.5 rounded-full bg-[#f0f4f1] border border-[#cfded4] text-[#1f7a52]">
                  {tech.level}%
                </span>
              </div>

              {/* Icon + Title */}
              <div className="flex items-center gap-3.5 my-1.5">
                <div className="w-11 h-11 rounded-xl bg-[#f0f4f1] border border-[#cfded4] group-hover:border-[#1f7a52]/40 flex items-center justify-center p-2 shrink-0 transition-all shadow-xs group-hover:scale-105">
                  <SkillIcon
                    icon={tech.icon}
                    name={tech.name}
                    size={26}
                    className="w-6 h-6 object-contain"
                    fallbackText="DEV"
                  />
                </div>

                <div className="min-w-0">
                  <div className="font-fraunces font-normal text-base text-[#14271e] group-hover:text-[#1f7a52] transition-colors truncate">
                    {tech.name}
                  </div>
                  <div className="text-[11px] text-[#5b7165] capitalize truncate">
                    {tech.category || 'Technology'}
                  </div>
                </div>
              </div>

              {/* Proficiency Meter with Dewy Glow Tip */}
              <div className="mt-3 pt-3 border-t border-[#cfded4]/70">
                <div className="w-full bg-[#e1ebe4] h-1.5 rounded-full overflow-hidden relative">
                  <div
                    className="bg-gradient-to-r from-[#1f7a52] to-[#52b788] h-full rounded-full transition-all duration-700 relative"
                    style={{ width: `${tech.level}%` }}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

