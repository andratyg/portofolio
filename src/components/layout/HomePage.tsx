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
import type { ProfileData, Project } from '@/lib/types';

interface HomePageProps {
  featuredProject: Project | null;
  initialProfile?: ProfileData;
}

export const HomePage = ({ featuredProject, initialProfile }: HomePageProps) => (
  <>
    <Navbar />
    <main id="main" className="min-h-screen bg-brand">
      {/* The "Nara" cursor follows the reader from the hero to each section heading. */}
      <FrameCursorProvider>
        <SectionErrorBoundary sectionName="Hero">
          <Hero initialFeaturedProject={featuredProject} initialProfile={initialProfile} />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="About">
          <About />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Portfolio">
          <Portfolio />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Timeline">
          <Timeline />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Certificates">
          <Certificates />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Contact">
          <Contact />
        </SectionErrorBoundary>
      </FrameCursorProvider>
    </main>
    <Footer />
  </>
);
