"use client";

import React, { useEffect, useId, useRef } from 'react';
import { Award, Briefcase, FolderGit2, Mail, X } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';
import { CertificateGarden, JourneyTerrace, ProjectGarden } from './sections';
import { GardenContact } from './garden-contact';

export type WorkspaceTab = 'portfolio' | 'journey' | 'certificates' | 'contact';

const TABS: readonly {
  id: WorkspaceTab;
  labelId: string;
  labelEn: string;
  icon: typeof FolderGit2;
}[] = [
  { id: 'portfolio', labelId: 'Karya', labelEn: 'Work', icon: FolderGit2 },
  { id: 'journey', labelId: 'Riwayat', labelEn: 'Journey', icon: Briefcase },
  { id: 'certificates', labelId: 'Sertifikat', labelEn: 'Certificates', icon: Award },
  { id: 'contact', labelId: 'Kontak', labelEn: 'Contact', icon: Mail },
];

export interface WorkspaceModalProps {
  open: boolean;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onClose: () => void;
}

/**
 * Interactive Teras Nara Laptop/Paper Workspace modal hosting embedded portfolio,
 * journey, certificates, and contact panels over the 3D scene without page scroll.
 */
export function WorkspaceModal({ open, activeTab, onTabChange, onClose }: WorkspaceModalProps) {
  const t = useT();
  const { play } = useAudioFX();
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Partial<Record<WorkspaceTab, HTMLButtonElement | null>>>({});
  const titleId = useId();
  const tablistId = useId();

  useEffect(() => {
    if (!open) return;
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [open, activeTab]);

  useEffect(() => {
    if (!open) return;
    const prevFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    return () => {
      if (prevFocused && prevFocused.isConnected) {
        prevFocused.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  const selectTab = (tab: WorkspaceTab, focusTab = false) => {
    if (tab !== activeTab) {
      play('tab');
      onTabChange(tab);
    }
    if (focusTab) {
      tabRefs.current[tab]?.focus();
    }
  };

  const handleTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = TABS[(index + 1) % TABS.length].id;
      selectTab(next, true);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev = TABS[(index - 1 + TABS.length) % TABS.length].id;
      selectTab(prev, true);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/60 p-2.5 pt-20 sm:p-6 sm:pt-20"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="ink-box flex max-h-full w-full max-w-6xl flex-col overflow-hidden bg-brand text-white shadow-ink-lg"
      >
        {/* Window topbar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-ink bg-ink py-1.5 pl-4 pr-1.5 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-white/25 bg-pop" />
              <span className="h-3 w-3 rounded-full border border-white/25 bg-brand-soft" />
              <span className="h-3 w-3 rounded-full border border-white/25 bg-sheet" />
            </span>
            <h2 id={titleId} className="truncate font-code text-xs font-bold tracking-wide text-brand-soft sm:text-sm">
              teras-nara.local
            </h2>
            <span
              aria-hidden="true"
              className="hidden shrink-0 rounded border border-white/20 px-1.5 py-0.5 font-code text-[10px] font-bold text-brand-soft sm:inline"
            >
              {t('Esc tutup', 'Esc close')}
            </span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => {
              play('click');
              onClose();
            }}
            aria-label={t('Tutup ruang kerja', 'Close workspace')}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-md text-brand-soft transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Workspace tabs */}
        <div
          id={tablistId}
          role="tablist"
          aria-label={t('Navigasi ruang kerja Teras Nara', 'Teras Nara workspace navigation')}
          className="flex shrink-0 flex-nowrap items-center gap-2 overflow-x-auto border-b-2 border-ink bg-brand-deep px-3 py-2.5 [scrollbar-width:none] sm:px-5"
        >
          {TABS.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={`workspace-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`workspace-panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => selectTab(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={cn(
                  'inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-2 px-4 font-display text-xs font-extrabold tracking-tight transition-[transform,background-color,color,border-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop sm:text-sm',
                  isActive
                    ? 'border-ink bg-pop text-ink shadow-[2px_2px_0_rgb(var(--ink))]'
                    : 'border-brand-soft/30 bg-brand/60 text-brand-soft hover:border-pop hover:text-white',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t(tab.labelId, tab.labelEn)}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable inner workspace body */}
        <div
          ref={bodyRef}
          role="tabpanel"
          id={`workspace-panel-${activeTab}`}
          aria-labelledby={`workspace-tab-${activeTab}`}
          data-lenis-prevent
          className="max-h-[calc(100svh-11rem)] min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6"
        >
          {activeTab === 'portfolio' && <ProjectGarden embedded />}
          {activeTab === 'journey' && <JourneyTerrace embedded />}
          {activeTab === 'certificates' && <CertificateGarden embedded />}
          {activeTab === 'contact' && <GardenContact embedded />}
        </div>
      </div>
    </div>
  );
}
