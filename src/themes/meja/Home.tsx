"use client";

import React from 'react';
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
import type { ProfileData, Project } from '@/lib/types';

interface MejaHomeProps {
  featuredProject: Project | null;
  initialProfile?: ProfileData;
  /** Lets a variant of this desk (the night theme) add to the hero. */
  hero?: Pick<React.ComponentProps<typeof Hero>, 'greeting' | 'deskExtra' | 'trayExtra'>;
}

export const MejaHome = ({ featuredProject, initialProfile, hero }: MejaHomeProps) => (
  <>
    <Navbar />
    <main id="main" className="min-h-screen bg-brand-deep pb-8 sm:pb-12">
      {/* The "Nara" cursor follows the reader from the hero to each section heading.
          Sections sit on the darker canvas as frames that zoom in while scrolling. */}
      <FrameCursorProvider>
        <SectionErrorBoundary sectionName="Hero">
          <Hero initialFeaturedProject={featuredProject} initialProfile={initialProfile} {...hero} />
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
