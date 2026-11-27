"use client";

import React, { useState, useEffect } from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { useTheme } from '../providers/ThemeContext';
import { useThemeLayout } from '@/hooks/use-theme-layout';
import { Experience } from '@/lib/types';
import { cn } from '@/lib/utils';

// Archetypes
import { GitCommitTimeline } from '@/components/theme-archetypes/timeline/GitCommitTimeline';
import { SwissResumeTimeline } from '@/components/theme-archetypes/timeline/SwissResumeTimeline';
import { SpatialNotificationTimeline } from '@/components/theme-archetypes/timeline/SpatialNotificationTimeline';
import { JournalRibbonTimeline } from '@/components/theme-archetypes/timeline/JournalRibbonTimeline';
import { CoastalTideTimeline } from '@/components/theme-archetypes/timeline/CoastalTideTimeline';
import { PalaceCrescentTimeline } from '@/components/theme-archetypes/timeline/PalaceCrescentTimeline';
import { ScrollCloudTimeline } from '@/components/theme-archetypes/timeline/ScrollCloudTimeline';
import { CabinSnowyTimeline } from '@/components/theme-archetypes/timeline/CabinSnowyTimeline';
import { DossierIncidentTimeline } from '@/components/theme-archetypes/timeline/DossierIncidentTimeline';
import { BogorSpireTimeline } from '@/components/theme-archetypes/timeline/BogorSpireTimeline';

interface TimelineProps {
  /** Injected by Server Component page for SSR / ISR: makes data visible to crawlers. */
  initialExperiences?: Experience[];
}

export const Timeline = ({ initialExperiences }: TimelineProps) => {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const { layoutFamily } = useThemeLayout();
  const { experiences: storeExperiences } = useProjectStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? theme : 'light';

  // Prefer live store data; fall back to SSR-injected initial data.
  const experiences = storeExperiences.length > 0 ? storeExperiences : (initialExperiences ?? []);

  const renderTimelineArchetype = () => {
    const props = {
      layoutFamily,
      currentTheme,
      experiences,
      language: language as 'id' | 'en',
    };

    switch (currentTheme) {
      case 'dark':
        return <GitCommitTimeline {...props} />;
      case 'light':
        return <SwissResumeTimeline {...props} />;
      case 'liquid':
        return <SpatialNotificationTimeline {...props} />;
      case 'catppuccin':
        return <JournalRibbonTimeline {...props} />;
      case 'sunset':
        return <CoastalTideTimeline {...props} />;
      case 'ramadan':
        return <PalaceCrescentTimeline {...props} />;
      case 'imlek':
        return <ScrollCloudTimeline {...props} />;
      case 'natal':
        return <CabinSnowyTimeline {...props} />;
      case 'dossier':
        return <DossierIncidentTimeline {...props} />;
      case 'bogor':
        return <BogorSpireTimeline {...props} />;
      default:
        return <SwissResumeTimeline {...props} />;
    }
  };

  return (
    <section 
      id="journey" 
      className={cn(
        "py-20 md:py-32 relative overflow-hidden transition-colors duration-500 min-h-[700px] scroll-mt-16 sm:scroll-mt-20 md:scroll-mt-24",
        currentTheme === 'dark' && "bg-[#0e0a1a] text-[#f7f5fc]",
        currentTheme === 'light' && "bg-[#f4f9fe] text-[#0f1f38]",
        currentTheme === 'liquid' && "bg-slate-50",
        currentTheme === 'catppuccin' && "bg-[#f5e0dc]/15",
        currentTheme === 'sunset' && "bg-gradient-to-b from-background via-orange-500/5 to-background",
        currentTheme === 'ramadan' && "bg-emerald-950/95",
        currentTheme === 'imlek' && "bg-red-950/95",
        currentTheme === 'natal' && "bg-slate-950",
        currentTheme === 'bogor' && "bg-[#060907] text-[#f2f6f3]"
      )}
    >
      {/* Ambient lighting per theme */}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_20%,rgba(109,87,168,0.12),transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'liquid' && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,122,255,0.06)_0%,transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'sunset' && (
        <div className="absolute inset-0 bg-radial-[circle_at_top,_var(--tw-gradient-stops)] from-orange-500/5 via-rose-500/5 to-transparent pointer-events-none" />
      )}
      {currentTheme === 'ramadan' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(234,179,8,0.06)_0%,_transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'imlek' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(220,38,38,0.06)_0%,_transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'natal' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(6,182,212,0.06)_0%,_transparent_70%)] pointer-events-none" />
      )}

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-6xl">
        {renderTimelineArchetype()}
      </div>
    </section>
  );
};
