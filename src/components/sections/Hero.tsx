"use client";

import React, { useEffect, useState, useMemo } from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { useTheme } from '../providers/ThemeContext';
import { useThemeLayout } from '@/hooks/use-theme-layout';
import { useProjectStore } from '@/stores/ProjectStore';
import { useTypewriter } from '@/hooks/use-typewriter';
import dynamic from 'next/dynamic';
import { ProfileData } from '@/lib/types';
import { cn } from '@/lib/utils';

// Archetype Components
import { TerminalHero } from '@/components/theme-archetypes/hero/TerminalHero';
import { SwissHero } from '@/components/theme-archetypes/hero/SwissHero';
import { SpatialHero } from '@/components/theme-archetypes/hero/SpatialHero';
import { JournalHero } from '@/components/theme-archetypes/hero/JournalHero';
import { CoastalHero } from '@/components/theme-archetypes/hero/CoastalHero';
import { PalaceHero } from '@/components/theme-archetypes/hero/PalaceHero';
import { ScrollHero } from '@/components/theme-archetypes/hero/ScrollHero';
import { CabinHero } from '@/components/theme-archetypes/hero/CabinHero';
import { DossierHero } from '@/components/theme-archetypes/hero/DossierHero';
import { BogorHero } from '@/components/theme-archetypes/hero/BogorHero';

// Load ParticleCanvas only after page is idle: prevents it from competing with LCP
const DynamicParticleCanvas = dynamic(
  () => import('@/components/features/ParticleCanvas').then(mod => mod.ParticleCanvas),
  { ssr: false, loading: () => null }
);

export const Hero = ({ 
  initialFeaturedProject,
  initialProfile,
  initialCvUrl,
}: { 
  initialFeaturedProject?: any;
  initialProfile?: ProfileData;
  initialCvUrl?: string;
}) => {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const { layoutFamily } = useThemeLayout();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const currentTheme = mounted ? theme : 'light';

  const { projects, profile } = useProjectStore();

  // Live Local Time in Bogor, Indonesia (WIB / GMT+7)
  const [localTime, setLocalTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(now);
        setLocalTime(`${formatted} WIB`);
      } catch (e) {
        setLocalTime('WIB (GMT+7)');
      }
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const effectiveProfile = (profile && profile.name) ? profile : (initialProfile || profile);

  const effectiveRoles = useMemo(() => {
    if (language === 'id') {
      if (effectiveProfile?.typewriterRolesId && effectiveProfile.typewriterRolesId.length > 0) {
        return effectiveProfile.typewriterRolesId;
      }
      return ['Pengembang Full-Stack', 'Desainer UI/UX', 'Ahli Firebase', 'Kreator Digital'];
    } else {
      if (effectiveProfile?.typewriterRolesEn && effectiveProfile.typewriterRolesEn.length > 0) {
        return effectiveProfile.typewriterRolesEn;
      }
      return ['Full-Stack Developer', 'UI/UX Designer', 'Firebase Expert', 'Digital Creator'];
    }
  }, [language, effectiveProfile?.typewriterRolesId, effectiveProfile?.typewriterRolesEn]);

  // Typewriter for roles (smooth rotating loop)
  const { displayText } = useTypewriter({
    words: effectiveRoles,
    typeSpeed: 70,
    deleteSpeed: 40,
    delayBetweenWords: 2200,
  });

  const storeFeatured = projects.find(p => p.featured) || (projects.length > 0 ? projects[0] : null);
  const featuredProject = storeFeatured || initialFeaturedProject;
  const activeCvUrl = (profile?.cvUrl && profile.cvUrl.trim() !== '') ? profile.cvUrl : (initialProfile?.cvUrl || initialCvUrl || '');

  // Render active archetype component
  const renderHeroArchetype = () => {
    const props = {
      layoutFamily,
      currentTheme,
      profile: effectiveProfile,
      language: language as 'id' | 'en',
      localTime,
      displayText,
      cvUrl: activeCvUrl,
      featuredProject,
    };

    switch (currentTheme) {
      case 'dark':
        return <TerminalHero {...props} />;
      case 'light':
        return <SwissHero {...props} />;
      case 'liquid':
        return <SpatialHero {...props} />;
      case 'catppuccin':
        return <JournalHero {...props} />;
      case 'sunset':
        return <CoastalHero {...props} />;
      case 'ramadan':
        return <PalaceHero {...props} />;
      case 'imlek':
        return <ScrollHero {...props} />;
      case 'natal':
        return <CabinHero {...props} />;
      case 'dossier':
        return <DossierHero {...props} />;
      case 'bogor':
        return <BogorHero {...props} />;
      default:
        return <SwissHero {...props} />;
    }
  };

  if (currentTheme === 'bogor') {
    return (
      <section id="hero" suppressHydrationWarning className="w-full relative transition-colors duration-500 bg-[#f0f4f1] text-[#14271e]">
        {renderHeroArchetype()}
      </section>
    );
  }

  return (
    <section 
      id="hero" 
      suppressHydrationWarning
      className={cn(
        "min-h-[580px] lg:min-h-[660px] flex items-center justify-center relative overflow-hidden py-16 sm:py-24 transition-colors duration-500",
        currentTheme === 'dark' && "bg-[#0b0f19] text-slate-100",
        currentTheme === 'light' && "bg-[#f8fafc] text-slate-900",
        currentTheme === 'liquid' && "bg-slate-50 text-slate-800",
        currentTheme === 'catppuccin' && "bg-[#f5e0dc]/20 text-[#4c3b2b]",
        currentTheme === 'sunset' && "bg-gradient-to-b from-orange-50/50 via-rose-50/30 to-background text-slate-800",
        currentTheme === 'ramadan' && "bg-emerald-950 text-amber-50",
        currentTheme === 'imlek' && "bg-red-950 text-amber-100",
        currentTheme === 'natal' && "bg-slate-950 text-slate-100",
        currentTheme === 'dossier' && "bg-[#d6c8ab] text-stone-900"
      )}
    >
      {/* Dynamic Particle Canvas for Ambient Depth */}
      <DynamicParticleCanvas density={7000} className="opacity-40 pointer-events-none" />

      {/* Theme-Specific Ambient Backdrop Lighting */}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 cyber-grid-bg opacity-30 pointer-events-none" />
      )}
      {currentTheme === 'liquid' && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,rgba(0,122,255,0.08)_0%,transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'sunset' && (
        <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-orange-500/10 via-rose-500/5 to-transparent pointer-events-none" />
      )}
      {currentTheme === 'ramadan' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(234,179,8,0.08)_0%,_transparent_75%)] pointer-events-none" />
      )}
      {currentTheme === 'imlek' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(220,38,38,0.1)_0%,_transparent_75%)] pointer-events-none" />
      )}
      {currentTheme === 'natal' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(6,182,212,0.08)_0%,_transparent_75%)] pointer-events-none" />
      )}

      {/* Main Responsive Container */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-6xl">
        {renderHeroArchetype()}
      </div>
    </section>
  );
};
