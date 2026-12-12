"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Portfolio } from '@/components/sections/Portfolio';
import { Timeline } from '@/components/sections/Timeline';
import { Certificates } from '@/components/sections/Certificates';
import { Contact } from '@/components/sections/Contact';
import { SectionErrorBoundary } from '@/components/utils/SectionErrorBoundary';
import { FrameCursorProvider } from '@/components/site/frame-cursor';
import { CanvasFrame } from '@/components/site/canvas-frame';
import { useTheme } from '@/components/providers/ThemeContext';
import type { ProfileData, Project } from '@/lib/types';

// Loaded only for visitors who pick Ruang gelap, so Meja Nara ships no extra code.
const DarkroomHome = dynamic(() => import('@/components/darkroom/DarkroomHome').then((m) => m.DarkroomHome), {
  loading: () => <div className="min-h-screen bg-brand" />,
});

interface HomePageProps {
  featuredProject: Project | null;
  initialProfile?: ProfileData;
}

export const HomePage = ({ featuredProject, initialProfile }: HomePageProps) => {
  const { siteTheme } = useTheme();
  if (siteTheme === 'gelap') return <DarkroomHome featuredProject={featuredProject} initialProfile={initialProfile} />;
  return <DeskHome featuredProject={featuredProject} initialProfile={initialProfile} />;
};

/** Meja Nara: the design canvas with Nara's desk. */
const DeskHome = ({ featuredProject, initialProfile }: HomePageProps) => (
  <>
    <Navbar />
    <main id="main" className="min-h-screen bg-brand-deep">
      {/* The "Nara" cursor follows the reader from the hero to each section heading.
          Sections sit on the darker canvas as frames that zoom in while scrolling. */}
      <FrameCursorProvider>
        <SectionErrorBoundary sectionName="Hero">
          <Hero initialFeaturedProject={featuredProject} initialProfile={initialProfile} />
        </SectionErrorBoundary>
        <CanvasFrame>
          <SectionErrorBoundary sectionName="About">
            <About />
          </SectionErrorBoundary>
        </CanvasFrame>
        <CanvasFrame>
          <SectionErrorBoundary sectionName="Portfolio">
            <Portfolio />
          </SectionErrorBoundary>
        </CanvasFrame>
        <CanvasFrame>
          <SectionErrorBoundary sectionName="Timeline">
            <Timeline />
          </SectionErrorBoundary>
        </CanvasFrame>
        <CanvasFrame>
          <SectionErrorBoundary sectionName="Certificates">
            <Certificates />
          </SectionErrorBoundary>
        </CanvasFrame>
        <CanvasFrame>
          <SectionErrorBoundary sectionName="Contact">
            <Contact />
          </SectionErrorBoundary>
        </CanvasFrame>
      </FrameCursorProvider>
    </main>
    <Footer />
  </>
);
