"use client";

import React, { useState } from 'react';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { DOSSIER_DATA } from '@/data/dossierData';
import { TechIcon } from '@/components/common/TechIcon';
import { StampBadge } from '@/components/common/StampBadge';
import { cn } from '@/lib/utils';
import { CheckCircle2, Sliders, Layers, Terminal, Sparkles } from 'lucide-react';

export const SkillsSection: React.FC = () => {
  const { language } = useLanguage();
  const { techSkills: storeTechSkills } = useProjectStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const hasStoreSkills = storeTechSkills && storeTechSkills.length > 0;

  const categories = [
    { id: 'all', labelId: 'Semua Bidang', labelEn: 'All Fields' },
    { id: 'frontend', labelId: 'Frontend Systems', labelEn: 'Frontend Systems' },
    { id: 'backend', labelId: 'Backend & Cloud', labelEn: 'Backend & Cloud' },
    { id: 'tools', labelId: 'DevOps & Tooling', labelEn: 'DevOps & Tooling' },
    { id: 'other', labelId: 'Lainnya / UI', labelEn: 'Other / UI' },
  ];

  // Map live store skills or fallback to dossier seed
  const displaySkills = hasStoreSkills
    ? storeTechSkills.map((s, idx) => ({
        id: s.id || `skill-${idx}`,
        name: s.name,
        category: s.category || 'frontend',
        level: s.level || 85,
        proficiencyBadge: (s.level || 85) >= 90 ? 'EXPERT' : 'ADVANCED',
        icon: s.name.toLowerCase().replace(/[^a-z0-9]/g, ''),
        evaluationId: `Penguasaan tingkat ${s.level || 85}% dalam rekayasa sistem ${s.name} di lingkungan produksi.`,
        evaluationEn: `Demonstrated ${s.level || 85}% operational proficiency in production-grade ${s.name} systems.`,
      }))
    : DOSSIER_DATA.skills;

  const filteredSkills = selectedCategory === 'all'
    ? displaySkills
    : displaySkills.filter(s => s.category.toLowerCase().includes(selectedCategory) || (selectedCategory === 'other' && !['frontend', 'backend', 'tools'].includes(s.category.toLowerCase())));

  return (
    <div className="space-y-8 text-stone-900 font-sans">
      {/* Header Document Sheet Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-stone-800/20">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-amber-900 font-black uppercase tracking-wider mb-1">
            <span className="w-2.5 h-2.5 bg-blue-700 rounded-xs inline-block" />
            <span>RECORD // SEC-02</span>
            <span>·</span>
            <span>TECHNICAL CAPABILITY REPORT</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-900 font-mono uppercase">
            {language === 'id' ? 'EVALUASI KOMPETENSI TEKNIS' : 'TECHNICAL PROFICIENCY MATRIX'}
          </h2>
          <p className="text-xs sm:text-sm font-mono text-stone-600 mt-0.5">
            {language === 'id' 
              ? 'Laporan hasil evaluasi penguasaan teknologi & arsitektur sistem perangkat lunak terverifikasi database' 
              : 'Evaluated assessment logs of core software systems, frameworks, and tooling'}
          </p>
        </div>

        {/* Top Right Stamp */}
        <div className="flex items-center gap-3">
          <StampBadge text="TESTED" subtext="BENCHMARK 100%" variant="green" size="sm" rotation={-3} />
        </div>
      </div>

      {/* Filter Rubric Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar font-mono text-xs">
        <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
          <Sliders className="w-3.5 h-3.5" />
          FILTER:
        </span>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={cn(
              "px-3 py-1.5 rounded-xs border font-bold uppercase transition-all whitespace-nowrap cursor-pointer",
              selectedCategory === cat.id
                ? "bg-stone-800 text-stone-100 border-stone-900 shadow-xs"
                : "bg-white/80 hover:bg-stone-100 text-stone-700 border-stone-300"
            )}
          >
            {language === 'id' ? cat.labelId : cat.labelEn}
          </button>
        ))}
      </div>

      {/* Skills Evaluation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSkills.map((skill, idx) => (
          <div
            key={skill.id}
            className="p-4 sm:p-5 rounded-xs bg-white/70 border-2 border-stone-800/15 shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:border-stone-800/40 transition-all flex flex-col justify-between"
          >
            <div>
              {/* Skill Top Bar */}
              <div className="flex items-start justify-between gap-3 mb-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xs bg-stone-100 border border-stone-300 flex items-center justify-center shrink-0 shadow-xs">
                    <TechIcon name={skill.name || skill.icon} size={22} />
                  </div>
                  <div>
                    <h3 className="font-mono text-sm font-black uppercase text-stone-900 leading-tight">
                      {skill.name}
                    </h3>
                    <span className="font-mono text-[10px] uppercase font-bold text-stone-500">
                      CATEGORY: {skill.category}
                    </span>
                  </div>
                </div>

                {/* Rating Badge */}
                <span className={cn(
                  "font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded-xs border",
                  skill.proficiencyBadge === 'EXPERT'
                    ? "bg-red-50 text-red-800 border-red-300"
                    : "bg-blue-50 text-blue-800 border-blue-300"
                )}>
                  {skill.proficiencyBadge}
                </span>
              </div>

              {/* Tactical Progress Meter */}
              <div className="my-3 space-y-1">
                <div className="flex items-center justify-between font-mono text-[11px] text-stone-600">
                  <span className="uppercase tracking-wider">INDEX: {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}</span>
                  <span className="font-bold text-stone-900">{skill.level}% OPERATIONAL</span>
                </div>
                <div className="w-full h-2 rounded-xs bg-stone-200 border border-stone-300/80 overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-stone-700 to-red-800 rounded-xs transition-all duration-500"
                    style={{ width: `${skill.level}%` }}
                  />
                </div>
              </div>

              {/* Evaluation Field Notes */}
              <p className="text-xs text-stone-700 leading-relaxed font-sans mt-2">
                {language === 'id' ? skill.evaluationId : skill.evaluationEn}
              </p>
            </div>

            {/* Bottom Status Tag */}
            <div className="mt-4 pt-2 border-t border-stone-200/80 flex items-center justify-between text-[10px] font-mono text-stone-500 uppercase">
              <span>STATUS: VERIFIED</span>
              <span>INSPECTION: PASSED</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
