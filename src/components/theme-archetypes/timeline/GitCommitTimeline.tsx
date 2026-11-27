"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';
import { m as motion } from 'framer-motion';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { springs, scrollViewportConfig } from '@/components/motion/motion-config';

export const GitCommitTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full font-sans text-[#f7f5fc] space-y-12">
      {/* Header Status */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b5acd1] block">
          {language === 'id' ? 'Perjalanan Karir & Pendidikan' : 'Career & Education Journey'}
        </span>
        <h2 className="font-headline text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-wide">
          {language === 'id' ? 'Pengalaman & Jejak Langkah' : 'Experience & Milestones'}
        </h2>
        <p className="text-xs sm:text-sm text-[#c4bddb] leading-relaxed font-normal">
          {language === 'id'
            ? 'Rekam jejak pembelajaran di SMK Wikrama Bogor, pengalaman proyek praktis, dan komitmen profesional.'
            : 'Track record of education, practical project deliveries, and professional commitments.'}
        </p>
      </div>

      {/* Nocturnal Sanctuary Chronology Spine */}
      <div className="max-w-3xl mx-auto space-y-8 relative before:absolute before:inset-0 before:left-3.5 md:before:left-5 before:w-0.5 before:bg-gradient-to-b before:from-amber-400 before:via-[#6b57a8] before:to-[#261d45]">
        {experiences.map((exp, idx) => {
          const title = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
          const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);

          return (
            <motion.div
              key={exp.id || idx}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={scrollViewportConfig}
              transition={{ ...springs.smooth, delay: idx * 0.08 }}
              className="relative pl-9 md:pl-12 group"
            >
              {/* Warm Lantern Node */}
              <div className="absolute left-3.5 md:left-5 -translate-x-1/2 top-4 w-3.5 h-3.5 rounded-full bg-[#0e0a1a] border-2 border-amber-400 group-hover:bg-amber-400 group-hover:scale-125 transition-all shadow-[0_0_12px_rgba(245,158,11,0.55)] z-10" />

              <SpotlightCard
                spotlightColor="rgba(245, 158, 11, 0.12)"
                spotlightSize={320}
                className="p-6 sm:p-7 rounded-2xl border border-[#4c3d75]/55 bg-[#17112b]/95 hover:border-amber-400/55 transition-all shadow-[0_14px_36px_rgba(6,4,14,0.75)]"
              >
                {/* Year Badge & Company */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#342956]/70 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-amber-300 px-2.5 py-0.5 rounded-md bg-[#231942] border border-amber-400/35 text-xs">
                      {exp.year}
                    </span>
                    <span className="text-[#c4bddb] font-semibold">
                      {exp.company}
                    </span>
                  </div>
                  {exp.type && (
                    <span className="text-[11px] font-semibold text-[#d9d2ec] bg-[#21183d] px-2.5 py-0.5 rounded-md border border-[#5b4891]/45 uppercase tracking-wider">
                      {exp.type}
                    </span>
                  )}
                </div>

                <h3 className="font-headline text-base sm:text-lg font-bold uppercase tracking-wide text-white group-hover:text-amber-300 transition-colors">
                  {title}
                </h3>

                <p className="text-xs sm:text-sm text-[#c4bddb] leading-relaxed font-sans whitespace-pre-line font-normal mt-2">
                  {desc}
                </p>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
