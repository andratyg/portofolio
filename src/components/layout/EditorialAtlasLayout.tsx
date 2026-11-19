"use client";

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/components/providers/LanguageContext';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';

import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/sections/Hero';
import { SectionErrorBoundary } from '@/components/utils/SectionErrorBoundary';
import { AnimateOnScroll } from '@/components/AnimateOnScroll';
import { GuestbookTeaser } from '@/components/sections/GuestbookTeaser';
import { Footer } from '@/components/layout/Footer';

// Skeletons
import { AboutSkeleton } from '@/components/skeletons/AboutSkeleton';
import { StatsSkeleton } from '@/components/skeletons/StatsSkeleton';
import { PortfolioSkeleton } from '@/components/skeletons/PortfolioSkeleton';
import { CertificatesSkeleton } from '@/components/skeletons/CertificatesSkeleton';
import { TimelineSkeleton } from '@/components/skeletons/TimelineSkeleton';
import { TestimonialsSkeleton } from '@/components/skeletons/TestimonialsSkeleton';
import { ContactSkeleton } from '@/components/skeletons/ContactSkeleton';
import { TechStackSkeleton } from '@/components/skeletons/TechStackSkeleton';

const About = dynamic(() => import('@/components/sections/About').then(m => m.About), { loading: () => <AboutSkeleton /> });
const Stats = dynamic(() => import('@/components/sections/Stats').then(m => m.Stats), { loading: () => <StatsSkeleton /> });
const TechStack = dynamic(() => import('@/components/sections/TechStack').then(m => m.TechStack), { loading: () => <TechStackSkeleton /> });
const Portfolio = dynamic(() => import('@/components/sections/Portfolio').then(m => m.Portfolio), { loading: () => <PortfolioSkeleton /> });
const Certificates = dynamic(() => import('@/components/sections/Certificates').then(m => m.Certificates), { loading: () => <CertificatesSkeleton /> });
const Timeline = dynamic(() => import('@/components/sections/Timeline').then(m => m.Timeline), { loading: () => <TimelineSkeleton /> });
const Testimonials = dynamic(() => import('@/components/sections/Testimonials').then(m => m.Testimonials), { loading: () => <TestimonialsSkeleton /> });
const Contact = dynamic(() => import('@/components/sections/Contact').then(m => m.Contact), { loading: () => <ContactSkeleton /> });

// Editorial atlas chapters — each section is a "chapter" with numbering
const CHAPTERS = [
  { id: 'about', labelId: 'Tentang', labelEn: 'About' },
  { id: 'portfolio', labelId: 'Karya', labelEn: 'Works' },
  { id: 'stats', labelId: 'Metrik', labelEn: 'Metrics' },
  { id: 'tech', labelId: 'Keahlian', labelEn: 'Skills' },
  { id: 'experience', labelId: 'Karir', labelEn: 'Career' },
  { id: 'certificates', labelId: 'Kredensial', labelEn: 'Credentials' },
  { id: 'testimonials', labelId: 'Testimoni', labelEn: 'Testimonials' },
  { id: 'contact', labelId: 'Kontak', labelEn: 'Contact' },
] as const;

interface EditorialAtlasLayoutProps {
  featuredProject: any;
  initialProfile: any;
}

export const EditorialAtlasLayout: React.FC<EditorialAtlasLayoutProps> = ({
  featuredProject,
  initialProfile,
}) => {
  const { language } = useLanguage();
  const [activeChapter, setActiveChapter] = useState('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        }
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );

    CHAPTERS.forEach((ch) => {
      const el = document.getElementById(ch.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const pad = (n: number) => String(n + 1).padStart(2, '0');

  return (
    <main className="min-h-screen selection:bg-primary selection:text-primary-foreground bg-[#f8fafc] text-slate-900">
      <Navbar />

      {/* Hero — full bleed, no rail */}
      <SectionErrorBoundary sectionName="Hero">
        <Hero initialFeaturedProject={featuredProject} initialProfile={initialProfile || undefined} />
      </SectionErrorBoundary>

      {/* Editorial Atlas: sticky rail + content chapters */}
      <div className="relative max-w-[1400px] mx-auto">
        {/* Vertical Rail (Desktop) */}
        <nav
          aria-label={language === 'id' ? 'Indeks Bab' : 'Chapter Index'}
          className="hidden xl:flex fixed left-[max(1rem,calc((100vw-1400px)/2))] top-1/2 -translate-y-1/2 z-30 flex-col gap-1"
        >
          {CHAPTERS.map((ch, i) => {
            const isActive = activeChapter === ch.id;
            return (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                className={cn(
                  'group flex items-center gap-2.5 px-2 py-1.5 text-[11px] font-mono uppercase tracking-widest transition-colors',
                  isActive
                    ? 'text-foreground font-bold'
                    : 'text-foreground/40 hover:text-foreground/70'
                )}
              >
                <span className={cn(
                  'w-6 text-right tabular-nums',
                  isActive && 'text-primary'
                )}>{pad(i)}</span>
                <span className={cn(
                  'w-4 h-px transition-all',
                  isActive ? 'bg-foreground w-8' : 'bg-foreground/25'
                )} />
                <span>{language === 'id' ? ch.labelId : ch.labelEn}</span>
              </a>
            );
          })}
        </nav>

        {/* Chapter Content — shifted right on xl to accommodate rail */}
        <div className="xl:ml-48 px-4 sm:px-6 lg:px-8">
          {/* CH.01: About — editorial spread */}
          <SectionErrorBoundary sectionName="About">
            <AnimateOnScroll fallback={<AboutSkeleton />} minHeight="500px">
              <About />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          {/* CH.02: Portfolio — emphasized, large spread (editorial atlas centerpiece) */}
          <SectionErrorBoundary sectionName="Portfolio">
            <AnimateOnScroll fallback={<PortfolioSkeleton />} minHeight="600px">
              <Portfolio />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          {/* CH.03: Stats */}
          <SectionErrorBoundary sectionName="Stats">
            <AnimateOnScroll fallback={<StatsSkeleton />} minHeight="300px">
              <Stats />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          {/* CH.04: Tech Stack */}
          <div id="tech">
            <SectionErrorBoundary sectionName="Tech Stack">
              <AnimateOnScroll fallback={<TechStackSkeleton />} minHeight="400px">
                <TechStack />
              </AnimateOnScroll>
            </SectionErrorBoundary>
          </div>

          {/* CH.05: Timeline */}
          <div id="experience">
            <SectionErrorBoundary sectionName="Timeline">
              <AnimateOnScroll fallback={<TimelineSkeleton />} minHeight="500px">
                <Timeline />
              </AnimateOnScroll>
            </SectionErrorBoundary>
          </div>

          {/* CH.06: Certificates */}
          <SectionErrorBoundary sectionName="Certificates">
            <AnimateOnScroll fallback={<CertificatesSkeleton />} minHeight="600px">
              <Certificates />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          {/* CH.07: Testimonials */}
          <SectionErrorBoundary sectionName="Testimonials">
            <AnimateOnScroll fallback={<TestimonialsSkeleton />} minHeight="400px">
              <Testimonials />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          {/* CH.08: Contact */}
          <SectionErrorBoundary sectionName="Contact">
            <AnimateOnScroll fallback={<ContactSkeleton />} minHeight="500px">
              <Contact />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          <GuestbookTeaser />
        </div>
      </div>

      <Footer />
    </main>
  );
};
