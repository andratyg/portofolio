"use client";

import React, { useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Portfolio } from '@/components/sections/Portfolio';
import { Timeline } from '@/components/sections/Timeline';
import { Certificates } from '@/components/sections/Certificates';
import { Contact } from '@/components/sections/Contact';
import { SectionErrorBoundary } from '@/components/utils/SectionErrorBoundary';
import { RouteBand } from '@/components/site/RouteBand';
import { useT } from '@/components/site/ui';
import { useProjectStore } from '@/stores/ProjectStore';
import { useLanguage } from '@/components/providers/LanguageContext';
import type { ProfileData, Project } from '@/lib/types';

interface HomePageProps {
  featuredProject: Project | null;
  initialProfile?: ProfileData;
}

/** Repeat a short list so one half of the marquee is wider than the screen. */
const fill = (items: string[], min = 10) => {
  if (items.length === 0) return items;
  const out = [...items];
  while (out.length < min) out.push(...items);
  return out;
};

const startYear = (year: string) => Number(year.match(/\d{4}/)?.[0] ?? 0);

export const HomePage = ({ featuredProject, initialProfile }: HomePageProps) => {
  const t = useT();
  const { language } = useLanguage();
  const { experiences, projects, techSkills } = useProjectStore();

  // Band 1: the real route, school by school, ending at the next stop.
  const routeItems = useMemo(() => {
    const stops = [...experiences].sort((a, b) => startYear(a.year) - startYear(b.year)).map((e) => e.company.trim());
    return fill([...stops, 'Bogor', t('Halte berikutnya: magang', 'Next stop: internship')]);
  }, [experiences, t]);

  // Band 2: what was built and with which tools, taken from the projects.
  const workItems = useMemo(() => {
    const titles = projects.map((p) => (language === 'id' ? p.titleId || p.titleEn : p.titleEn || p.titleId));
    const counts = new Map<string, number>();
    projects.forEach((p) => (p.technologies ?? []).forEach((tech) => counts.set(tech, (counts.get(tech) ?? 0) + 1)));
    // Only tools used in more than one project; otherwise the owner's own tool list.
    const shared = [...counts.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([tech]) => tech);
    const tools = shared.length >= 3 ? shared.slice(0, 5) : techSkills.map((s) => s.name);
    return fill([...titles, ...tools]);
  }, [projects, techSkills, language]);

  return (
    <>
      <Navbar />
      <main id="main" className="min-h-screen">
        <SectionErrorBoundary sectionName="Hero">
          <Hero initialFeaturedProject={featuredProject} initialProfile={initialProfile} />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="About">
          <About />
        </SectionErrorBoundary>
        <RouteBand items={routeItems} />
        <SectionErrorBoundary sectionName="Portfolio">
          <Portfolio />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Timeline">
          <Timeline />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Certificates">
          <Certificates />
        </SectionErrorBoundary>
        <RouteBand
          items={workItems}
          variant="ink"
          tilt
          reverse
          className="bg-[linear-gradient(to_bottom,rgb(var(--paper-soft))_50%,rgb(var(--angkot))_50%)]"
        />
        <SectionErrorBoundary sectionName="Contact">
          <Contact />
        </SectionErrorBoundary>
      </main>
      <Footer />
    </>
  );
};
