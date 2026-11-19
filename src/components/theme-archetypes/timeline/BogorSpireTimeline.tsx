"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';
import { CloudRain, Compass, Briefcase, GraduationCap, Calendar } from 'lucide-react';
import { m as motion } from 'framer-motion';

export const BogorSpireTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full text-[#14271e] space-y-12">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs font-bold tracking-widest uppercase text-[#1f7a52] inline-flex items-center gap-1.5 justify-center">
          <CloudRain className="w-3.5 h-3.5 text-[#1f7a52]" />
          <span>{language === 'id' ? 'REKAM JEJAK & TONGGAK PERJALANAN' : 'CHRONOLOGY OF CRAFT & EXPERIENCE'}</span>
        </span>
        <h2 className="font-fraunces text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#14271e]">
          {language === 'id' ? 'Garis Waktu Karir & Dedikasi' : 'Career Journey & Milestones'}
        </h2>
        <p className="text-xs sm:text-sm text-[#5b7165]">
          {language === 'id'
            ? 'Perjalanan rekayasa sistem, pengalaman kerja nyata, dan dedikasi akademis di Kota Bogor'
            : 'Professional milestones, software engineering, and academic growth based in Bogor'}
        </p>
      </div>

      {/* Highland Botanical Chronology Spine */}
      <div className="max-w-3xl mx-auto relative pl-6 sm:pl-8 space-y-8 before:content-[''] before:absolute before:left-2 sm:before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-[#1f7a52] before:via-[#52b788] before:to-[#cfded4]">
        {experiences.map((exp, idx) => {
          const title = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
          const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);
          const isEducation = exp.company?.toLowerCase().includes('wikrama') || exp.company?.toLowerCase().includes('sekolah') || exp.company?.toLowerCase().includes('smk');

          return (
            <motion.div 
              key={exp.id || idx}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="relative group"
            >
              {/* Botanical Leaf / Dewdrop Node on Spine */}
              <div className="absolute -left-[27px] sm:-left-[29px] top-4 w-4 h-4 rounded-full bg-white border-2 border-[#1f7a52] group-hover:bg-[#1f7a52] group-hover:scale-125 transition-all shadow-xs flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1f7a52] group-hover:bg-white transition-colors" />
              </div>

              {/* Milestone Card */}
              <div className="rounded-2xl border border-[#cfded4] bg-white p-6 sm:p-7 shadow-xs hover:shadow-[0_12px_28px_rgba(31,122,82,0.08)] hover:border-[#1f7a52]/60 transition-all duration-300">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-3 border-b border-[#cfded4]">
                  <div className="flex items-center gap-2">
                    <span className="font-fraunces text-2xl sm:text-3xl font-semibold text-[#1f7a52]">
                      {exp.year}
                    </span>
                    <span className="text-[11px] font-bold text-[#5b7165] flex items-center gap-1 uppercase tracking-wider">
                      {isEducation ? (
                        <GraduationCap className="w-3.5 h-3.5 text-[#1f7a52]" />
                      ) : (
                        <Briefcase className="w-3.5 h-3.5 text-[#1f7a52]" />
                      )}
                      <span>{exp.company}</span>
                    </span>
                  </div>

                  {exp.type && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f0f4f1] border border-[#cfded4] text-[#1f7a52] uppercase">
                      {exp.type}
                    </span>
                  )}
                </div>

                <h3 className="font-fraunces text-lg sm:text-xl font-normal text-[#14271e] mb-2 leading-snug">
                  {title}
                </h3>

                <p className="text-xs sm:text-sm text-[#384c40] leading-relaxed whitespace-pre-line">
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

