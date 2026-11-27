"use client";

import React, { useState, useMemo } from 'react';
import { ThemeTechStackVariantProps } from '@/types/theme-layout';
import { m as motion, AnimatePresence } from 'framer-motion';
import { SkillIcon } from './SkillIcon';
import { springs } from '@/components/motion/motion-config';

export const BogorLoomVisualizer: React.FC<ThemeTechStackVariantProps> = ({
  skills,
  onHoverSkill,
  language,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const set = new Set<string>();
    skills.forEach((s) => {
      if (s.category) set.add(s.category);
    });
    return Array.from(set);
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (selectedCategory === 'all') return skills;
    return skills.filter((s) => s.category?.toLowerCase() === selectedCategory.toLowerCase());
  }, [skills, selectedCategory]);

  return (
    <div className="w-full text-[#f2f6f3] space-y-6">
      {/* Header rule */}
      <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-white/12 text-xs">
        <span className="font-bold uppercase tracking-[0.18em] text-[#9eb2a4]">
          {language === 'id' ? 'Matriks Teknologi & Framework' : 'Toolchain Matrix'}
        </span>
        <span className="font-semibold text-[#6ee7b7] tracking-wider uppercase text-[11px]">
          {language === 'id' ? `${skills.length} Teknologi Produksi` : `${skills.length} Production Stack`}
        </span>
      </div>

      {/* Category Filter Buttons */}
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1 pb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`relative px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors border min-h-[44px] cursor-pointer ${
              selectedCategory === 'all'
                ? 'text-[#05120b] border-[#34d399]'
                : 'bg-[#0d130f] text-[#9eb2a4] border-white/12 hover:border-white/30 hover:text-white'
            }`}
          >
            {selectedCategory === 'all' && (
              <motion.div
                layoutId="bogorTechTabIndicator"
                className="absolute inset-0 bg-[#34d399] z-0"
                transition={springs.snappy}
              />
            )}
            <span className="relative z-10">
              {language === 'id' ? `Semua (${skills.length})` : `All (${skills.length})`}
            </span>
          </button>

          {categories.map((cat) => {
            const count = skills.filter((s) => s.category === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors border min-h-[44px] capitalize cursor-pointer ${
                  isSelected
                    ? 'text-[#05120b] border-[#34d399]'
                    : 'bg-[#0d130f] text-[#9eb2a4] border-white/12 hover:border-white/30 hover:text-white'
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="bogorTechTabIndicator"
                    className="absolute inset-0 bg-[#34d399] z-0"
                    transition={springs.snappy}
                  />
                )}
                <span className="relative z-10">
                  {cat} ({count})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Skills Architectural Grid */}
      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatePresence>
          {filteredSkills.map((tech, idx) => (
            <motion.div
              layout
              key={tech.id || idx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={springs.smooth}
              whileHover={{ y: -4, transition: springs.snappy }}
              onMouseEnter={onHoverSkill}
              className="border border-white/12 bg-[#0d130f] hover:border-[#34d399]/55 p-5 flex flex-col justify-between group cursor-default min-h-[156px]"
            >
              {/* Index & Level */}
              <div className="flex justify-between items-center text-[11px] mb-3 text-[#9eb2a4]">
                <span className="font-bold tracking-[0.14em] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-bold text-[#6ee7b7] tabular-nums">
                  {tech.level}%
                </span>
              </div>

              {/* Icon + Title */}
              <div className="flex items-center gap-3.5 my-1">
                <div className="w-10 h-10 bg-[#14221a] border border-white/12 flex items-center justify-center p-2 shrink-0 group-hover:border-[#34d399]/50 transition-colors">
                  <SkillIcon
                    icon={tech.icon}
                    name={tech.name}
                    size={24}
                    className="w-6 h-6 object-contain"
                    fallbackText="DEV"
                  />
                </div>

                <div className="min-w-0">
                  <div className="font-bold text-sm sm:text-base text-[#f2f6f3] group-hover:text-[#6ee7b7] transition-colors truncate">
                    {tech.name}
                  </div>
                  <div className="text-[11px] text-[#9eb2a4] capitalize truncate">
                    {tech.category || 'Technology'}
                  </div>
                </div>
              </div>

              {/* Crisp Proficiency Hairline */}
              <div className="mt-4 pt-3 border-t border-white/10">
                <div className="w-full bg-white/10 h-1 overflow-hidden">
                  <div
                    className="bg-[#34d399] h-full transition-all duration-700"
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
