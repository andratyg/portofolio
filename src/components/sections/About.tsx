"use client";

import React, { useState, useEffect } from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { useTheme } from '../providers/ThemeContext';
import { useThemeLayout } from '@/hooks/use-theme-layout';
import { GraduationCap, MapPin, Compass, Sparkles } from 'lucide-react';
import { getHighlightIcon } from '@/lib/highlight-icons';
import { cn } from '@/lib/utils';
import { AnimeOceanAtmosphere, AnimeForestMist } from '@/components/motion/AmbientSceneMotion';

// Archetypes
import { TerminalBlueprintBento } from '@/components/theme-archetypes/about/TerminalBlueprintBento';
import { SwissCatalogueBento } from '@/components/theme-archetypes/about/SwissCatalogueBento';
import { SpatialVisionBento } from '@/components/theme-archetypes/about/SpatialVisionBento';
import { JournalScrapbookBento } from '@/components/theme-archetypes/about/JournalScrapbookBento';
import { CoastalWaveBento } from '@/components/theme-archetypes/about/CoastalWaveBento';
import { PalaceDiwanBento } from '@/components/theme-archetypes/about/PalaceDiwanBento';
import { ScrollPaperCutBento } from '@/components/theme-archetypes/about/ScrollPaperCutBento';
import { CabinMantelpieceBento } from '@/components/theme-archetypes/about/CabinMantelpieceBento';
import { DossierCaseBento } from '@/components/theme-archetypes/about/DossierCaseBento';
import { BogorSanctuaryBento } from '@/components/theme-archetypes/about/BogorSanctuaryBento';

export const About = () => {
  const { t, language } = useLanguage();
  const { profile } = useProjectStore();
  const { theme } = useTheme();
  const { layoutFamily } = useThemeLayout();
  const [mounted, setMounted] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? theme : 'light';

  const defaultProfileImage = '/foto-profil.webp';
  const profileImage = imgError || !profile.profilePictureUrl ? defaultProfileImage : profile.profilePictureUrl;
  const role = language === 'id' ? (profile.roleId || 'Full-Stack Developer') : (profile.roleEn || 'Full-Stack Developer');
  const aboutText = language === 'id' ? (profile.aboutMeId || '') : (profile.aboutMeEn || profile.aboutMeId || '');

  const quickStats = [
    {
      id: 'highlight-1',
      icon: getHighlightIcon(profile.highlight1Icon, GraduationCap),
      label: language === 'id' 
        ? (profile.highlight1LabelId || 'Edukasi') 
        : (profile.highlight1LabelEn || 'Education'),
      val: language === 'id' 
        ? (profile.highlight1ValueId || 'Sarjana Komputer') 
        : (profile.highlight1ValueEn || profile.highlight1ValueId || 'B.S. in Computer Science'),
      badge: '01',
    },
    {
      id: 'highlight-2',
      icon: getHighlightIcon(profile.highlight2Icon, MapPin),
      label: language === 'id' 
        ? (profile.highlight2LabelId || 'Domisili') 
        : (profile.highlight2LabelEn || 'Location'),
      val: language === 'id' 
        ? (profile.highlight2ValueId || 'Bogor, Jawa Barat') 
        : (profile.highlight2ValueEn || profile.highlight2ValueId || 'Bogor, West Java'),
      badge: '02',
    },
    {
      id: 'highlight-3',
      icon: getHighlightIcon(profile.highlight3Icon, Compass),
      label: language === 'id' 
        ? (profile.highlight3LabelId || 'Fokus Utama') 
        : (profile.highlight3LabelEn || 'Core Focus'),
      val: language === 'id' 
        ? (profile.highlight3ValueId || 'Modern Web & Full-Stack Systems') 
        : (profile.highlight3ValueEn || profile.highlight3ValueId || 'Modern Web & Full-Stack Systems'),
      badge: '03',
    },
    {
      id: 'highlight-4',
      icon: getHighlightIcon(profile.highlight4Icon, Sparkles),
      label: language === 'id' 
        ? (profile.highlight4LabelId || 'Gaya Kerja') 
        : (profile.highlight4LabelEn || 'Approach'),
      val: language === 'id' 
        ? (profile.highlight4ValueId || 'Human-Crafted & Performa') 
        : (profile.highlight4ValueEn || profile.highlight4ValueId || 'Human-Crafted & High Performance'),
      badge: '04',
    },
  ];

  const renderAboutArchetype = () => {
    const props = {
      layoutFamily,
      currentTheme,
      profile,
      language: language as 'id' | 'en',
      role,
      aboutText,
      profileImage,
      quickStats,
    };

    switch (currentTheme) {
      case 'dark':
        return <TerminalBlueprintBento {...props} />;
      case 'light':
        return <SwissCatalogueBento {...props} />;
      case 'liquid':
        return <SpatialVisionBento {...props} />;
      case 'catppuccin':
        return <JournalScrapbookBento {...props} />;
      case 'sunset':
        return <CoastalWaveBento {...props} />;
      case 'ramadan':
        return <PalaceDiwanBento {...props} />;
      case 'imlek':
        return <ScrollPaperCutBento {...props} />;
      case 'natal':
        return <CabinMantelpieceBento {...props} />;
      case 'dossier':
        return <DossierCaseBento {...props} />;
      case 'bogor':
        return <BogorSanctuaryBento {...props} />;
      default:
        return <SwissCatalogueBento {...props} />;
    }
  };

  return (
    <section 
      id="about" 
      className={cn(
        "py-20 md:py-28 overflow-hidden relative transition-colors duration-500 min-h-[580px] scroll-mt-16 sm:scroll-mt-20 md:scroll-mt-24",
        currentTheme === 'dark'
          ? "bg-[#0e0a1a] text-[#f7f5fc]"
          : currentTheme === 'light'
            ? "bg-gradient-to-b from-[#0f5ba8] via-[#124899] to-[#114594] text-white"
            : currentTheme === 'bogor'
              ? "bg-[#060907] text-[#f2f6f3]"
              : "bg-card/40 border-y border-border/30"
      )}
    >
      {/* Background ambient lighting per theme */}
      {currentTheme === 'light' && (
        <AnimeOceanAtmosphere rayDirection="left" />
      )}
      {currentTheme === 'bogor' && (
        <AnimeForestMist />
      )}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_75%_55%,rgba(245,158,11,0.08)_0%,rgba(109,87,168,0.06)_40%,transparent_75%)] pointer-events-none" />
      )}
      {currentTheme === 'liquid' && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_50%,rgba(0,122,255,0.06)_0%,transparent_60%)] pointer-events-none" />
      )}
      {currentTheme === 'sunset' && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(249,115,22,0.05)_0%,transparent_60%)] pointer-events-none" />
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
        {renderAboutArchetype()}
      </div>
    </section>
  );
};
