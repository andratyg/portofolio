"use client";

import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Contact } from '@/components/sections/Contact';
import { SectionErrorBoundary } from '@/components/utils/SectionErrorBoundary';
import type { ThemeHomeProps } from '@/themes/home-page';
import { TurntableHero } from './turntable';
import { AlbumCrate, BackCover, CassetteRack } from './sections';

/**
 * Home page for the Rak kaset & vinyl theme (see DESIGN.md): a turntable with
 * the favourite song, the work as albums in a crate, about and the route as a
 * record's back cover, and certificates as cassettes. Contact and footer are
 * shared and take the shop tokens from [data-tema='kaset'].
 */
export default function KasetHome({ initialProfile }: ThemeHomeProps) {
  return (
    <>
      <Navbar />
      <main id="main" className="min-h-screen bg-brand">
        <SectionErrorBoundary sectionName="Hero">
          <TurntableHero initialProfile={initialProfile} />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Portfolio">
          <AlbumCrate />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Timeline">
          <BackCover />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Certificates">
          <CassetteRack />
        </SectionErrorBoundary>
        <SectionErrorBoundary sectionName="Contact">
          <Contact />
        </SectionErrorBoundary>
      </main>
      <Footer />
    </>
  );
}
