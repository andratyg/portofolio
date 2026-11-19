"use client";

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from '@/components/providers/ThemeContext';
import { DossierInteractiveDeck } from '@/components/dossier/DossierInteractiveDeck';
import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/sections/Hero';
import { SectionErrorBoundary } from '@/components/utils/SectionErrorBoundary';
import { AnimateOnScroll } from '@/components/AnimateOnScroll';
import { GuestbookTeaser } from '@/components/sections/GuestbookTeaser';
import { Footer } from '@/components/layout/Footer';
import { BackToTop } from '@/components/navigation/BackToTop';

// Skeleton loaders
import { AboutSkeleton } from '@/components/skeletons/AboutSkeleton';
import { StatsSkeleton } from '@/components/skeletons/StatsSkeleton';
import { PortfolioSkeleton } from '@/components/skeletons/PortfolioSkeleton';
import { CertificatesSkeleton } from '@/components/skeletons/CertificatesSkeleton';
import { TimelineSkeleton } from '@/components/skeletons/TimelineSkeleton';
import { TestimonialsSkeleton } from '@/components/skeletons/TestimonialsSkeleton';
import { ContactSkeleton } from '@/components/skeletons/ContactSkeleton';
import { TechStackSkeleton } from '@/components/skeletons/TechStackSkeleton';

// Lazy loaded components for standard themes
const About = dynamic(() => import('@/components/sections/About').then(mod => mod.About), {
  loading: () => <AboutSkeleton />,
});
const Stats = dynamic(() => import('@/components/sections/Stats').then(mod => mod.Stats), {
  loading: () => <StatsSkeleton />,
});
const TechStack = dynamic(() => import('@/components/sections/TechStack').then(mod => mod.TechStack), {
  loading: () => <TechStackSkeleton />,
});
const Portfolio = dynamic(() => import('@/components/sections/Portfolio').then(mod => mod.Portfolio), {
  loading: () => <PortfolioSkeleton />,
});
const Certificates = dynamic(() => import('@/components/sections/Certificates').then(mod => mod.Certificates), {
  loading: () => <CertificatesSkeleton />,
});
const Timeline = dynamic(() => import('@/components/sections/Timeline').then(mod => mod.Timeline), {
  loading: () => <TimelineSkeleton />,
});
const Testimonials = dynamic(() => import('@/components/sections/Testimonials').then(mod => mod.Testimonials), {
  loading: () => <TestimonialsSkeleton />,
});
const Contact = dynamic(() => import('@/components/sections/Contact').then(mod => mod.Contact), {
  loading: () => <ContactSkeleton />,
});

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

  // If dossier theme is chosen, render the full interactive dossier folder case directly
  if (activeTheme === 'dossier') {
    return <DossierInteractiveDeck />;
  }

  // Otherwise, render the standard full portfolio sections
  return (
    <main className="min-h-screen selection:bg-primary selection:text-primary-foreground">
      {/* --- Above the fold (loaded immediately) --- */}
      <Navbar />
      <SectionErrorBoundary sectionName="Hero">
        <Hero initialFeaturedProject={featuredProject} initialProfile={initialProfile || undefined} />
      </SectionErrorBoundary>

      {/* --- Below the fold (lazy loaded with skeletons & animations) --- */}
      <SectionErrorBoundary sectionName="About">
        <AnimateOnScroll fallback={<AboutSkeleton />} minHeight="500px">
          <About />
        </AnimateOnScroll>
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Stats">
        <AnimateOnScroll fallback={<StatsSkeleton />} minHeight="300px">
          <Stats />
        </AnimateOnScroll>
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Tech Stack">
        <AnimateOnScroll fallback={<TechStackSkeleton />} minHeight="400px">
          <TechStack />
        </AnimateOnScroll>
      </SectionErrorBoundary>

      <div className="space-y-12">
        <SectionErrorBoundary sectionName="Portfolio">
          <AnimateOnScroll fallback={<PortfolioSkeleton />} minHeight="600px">
            <Portfolio />
          </AnimateOnScroll>
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Certificates">
          <AnimateOnScroll fallback={<CertificatesSkeleton />} minHeight="600px">
            <Certificates />
          </AnimateOnScroll>
        </SectionErrorBoundary>
      </div>

      <SectionErrorBoundary sectionName="Timeline">
        <AnimateOnScroll fallback={<TimelineSkeleton />} minHeight="500px">
          <Timeline />
        </AnimateOnScroll>
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Testimonials">
        <AnimateOnScroll fallback={<TestimonialsSkeleton />} minHeight="400px">
          <Testimonials />
        </AnimateOnScroll>
      </SectionErrorBoundary>

      <SectionErrorBoundary sectionName="Contact">
        <AnimateOnScroll fallback={<ContactSkeleton />} minHeight="500px">
          <Contact />
        </AnimateOnScroll>
      </SectionErrorBoundary>
      
      <GuestbookTeaser />

      <Footer />
      <BackToTop threshold={350} />
    </main>
  );
};
