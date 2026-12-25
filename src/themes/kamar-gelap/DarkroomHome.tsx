"use client";

import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Contact } from '@/components/sections/Contact';
import { SectionErrorBoundary } from '@/components/utils/SectionErrorBoundary';
import { DarkroomHero } from '@/themes/kamar-gelap/hero';
import { PrintGallery } from '@/themes/kamar-gelap/gallery';
import { CertificateLog, JourneyFilm } from '@/themes/kamar-gelap/notes';
import type { ProfileData, Project } from '@/lib/types';

/**
 * Home page for the Ruang gelap theme (see DESIGN.md): one dark room, the
 * work hung as prints on a sideways wall, the journey as a strip of film and the
 * certificates as a log. Contact and footer are shared with Meja Nara and
 * take the dark tokens from `[data-tema='kamar-gelap']`.
 */
export function DarkroomHome({
  featuredProject,
  initialProfile,
}: {
  featuredProject: Project | null;
  initialProfile?: ProfileData;
}) {
  return (
    <>
      <Navbar />
      <main id="main" className="min-h-screen bg-brand">
        <SectionErrorBoundary sectionName="Hero">
          <DarkroomHero featuredProject={featuredProject} initialProfile={initialProfile} />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Portfolio">
          <PrintGallery />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Timeline">
          <JourneyFilm />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Certificates">
          <CertificateLog />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Contact">
          <Contact />
        </SectionErrorBoundary>
      </main>
      <Footer />
    </>
  );
}
