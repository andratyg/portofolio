"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/layout/Navbar';
import { SectionErrorBoundary } from '@/components/utils/SectionErrorBoundary';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { certificateTime, certificateTitle, certificateYear } from '@/lib/certificate';
import { resolveOwnerName } from '@/lib/types';
import type { ThemeHomeProps } from '@/themes/home-page';
import { GardenHero } from './garden-hero';
import { isMouseClick } from './mouse-look';
import type {
  CameraMode,
  HoverTargetId,
  InspectableId,
  InteractTarget,
  PlaceId,
  StageApi,
  StageStatus,
  TerraceData,
  TimeMode,
  WorkspaceTab,
} from './scene-types';

// three.js and the scene are most of this theme's download, so the page shows up first
const TamanStage = dynamic(() => import('./taman-stage').then((m) => m.TamanStage), { ssr: false });
const WorkspaceModal = dynamic(() => import('./workspace-modal').then((m) => m.WorkspaceModal), { ssr: false });

const HASH_TO_TAB: Record<string, WorkspaceTab> = {
  '#portfolio': 'portfolio',
  '#journey': 'journey',
  '#certificates': 'certificates',
  '#contact': 'contact',
};

/** The address names the open section, so a reload and the Back button return to it. */
function nameInAddress(tab: WorkspaceTab | null) {
  const hash = tab ? `#${tab}` : '';
  if (window.location.hash === hash) return;
  window.history.replaceState(null, '', hash || window.location.pathname + window.location.search);
}

const startYear = (value?: string) => Number(value?.match(/\d{4}/)?.[0] ?? 0);

/** The desk and Gunung Salak as flat shapes, seen until the scene is ready and when it cannot run. */
function SceneBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 675"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
    >
      <path d="M0 0h1200v675H0z" fill="rgb(var(--taman-haze))" />
      <path d="M0 190 220 128 330 176 505 82 700 196 830 176 1000 98 1110 142 1200 120V420H0Z" fill="rgb(var(--taman-ridge-light))" />
      <path d="M0 244 230 184 420 262 640 232 860 268 1050 204 1200 246V420H0Z" fill="rgb(var(--taman-ridge))" />
      <path d="M0 300q300-60 620-20t580-10v170H0Z" fill="rgb(var(--brand-deep))" />
      <path d="M110 428h980l110 60v187H0V488Z" fill="rgb(var(--taman-soil))" />
      <path d="M330 470h540l130 140H200Z" fill="rgb(var(--brand))" />
      <path d="M480 288h246v164H480Z M456 520l24-68h246l28 68Z" fill="rgb(var(--ink))" />
      <path d="M494 302h218v134H494Z" fill="rgb(var(--sheet))" />
    </svg>
  );
}

/** Stands in for the scene when it crashed or its file did not download. */
function StageMissing({ onMount }: { onMount: () => void }) {
  useEffect(onMount, [onMount]);
  return null;
}

