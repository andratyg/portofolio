"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { useTheme } from '../providers/ThemeContext';
import { useThemeLayout } from '@/hooks/use-theme-layout';
import { useEditableContent } from '@/stores/ContentStore';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Search, Globe, Eye, ArrowRight, ArrowLeft, FolderGit2, Snowflake, Moon, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useProjectStore } from '@/stores/ProjectStore';
import { cn } from '@/lib/utils';
import { Project } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '../ui/carousel';
import { m as motion, AnimatePresence } from 'framer-motion';
import { springs } from '@/components/motion/motion-config';

// Archetypes
import { TerminalProjectCard } from '@/components/theme-archetypes/portfolio/TerminalProjectCard';
import { SwissProjectCard } from '@/components/theme-archetypes/portfolio/SwissProjectCard';
import { SpatialProjectCard } from '@/components/theme-archetypes/portfolio/SpatialProjectCard';
import { JournalProjectCard } from '@/components/theme-archetypes/portfolio/JournalProjectCard';
import { CoastalProjectCard } from '@/components/theme-archetypes/portfolio/CoastalProjectCard';
import { PalaceProjectCard } from '@/components/theme-archetypes/portfolio/PalaceProjectCard';
import { ScrollProjectCard } from '@/components/theme-archetypes/portfolio/ScrollProjectCard';
import { CabinProjectCard } from '@/components/theme-archetypes/portfolio/CabinProjectCard';
import { DossierProjectCard } from '@/components/theme-archetypes/portfolio/DossierProjectCard';
import { BogorProjectCard } from '@/components/theme-archetypes/portfolio/BogorProjectCard';
import { DarkFocalDeckStage } from '@/components/theme-archetypes/portfolio/DarkFocalDeckStage';
import { LightOceanDeckStage } from '@/components/theme-archetypes/portfolio/LightOceanDeckStage';
import { AnimeOceanAtmosphere, AnimeForestMist } from '@/components/motion/AmbientSceneMotion';
import { ProjectDetailModal } from '@/components/common/ProjectDetailModal';

const CATEGORIES = ['all', 'web', 'ui', 'backend'] as const;
const SORT_OPTIONS = ['newest', 'oldest', 'asc', 'desc'] as const;

interface PortfolioProps {
  initialProjects?: Project[];
}

