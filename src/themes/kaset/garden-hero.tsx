"use client";

import React, { useState } from 'react';
import {
  Armchair,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CornerUpLeft,
  ExternalLink,
  FileText,
  Footprints,
  Headphones,
  Loader2,
  Moon,
  Pause,
  Play,
  RotateCw,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { useFavouriteSong, useSpotifyPlayer } from '@/components/site/use-spotify-player';
import { useProjectStore } from '@/stores/ProjectStore';
import { resolveSafeCvUrl } from '@/lib/cv-storage';
import { spotifyTrackEmbedUrl } from '@/lib/spotify-embed';
import type { InspectableId, ResolvedTime, TimeMode } from './terrace-textures';
import type { CameraMode, InteractTarget } from './terrace-world';
import type { WorkspaceTab } from './workspace-modal';

export interface GardenHeroProps {
  timeMode: TimeMode;
  resolvedTime: ResolvedTime;
  inspectedId: InspectableId | null;
  hoveredId: InspectableId | 'laptop' | null;
  flipped: boolean;
  easterEggOpen: boolean;
  workspaceOpen?: boolean;
  cameraMode?: CameraMode;
  pointerLocked?: boolean;
  nearbyTarget?: InteractTarget | null;
  onCycleTime: () => void;
  onToggleFlip: () => void;
  onPutBack: () => void;
  onOpenWorkspace: (tab: WorkspaceTab) => void;
  onCloseEasterEgg: () => void;
  onQuickInspect: (id: InspectableId) => void;
  onToggleCameraMode?: () => void;
  onInteractNearby?: () => void;
  onMoveInput?: (x: number, y: number) => void;
}

type QuickInspectItem = InspectableId | 'laptop';

const QUICK_INSPECT_ORDER: readonly QuickInspectItem[] = ['nametag', 'laptop', 'notebook', 'sketch', 'mug'];

const PROP_META: Record<
  InspectableId,
  {
    shortId: string;
    shortEn: string;
    titleId: string;
    titleEn: string;
    subId: string;
    subEn: string;
    flippable: boolean;
    actionTab: WorkspaceTab;
    actionLabelId: string;
    actionLabelEn: string;
  }
> = {
  nametag: {
    shortId: 'ID Card',
    shortEn: 'ID Card',
    titleId: 'ID Developer',
    titleEn: 'Developer ID',
    subId: 'Kartu pelajar & tech stack',
    subEn: 'Student pass & tech stack',
    flippable: true,
    actionTab: 'contact',
    actionLabelId: 'Kontak Saya',
    actionLabelEn: 'Contact Me',
  },
  notebook: {
    shortId: 'Jurnal',
    shortEn: 'Journal',
    titleId: 'Jurnal Proyek',
    titleEn: 'Project Journal',
    subId: 'Riwayat & checklist',
    subEn: 'Journey & checklist',
    flippable: true,
    actionTab: 'journey',
    actionLabelId: 'Lihat Riwayat & Sertifikat',
    actionLabelEn: 'View Journey & Certs',
  },
  sketch: {
    shortId: 'Sketsa',
    shortEn: 'Sketch',
    titleId: 'Sketsa Proyek',
    titleEn: 'Project Sketch',
    subId: 'Karya unggulan',
    subEn: 'Featured work',
    flippable: true,
    actionTab: 'portfolio',
    actionLabelId: 'Lihat Semua Karya',
    actionLabelEn: 'View All Work',
  },
  mug: {
    shortId: 'Kopi',
    shortEn: 'Coffee',
    titleId: 'Kopi Bogor',
    titleEn: 'Bogor Coffee',
    subId: 'Teman ngoding malam',
    subEn: 'Late-night coding fuel',
    flippable: false,
    actionTab: 'journey',
    actionLabelId: 'Tentang & Stack',
    actionLabelEn: 'About & Stack',
  },
};

const TIME_LABELS: Record<TimeMode, { id: string; en: string }> = {
  auto: { id: 'Otomatis', en: 'Auto' },
  pagi: { id: 'Pagi', en: 'Morning' },
  siang: { id: 'Siang', en: 'Noon' },
  sore: { id: 'Sore', en: 'Sunset' },
  malam: { id: 'Malam', en: 'Night' },
};

const TIME_ICON: Record<ResolvedTime, typeof Sun> = {
  pagi: Sunrise,
  siang: Sun,
  sore: Sunset,
  malam: Moon,
};

const PILL_CHROME =
  'pointer-events-auto inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border-2 border-ink text-xs font-extrabold tracking-tight shadow-[2px_2px_0_rgb(var(--ink))] transition-[transform,box-shadow,background-color,color] duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_rgb(var(--ink))] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop focus-visible:ring-offset-2 sm:min-h-[38px]';

const PILL_BASE = `${PILL_CHROME} px-3.5`;
const PILL_ICON_SHEET = `${PILL_CHROME} h-11 w-11 shrink-0 bg-sheet text-ink sm:h-auto sm:w-auto sm:px-3.5`;
const PILL_SHEET = `${PILL_BASE} bg-sheet text-ink`;
const PILL_POP = `${PILL_BASE} bg-pop text-ink`;

function SpotifyMiniChip({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const { play: sfx } = useAudioFX();
  const song = useFavouriteSong();
  const { phase, playing, iframeRef, press } = useSpotifyPlayer();
  const [expanded, setExpanded] = useState(false);

  const playLabel =
    phase === 'idle'
      ? t(`Putar ${song.title} dari ${song.artist} di Spotify`, `Play ${song.title} by ${song.artist} on Spotify`)
      : playing
        ? t('Jeda lagu', 'Pause the song')
        : t('Lanjutkan lagu', 'Resume the song');

  const handleToggleOpen = () => {
    sfx('click');
    setExpanded((prev) => !prev);
  };

  const handlePlay = () => {
    sfx('click');
    press();
  };

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-expanded={false}
        aria-label={t(`Buka pemutar lagu: ${song.title}`, `Open song player: ${song.title}`)}
        className={`relative ${
          compact
            ? `${PILL_ICON_SHEET} sm:max-w-[200px]`
            : `${PILL_SHEET} max-w-[200px]`
        }`}
      >
        <Headphones className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
        <span className={`${compact ? 'hidden sm:inline' : ''} truncate font-display`}>
          {playing ? t('Diputar', 'Playing') : song.title}
        </span>
        {playing && (
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full bg-brand ${
              compact ? 'absolute right-1.5 top-1.5 sm:static' : ''
            }`}
          />
        )}
      </button>
    );
  }

  return (
    <div
      role="region"
      aria-label={t('Pemutar lagu favorit', 'Favourite song player')}
      className="pointer-events-auto w-full max-w-[290px] rounded-2xl border-2 border-ink bg-sheet p-3 text-ink shadow-[3px_3px_0_rgb(var(--ink))]"
    >
      <div className="flex items-center gap-2.5">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 font-code text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
            <Headphones className="h-3 w-3 shrink-0" aria-hidden="true" />
            {playing ? t('Lagi diputar', 'Now playing') : t('Lagu favorit', 'Favourite song')}
          </p>
          <p className="truncate font-display text-sm font-extrabold leading-tight">{song.title}</p>
          {song.artist && <p className="truncate text-xs text-ink-muted">{song.artist}</p>}
        </div>

        {phase === 'standalone' ? (
          <a
            href={`https://open.spotify.com/track/${song.id}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(`Buka ${song.title} di Spotify (tab baru)`, `Open ${song.title} on Spotify (new tab)`)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pop text-ink shadow-[1px_1px_0_rgb(var(--ink))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop focus-visible:ring-offset-2"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            onClick={handlePlay}
            disabled={phase === 'loading'}
            aria-label={playLabel}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pop text-ink shadow-[1px_1px_0_rgb(var(--ink))] transition-transform active:translate-x-px active:translate-y-px disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop focus-visible:ring-offset-2"
          >
            {phase === 'loading' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : playing ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 translate-x-px" aria-hidden="true" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleOpen}
          aria-label={t('Tutup pemutar lagu', 'Close song player')}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink/40 text-ink hover:border-ink hover:bg-line/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop focus-visible:ring-offset-2"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {phase !== 'idle' && (
        <div className="relative mt-2.5 h-20 overflow-hidden rounded-lg border-2 border-line bg-line">
          {phase === 'loading' && (
            <span className="absolute inset-0 grid place-items-center text-[11px] font-semibold text-ink-muted">
              {t('Memuat pemutar Spotify...', 'Loading Spotify player...')}
            </span>
          )}
          <iframe
            ref={iframeRef}
            title={`Spotify: ${song.title}, ${song.artist}`}
            src={spotifyTrackEmbedUrl(song.id)}
            width="100%"
            height="80"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className="relative block border-0"
          />
        </div>
      )}
    </div>
  );
}

const DPAD_BTN =
  'pointer-events-auto inline-flex h-11 w-11 touch-none select-none items-center justify-center rounded-xl border-2 border-ink bg-sheet text-ink shadow-[2px_2px_0_rgb(var(--ink))] active:translate-x-px active:translate-y-px active:bg-pop active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop focus-visible:ring-offset-2';

function TouchDPad({ onMoveInput }: { onMoveInput: (x: number, y: number) => void }) {
  const t = useT();
  const stop = () => onMoveInput(0, 0);
  const bind = (x: number, y: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      onMoveInput(x, y);
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onLostPointerCapture: stop,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <div
      role="group"
      aria-label={t('Kendali jalan sentuh', 'Touch walking controls')}
      className="pointer-events-none grid grid-cols-3 gap-1.5 sm:hidden"
    >
      <span aria-hidden="true" />
      <button type="button" aria-label={t('Maju', 'Forward')} className={DPAD_BTN} {...bind(0, 1)}>
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </button>
      <span aria-hidden="true" />
      <button type="button" aria-label={t('Geser kiri', 'Strafe left')} className={DPAD_BTN} {...bind(-1, 0)}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <button type="button" aria-label={t('Mundur', 'Backward')} className={DPAD_BTN} {...bind(0, -1)}>
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </button>
      <button type="button" aria-label={t('Geser kanan', 'Strafe right')} className={DPAD_BTN} {...bind(1, 0)}>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Floating pill-chrome HUD layered over the interactive 3D terrace desk.
 * Root stays pointer-events-none so clicks and drags pass through to Three.js.
 */
export function GardenHero({
  timeMode,
  resolvedTime,
  inspectedId,
  hoveredId,
  flipped,
  easterEggOpen,
  workspaceOpen = false,
  cameraMode = 'seated',
  pointerLocked = false,
  nearbyTarget = null,
  onCycleTime,
  onToggleFlip,
  onPutBack,
  onOpenWorkspace,
  onCloseEasterEgg,
  onQuickInspect,
  onToggleCameraMode,
  onInteractNearby,
  onMoveInput,
}: GardenHeroProps) {
  const t = useT();
  const { profile } = useProjectStore();
  const cvUrl = resolveSafeCvUrl(profile?.cvUrl);
  const { soundEnabled, toggleSound, play: sfx } = useAudioFX();

  const TimeIcon = TIME_ICON[resolvedTime];
  const timeText = t(TIME_LABELS[timeMode].id, TIME_LABELS[timeMode].en);
  const resolvedText = t(TIME_LABELS[resolvedTime].id, TIME_LABELS[resolvedTime].en);
  const inspectedMeta = inspectedId ? PROP_META[inspectedId] : null;
  const exploring = cameraMode === 'explore';

  const handleCycleTime = () => {
    sfx('toggle');
    onCycleTime();
  };

  const handleToggleSound = () => {
    if (!soundEnabled) {
      toggleSound();
      return;
    }
    sfx('click');
    toggleSound();
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-3 pb-3 pt-20 sm:px-5 sm:pb-5">
      {/* Top row: identity pill + lighting/audio/portfolio pills */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-none inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-ink bg-brand-deep px-3.5 text-xs font-bold text-white shadow-[2px_2px_0_rgb(var(--ink))] sm:min-h-[38px]">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-pop" />
          <span className="font-display font-extrabold tracking-tight sm:hidden">Nara</span>
          <span className="hidden font-display font-extrabold tracking-tight sm:inline">Nara Andra Tyaga</span>
          <span aria-hidden="true" className="hidden text-brand-soft sm:inline">·</span>
          <span className="hidden text-brand-soft sm:inline">{t('Teras Bogor', 'Bogor Terrace')}</span>
        </div>

        <nav aria-label={t('Kontrol meja 3D', '3D desk controls')} className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleCycleTime}
            aria-label={
              timeMode === 'auto'
                ? t(`Waktu: ${timeText} (${resolvedText}). Ubah pencahayaan`, `Time: ${timeText} (${resolvedText}). Change lighting`)
                : t(`Waktu: ${timeText}. Ubah pencahayaan`, `Time: ${timeText}. Change lighting`)
            }
            className={PILL_ICON_SHEET}
          >
            <TimeIcon className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            <span className="hidden font-code sm:inline">
              {t('Waktu', 'Time')}: {timeText}
            </span>
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? t('Matikan suara efek', 'Mute sound effects') : t('Nyalakan suara efek', 'Enable sound effects')}
            className={
              soundEnabled
                ? PILL_ICON_SHEET
                : `${PILL_CHROME} h-11 w-11 shrink-0 bg-brand-deep text-white sm:h-auto sm:w-auto sm:px-3.5`
            }
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            )}
            <span className="hidden font-code sm:inline">
              {t('Suara', 'Sound')}: {soundEnabled ? 'on' : 'off'}
            </span>
          </button>

          {onToggleCameraMode && (
            <button
              type="button"
              onClick={() => {
                sfx('toggle');
                onToggleCameraMode();
              }}
              aria-pressed={exploring}
              className={`${PILL_CHROME} px-3 sm:px-3.5 ${exploring ? 'bg-pop text-ink' : 'bg-sheet text-ink'}`}
            >
              {exploring ? (
                <Armchair className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Footprints className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span className="font-display sm:hidden">
                {exploring ? t('Duduk', 'Sit') : t('Jelajah', 'Explore')}
              </span>
              <span className="hidden font-display sm:inline">
                {exploring
                  ? t('Duduk di Meja', 'Sit at Desk')
                  : t('Berdiri & Jelajah', 'Stand & Explore')}
              </span>
            </button>
          )}

          {cvUrl && (
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('Unduh CV (PDF, tab baru)', 'Download CV (PDF, new tab)')}
              className={`${PILL_CHROME} bg-sheet px-3 text-ink sm:px-3.5`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-display sm:hidden">CV</span>
              <span className="hidden font-display sm:inline">{t('Unduh CV', 'Download CV')}</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => {
              sfx('modal');
              onOpenWorkspace('portfolio');
            }}
            className={`${PILL_CHROME} bg-pop px-3 text-ink sm:px-3.5`}
          >
            <span className="font-display sm:hidden">{t('Arsip', 'Archive')}</span>
            <span className="hidden font-display sm:inline">{t('Buka Arsip', 'Open Archive')}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        </nav>
      </div>

      {/* First-person crosshair dot */}
      {exploring && !workspaceOpen && (
        <span
          aria-hidden="true"
          className="pointer-events-none fixed left-1/2 top-1/2 z-10 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-white"
        />
      )}

      {/* Bottom row: Spotify chip (left on lg+) and mutually exclusive inspect/explore HUD (center) */}
      <div
        aria-hidden={workspaceOpen || undefined}
        className={`relative flex flex-col-reverse items-center gap-2 transition-[opacity,visibility] duration-150 lg:flex-row lg:items-end lg:justify-center ${
          workspaceOpen ? 'invisible opacity-0 [&_*]:pointer-events-none' : ''
        }`}
      >
        <div className="flex w-full items-end justify-between gap-2 lg:contents">
          <div className="lg:absolute lg:bottom-0 lg:left-0">
            <SpotifyMiniChip compact={exploring} />
          </div>
          {exploring && onMoveInput && <TouchDPad onMoveInput={onMoveInput} />}
        </div>

        {exploring ? (
          <div className="flex max-w-full flex-col items-center gap-2">
            {nearbyTarget && (
              <button
                type="button"
                onClick={() => {
                  sfx('modal');
                  onInteractNearby?.();
                }}
                aria-live="polite"
                className={`${PILL_POP} px-4 text-sm`}
              >
                <span className="rounded border border-ink bg-sheet px-1.5 py-0.5 font-code text-[10px] font-extrabold leading-none">
                  E
                </span>
                <span className="font-display">{t(nearbyTarget.labelId, nearbyTarget.labelEn)}</span>
              </button>
            )}

            <p className="pointer-events-none max-w-full rounded-full border-2 border-ink bg-sheet px-3.5 py-1.5 text-center font-code text-[11px] font-bold text-ink shadow-[2px_2px_0_rgb(var(--ink))]">
              {pointerLocked
                ? t(
                    'WASD jalan · Shift lari · Mouse nengok · E interaksi · Esc lepas kursor · R duduk',
                    'WASD walk · Shift sprint · Mouse look · E interact · Esc unlock cursor · R sit',
                  )
                : t(
                    'Klik layar kunci kursor · WASD jalan · Shift lari · R duduk',
                    'Click screen to lock cursor · WASD walk · Shift sprint · R sit',
                  )}
            </p>
          </div>
        ) : inspectedId && inspectedMeta ? (
          <div
            role="region"
            aria-live="polite"
            aria-label={t(`Sedang memeriksa ${inspectedMeta.titleId}`, `Inspecting ${inspectedMeta.titleEn}`)}
            className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-2xl border-2 border-ink bg-sheet px-4 py-2.5 text-ink shadow-[3px_3px_0_rgb(var(--ink))]"
          >
            <div className="min-w-0 text-center sm:text-left">
              <p className="font-display text-sm font-extrabold leading-tight">
                {t(inspectedMeta.titleId, inspectedMeta.titleEn)}
              </p>
              <p className="text-xs font-semibold text-ink-muted">
                {t(inspectedMeta.subId, inspectedMeta.subEn)}
              </p>
            </div>

            <span className="hidden font-code text-[11px] font-bold text-ink-muted xl:inline">
              {t('Seret putar 360° · Scroll zoom · Esc', 'Drag to rotate 360° · Scroll zoom · Esc')}
            </span>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {inspectedMeta.flippable && (
                <button
                  type="button"
                  onClick={() => {
                    sfx('toggle');
                    onToggleFlip();
                  }}
                  aria-pressed={flipped}
                  className={flipped ? PILL_POP : PILL_SHEET}
                >
                  <RotateCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('Balik 180°', 'Flip 180°')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  sfx('click');
                  onPutBack();
                }}
                className={PILL_SHEET}
              >
                <CornerUpLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('Kembalikan', 'Put back')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx('modal');
                  onOpenWorkspace(inspectedMeta.actionTab);
                }}
                className={PILL_POP}
              >
                <span>{t(inspectedMeta.actionLabelId, inspectedMeta.actionLabelEn)}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div
            role="group"
            aria-label={t('Pilih cepat objek di meja', 'Quick inspect desk props')}
            className="pointer-events-auto flex max-w-full flex-nowrap items-center justify-start gap-1.5 overflow-x-auto rounded-full border-2 border-ink bg-sheet px-2.5 py-1.5 text-ink shadow-[2px_2px_0_rgb(var(--ink))] [scrollbar-width:none] sm:flex-wrap sm:justify-center [&::-webkit-scrollbar]:hidden"
          >
            <span className="shrink-0 whitespace-nowrap pl-1 pr-0.5 font-code text-[11px] font-bold text-ink-muted sm:hidden">
              {t('Pilih:', 'Pick:')}
            </span>
            <span className="hidden shrink-0 whitespace-nowrap pl-1.5 pr-1 font-code text-[11px] font-bold text-ink-muted sm:inline">
              {t('Klik objek di meja:', 'Inspect desk prop:')}
            </span>
            {QUICK_INSPECT_ORDER.map((id) => {
              const isLaptop = id === 'laptop';
              const isHovered = hoveredId === id;
              const label = isLaptop ? 'Laptop' : t(PROP_META[id].shortId, PROP_META[id].shortEn);
              const ariaLabel = isLaptop
                ? t('Buka Laptop · Arsip Karya & Kontak', 'Open Laptop · Archive & Contact')
                : t(`Periksa ${PROP_META[id].titleId}`, `Inspect ${PROP_META[id].titleEn}`);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (isLaptop) {
                      sfx('modal');
                      onOpenWorkspace('portfolio');
                      return;
                    }
                    sfx('click');
                    onQuickInspect(id);
                  }}
                  aria-label={ariaLabel}
                  className={`inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full border-2 px-3 font-display text-xs font-extrabold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop focus-visible:ring-offset-2 sm:min-h-[34px] ${
                    isHovered
                      ? 'border-ink bg-pop text-ink'
                      : 'border-transparent bg-brand-deep/10 text-ink hover:border-ink hover:bg-pop'
                  }`}
                >
                  {label}
                </button>
              );
            })}
            <span className="hidden shrink-0 whitespace-nowrap border-l border-line pl-2.5 pr-1 font-code text-[11px] font-bold text-ink-muted xl:inline">
              {t('Klik kanan + geser: tengok · R: reset', 'Right-drag: look · R: reset')}
            </span>
          </div>
        )}
      </div>

      {/* Dismissible Easter Egg overlay */}
      {easterEggOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('Dibuat di Bogor · Arsip Teras Nara', 'Made in Bogor · Teras Nara Archive')}
          onClick={onCloseEasterEgg}
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-brand-deep/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border-2 border-ink bg-sheet p-6 text-center text-ink shadow-[4px_4px_0_rgb(var(--ink))]"
          >
            <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-pop text-ink">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-extrabold tracking-tight">
              {t('Dibuat di Bogor · Arsip Teras Nara', 'Made in Bogor · Teras Nara Archive')}
            </h2>
            <p className="mt-2 text-sm font-medium text-ink-muted">
              {t(
                'Meja kerja virtual berlatar Gunung Salak, dirakit dengan Three.js tanpa aset eksternal.',
                'A virtual desk facing Mount Salak, crafted in Three.js with zero external assets.',
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                sfx('click');
                onCloseEasterEgg();
              }}
              className={`${PILL_POP} mt-5 px-5`}
            >
              {t('Tutup', 'Close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
