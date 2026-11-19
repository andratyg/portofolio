"use client";

import React, { useMemo, useState, useEffect } from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { useTheme } from '../providers/ThemeContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { cn } from '@/lib/utils';
import { TechSkill } from '@/lib/types';
import { m as motion } from 'framer-motion';
import { Snowflake, Code2 } from 'lucide-react';
import { useAudioFX } from '../providers/AudioFXContext';
import { useThemeLayout } from '@/hooks/use-theme-layout';
import { LayoutFamily, ThemeTechStackVariantProps } from '@/types/theme-layout';

// Archetype Visualizers
import { HexMemoryVisualizer } from '../theme-archetypes/tech-stack/HexMemoryVisualizer';
import { SwissInvertVisualizer } from '../theme-archetypes/tech-stack/SwissInvertVisualizer';
import { SpatialSquircleVisualizer } from '../theme-archetypes/tech-stack/SpatialSquircleVisualizer';
import { JournalCoasterVisualizer } from '../theme-archetypes/tech-stack/JournalCoasterVisualizer';
import { CoastalPebbleVisualizer } from '../theme-archetypes/tech-stack/CoastalPebbleVisualizer';
import { PalaceZellijVisualizer } from '../theme-archetypes/tech-stack/PalaceZellijVisualizer';
import { ScrollCoinVisualizer } from '../theme-archetypes/tech-stack/ScrollCoinVisualizer';
import { CabinBaubleVisualizer } from '../theme-archetypes/tech-stack/CabinBaubleVisualizer';
import { DossierEvidenceVisualizer } from '../theme-archetypes/tech-stack/DossierEvidenceVisualizer';
import { BogorLoomVisualizer } from '../theme-archetypes/tech-stack/BogorLoomVisualizer';

export const defaultTechStack: TechSkill[] = [
  { id: 'nextjs', name: 'Next.js', icon: 'nextjs', level: 90, color: 'from-white to-gray-400', category: 'Daily Driver' },
  { id: 'react', name: 'React', icon: 'react', level: 90, color: 'from-cyan-400 to-blue-500', category: 'Daily Driver' },
  { id: 'typescript', name: 'TypeScript', icon: 'typescript', level: 85, color: 'from-blue-400 to-blue-600', category: 'Daily Driver' },
  { id: 'tailwindcss', name: 'Tailwind CSS', icon: 'tailwind', level: 95, color: 'from-teal-400 to-cyan-500', category: 'Daily Driver' },
  { id: 'firebase', name: 'Firebase', icon: 'firebase', level: 85, color: 'from-amber-400 to-orange-500', category: 'Daily Driver' },
  { id: 'javascript', name: 'JavaScript', icon: 'javascript', level: 90, color: 'from-yellow-400 to-yellow-500', category: 'Working Knowledge' },
  { id: 'nodejs', name: 'Node.js', icon: 'nodejs', level: 80, color: 'from-green-400 to-emerald-600', category: 'Working Knowledge' },
  { id: 'htmlcss', name: 'HTML & CSS', icon: 'html', level: 95, color: 'from-orange-400 to-red-500', category: 'Working Knowledge' },
  { id: 'git', name: 'Git & GitHub', icon: 'git', level: 85, color: 'from-red-400 to-orange-500', category: 'Tools & Ecosystem' },
  { id: 'figma', name: 'Figma', icon: 'figma', level: 75, color: 'from-purple-400 to-pink-500', category: 'Tools & Ecosystem' },
  { id: 'vercel', name: 'Vercel', icon: 'vercel', level: 85, color: 'from-gray-300 to-gray-500', category: 'Tools & Ecosystem' },
  { id: 'framermotion', name: 'Framer Motion', icon: 'framermotion', level: 80, color: 'from-pink-400 to-purple-500', category: 'Tools & Ecosystem' },
];

const preferredCategoryOrder = [
  'Daily Driver',
  'Working Knowledge',
  'Frontend',
  'Backend',
  'Database',
  'Mobile',
  'Tools & Ecosystem',
  'Tools',
  'Design',
  'Other',
];