export const Portfolio = ({ initialProjects }: PortfolioProps) => {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const currentTheme = mounted ? theme : 'light';

  const { portfolioTitle: storeTitle, portfolioSubtitle: storeSubtitle } = useEditableContent(language);
  const { projects: storeProjects, profile, isLoading: storeLoading, error } = useProjectStore();

  const portfolioTitle = language === 'id'
    ? (profile?.portfolioTitleId || storeTitle || t.navPortfolio)
    : (profile?.portfolioTitleEn || storeTitle || t.navPortfolio);

  const portfolioSubtitle = language === 'id'
    ? (profile?.portfolioSubtitleId || storeSubtitle)
    : (profile?.portfolioSubtitleEn || storeSubtitle);

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setIsProjectModalOpen(true);
  };

  const projects = useMemo(
    () => (storeProjects.length > 0 ? storeProjects : (initialProjects ?? [])),
    [storeProjects, initialProjects]
  );
  const isLoading = storeLoading && projects.length === 0;
  
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('all');
  const [selectedTech, setSelectedTech] = useState<string>('all');
  const [sortBy, setSortBy] = useState<(typeof SORT_OPTIONS)[number]>('newest');
  const [search, setSearch] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  // Carousel Pagination & Next/Prev Controls State
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [totalSlides, setTotalSlides] = useState(0);

  useEffect(() => {
    if (!carouselApi) return;
    setTotalSlides(carouselApi.scrollSnapList().length);
    setCurrentSlide(carouselApi.selectedScrollSnap() + 1);

    const onSelect = () => {
      setCurrentSlide(carouselApi.selectedScrollSnap() + 1);
    };

    carouselApi.on("select", onSelect);
    carouselApi.on("reInit", () => {
      setTotalSlides(carouselApi.scrollSnapList().length);
      setCurrentSlide(carouselApi.selectedScrollSnap() + 1);
    });

    return () => {
      carouselApi.off("select", onSelect);
    };
  }, [carouselApi]);

  useEffect(() => { setIsVisible(true); }, []);

  const uniqueTechs = useMemo(() => {
    const set = new Set<string>();
    projects.forEach(p => (p.technologies || []).forEach(t => set.add(t)));
    return Array.from(set).sort();
  }, [projects]);

  const processedProjects = useMemo(() => {
    const getTitle = (p: Project) => language === 'id' ? (p.titleId || p.titleEn || '') : (p.titleEn || p.titleId || '');
    
    const filtered = projects.filter(p => {
      const title = getTitle(p);
      const safeSearch = search.toLowerCase();
      const matchesFilter = filter === 'all' || p.type === filter;
      const matchesTech = selectedTech === 'all' || (p.technologies || []).includes(selectedTech);
      const matchesSearch = title.toLowerCase().includes(safeSearch) || (p.technologies || []).some(tech => tech.toLowerCase().includes(safeSearch));
      return matchesFilter && matchesTech && matchesSearch;
    });

    const sorted = [...filtered];

    switch (sortBy) {
      case 'asc':
        sorted.sort((a, b) => getTitle(a).localeCompare(getTitle(b)));
        break;
      case 'desc':
        sorted.sort((a, b) => getTitle(b).localeCompare(getTitle(a)));
        break;
      case 'oldest':
        sorted.sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));
        break;
      case 'newest':
      default:
        sorted.sort((a, b) => parseInt(b.id, 10) - parseInt(a.id, 10));
        break;
    }

    return sorted;
  }, [projects, language, search, filter, selectedTech, sortBy]);

  const projectSchema = useMemo(() => {
    if (!projects || projects.length === 0) return null;
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "itemListElement": projects.map((p, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "SoftwareApplication",
          "name": p.titleId || p.titleEn,
          "description": p.shortDescriptionId || p.shortDescriptionEn,
          "url": typeof p.demoUrl === 'string' && p.demoUrl.startsWith('http') ? p.demoUrl : undefined,
          "image": p.imageUrl,
          "applicationCategory": p.type,
          "operatingSystem": "Web",
          "keywords": (p.technologies || []).join(", "),
          "author": {
            "@type": "Person",
            "name": "Nara Andra Tyaga"
          }
        }
      }))
    };
  }, [projects]);

  return (
    <section 
      id="portfolio" 
      className={cn(
        "py-20 md:py-28 pb-28 md:pb-36 relative overflow-hidden transition-colors duration-500 min-h-[850px] scroll-mt-16 sm:scroll-mt-20 md:scroll-mt-24",
        currentTheme === 'dark'
          ? "bg-gradient-to-b from-[#0e0a1a] via-[#1c1330] to-[#0e0a1a] text-[#f7f5fc]"
          : currentTheme === 'light'
            ? "bg-gradient-to-b from-[#133e84] via-[#11397c] to-[#0f3470] text-white"
            : currentTheme === 'bogor'
              ? "bg-[#060907] text-[#f2f6f3]"
              : "bg-background"
      )}
    >
      {projectSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(projectSchema) }}
        />
      )}

      {/* Decorative patterns per theme */}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_15%,rgba(109,87,168,0.14),rgba(245,158,11,0.04)_50%,transparent_80%)] pointer-events-none" />
      )}
      {currentTheme === 'bogor' && (
        <AnimeForestMist />
      )}
      {currentTheme === 'light' && (
        <>
          <AnimeOceanAtmosphere rayDirection="left" />
          <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-b from-transparent via-[#7fb8ec]/35 to-[#f4f9fe] pointer-events-none" aria-hidden="true" />
        </>
      )}

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-7xl">
        
        {/* Section Header */}
        <div className="mb-12 md:mb-16 text-center max-w-3xl mx-auto space-y-4">
          {currentTheme === 'dark' ? (
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b5acd1] block">
              {language === 'id' ? 'Katalog Karya & Studi Kasus' : 'Selected Case Studies & Deck'}
            </span>
          ) : currentTheme === 'light' ? (
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/12 border border-white/25 text-xs font-bold uppercase tracking-widest text-sky-100">
              {language === 'id' ? 'Katalog Karya Pilihan' : 'Selected Case Studies'}
            </span>
          ) : currentTheme === 'catppuccin' ? (
            <div className="craft-stitched-border inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#fffcf7] text-xs font-mono text-amber-900">
              <span>{language === 'id' ? 'Studi Kasus & Lembar Karya' : 'Selected Case Studies & Works'}</span>
            </div>
          ) : currentTheme === 'sunset' ? (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-500/10 border border-orange-400/30 text-xs font-bold text-orange-600">
              <FolderGit2 className="w-3.5 h-3.5 text-orange-500" />
              <span>{language === 'id' ? 'Karya Rekayasa Pilihan' : 'Selected Creative Engineering'}</span>
            </div>
          ) : currentTheme === 'ramadan' ? (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-xs font-serif text-yellow-300">
              <Moon className="w-3 h-3 text-yellow-400" />
              <span>{language === 'id' ? 'Galeri Karya Pilihan' : 'Selected Project Gallery'}</span>
            </div>
          ) : currentTheme === 'imlek' ? (
            <div className="oriental-seal-stamp inline-flex items-center gap-1.5 px-3.5 py-1 rounded-md bg-red-950 text-xs font-bold text-yellow-300">
              <span className="w-3 h-4 rounded-[40%_40%_35%_35%] bg-gradient-to-b from-amber-400 to-amber-600 border border-amber-300/50 shadow-[0_0_6px_rgba(234,179,8,0.5)] inline-block shrink-0" />
              <span>精选项目 · {language === 'id' ? 'Proyek Unggulan' : 'Featured Works'}</span>
            </div>
          ) : currentTheme === 'natal' ? (
            <div className="frost-window-card inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cyan-950/70 border border-cyan-400/30 text-xs font-semibold text-cyan-200">
              <Snowflake className="w-3.5 h-3.5 text-cyan-300 animate-spin-slow" />
              <span>{language === 'id' ? 'Etalase Karya' : 'Project Showcase'}</span>
            </div>
          ) : currentTheme === 'bogor' ? (
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#6ee7b7] block">
              {language === 'id' ? '02 / Katalog Karya' : '02 / Selected Works'}
            </span>
          ) : (
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase">
              <span>{language === 'id' ? 'KATALOG KARYA' : 'FEATURED WORKS'}</span>
            </div>
          )}

          <h2 className={cn(
            "text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight",
            currentTheme === 'light' ? "text-white font-headline" : "text-foreground"
          )}>
            {portfolioTitle}
          </h2>

          <p className={cn(
            "text-sm sm:text-base max-w-xl mx-auto leading-relaxed",
            currentTheme === 'light' ? "text-sky-100/90" : "text-muted-foreground"
          )}>
            {portfolioSubtitle}
          </p>
        </div>

        {/* --- Controls: Theme-Aware Filter Tabs & Search --- */}
        <div className="flex flex-col gap-5 mb-10 md:mb-14 max-w-4xl mx-auto">
          {/* Category Tabs */}
          <div className={cn(
            "flex items-center justify-center flex-wrap gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-full overflow-x-auto no-scrollbar relative",
            currentTheme === 'dark' ? "bg-[#17112b] border border-[#5b4891]/45 shadow-md" :
            currentTheme === 'light' ? "bg-[#0b2a60]/80 border border-white/25 shadow-md backdrop-blur-md" :
            currentTheme === 'catppuccin' ? "bg-[#fffcf7] craft-stitched-border" :
            currentTheme === 'sunset' ? "bg-white/80 border border-orange-200" :
            currentTheme === 'ramadan' ? "bg-emerald-950/50 border border-yellow-500/30" :
            currentTheme === 'imlek' ? "bg-red-950/50 border border-yellow-500/30" :
            currentTheme === 'natal' ? "frost-window-card bg-sky-950/60" :
            currentTheme === 'bogor' ? "bg-[#0d130f] border border-white/12 rounded-sm shadow-md" :
            "bg-card/70 border border-border/40 backdrop-blur-sm"
          )}>
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setFilter(category)}
                className={cn(
                  "relative capitalize rounded-full px-4 sm:px-6 py-2 text-xs sm:text-sm font-bold transition-all duration-300 shrink-0 min-h-[40px]",
                  currentTheme === 'bogor' && "rounded-sm",
                  filter === category
                    ? currentTheme === 'dark'
                      ? "text-[#0e0a1a]"
                      : currentTheme === 'bogor'
                        ? "text-[#05120b]"
                        : currentTheme === 'light'
                          ? "text-white"
                          : "text-primary-foreground"
                    : currentTheme === 'light'
                      ? "text-sky-100/90 hover:text-white"
                      : currentTheme === 'bogor'
                        ? "text-[#9eb2a4] hover:text-[#f2f6f3]"
                        : "text-muted-foreground hover:text-foreground"
                )}
              >
                {filter === category && (
                  <motion.div
                    layoutId="portfolioActiveTab"
                    className={cn(
                      "absolute inset-0 rounded-full z-0 shadow-md",
                      currentTheme === 'bogor' && "rounded-sm bg-[#34d399]",
                      currentTheme === 'dark' && "bg-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.35)]",
                      currentTheme === 'catppuccin' && "bg-amber-800",
                      currentTheme === 'sunset' && "bg-gradient-to-r from-orange-500 to-amber-500",
                      currentTheme === 'ramadan' && "bg-yellow-400 text-emerald-950",
                      currentTheme === 'imlek' && "bg-gradient-to-r from-yellow-500 to-amber-400",
                      currentTheme === 'natal' && "bg-red-600",
                      currentTheme === 'light' && "bg-[#d13252] shadow-[0_6px_18px_rgba(209,50,82,0.4)]",
                      currentTheme === 'liquid' && "bg-primary"
                    )}
                    initial={false}
                    transition={springs.snappy}
                  />
                )}
                <span className={cn(
                  "relative z-10",
                  filter === category && (currentTheme === 'ramadan' || currentTheme === 'imlek') ? "text-slate-950 font-black" : ""
                )}>
                  {t.projectCategories[category]}
                </span>
              </button>
            ))}
          </div>

          {/* Search & Sort Dropdowns */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full">
            <div className="relative group flex-1">
              <Search className={cn(
                "absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors z-10",
                currentTheme === 'light' ? "text-sky-200 group-focus-within:text-white" : currentTheme === 'bogor' ? "text-[#9eb2a4] group-focus-within:text-[#6ee7b7]" : "text-muted-foreground group-focus-within:text-primary"
              )} />
              <Input 
                placeholder={t.portfolioSearchPlaceholder}
                className={cn(
                  "pl-11 sm:pl-14 w-full rounded-full h-12 bg-card/60 border-border/40 focus:ring-primary/40 backdrop-blur-sm",
                  currentTheme === 'dark' && "text-sm border-[#5b4891]/45 bg-[#17112b] text-[#f7f5fc] placeholder:text-[#b5acd1]/70 focus:border-amber-400",
                  currentTheme === 'light' && "text-sm border-white/25 bg-[#0b2a60]/80 text-white placeholder:text-sky-200/80 focus:border-[#ff8fa3]",
                  currentTheme === 'bogor' && "text-sm rounded-sm border-white/15 bg-[#0d130f] text-[#f2f6f3] placeholder:text-[#9eb2a4]/75 focus:border-[#34d399]"
                )}
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
              />
            </div>

            {uniqueTechs.length > 0 && (
              <Select value={selectedTech} onValueChange={(val) => setSelectedTech(val)}>
                <SelectTrigger
                  aria-label="Filter Teknologi"
                  className={cn(
                    "w-full sm:w-auto h-12 rounded-full backdrop-blur-sm px-4 sm:px-5 font-bold text-xs sm:text-sm",
                    currentTheme === 'dark'
                      ? "bg-[#17112b] border-[#5b4891]/50 text-[#f7f5fc] hover:bg-[#21183d]"
                      : currentTheme === 'light'
                      ? "bg-[#0b2a60]/80 border-white/25 text-white hover:bg-[#11397c]"
                      : currentTheme === 'bogor'
                      ? "rounded-sm bg-[#0d130f] border-white/15 text-[#f2f6f3] hover:bg-[#151e18]"
                      : "bg-card/60 border-border/40"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className={cn("whitespace-nowrap", currentTheme === 'dark' ? "text-[#b5acd1]" : currentTheme === 'light' ? "text-sky-200" : currentTheme === 'bogor' ? "text-[#9eb2a4]" : "text-muted-foreground")}>Tech:</span>
                    <SelectValue placeholder="Semua Tech" />
                  </div>
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  <SelectItem value="all" className="font-semibold text-xs sm:text-sm">Semua Teknologi</SelectItem>
                  {uniqueTechs.map(tech => (
                    <SelectItem key={tech} value={tech} className="font-semibold text-xs sm:text-sm">{tech}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <Select value={sortBy} onValueChange={(value) => setSortBy(value as (typeof SORT_OPTIONS)[number])}>
              <SelectTrigger
                aria-label={`${t.sortBy} proyek`}
                className={cn(
                  "w-full sm:w-auto h-12 rounded-full backdrop-blur-sm px-4 sm:px-5 font-bold text-xs sm:text-sm",
                  currentTheme === 'dark'
                    ? "bg-[#17112b] border-[#5b4891]/50 text-[#f7f5fc] hover:bg-[#21183d]"
                    : currentTheme === 'light'
                    ? "bg-[#0b2a60]/80 border-white/25 text-white hover:bg-[#11397c]"
                    : currentTheme === 'bogor'
                    ? "rounded-sm bg-[#0d130f] border-white/15 text-[#f2f6f3] hover:bg-[#151e18]"
                    : "bg-card/60 border-border/40"
                )}
              >
                <div className="flex items-center gap-2">
                  <span className={cn("whitespace-nowrap", currentTheme === 'dark' ? "text-[#b5acd1]" : currentTheme === 'light' ? "text-sky-200" : currentTheme === 'bogor' ? "text-[#9eb2a4]" : "text-muted-foreground")}>{t.sortBy}:</span>
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                <div className="p-2 font-bold text-xs uppercase tracking-widest text-muted-foreground">{t.sortBy}</div>
                {SORT_OPTIONS.map(option => (
                  <SelectItem key={option} value={option} className="font-semibold text-xs sm:text-sm">
                    {t.sortOptions[option as keyof typeof t.sortOptions]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* --- Projects Carousel / 3-Card Focal Stage --- */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-96 bg-card/80 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-16"><p className='text-destructive'>{error}</p></div>
        ) : processedProjects.length > 0 ? (
          currentTheme === 'dark' ? (
            <DarkFocalDeckStage
              projects={processedProjects}
              language={language as 'id' | 'en'}
              onSelectProject={handleSelectProject}
            />
          ) : currentTheme === 'light' ? (
            <LightOceanDeckStage
              projects={processedProjects}
              language={language as 'id' | 'en'}
              onSelectProject={handleSelectProject}
            />
          ) : (
            <div className="relative max-w-7xl mx-auto">
            <Carousel setApi={setCarouselApi} opts={{ align: "start", loop: true }} className="w-full">
              <CarouselContent className="-ml-3 sm:-ml-4 py-4">
                <AnimatePresence mode="popLayout">
                  {processedProjects.map((project, idx) => (
                    <CarouselItem key={project.id} className="pl-3 sm:pl-4 basis-[88%] sm:basis-1/2 lg:basis-1/3">
                      <motion.div 
                        layout
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={springs.smooth}
                        className="h-full"
                      >
                        <ProjectCard 
                          project={project} 
                          index={idx} 
                          isVisible={isVisible} 
                          currentTheme={currentTheme}
                          onSelectProject={handleSelectProject}
                        />
                      </motion.div>
                    </CarouselItem>
                  ))}
                </AnimatePresence>
              </CarouselContent>
              <CarouselPrevious className="hidden sm:flex -left-4 md:-left-6 h-11 w-11 bg-card/90 backdrop-blur-sm border-border/40 hover:bg-primary hover:text-primary-foreground shadow-md" />
              <CarouselNext className="hidden sm:flex -right-4 md:-right-6 h-11 w-11 bg-card/90 backdrop-blur-sm border-border/40 hover:bg-primary hover:text-primary-foreground shadow-md" />
            </Carousel>

            {/* Responsive Bottom Carousel Pagination Controls (Mobile & Desktop) */}
            {totalSlides > 1 && (
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-3.5 sm:p-4 rounded-2xl bg-card/70 border border-border/50 backdrop-blur-md max-w-2xl mx-auto shadow-sm">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => carouselApi?.scrollPrev()}
                  className="h-10 px-4 rounded-xl font-bold text-xs uppercase gap-1.5 w-full sm:w-auto shadow-2xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{language === 'id' ? 'Sebelumnya' : 'Previous'}</span>
                </Button>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    {language === 'id'
                      ? `Slide ${currentSlide} dari ${totalSlides}`
                      : `Slide ${currentSlide} of ${totalSlides}`}
                  </span>
                  <div className="flex items-center gap-1.5 ml-2">
                    {Array.from({ length: totalSlides }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => carouselApi?.scrollTo(i)}
                        aria-label={`Ke slide ${i + 1}`}
                        className={cn(
                          "h-2 rounded-full transition-all duration-300 cursor-pointer",
                          currentSlide === i + 1
                            ? "w-6 bg-primary"
                            : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                        )}
                      />
                    ))}
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => carouselApi?.scrollNext()}
                  className="h-10 px-4 rounded-xl font-bold text-xs uppercase gap-1.5 w-full sm:w-auto shadow-2xs"
                >
                  <span>{language === 'id' ? 'Selanjutnya' : 'Next'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            )}
          </div>
          )
        ) : (
          <div className="text-center py-16">
            <h3 className={cn("text-xl sm:text-2xl font-bold mb-2", currentTheme === 'light' ? "text-white" : "text-foreground")}>{t.noProjectsFound}</h3>
            <p className={cn("text-sm", currentTheme === 'light' ? "text-sky-100/80" : "text-muted-foreground")}>{t.noProjectsFoundHint}</p>
          </div>
        )}
      </div>

      {/* Thematic Interactive Project Detail Modal */}
      <ProjectDetailModal
        project={selectedProject}
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        language={language}
        currentTheme={currentTheme}
      />
    </section>
  );
};

const ProjectCard = ({ 
  project, 
  index, 
  isVisible,
  currentTheme,
  onSelectProject,
}: { 
  project: Project; 
  index: number; 
  isVisible: boolean;
  currentTheme: string;
  onSelectProject?: (project: Project) => void;
}) => {
  const { language } = useLanguage();
  const { layoutFamily } = useThemeLayout();

  const props = {
    project,
    language: language as 'id' | 'en',
    currentTheme: currentTheme as any,
    layoutFamily,
    index,
    onSelectProject,
  };

  const renderCard = () => {
    switch (currentTheme) {
      case 'dark':
        return <TerminalProjectCard {...props} />;
      case 'light':
        return <SwissProjectCard {...props} />;
      case 'liquid':
        return <SpatialProjectCard {...props} />;
      case 'catppuccin':
        return <JournalProjectCard {...props} />;
      case 'sunset':
        return <CoastalProjectCard {...props} />;
      case 'ramadan':
        return <PalaceProjectCard {...props} />;
      case 'imlek':
        return <ScrollProjectCard {...props} />;
      case 'natal':
        return <CabinProjectCard {...props} />;
      case 'dossier':
        return <DossierProjectCard {...props} />;
      case 'bogor':
        return <BogorProjectCard {...props} />;
      default:
        return <SwissProjectCard {...props} />;
    }
  };

  return (
    <div className={cn(
      "group transition-all duration-500 ease-out h-full",
      isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
    )}>
      {renderCard()}
    </div>
  );
};
