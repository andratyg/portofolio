"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';
import { Briefcase, GraduationCap } from 'lucide-react';
import { m as motion } from 'framer-motion';
import { springs, scrollViewportConfig } from '@/components/motion/motion-config';

export const BogorSpireTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full text-[#f2f6f3] space-y-12">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#6ee7b7] block">
          {language === 'id' ? '04 / Kronologi & Dedikasi' : '04 / Chronology & Milestones'}
        </span>
        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#f2f6f3]">
          {language === 'id' ? 'Jejak Perjalanan Karir.' : 'Engineering Milestones.'}
        </h2>
        <p className="text-xs sm:text-sm text-[#9eb2a4]">
          {language === 'id'
            ? 'Rekam jejak pembelajaran di SMK Wikrama Bogor, pengalaman proyek nyata, dan kolaborasi sistem produksi.'
            : 'Academic foundations at SMK Wikrama Bogor, production builds, and practical engineering delivery.'}
        </p>
      </div>

      {/* Monochrome Mist Vertical Spine */}
      <div className="max-w-3xl mx-auto relative pl-6 sm:pl-8 space-y-7 before:content-[''] before:absolute before:left-2 sm:before:left-3 before:top-3 before:bottom-3 before:w-[1px] before:bg-gradient-to-b before:from-[#34d399] before:via-white/30 before:to-white/10">
        {experiences.map((exp, idx) => {
          const title = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
          const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);
          const isEducation =
            exp.company?.toLowerCase().includes('wikrama') ||
            exp.company?.toLowerCase().includes('sekolah') ||
            exp.company?.toLowerCase().includes('smk');

          return (
            <motion.div
              key={exp.id || idx}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={scrollViewportConfig}
              transition={{ ...springs.smooth, delay: idx * 0.08 }}
              className="relative group"
            >
              {/* Minimal Architectural Node */}
              <div className="absolute -left-[25px] sm:-left-[27px] top-5 w-3 h-3 bg-[#060907] border border-[#34d399] group-hover:bg-[#34d399] transition-colors z-10" />

              {/* Milestone Card */}
              <div className="border border-white/12 bg-[#0d130f] hover:border-[#34d399]/50 p-6 sm:p-7 transition-colors duration-300">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-3 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <span className="text-xl sm:text-2xl font-bold text-[#6ee7b7] tabular-nums">
                      {exp.year}
                    </span>
                    <span className="text-xs font-bold text-[#9eb2a4] flex items-center gap-1.5 uppercase tracking-wider">
                      {isEducation ? (
                        <GraduationCap className="w-3.5 h-3.5 text-[#34d399]" />
                      ) : (
                        <Briefcase className="w-3.5 h-3.5 text-[#34d399]" />
                      )}
                      <span>{exp.company}</span>
                    </span>
                  </div>

                  {exp.type && (
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-[#14221a] border border-white/12 text-[#6ee7b7] uppercase tracking-wider">
                      {exp.type}
                    </span>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#f2f6f3] mb-2 leading-snug">
                  {title}
                </h3>

                <p className="text-xs sm:text-sm text-[#c7d4cb] leading-relaxed whitespace-pre-line">
                  {desc}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
