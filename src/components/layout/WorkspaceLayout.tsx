"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLanguage } from '@/components/providers/LanguageContext';
import {
  FolderGit2,
  User,
  BarChart3,
  Layers,
  Clock,
  Award,
  MessageSquare,
  Mail,
  BookOpen,
  ChevronRight,
} from 'lucide-react';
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

// Command rail panels — developer workspace metaphor
const PANELS = [
  { id: 'about', icon: User, labelId: 'Profil', labelEn: 'Profile', shortcut: '1' },
  { id: 'portfolio', icon: FolderGit2, labelId: 'Proyek', labelEn: 'Projects', shortcut: '2' },
  { id: 'stats', icon: BarChart3, labelId: 'Metrik', labelEn: 'Metrics', shortcut: '3' },
  { id: 'tech', icon: Layers, labelId: 'Stack', labelEn: 'Stack', shortcut: '4' },
  { id: 'experience', icon: Clock, labelId: 'Karir', labelEn: 'Career', shortcut: '5' },
  { id: 'certificates', icon: Award, labelId: 'Sertifikat', labelEn: 'Certs', shortcut: '6' },
  { id: 'testimonials', icon: MessageSquare, labelId: 'Review', labelEn: 'Reviews', shortcut: '7' },
  { id: 'contact', icon: Mail, labelId: 'Kontak', labelEn: 'Contact', shortcut: '8' },
  { id: 'guestbook', icon: BookOpen, labelId: 'Tamu', labelEn: 'Guest', shortcut: '9' },
] as const;

interface WorkspaceLayoutProps {
  featuredProject: any;
  initialProfile: any;
}

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({
  featuredProject,
  initialProfile,
}) => {
  const { language } = useLanguage();
  const [activePanel, setActivePanel] = useState('about');
  const [railCollapsed, setRailCollapsed] = useState(false);
  const railRef = useRef<HTMLElement>(null);

  // Intersection observer to highlight active panel in rail
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActivePanel(entry.target.id);
          }
        }
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 }
    );

    PANELS.forEach((p) => {
      const el = document.getElementById(p.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Keyboard shortcuts: Alt+1..9 to jump to panels
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;

      const panel = PANELS.find(p => p.shortcut === e.key);
      if (panel) {
        e.preventDefault();
        document.getElementById(panel.id)?.scrollIntoView({ behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <main className="min-h-screen selection:bg-primary selection:text-primary-foreground bg-[#0b0f19] text-slate-100">
      <Navbar />

      {/* Hero — full bleed */}
      <SectionErrorBoundary sectionName="Hero">
        <Hero initialFeaturedProject={featuredProject} initialProfile={initialProfile || undefined} />
      </SectionErrorBoundary>

      {/* Developer Workspace: command rail + panels */}
      <div className="relative max-w-[1440px] mx-auto">
        {/* Command Rail (Desktop) */}
        <nav
          ref={railRef}
          aria-label={language === 'id' ? 'Panel Navigasi' : 'Navigation Rail'}
          className={cn(
            'hidden lg:flex fixed z-30 top-1/2 -translate-y-1/2 flex-col gap-0.5 transition-all duration-300',
            railCollapsed
              ? 'left-2 w-12'
              : 'left-[max(0.5rem,calc((100vw-1440px)/2))] w-44'
          )}
        >
          {/* Rail toggle */}
          <button
            type="button"
            onClick={() => setRailCollapsed(!railCollapsed)}
            className="mb-2 p-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white transition-colors self-end cursor-pointer"
            aria-label={railCollapsed ? 'Expand rail' : 'Collapse rail'}
          >
            <ChevronRight className={cn('w-3.5 h-3.5 transition-transform', !railCollapsed && 'rotate-180')} />
          </button>

          {PANELS.map((panel) => {
            const Icon = panel.icon;
            const isActive = activePanel === panel.id;
            return (
              <a
                key={panel.id}
                href={`#${panel.id}`}
                className={cn(
                  'group flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all',
                  isActive
                    ? 'bg-primary/15 text-primary border border-primary/30'
                    : 'text-slate-500 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                )}
                title={`Alt+${panel.shortcut}`}
              >
                <Icon className={cn('w-4 h-4 shrink-0', isActive && 'text-primary')} />
                {!railCollapsed && (
                  <>
                    <span className="truncate">{language === 'id' ? panel.labelId : panel.labelEn}</span>
                    <span className="ml-auto text-[10px] text-slate-600 font-mono">{panel.shortcut}</span>
                  </>
                )}
              </a>
            );
          })}
        </nav>

        {/* Panel Content — shifted right on lg to accommodate rail */}
        <div className={cn('transition-all duration-300 px-4 sm:px-6', railCollapsed ? 'lg:ml-16' : 'lg:ml-48')}>
          {/* Panel: Profile */}
          <SectionErrorBoundary sectionName="About">
            <AnimateOnScroll fallback={<AboutSkeleton />} minHeight="500px">
              <About />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          {/* Panel: Projects (emphasized — developer workspace centerpiece) */}
          <SectionErrorBoundary sectionName="Portfolio">
            <AnimateOnScroll fallback={<PortfolioSkeleton />} minHeight="600px">
              <Portfolio />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          {/* Panel: Metrics */}
          <SectionErrorBoundary sectionName="Stats">
            <AnimateOnScroll fallback={<StatsSkeleton />} minHeight="300px">
              <Stats />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          {/* Panel: Tech Stack */}
          <div id="tech">
            <SectionErrorBoundary sectionName="Tech Stack">
              <AnimateOnScroll fallback={<TechStackSkeleton />} minHeight="400px">
                <TechStack />
              </AnimateOnScroll>
            </SectionErrorBoundary>
          </div>

          {/* Panel: Timeline */}
          <div id="experience">
            <SectionErrorBoundary sectionName="Timeline">
              <AnimateOnScroll fallback={<TimelineSkeleton />} minHeight="500px">
                <Timeline />
              </AnimateOnScroll>
            </SectionErrorBoundary>
          </div>

          {/* Panel: Certificates */}
          <SectionErrorBoundary sectionName="Certificates">
            <AnimateOnScroll fallback={<CertificatesSkeleton />} minHeight="600px">
              <Certificates />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          {/* Panel: Testimonials */}
          <SectionErrorBoundary sectionName="Testimonials">
            <AnimateOnScroll fallback={<TestimonialsSkeleton />} minHeight="400px">
              <Testimonials />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          {/* Panel: Contact */}
          <SectionErrorBoundary sectionName="Contact">
            <AnimateOnScroll fallback={<ContactSkeleton />} minHeight="500px">
              <Contact />
            </AnimateOnScroll>
          </SectionErrorBoundary>

          <div id="guestbook">
            <GuestbookTeaser />
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
};
