"use client";

import React, { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Tabs from '@radix-ui/react-tabs';
import { X } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { CertificateGallery } from './certificate-gallery';
import { GardenContact } from './garden-contact';
import { JourneyTimeline } from './journey-timeline';
import { SECTIONS, type WorkspaceTab } from './scene-types';
import { ProjectGarden } from './sections';

export interface WorkspaceModalProps {
  open: boolean;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onClose: () => void;
}

/**
 * The portfolio itself: work, journey, certificates and contact as index cards over
 * the scene. It fills a phone screen and is a window on anything wider.
 */
export function WorkspaceModal({ open, activeTab, onTabChange, onClose }: WorkspaceModalProps) {
  const t = useT();
  const { play } = useAudioFX();
  const openerRef = useRef<HTMLElement | null>(null);

  const changeTab = (tab: WorkspaceTab) => {
    play('tab');
    onTabChange(tab);
  };

  const panels: Record<WorkspaceTab, React.ReactNode> = {
    portfolio: <ProjectGarden />,
    journey: <JourneyTimeline onOpenTab={changeTab} />,
    certificates: <CertificateGallery />,
    contact: <GardenContact />,
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 motion-reduce:!animate-none" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            const from = document.activeElement;
            openerRef.current = from instanceof HTMLElement && from !== document.body ? from : null;
          }}
          onCloseAutoFocus={(event) => {
            // What opened this can be gone by now: a phone menu that folded, or the button of a sign
            event.preventDefault();
            const back = openerRef.current?.isConnected ? openerRef.current : document.getElementById('main');
            back?.focus({ preventScroll: true });
          }}
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-brand text-white data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-4 motion-reduce:!animate-none sm:inset-5 sm:mx-auto sm:max-w-6xl sm:rounded-lg sm:border-2 sm:border-ink sm:shadow-ink-lg"
        >
          <Dialog.Title className="sr-only">{t('Isi portofolio', 'Portfolio')}</Dialog.Title>
          <Tabs.Root
            value={activeTab}
            onValueChange={(value) => changeTab(value as WorkspaceTab)}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex shrink-0 items-end border-b-2 border-ink bg-wood pl-1 pr-1 pt-2 min-[400px]:pl-2 sm:pl-6 sm:pr-2">
              <Tabs.List
                aria-label={t('Bagian portofolio', 'Portfolio sections')}
                className="-mb-0.5 flex min-w-0 flex-1 gap-0.5 overflow-x-auto overflow-y-hidden [scrollbar-width:none] min-[400px]:gap-1 sm:gap-2"
              >
                {SECTIONS.map(({ id, labelId, labelEn }) => (
                  <Tabs.Trigger
                    key={id}
                    value={id}
                    className="min-h-[46px] shrink-0 grow rounded-t-md border-2 border-ink bg-sheet px-1 font-display text-[13px] font-extrabold tracking-tight text-ink min-[400px]:px-2 min-[400px]:text-sm min-[400px]:tracking-normal [@media(hover:hover)]:hover:data-[state=inactive]:bg-white focus-visible:-outline-offset-4 data-[state=active]:border-b-brand data-[state=active]:bg-brand data-[state=active]:text-white sm:grow-0 sm:px-5 sm:text-base"
                  >
                    {t(labelId, labelEn)}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
              <Dialog.Close
                aria-label={t('Tutup', 'Close')}
                className="mb-1 ml-1 grid h-11 w-11 shrink-0 place-items-center rounded-md text-white hover:bg-white/15 active:bg-white/25"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </Dialog.Close>
            </div>

            {SECTIONS.map(({ id }) => (
              <Tabs.Content
                key={id}
                value={id}
                data-lenis-prevent
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-10 pt-5 focus-visible:-outline-offset-4 sm:px-6 sm:pt-6 lg:px-8"
              >
                {panels[id]}
              </Tabs.Content>
            ))}
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
