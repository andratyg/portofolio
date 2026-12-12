"use client";

import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Contact } from '@/components/sections/Contact';
import { SectionErrorBoundary } from '@/components/utils/SectionErrorBoundary';
import type { ThemeHomeProps } from '@/themes/home-page';
import { RoomTour } from './room';
import { CalendarWall, CertificateCabinet, WorkShelf } from './sections';

/**
 * Home page for the Kamar malam theme (see DESIGN.md): Nara's room at night,
 * toured with a torch, then the shelf, the calendar and the certificate
 * cabinet. Contact and footer are shared and take the night tokens from
 * [data-tema='malam'].
 */
export default function MalamHome({ featuredProject, initialProfile }: ThemeHomeProps) {
  return (
    <>
      <Navbar />
      <main id="main" className="min-h-screen bg-brand-deep">
        <SectionErrorBoundary sectionName="Hero">
          <RoomTour featuredProject={featuredProject} initialProfile={initialProfile} />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Portfolio">
          <WorkShelf />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Timeline">
          <CalendarWall />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Certificates">
          <CertificateCabinet />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Contact">
          <Contact />
        </SectionErrorBoundary>
      </main>
      <Footer />
    </>
  );
}