function categoryLabel(category: string, language: string) {
  const dict: Record<string, { id: string; en: string }> = {
    'all': { id: 'Semua', en: 'All' },
    'Daily Driver': { id: 'Teknologi Utama', en: 'Core Stack' },
    'Working Knowledge': { id: 'Pengalaman Praktis', en: 'Working Knowledge' },
    'Frontend': { id: 'Frontend & Antarmuka', en: 'Frontend & UI' },
    'Backend': { id: 'Backend & Server', en: 'Backend & APIs' },
    'Database': { id: 'Basis Data & Penyimpanan', en: 'Databases & Storage' },
    'Mobile': { id: 'Pengembangan Mobile', en: 'Mobile Development' },
    'Tools & Ecosystem': { id: 'Tools & Ekosistem', en: 'Tools & Ecosystem' },
    'Tools': { id: 'Tools & DevOps', en: 'Tools & DevOps' },
    'Design': { id: 'Desain & UI/UX', en: 'Design & UI/UX' },
    'Other': { id: 'Teknologi Lainnya', en: 'Other Technologies' },
  };

  if (dict[category]) {
    return language === 'id' ? dict[category].id : dict[category].en;
  }
  return category;
}

const VISUALIZERS: Record<string, React.FC<ThemeTechStackVariantProps>> = {
  dark: HexMemoryVisualizer,
  light: SwissInvertVisualizer,
  editorial: SwissInvertVisualizer,
  liquid: SpatialSquircleVisualizer,
  catppuccin: JournalCoasterVisualizer,
  sunset: CoastalPebbleVisualizer,
  ramadan: PalaceZellijVisualizer,
  imlek: ScrollCoinVisualizer,
  natal: CabinBaubleVisualizer,
  dossier: DossierEvidenceVisualizer,
  bogor: BogorLoomVisualizer,
};

const LAYOUT_FAMILY_FALLBACKS: Record<LayoutFamily, React.FC<ThemeTechStackVariantProps>> = {
  terminal: HexMemoryVisualizer,
  editorial: SwissInvertVisualizer,
  spatial: SpatialSquircleVisualizer,
  journal: JournalCoasterVisualizer,
  coastal: CoastalPebbleVisualizer,
  palace: PalaceZellijVisualizer,
  scroll: ScrollCoinVisualizer,
  cabin: CabinBaubleVisualizer,
  dossier: DossierEvidenceVisualizer,
  bogor: BogorLoomVisualizer,
};

