"use client";

import React from 'react';
import { ThemeTimelineVariantProps } from '@/types/theme-layout';
import { StampBadge } from '@/components/common/StampBadge';
import { PaperClip } from '@/components/common/PaperClip';
import { Clock, MapPin, Briefcase, FileText } from 'lucide-react';

export const DossierIncidentTimeline: React.FC<ThemeTimelineVariantProps> = ({
  experiences,
  language,
}) => {
  return (
    <div className="w-full font-mono text-stone-900 space-y-12">
      {/* Dossier Timeline Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-[#ded0b3] border-2 border-stone-800/30 text-xs font-black text-stone-900">
          <span className="w-2 h-2 rounded-full bg-red-700 animate-pulse" />
          <span>{language === 'id' ? 'LOG_INSIDEN // ARSIP KRONOLOGIS MISI' : 'INCIDENT_LOG // CHRONOLOGICAL CAREER DISPATCH'}</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-black text-stone-900 tracking-tight uppercase">
          {language === 'id' ? 'REKAM JEJAK LAPANGAN' : 'OPERATIONAL MILESTONES'}
        </h2>
        <p className="text-xs text-stone-600 font-sans">
          {language === 'id'
            ? 'Arsip kronologis peran, penugasan institusi, dan evolusi kapabilitas teknik perangkat lunak'
            : 'Chronological mission log detailing roles, station assignments, and system engineering trajectory'}
        </p>
      </div>

      {/* Central Manila Spine Timeline */}
      <div className="relative max-w-4xl mx-auto">
        {/* Vertical Red Stitch / Manila Crease Center Spine */}
        <div className="absolute top-0 bottom-0 left-6 md:left-1/2 md:-translate-x-1/2 w-0.5 bg-stone-800/30 border-l border-dashed border-red-800/60" />

        <div className="space-y-10 relative z-10">
          {experiences.map((exp, idx) => {
            const isEven = idx % 2 === 0;
            const logRef = `INC-${exp.year || '2026'}-0${idx + 1}`;
            const title = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
            const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);

            return (
              <div 
                key={exp.id || idx}
                className={`flex flex-col md:flex-row items-start ${isEven ? 'md:flex-row-reverse' : ''} gap-6 md:gap-8`}
              >
                {/* Content Card (Half Width) */}
                <div className="w-full md:w-[calc(50%-2rem)] pl-12 md:pl-0">
                  <div className="relative p-5 rounded-xs bg-white border-2 border-stone-800/20 shadow-[0_6px_20px_rgba(0,0,0,0.06)] hover:border-stone-800/40 transition-all group">
                    <PaperClip position={isEven ? "top-left" : "top-right"} variant="brass" size="sm" />

                    {/* Incident Log Header */}
                    <div className="flex items-center justify-between text-[11px] pb-2 mb-3 border-b border-stone-200 text-stone-600">
                      <span className="font-black text-amber-950 uppercase">{logRef}</span>
                      <span className="px-2 py-0.5 rounded-xs bg-stone-100 border border-stone-300 text-stone-900 font-black">
                        {exp.year}
                      </span>
                    </div>

                    <h3 className="text-base font-black uppercase text-stone-900 group-hover:text-red-800 transition-colors">
                      {title}
                    </h3>
                    
                    <div className="text-xs text-amber-900 font-bold mt-1 mb-2.5 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-stone-500" />
                      <span>{exp.company}</span>
                    </div>

                    <p className="font-sans text-xs text-stone-700 leading-relaxed">
                      {desc}
                    </p>

                    <div className="mt-4 pt-2 border-t border-stone-100 flex items-center justify-between text-[10px] text-stone-500 uppercase">
                      <span>{language === 'id' ? 'STATUS: TERCATAT' : 'STATUS: RECORDED'}</span>
                      <StampBadge text={language === 'id' ? 'TERLOG' : 'LOGGED'} variant="blue" size="sm" rotation={-2} />
                    </div>
                  </div>
                </div>

                {/* Central Pin Node */}
                <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-[#ded0b3] border-2 border-stone-800 shadow-md flex items-center justify-center z-20">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-800 shadow-inner" />
                </div>

                {/* Empty opposite spacer for desktop alignment */}
                <div className="hidden md:block md:w-[calc(50%-2rem)]" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
