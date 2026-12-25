"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { SectionErrorBoundary } from '@/components/utils/SectionErrorBoundary';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { certificateTitle, certificateYear } from '@/lib/certificate';
import { resolveOwnerName } from '@/lib/types';
import type { ThemeHomeProps } from '@/themes/home-page';
import { GardenHero } from './garden-hero';
import { TamanStage } from './taman-stage';
import type { CameraMode, InteractTarget } from './terrace-world';
import { WorkspaceModal, type WorkspaceTab } from './workspace-modal';
import {
  resolveTimeMode,
  type InspectableId,
  type ResolvedTime,
  type TerraceData,
  type TimeMode,
} from './terrace-textures';

const TIME_MODES: readonly TimeMode[] = ['auto', 'pagi', 'siang', 'sore', 'malam'];

const HASH_TO_TAB: Record<string, WorkspaceTab> = {
  '#portfolio': 'portfolio',
  '#journey': 'journey',
  '#certificates': 'certificates',
  '#contact': 'contact',
};

const startYear = (value?: string) => Number(value?.match(/\d{4}/)?.[0] ?? 0);

/** Single-screen 3D Meja Teras Taman Nara — Bogor explorer with modal workspace. */
export default function TamanHome({ initialProfile }: ThemeHomeProps) {
  const { profile, projects, experiences, certificates } = useProjectStore();
  const { language } = useLanguage();
  const { play } = useAudioFX();

  const [timeMode, setTimeMode] = useState<TimeMode>('auto');
  const [resolvedTime, setResolvedTime] = useState<ResolvedTime>(() => resolveTimeMode('auto'));
  const [inspectedId, setInspectedId] = useState<InspectableId | null>(null);
  const [hoveredId, setHoveredId] = useState<InspectableId | 'laptop' | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [easterEggOpen, setEasterEggOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('portfolio');
  const [cameraMode, setCameraMode] = useState<CameraMode>('seated');
  const [nearbyTarget, setNearbyTarget] = useState<InteractTarget | null>(null);
  const [pointerLocked, setPointerLocked] = useState(false);
  const moveInputRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Reset flip whenever a different prop is picked up or put back.
  useEffect(() => {
    setFlipped(false);
  }, [inspectedId]);

  const openWorkspace = useCallback(
    (tab: WorkspaceTab = 'portfolio') => {
      setInspectedId(null);
      setFlipped(false);
      moveInputRef.current = { x: 0, y: 0 };
      setWorkspaceTab(tab);
      setWorkspaceOpen(true);
      play('modal');
    },
    [play],
  );

  // Clear any held touch movement whenever the workspace modal opens.
  useEffect(() => {
    if (workspaceOpen) {
      moveInputRef.current = { x: 0, y: 0 };
    }
  }, [workspaceOpen]);

  const handleToggleCameraMode = useCallback(() => {
    setInspectedId(null);
    setFlipped(false);
    setNearbyTarget(null);
    moveInputRef.current = { x: 0, y: 0 };
    setCameraMode((prev) => (prev === 'seated' ? 'explore' : 'seated'));
    play('toggle');
  }, [play]);

  const handleMoveInput = useCallback((x: number, y: number) => {
    moveInputRef.current = { x, y };
  }, []);

  const handleInteractNearby = useCallback(() => {
    if (!nearbyTarget) return;
    if (nearbyTarget.kind === 'workspace') {
      openWorkspace(nearbyTarget.tab);
      return;
    }
    setInspectedId(null);
    setFlipped(false);
    setNearbyTarget(null);
    moveInputRef.current = { x: 0, y: 0 };
    setCameraMode('seated');
    play('toggle');
  }, [nearbyTarget, openWorkspace, play]);

  // Escape closes the easter egg first, then the workspace modal, then puts back the inspected prop.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (easterEggOpen) {
        setEasterEggOpen(false);
      } else if (workspaceOpen) {
        setWorkspaceOpen(false);
      } else if (inspectedId !== null) {
        setInspectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [easterEggOpen, workspaceOpen, inspectedId]);

  // Route hash navigation and header anchor clicks into WorkspaceModal tabs without scrolling.
  useEffect(() => {
    const openFromHash = (hash: string) => {
      const tab = HASH_TO_TAB[hash];
      if (!tab) return false;
      openWorkspace(tab);
      return true;
    };

    openFromHash(window.location.hash);

    const onHashChange = () => {
      openFromHash(window.location.hash);
    };
    const onDocumentClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest('header a[href^="#"]') : null;
      const href = target?.getAttribute('href');
      if (!href || !HASH_TO_TAB[href]) return;
      event.preventDefault();
      openWorkspace(HASH_TO_TAB[href]);
      if (window.location.hash !== href) {
        window.history.replaceState(null, '', href);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('click', onDocumentClick);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('click', onDocumentClick);
    };
  }, [openWorkspace]);

  const terraceData = useMemo<TerraceData>(() => {
    const activeProfile = profile ?? initialProfile;
    const techCounts = new Map<string, number>();
    for (const proj of projects) {
      for (const raw of proj.technologies ?? []) {
        const tech = raw.trim();
        if (tech) techCounts.set(tech, (techCounts.get(tech) ?? 0) + 1);
      }
    }
    const topTechs = [...techCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 6)
      .map(([name]) => name);

    const featured = projects.find((p) => p.featured) ?? projects[0];
    const newestCert = [...certificates].sort(
      (a, b) => startYear(certificateYear(b.year)) - startYear(certificateYear(a.year)),
    )[0];
    const sortedExperiences = [...experiences]
      .sort((a, b) => startYear(b.year) - startYear(a.year))
      .slice(0, 4);

    return {
      ownerName: resolveOwnerName(activeProfile?.name),
      roleLine:
        language === 'id'
          ? 'Siswa PPLG · Web & 3D Developer'
          : 'PPLG Student · Web & 3D Developer',
      schoolLine: 'SMK Wikrama Bogor',
      email: activeProfile?.email || undefined,
      avatarUrl: activeProfile?.profilePictureUrl || '/nara-andra-tyaga.jpg',
      fallbackAvatarUrl: '/profile-fallback.jpg',
      projectCount: projects.length,
      certCount: certificates.length,
      topTechs,
      topProject: featured
        ? {
            title: language === 'id' ? featured.titleId || featured.titleEn : featured.titleEn || featured.titleId,
            type: featured.type,
            desc:
              language === 'id'
                ? featured.shortDescriptionId || featured.shortDescriptionEn
                : featured.shortDescriptionEn || featured.shortDescriptionId,
            techs: (featured.technologies ?? []).slice(0, 4),
          }
        : undefined,
      recentCert: newestCert
        ? {
            title: certificateTitle(newestCert, language),
            issuer: newestCert.issuer || undefined,
            year: certificateYear(newestCert.year) || undefined,
          }
        : undefined,
      experiences: sortedExperiences.map((exp) => ({
        title: language === 'id' ? exp.titleId || exp.titleEn : exp.titleEn || exp.titleId,
        org: exp.company || undefined,
        year: exp.year || undefined,
      })),
    };
  }, [profile, initialProfile, projects, experiences, certificates, language]);

  const handleCycleTime = useCallback(() => {
    setTimeMode((prev) => TIME_MODES[(TIME_MODES.indexOf(prev) + 1) % TIME_MODES.length]);
    play('toggle');
  }, [play]);

  const handleToggleFlip = useCallback(() => {
    setFlipped((prev) => !prev);
    play('toggle');
  }, [play]);

  const handlePutBack = useCallback(() => {
    setInspectedId(null);
    play('click');
  }, [play]);

  const handleQuickInspect = useCallback(
    (id: InspectableId) => {
      setInspectedId(id);
      play('click');
    },
    [play],
  );

  return (
    <>
      <Navbar />
      <main
        id="main"
        data-taman-experience
        className="relative h-svh w-full overflow-hidden bg-brand-deep"
      >
        <div className="absolute inset-0">
          <TamanStage
            data={terraceData}
            timeMode={timeMode}
            inspectedId={inspectedId}
            flipped={flipped}
            workspaceOpen={workspaceOpen}
            cameraMode={cameraMode}
            moveInputRef={moveInputRef}
            soundPlay={play}
            onInspectChange={setInspectedId}
            onHoverChange={setHoveredId}
            onResolvedTimeChange={setResolvedTime}
            onCameraModeChange={setCameraMode}
            onNearbyTargetChange={setNearbyTarget}
            onPointerLockChange={setPointerLocked}
            onOpenWorkspace={openWorkspace}
            onEasterEgg={() => setEasterEggOpen(true)}
          />
        </div>
        <SectionErrorBoundary sectionName="Hero">
          <GardenHero
            timeMode={timeMode}
            resolvedTime={resolvedTime}
            inspectedId={inspectedId}
            hoveredId={hoveredId}
            flipped={flipped}
            easterEggOpen={easterEggOpen}
            workspaceOpen={workspaceOpen}
            cameraMode={cameraMode}
            pointerLocked={pointerLocked}
            nearbyTarget={nearbyTarget}
            onCycleTime={handleCycleTime}
            onToggleFlip={handleToggleFlip}
            onPutBack={handlePutBack}
            onToggleCameraMode={handleToggleCameraMode}
            onInteractNearby={handleInteractNearby}
            onMoveInput={handleMoveInput}
            onOpenWorkspace={openWorkspace}
            onCloseEasterEgg={() => setEasterEggOpen(false)}
            onQuickInspect={handleQuickInspect}
          />
        </SectionErrorBoundary>
        <WorkspaceModal
          open={workspaceOpen}
          activeTab={workspaceTab}
          onTabChange={setWorkspaceTab}
          onClose={() => setWorkspaceOpen(false)}
        />
      </main>
    </>
  );
}