export const TechStack: React.FC = () => {
  const { language } = useLanguage();
  const { theme } = useTheme();
  const { layoutFamily } = useThemeLayout();
  const { techSkills, profile } = useProjectStore();
  const { play } = useAudioFX();

  const [mounted, setMounted] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? theme : 'light';

  const skills: TechSkill[] = useMemo(() => {
    if (techSkills && techSkills.length > 0) {
      return techSkills;
    }
    return defaultTechStack;
  }, [techSkills]);

  const categories = useMemo(() => {
    const rawCategories = Array.from(
      new Set(skills.map((item) => item.category?.trim()).filter(Boolean))
    ) as string[];

    const sorted = rawCategories.sort((a, b) => {
      const idxA = preferredCategoryOrder.indexOf(a);
      const idxB = preferredCategoryOrder.indexOf(b);
      if (idxA === -1 && idxB === -1) return a.localeCompare(b);
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });

    return ['all', ...sorted];
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (activeCategory === 'all') return skills;
    return skills.filter((item) => item.category === activeCategory);
  }, [skills, activeCategory]);

  const VisualizerComponent = 
    VISUALIZERS[currentTheme] ||
    LAYOUT_FAMILY_FALLBACKS[layoutFamily] ||
    HexMemoryVisualizer;

  return (
    <section 
      id="skills" 
      className={cn(
        "relative py-24 sm:py-32 overflow-hidden transition-colors duration-500 scroll-mt-16 sm:scroll-mt-20 md:scroll-mt-24",
        currentTheme === 'dark' ? "bg-slate-950" : "bg-background"
      )}
    >
      {/* Decorative Atmosphere & Lighting per Theme */}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
          {/* Top Primary Ambient Gradient (pure CSS radial, zero GPU blur overhead) */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(14,165,233,0.10),transparent)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_15%_25%,rgba(16,185,129,0.05),transparent)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_85%_75%,rgba(99,102,241,0.05),transparent)]" />

          {/* High-Tech Dot Matrix / Blueprint Grid with Soft Radial Vignette Mask */}
          <div 
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage: 'radial-gradient(rgba(56, 189, 248, 0.28) 1.2px, transparent 1.2px)',
              backgroundSize: '28px 28px',
              maskImage: 'radial-gradient(ellipse at 50% 45%, black 35%, transparent 80%)',
              WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, black 35%, transparent 80%)',
            }}
          />

          {/* High-Tech Accent Laser Lines */}
          <div className="absolute top-16 left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-500/20 to-transparent" />
          <div className="absolute bottom-20 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent" />
        </div>
      )}

      {currentTheme === 'liquid' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_20%,rgba(0,122,255,0.06)_0%,transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_80%,rgba(99,102,241,0.04)_0%,transparent_60%)]" />
        </div>
      )}

      {currentTheme === 'sunset' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
          <div className="absolute top-0 left-0 right-0 h-[300px] bg-gradient-to-b from-orange-500/8 via-amber-500/3 to-transparent" />
        </div>
      )}

      {currentTheme === 'catppuccin' && (
        <div className="absolute inset-0 pointer-events-none opacity-20 select-none journal-grain-overlay" aria-hidden="true" />
      )}

      {currentTheme === 'light' && (
        <div className="absolute inset-0 editorial-grid-bg opacity-15 pointer-events-none select-none" aria-hidden="true" />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-4">
          {currentTheme === 'dark' ? (
            <div className="inline-flex items-center gap-2 text-xs text-sky-400 bg-slate-900 border border-primary/30 px-3.5 py-1 rounded-full font-semibold shadow-xs">
              <span>{language === 'id' ? 'Keahlian Teknologi & Ekosistem Web' : 'Technologies & Web Ecosystem'}</span>
            </div>
          ) : currentTheme === 'catppuccin' ? (
            <div className="inline-flex items-center gap-2 font-serif text-xs text-amber-800 dark:text-amber-300 bg-amber-100/60 dark:bg-amber-950/40 px-3 py-1 rounded-full border border-amber-900/15">
              <span>{language === 'id' ? 'Peralatan & Piranti Lunak' : 'Craft & Tools'}</span>
            </div>
          ) : currentTheme === 'ramadan' ? (
            <div className="inline-flex items-center gap-2 font-serif text-xs text-amber-400 bg-emerald-950/60 border border-amber-500/30 px-3 py-1 rounded-full">
              <span>{language === 'id' ? 'Diwan Keahlian Rekayasa' : 'Engineering Capabilities'}</span>
            </div>
          ) : currentTheme === 'imlek' ? (
            <div className="inline-flex items-center gap-2 font-serif text-xs text-amber-300 bg-red-950/60 border border-amber-500/30 px-3 py-1 rounded-full">
              <span className="w-3 h-4 rounded-[40%_40%_35%_35%] bg-gradient-to-b from-amber-400 to-amber-600 border border-amber-300/50 shadow-[0_0_6px_rgba(234,179,8,0.5)] inline-block shrink-0" />
              <span>技艺精选 · {language === 'id' ? 'Keahlian Terpilih' : 'Core Capabilities'}</span>
            </div>
          ) : currentTheme === 'natal' ? (
            <div className="inline-flex items-center gap-2 font-serif text-xs text-rose-300 bg-emerald-950/60 border border-rose-500/30 px-3.5 py-1 rounded-full">
              <Snowflake className="w-3.5 h-3.5 text-cyan-300 animate-spin-slow" />
              <span>{language === 'id' ? 'Kompilasi Alat Kerja' : 'Workshop Toolkit'}</span>
            </div>
          ) : currentTheme === 'bogor' ? (
            <div className="inline-flex items-center gap-2 text-xs text-[#1f7a52] bg-white border border-[#cfded4] px-4 py-1.5 rounded-full font-bold uppercase tracking-wider shadow-2xs">
              <Code2 className="w-3.5 h-3.5 text-[#1f7a52]" />
              <span>{language === 'id' ? 'ARSITEKTUR & ALAT KERJA REKAYASA' : 'ENGINEERING ARCHITECTURE & TOOLKIT'}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase">
              <span>{language === 'id' ? 'EKOSISTEM TEKNOLOGI' : 'TECHNOLOGY STACK'}</span>
            </div>
          )}

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-foreground">
            {language === 'id'
              ? (profile?.techStackTitleId || 'Teknologi yang Saya Gunakan')
              : (profile?.techStackTitleEn || 'Technologies & Ecosystem')}
          </h2>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {language === 'id'
              ? (profile?.techStackSubtitleId || 'Dikelompokkan berdasarkan pengalaman praktik dan penggunaan dalam proyek, berfokus pada ekosistem web modern dan performa tinggi.')
              : (profile?.techStackSubtitleEn || 'Organized by practical experience and production usage, focusing on modern web ecosystem and top-tier performance.')}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-10 max-w-3xl mx-auto">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            const count = cat === 'all' 
              ? skills.length 
              : skills.filter(s => s.category === cat).length;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  play('tab');
                }}
                onMouseEnter={() => play('hover')}
                className={cn(
                  "relative px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 select-none cursor-pointer flex items-center gap-2",
                  isActive
                    ? "text-primary-foreground shadow-sm"
                    : currentTheme === 'dark'
                      ? "text-slate-400 hover:text-slate-100 hover:bg-slate-900/80 border border-slate-800/80 backdrop-blur-md"
                      : currentTheme === 'liquid'
                        ? "text-slate-700 hover:text-slate-950 bg-white/75 hover:bg-white border border-white/80 shadow-xs backdrop-blur-md"
                      : currentTheme === 'ramadan'
                        ? "text-amber-200/90 hover:text-amber-100 bg-emerald-950/70 hover:bg-emerald-900/80 border border-amber-500/30 backdrop-blur-md"
                      : currentTheme === 'imlek'
                        ? "text-yellow-200/90 hover:text-yellow-100 bg-red-950/70 hover:bg-red-900/80 border border-amber-500/30 backdrop-blur-md"
                      : currentTheme === 'catppuccin'
                        ? "text-amber-900/80 hover:text-amber-950 bg-amber-100/60 hover:bg-amber-200/60 border border-amber-900/20"
                      : currentTheme === 'sunset'
                        ? "text-slate-700 hover:text-orange-600 bg-white/75 hover:bg-white border border-white/80 shadow-xs"
                      : currentTheme === 'natal'
                        ? "text-slate-200 hover:text-white bg-slate-900/70 hover:bg-slate-800/80 border border-sky-400/30"
                      : currentTheme === 'dossier'
                        ? "text-stone-700 hover:text-stone-900 bg-stone-200/70 hover:bg-stone-300/80 border border-stone-400/40"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTechCategory"
                    className={cn(
                      "absolute inset-0 rounded-xl",
                      currentTheme === 'dark' && "bg-primary text-slate-950 shadow-[0_0_15px_rgba(59,130,246,0.4)]",
                      currentTheme === 'catppuccin' && "bg-amber-800 text-[#fffcf7] craft-stitched-border shadow-md",
                      currentTheme === 'sunset' && "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20",
                      currentTheme === 'ramadan' && "bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-emerald-950 font-black shadow-[0_6px_20px_rgba(250,204,21,0.4)]",
                      currentTheme === 'imlek' && "bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-red-950 font-black border border-yellow-300 shadow-[0_6px_20px_rgba(245,158,11,0.4)]",
                      currentTheme === 'natal' && "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 font-black shadow-md shadow-sky-500/30",
                      currentTheme === 'liquid' && "bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 text-white shadow-[0_6px_20px_rgba(0,122,255,0.35)]",
                      currentTheme === 'dossier' && "bg-stone-900 text-stone-100 shadow-xs",
                      currentTheme === 'light' && "bg-primary text-primary-foreground shadow-sm"
                    )}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {categoryLabel(cat, language)}
                  <span className={cn(
                    "text-[11px] px-1.5 py-0.5 rounded-full font-mono font-bold transition-colors",
                    isActive 
                      ? (currentTheme === 'dark' || currentTheme === 'ramadan' || currentTheme === 'natal' ? "bg-black/20 text-current" : "bg-white/25 text-current") 
                      : "bg-muted text-muted-foreground"
                  )}>
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Archetype Visualizer Slot with Reserved Minimum Height (CLS = 0.000) */}
        <div className="min-h-[480px] w-full flex items-center justify-center">
          <VisualizerComponent
            layoutFamily={layoutFamily}
            currentTheme={currentTheme}
            skills={filteredSkills}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            categories={categories}
            language={language}
            onHoverSkill={() => play('hover')}
          />
        </div>

      </div>
    </section>
  );
};
