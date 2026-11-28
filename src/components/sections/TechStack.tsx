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
import { AnimeOceanAtmosphere } from '@/components/motion/AmbientSceneMotion';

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
  const { techSkills, profile, isLoading } = useProjectStore();
  const { play } = useAudioFX();

  const [mounted, setMounted] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? theme : 'light';

  // Only real skills from Firestore. defaultTechStack is seed data for /admin,
  // never shown publicly: its percentages were never measured.
  const skills: TechSkill[] = techSkills ?? [];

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
        currentTheme === 'dark'
          ? "bg-[#0e0a1a] text-[#f7f5fc]"
          : currentTheme === 'light'
            ? "bg-gradient-to-b from-[#124899] via-[#14438e] to-[#133e84] text-white"
            : currentTheme === 'bogor'
              ? "bg-[#060907] text-[#f2f6f3]"
              : "bg-background"
      )}
    >
      {/* Decorative Atmosphere & Lighting per Theme */}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_70%_50%,rgba(245,158,11,0.08),rgba(109,87,168,0.06)_50%,transparent_80%)]" />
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
        <AnimeOceanAtmosphere rayDirection="right" />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-4">
          {currentTheme === 'dark' ? (
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b5acd1] block">
              {language === 'id' ? 'Keahlian Teknologi & Ekosistem Web' : 'Technologies & Web Ecosystem'}
            </span>
          ) : currentTheme === 'light' ? (
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/12 border border-white/25 text-xs font-bold uppercase tracking-widest text-sky-100">
              {language === 'id' ? 'Ekosistem Teknologi' : 'Technology Sanctuary'}
            </span>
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
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#6ee7b7] block">
              {language === 'id' ? '03 / Ekosistem Teknologi' : '03 / Technology Toolchain'}
            </span>
          ) : (
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase">
              <span>{language === 'id' ? 'EKOSISTEM TEKNOLOGI' : 'TECHNOLOGY STACK'}</span>
            </div>
          )}

          <h2 className={cn(
            "text-3xl sm:text-4xl md:text-5xl font-black tracking-tight",
            currentTheme === 'light' ? "text-white font-headline" : "text-foreground"
          )}>
            {language === 'id'
              ? (profile?.techStackTitleId || 'Teknologi yang Saya Gunakan')
              : (profile?.techStackTitleEn || 'Technologies & Ecosystem')}
          </h2>

          <p className={cn(
            "text-sm sm:text-base leading-relaxed",
            currentTheme === 'light' ? "text-sky-100/90" : "text-muted-foreground"
          )}>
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
                  "relative px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 select-none cursor-pointer flex items-center gap-2 min-h-[40px]",
                  currentTheme === 'bogor' && "rounded-sm",
                  isActive
                    ? currentTheme === 'bogor'
                      ? "text-[#05120b] shadow-sm"
                      : "text-white shadow-sm"
                    : currentTheme === 'light'
                      ? "text-sky-100 hover:text-white bg-white/10 hover:bg-white/20 border border-white/20"
                      : currentTheme === 'dark'
                      ? "text-[#b5acd1] hover:text-white hover:bg-[#1e1636] border border-[#4c3d75]/50 backdrop-blur-md"
                      : currentTheme === 'bogor'
                      ? "text-[#9eb2a4] hover:text-[#f2f6f3] bg-[#0d130f] hover:bg-[#151e18] border border-white/12"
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
                      "absolute inset-0 rounded-full",
                      currentTheme === 'dark' && "bg-amber-400 text-[#0e0a1a] shadow-[0_0_18px_rgba(245,158,11,0.35)]",
                      currentTheme === 'catppuccin' && "bg-amber-800 text-[#fffcf7] craft-stitched-border shadow-md",
                      currentTheme === 'sunset' && "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20",
                      currentTheme === 'ramadan' && "bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-emerald-950 font-black shadow-[0_6px_20px_rgba(250,204,21,0.4)]",
                      currentTheme === 'imlek' && "bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-red-950 font-black border border-yellow-300 shadow-[0_6px_20px_rgba(245,158,11,0.4)]",
                      currentTheme === 'natal' && "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 font-black shadow-md shadow-sky-500/30",
                      currentTheme === 'liquid' && "bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 text-white shadow-[0_6px_20px_rgba(0,122,255,0.35)]",
                      currentTheme === 'dossier' && "bg-stone-900 text-stone-100 shadow-xs",
                      currentTheme === 'bogor' && "rounded-sm bg-[#34d399]",
                      currentTheme === 'light' && "bg-[#d13252] text-white shadow-[0_6px_18px_rgba(209,50,82,0.4)]"
                    )}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {categoryLabel(cat, language)}
                  <span className={cn(
                    "text-[11px] px-1.5 py-0.5 rounded-full font-mono font-bold transition-colors",
                    isActive 
                      ? (currentTheme === 'dark' || currentTheme === 'ramadan' || currentTheme === 'natal' || currentTheme === 'bogor' ? "bg-black/20 text-current" : "bg-white/25 text-current") 
                      : currentTheme === 'light'
                        ? "bg-white/15 text-sky-100"
                        : currentTheme === 'bogor'
                          ? "rounded-sm bg-white/8 text-[#9eb2a4]"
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
        <div className={cn("w-full flex items-center justify-center", (isLoading || filteredSkills.length > 0) && "min-h-[480px]")}>
          {filteredSkills.length > 0 && (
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
          )}
        </div>

      </div>
    </section>
  );
};