/** A desk on a café terrace in Bogor: look around, pick things up, or walk to a sign and open it. */
export default function TamanHome({ initialProfile }: ThemeHomeProps) {
  const { profile, projects, experiences, certificates } = useProjectStore();
  const { language } = useLanguage();
  const { play, soundEnabled } = useAudioFX();

  const [status, setStatus] = useState<StageStatus>('loading');
  const [timeMode, setTimeMode] = useState<TimeMode>('auto');
  const [inspectedId, setInspectedId] = useState<InspectableId | null>(null);
  const [hoveredId, setHoveredId] = useState<HoverTargetId | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [easterEggOpen, setEasterEggOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('portfolio');
  const [cameraMode, setCameraMode] = useState<CameraMode>('seated');
  const [nearbyTarget, setNearbyTarget] = useState<InteractTarget | null>(null);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [hasFlashlight, setHasFlashlight] = useState(false);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const moveInputRef = useRef({ x: 0, y: 0 });
  const stageRef = useRef<StageApi | null>(null);

  // A prop is always picked up with its front facing the visitor.
  useEffect(() => {
    setFlipped(false);
  }, [inspectedId]);

  // Nobody keeps walking behind the workspace or after sitting down.
  useEffect(() => {
    moveInputRef.current = { x: 0, y: 0 };
  }, [workspaceOpen, cameraMode]);

  const openWorkspace = useCallback(
    (tab: WorkspaceTab = 'portfolio') => {
      setInspectedId(null);
      setWorkspaceTab(tab);
      setWorkspaceOpen(true);
      nameInAddress(tab);
      play('modal');
    },
    [play],
  );

  const putBack = useCallback(() => {
    setInspectedId(null);
    play('click');
  }, [play]);

  // Escape puts the prop back, unless a menu or dialog on top already used it.
  useEffect(() => {
    if (!inspectedId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) putBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedId, putBack]);

  // The header links and #addresses open a section over the scene instead of scrolling.
  useEffect(() => {
    const openFromHash = () => {
      const tab = HASH_TO_TAB[window.location.hash];
      if (tab) openWorkspace(tab);
    };
    const onDocumentClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target.closest('header a[href^="#"]') : null;
      const href = target?.getAttribute('href');
      if (!href || !HASH_TO_TAB[href]) return;
      event.preventDefault();
      event.stopPropagation(); // the smooth scroll listens on window and would look for a section to go to
      openWorkspace(HASH_TO_TAB[href]);
    };

    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    document.addEventListener('click', onDocumentClick);
    return () => {
      window.removeEventListener('hashchange', openFromHash);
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
    const newestCert = [...certificates].sort((a, b) => certificateTime(b.year) - certificateTime(a.year))[0];
    const sortedExperiences = [...experiences]
      .sort((a, b) => startYear(b.year) - startYear(a.year))
      .slice(0, 4);

    return {
      language,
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

  const changeTime = (mode: TimeMode) => {
    setTimeMode(mode);
    play('toggle');
  };

  const toggleFlip = () => {
    setFlipped((prev) => !prev);
    play('toggle');
  };

  const inspect = (id: InspectableId) => {
    setInspectedId(id);
    play('click');
  };

  const toggleCameraMode = (event: MouseEvent) => {
    setInspectedId(null);
    const next = cameraMode === 'seated' ? 'explore' : 'seated';
    setCameraMode(next);
    if (next === 'seated') setFlashlightOn(false);
    if (next === 'explore' && isMouseClick(event)) stageRef.current?.takeMouse();
    play('toggle');
  };

  const pickupFlashlight = () => {
    setHasFlashlight(true);
    setFlashlightOn(true);
    play('toggle');
  };

  const toggleFlashlight = () => {
    if (!hasFlashlight) return;
    setFlashlightOn((v) => !v);
    play('toggle');
  };

  const goTo = (place: PlaceId, event: MouseEvent) => {
    stageRef.current?.goTo(place);
    if (isMouseClick(event)) stageRef.current?.takeMouse();
    play('click');
  };

  const onStageMissing = useCallback(() => setStatus('failed'), []);

  return (
    <>
      <Navbar />
      <main
        id="main"
        tabIndex={-1}
        className="relative h-svh w-full overflow-hidden bg-brand-deep focus-visible:shadow-none focus-visible:outline-none"
      >
        <h1 className="sr-only">
          {language === 'id'
            ? `${terraceData.ownerName}, siswa PPLG ${terraceData.schoolLine}`
            : `${terraceData.ownerName}, software engineering student at ${terraceData.schoolLine}`}
        </h1>
        <SceneBackdrop />
        <div className="absolute inset-0">
          <SectionErrorBoundary sectionName="3D" fallback={<StageMissing onMount={onStageMissing} />}>
            <TamanStage
              data={terraceData}
              timeMode={timeMode}
              inspectedId={inspectedId}
              flipped={flipped}
              workspaceOpen={workspaceOpen}
              cameraMode={cameraMode}
              hasFlashlight={hasFlashlight}
              flashlightOn={flashlightOn}
              moveInputRef={moveInputRef}
              apiRef={stageRef}
              soundPlay={play}
              soundEnabled={soundEnabled}
              onInspectChange={setInspectedId}
              onHoverChange={setHoveredId}
              onCameraModeChange={(mode) => {
                setCameraMode(mode);
                if (mode === 'seated') setFlashlightOn(false);
              }}
              onNearbyTargetChange={setNearbyTarget}
              onPointerLockChange={setPointerLocked}
              onPickupFlashlight={pickupFlashlight}
              onToggleFlashlight={toggleFlashlight}
              onOpenWorkspace={openWorkspace}
              onEasterEgg={() => setEasterEggOpen(true)}
              onStatusChange={setStatus}
            />
          </SectionErrorBoundary>
        </div>
        <SectionErrorBoundary sectionName="Hero">
          <GardenHero
            ownerName={terraceData.ownerName}
            status={status}
            timeMode={timeMode}
            inspectedId={inspectedId}
            hoveredId={hoveredId}
            flipped={flipped}
            easterEggOpen={easterEggOpen}
            cameraMode={cameraMode}
            pointerLocked={pointerLocked}
            nearbyTarget={nearbyTarget}
            hasFlashlight={hasFlashlight}
            flashlightOn={flashlightOn}
            onTimeChange={changeTime}
            onToggleFlip={toggleFlip}
            onPutBack={putBack}
            onQuickInspect={inspect}
            onToggleCameraMode={toggleCameraMode}
            onPickupFlashlight={pickupFlashlight}
            onToggleFlashlight={toggleFlashlight}
            onMoveInput={(x, y) => {
              moveInputRef.current = { x, y };
            }}
            onGoTo={goTo}
            onOpenWorkspace={openWorkspace}
            onCloseEasterEgg={() => setEasterEggOpen(false)}
          />
        </SectionErrorBoundary>
        {/* Downloads once the scene is out of the way, so the first press opens it at once */}
        {(status !== 'loading' || workspaceOpen) && (
          <WorkspaceModal
            open={workspaceOpen}
            activeTab={workspaceTab}
            onTabChange={(tab) => {
              setWorkspaceTab(tab);
              nameInAddress(tab);
            }}
            onClose={() => {
              setWorkspaceOpen(false);
              nameInAddress(null);
            }}
          />
        )}
      </main>
    </>
  );
}
