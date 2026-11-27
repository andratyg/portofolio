"use client";

import React, { useState, useEffect } from 'react';
import { useTheme } from '@/components/providers/ThemeContext';
import { DossierInteractiveDeck } from '@/components/dossier/DossierInteractiveDeck';
import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Stats } from '@/components/sections/Stats';
import { TechStack } from '@/components/sections/TechStack';
import { Portfolio } from '@/components/sections/Portfolio';
import { Certificates } from '@/components/sections/Certificates';
import { Timeline } from '@/components/sections/Timeline';
import { Testimonials } from '@/components/sections/Testimonials';
import { Contact } from '@/components/sections/Contact';
import { SectionErrorBoundary } from '@/components/utils/SectionErrorBoundary';
import { GuestbookTeaser } from '@/components/sections/GuestbookTeaser';
import { Footer } from '@/components/layout/Footer';
import { BackToTop } from '@/components/navigation/BackToTop';

interface ThemeAdaptiveHomeProps {
  featuredProject: any;
  initialProfile: any;
}

export const ThemeAdaptiveHome: React.FC<ThemeAdaptiveHomeProps> = ({
  featuredProject,
  initialProfile,
}) => {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeTheme = mounted
    ? theme
    : (typeof document !== 'undefined' ? (document.documentElement.getAttribute('data-theme') || theme) : theme);

  if (activeTheme === 'dossier') {
    return <DossierInteractiveDeck />;
  }

  return (
    <main className="min-h-screen selection:bg-primary selection:text-primary-foreground">
      <Navbar />

      <SectionErrorBoundary sectionName="Hero">
        <Hero initialFeaturedProject={featuredProject} initialProfile={initialProfile || undefined} />
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="About">
        <About />
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Stats">
        <Stats />
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Tech Stack">
        <TechStack />
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Portfolio">
        <Portfolio />
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Certificates">
        <Certificates />
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Timeline">
        <Timeline />
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Testimonials">
        <Testimonials />
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Contact">
        <Contact />
      </SectionErrorBoundary>

      <GuestbookTeaser />

      <Footer />
      <BackToTop threshold={350} />
    </main>
  );
};
