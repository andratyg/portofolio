"use client";

import React, { useEffect, useId, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Armchair, ExternalLink, Flashlight, FlashlightOff, Footprints, Loader2, Music, Pause, Play, Signpost, SlidersHorizontal } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { useFavouriteSong, useSpotifyPlayer, type Song } from '@/components/site/use-spotify-player';
import { spotifyTrackEmbedUrl } from '@/lib/spotify-embed';
import { cn } from '@/lib/utils';
import { labelOn, mainLabel, paperLabel, paperPanel, woodBoard } from './labels';
import {
  DESTINATIONS,
  SECTIONS,
  type CameraMode,
  type HoverTargetId,
  type InspectableId,
  type InteractTarget,
  type PlaceId,
  type StageStatus,
  type TimeMode,
  type WorkspaceTab,
} from './scene-types';
import { WalkStick } from './walk-stick';

export interface GardenHeroProps {
  ownerName: string;
  status: StageStatus;
  timeMode: TimeMode;
  inspectedId: InspectableId | null;
  hoveredId: HoverTargetId | null;
  flipped: boolean;
  easterEggOpen: boolean;
  cameraMode: CameraMode;
  pointerLocked: boolean;
  nearbyTarget: InteractTarget | null;
  hasFlashlight: boolean;
  flashlightOn: boolean;
  onTimeChange: (mode: TimeMode) => void;
  onToggleFlip: () => void;
  onPutBack: () => void;
  onQuickInspect: (id: InspectableId) => void;
  /** With the click itself, because the browser only gives the mouse away inside one. */
  onToggleCameraMode: (event: MouseEvent) => void;
  onPickupFlashlight: () => void;
  onToggleFlashlight: () => void;
  onMoveInput: (x: number, y: number) => void;
  onGoTo: (place: PlaceId, event: MouseEvent) => void;
  onOpenWorkspace: (tab: WorkspaceTab) => void;
  onCloseEasterEgg: () => void;
}

const DESK_PROPS: readonly {
  id: InspectableId;
  labelId: string;
  labelEn: string;
  flippable: boolean;
  action?: { tab: WorkspaceTab; labelId: string; labelEn: string };
}[] = [
  {
    id: 'nametag',
    labelId: 'ID Card',
    labelEn: 'ID Card',
    flippable: true,
    action: { tab: 'contact', labelId: 'Kontak saya', labelEn: 'Contact me' },
  },
  {
    id: 'notebook',
    labelId: 'Jurnal',
    labelEn: 'Journal',
    flippable: true,
    action: { tab: 'journey', labelId: 'Lihat riwayat', labelEn: 'See my journey' },
  },
  {
    id: 'sketch',
    labelId: 'Sketsa',
    labelEn: 'Sketch',
    flippable: true,
    action: { tab: 'portfolio', labelId: 'Lihat semua karya', labelEn: 'See all my work' },
  },
  { id: 'mug', labelId: 'Kopi', labelEn: 'Coffee', flippable: false },
];

const TIMES: readonly { id: TimeMode; labelId: string; labelEn: string }[] = [
  { id: 'auto', labelId: 'Otomatis, ikut jam kamu', labelEn: 'Automatic, follows your clock' },
  { id: 'pagi', labelId: 'Pagi', labelEn: 'Morning' },
  { id: 'siang', labelId: 'Siang', labelEn: 'Noon' },
  { id: 'sore', labelId: 'Sore', labelEn: 'Dusk' },
  { id: 'malam', labelId: 'Malam', labelEn: 'Night' },
];

/** Where each sign stands, so the menu reads like directions. */
const PLACES: Record<PlaceId, { id: string; en: string }> = {
  portfolio: { id: 'Sisi kanan teras', en: 'Right side of the terrace' },
  journey: { id: 'Saung di tepi sawah', en: 'The hut by the rice paddies' },
  certificates: { id: 'Ujung jalur bukit', en: 'End of the hill trail' },
  contact: { id: 'Sisi kiri teras', en: 'Left side of the terrace' },
  curug: { id: 'Ujung jalan tikus', en: 'End of the narrow lane' },
};

const KEYS: readonly [key: string, id: string, en: string][] = [
  ['WASD', 'jalan', 'walk'],
  ['Shift', 'lari', 'run'],
  ['E', 'buka papan', 'open a sign'],
  ['R', 'duduk', 'sit down'],
  ['Esc', 'buka menu', 'open the menu'],
];

/**
 * A menu that folds out above the board. It stays in the page while closed, so a
 * song playing in it does not stop.
 */
function Flyout({ id, label, open, className, children }: {
  id: string;
  label: string;
  open: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      role="group"
      aria-label={label}
      data-flyout
      className={cn(
        paperPanel,
        'absolute bottom-full right-0 z-10 mb-2 max-h-[calc(100svh-14.5rem)] w-full overflow-y-auto overscroll-contain sm:w-[22rem] lg:max-h-[calc(100svh-12rem)] [@media(max-height:500px)]:inset-x-0 [@media(max-height:500px)]:mx-auto [@media(max-height:500px)]:max-h-[calc(100svh-10.75rem)] [@media(max-height:500px)]:w-[min(40rem,100%)]',
        open
          ? // No transition: it would keep the menu hidden for a moment, and nothing hidden can take focus
            'pointer-events-auto animate-in fade-in-0 slide-in-from-bottom-1 duration-150 transition-none motion-reduce:animate-none'
          : 'pointer-events-none invisible',
        className,
      )}
    >
      {children}
    </div>
  );
}

function SongPlayer({ song, player }: { song: Song; player: ReturnType<typeof useSpotifyPlayer> }) {
  const t = useT();
  const { play: sfx } = useAudioFX();
  const { phase, playing, iframeRef, press } = player;

  return (
    <div className="border-t-2 border-line pt-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-ink-muted">
            {playing ? t('Sedang diputar', 'Now playing') : t('Lagu favorit saya', 'My favourite song')}
          </p>
          <p className="truncate font-display text-sm font-extrabold">{song.title}</p>
          {song.artist && <p className="truncate text-sm text-ink-muted">{song.artist}</p>}
        </div>

        {phase === 'standalone' ? (
          <a
            href={`https://open.spotify.com/track/${song.id}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(`Buka ${song.title} di Spotify (tab baru)`, `Open ${song.title} on Spotify (new tab)`)}
            className={cn(paperLabel, 'shrink-0 px-3')}
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Spotify
          </a>
        ) : (
          <button
            type="button"
            onClick={() => {
              sfx('click');
              press();
            }}
            disabled={phase === 'loading'}
            aria-label={
              playing
                ? t('Jeda lagu', 'Pause the song')
                : t(`Putar ${song.title} di Spotify`, `Play ${song.title} on Spotify`)
            }
            className={cn(paperLabel, 'shrink-0 px-3 disabled:cursor-wait')}
          >
            {phase === 'loading' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : playing ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            {phase === 'loading' ? t('Memuat', 'Loading') : playing ? t('Jeda', 'Pause') : t('Putar', 'Play')}
          </button>
        )}
      </div>

      {phase !== 'idle' && (
        <iframe
          ref={iframeRef}
          title={`Spotify: ${song.title}, ${song.artist}`}
          src={spotifyTrackEmbedUrl(song.id)}
          width="100%"
          height="80"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="mt-3 block rounded-md border-0 bg-line"
        />
      )}
    </div>
  );
}

/** Time of day, button sounds and the song: everything that is not needed to look around. */
function Settings({ timeMode, onTimeChange, song, player }: {
  timeMode: TimeMode;
  onTimeChange: (mode: TimeMode) => void;
  song: Song;
  player: ReturnType<typeof useSpotifyPlayer>;
}) {
  const t = useT();
  const { soundEnabled, toggleSound, play: sfx } = useAudioFX();

  return (
    <div className="grid gap-3 p-4 [@media(max-height:500px)]:grid-cols-[3fr_2fr] [@media(max-height:500px)]:gap-x-6">
      <fieldset className="min-w-0 [@media(max-height:500px)]:row-span-2">
        <legend className="font-display text-sm font-extrabold">{t('Waktu di teras', 'Time on the terrace')}</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 min-[360px]:grid-cols-4">
          {TIMES.map(({ id, labelId, labelEn }) => (
            <label key={id} className={cn('relative', id === 'auto' && 'col-span-full')}>
              <input
                type="radio"
                name="taman-time"
                value={id}
                checked={timeMode === id}
                onChange={() => onTimeChange(id)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  paperLabel,
                  'w-full cursor-pointer px-1 text-[13px] peer-checked:bg-pop [@media(hover:hover)]:hover:peer-checked:bg-pop peer-checked:shadow-[inset_0_0_0_2px_rgb(var(--ink))] peer-focus-visible:[outline:3px_solid_rgb(var(--ink))] peer-focus-visible:outline-offset-2',
                )}
              >
                {t(labelId, labelEn)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        role="switch"
        aria-checked={soundEnabled}
        onClick={() => {
          sfx('click');
          toggleSound();
        }}
        className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-md text-left font-display text-sm font-extrabold"
      >
        {t('Suara tombol & air', 'Button & water sounds')}
        <span
          aria-hidden="true"
          className={cn('h-7 w-12 shrink-0 rounded-full border-2 border-ink p-0.5', soundEnabled ? 'bg-pop' : 'bg-line')}
        >
          <span
            className={cn(
              'block h-5 w-5 rounded-full border-2 border-ink bg-sheet transition-transform duration-150 motion-reduce:transition-none',
              soundEnabled && 'translate-x-5',
            )}
          />
        </span>
      </button>

      <SongPlayer song={song} player={player} />
    </div>
  );
}

/** What can be done with the prop in hand. It takes the place of the board. */
function InspectCard({ prop, flipped, onToggleFlip, onPutBack, onOpenWorkspace }: {
  prop: (typeof DESK_PROPS)[number];
  flipped: boolean;
  onToggleFlip: () => void;
  onPutBack: () => void;
  onOpenWorkspace: (tab: WorkspaceTab) => void;
}) {
  const t = useT();
  const titleId = useId();
  const cardRef = useRef<HTMLElement>(null);
  const { action } = prop;

  // The button that was pressed is gone with the board, so the keyboard carries on from here
  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true });
  }, [prop.id]);

  return (
    <section
      ref={cardRef}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={cn(
        paperPanel,
        'pointer-events-auto mx-auto w-full max-w-md p-3 focus-visible:shadow-ink focus-visible:outline-none lg:flex lg:w-auto lg:max-w-none lg:items-center lg:gap-6 lg:pl-5 [@media(max-height:500px)]:flex [@media(max-height:500px)]:w-fit [@media(max-height:500px)]:max-w-none [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-4',
      )}
    >
      <div className="px-1">
        <h2 id={titleId} className="font-display text-lg font-extrabold leading-tight">
          {t(prop.labelId, prop.labelEn)}
        </h2>
        <p className="text-sm text-ink-muted">
          {t('Geser untuk memutarnya', 'Drag to turn it around')}
          <span className="[@media(pointer:coarse)]:hidden">{t(', scroll untuk mendekat', ', scroll to get closer')}</span>
        </p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 lg:mt-0 lg:flex [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:flex [@media(max-height:500px)]:whitespace-nowrap">
        {prop.flippable && (
          <button type="button" onClick={onToggleFlip} aria-pressed={flipped} className={paperLabel}>
            {t('Balik', 'Flip')}
          </button>
        )}
        <button type="button" onClick={onPutBack} className={cn(paperLabel, !prop.flippable && 'col-span-2')}>
          {t('Taruh lagi', 'Put it back')}
        </button>
        {action && (
          <button type="button" onClick={() => onOpenWorkspace(action.tab)} className={cn(mainLabel, 'col-span-2')}>
            {t(action.labelId, action.labelEn)}
          </button>
        )}
      </div>
    </section>
  );
}

/**
 * Everything to press around the 3D scene, on one walnut board at the bottom so the
 * view stays free. The root lets the pointer through to the scene.
 */
export function GardenHero({
  ownerName,
  status,
  timeMode,
  inspectedId,
  hoveredId,
  flipped,
  easterEggOpen,
  cameraMode,
  pointerLocked,
  nearbyTarget,
  hasFlashlight,
  flashlightOn,
  onTimeChange,
  onToggleFlip,
  onPutBack,
  onQuickInspect,
  onToggleCameraMode,
  onPickupFlashlight,
  onToggleFlashlight,
  onMoveInput,
  onGoTo,
  onOpenWorkspace,
  onCloseEasterEgg,
}: GardenHeroProps) {
  const t = useT();
  const { play: sfx } = useAudioFX();
  const song = useFavouriteSong();
  const player = useSpotifyPlayer();
  const boardRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const [menu, setMenu] = useState<'places' | 'settings' | null>(null);
  const openedByKey = useRef(false);

  const exploring = cameraMode === 'explore';
  const held = DESK_PROPS.find(({ id }) => id === inspectedId);
  const nearbySign = exploring && nearbyTarget?.kind === 'workspace' ? nearbyTarget : null;
  const nearbyFlashlight = exploring && !hasFlashlight && nearbyTarget?.kind === 'flashlight' ? nearbyTarget : null;
  const shownKeys = hasFlashlight ? [...KEYS.slice(0, 3), ['F', 'senter', 'flashlight'] as const, ...KEYS.slice(3)] : KEYS;

  // A menu belongs to the board it was opened from
  useEffect(() => setMenu(null), [cameraMode, inspectedId, pointerLocked]);

  // Escape or a press anywhere else closes the open menu
  useEffect(() => {
    if (!menu) return;
    // The menus come after the board in the page, so the keyboard is taken there
    if (openedByKey.current) {
      document.getElementById(`${menuId}-${menu}`)?.querySelector<HTMLElement>('input:checked, button')?.focus();
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Element && event.target.closest('[data-flyout]'))) setMenu(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      setMenu(null);
      boardRef.current?.querySelector<HTMLElement>(`[aria-controls="${menuId}-${menu}"]`)?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menu, menuId]);

  // After putting a prop back, the keyboard returns to the button it was picked with
  const lastHeld = useRef<InspectableId | null>(null);
  useEffect(() => {
    const previous = lastHeld.current;
    lastHeld.current = inspectedId;
    const focused = document.activeElement;
    if (previous && !inspectedId && (focused === document.body || focused?.id === 'main')) {
      boardRef.current?.querySelector<HTMLElement>(`[data-prop="${previous}"]`)?.focus({ preventScroll: true });
    }
  }, [inspectedId]);

  const menuButton = (name: 'places' | 'settings') => ({
    type: 'button' as const,
    'aria-expanded': menu === name,
    'aria-controls': `${menuId}-${name}`,
    'data-flyout': true,
    onClick: (event: React.MouseEvent) => {
      sfx('click');
      openedByKey.current = event.detail === 0;
      setMenu((open) => (open === name ? null : name));
    },
  });

  const goTo = (place: PlaceId, event: MouseEvent) => {
    setMenu(null);
    onGoTo(place, event);
    boardRef.current?.querySelector<HTMLElement>(`[aria-controls="${menuId}-places"]`)?.focus({ preventScroll: true });
  };

  let board: React.ReactNode;
  if (status === 'failed') {
    board = (
      <div className={cn(woodBoard, 'pointer-events-auto mx-auto w-full max-w-md p-3 shadow-ink')}>
        <p className="text-sm font-semibold">
          {t(
            `Browser ini belum bisa menampilkan 3D. Karya dan kontak ${ownerName} tetap bisa dibuka dari sini.`,
            `This browser cannot show the 3D scene. The work and contacts of ${ownerName} are still here to open.`,
          )}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SECTIONS.map(({ id, labelId, labelEn }) => (
            <button key={id} type="button" onClick={() => onOpenWorkspace(id)} className={paperLabel}>
              {t(labelId, labelEn)}
            </button>
          ))}
        </div>
      </div>
    );
  } else if (held) {
    board = (
      <InspectCard
        prop={held}
        flipped={flipped}
        onToggleFlip={onToggleFlip}
        onPutBack={onPutBack}
        onOpenWorkspace={onOpenWorkspace}
      />
    );
  } else if (pointerLocked) {
    board = (
      <p className={cn(woodBoard, 'mx-auto flex flex-wrap justify-center gap-x-5 gap-y-1 px-4 py-2.5 text-sm shadow-ink [@media(max-height:500px)]:w-fit')}>
        {shownKeys.map(([key, id, en]) => (
          <span key={key}>
            <kbd className="mr-1.5 font-code font-bold text-pop">{key}</kbd>
            {t(id, en)}
          </span>
        ))}
      </p>
    );
  } else {
    board = (
      <div
        ref={boardRef}
        className={cn(
          woodBoard,
          'pointer-events-auto mx-auto w-full max-w-md p-2 shadow-ink lg:w-auto lg:max-w-none [@media(max-height:500px)]:w-fit [@media(max-height:500px)]:max-w-none',
        )}
      >
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:items-center">
          {!exploring && (
            <div
              role="group"
              aria-label={t('Benda di meja', 'Things on the desk')}
              className="lg:flex lg:items-center lg:gap-2"
            >
              <p
                aria-hidden={status === 'ready' || undefined}
                className="mb-1.5 px-1 text-sm font-semibold lg:mb-0 lg:px-2 [@media(max-height:500px)]:sr-only"
              >
                {/* A phone has no room for the name in the header, so it stands here */}
                <span className="sm:hidden">
                  {status === 'ready'
                    ? t(`Meja kerja ${ownerName}`, `${ownerName}'s desk`)
                    : t(`Menyiapkan meja ${ownerName}...`, `Setting up ${ownerName}'s desk...`)}
                </span>
                <span className="max-sm:hidden">
                  {status === 'ready' ? t('Di meja', 'On the desk') : t('Menyiapkan teras...', 'Setting up the terrace...')}
                </span>
              </p>
              <div className="grid grid-cols-4 gap-2 lg:flex">
                {DESK_PROPS.map(({ id, labelId, labelEn }) => (
                  <button
                    key={id}
                    type="button"
                    data-prop={id}
                    disabled={status !== 'ready'}
                    onClick={() => onQuickInspect(id)}
                    className={cn(paperLabel, 'px-1 lg:px-4 [@media(max-height:500px)]:px-2.5', hoveredId === id && labelOn)}
                  >
                    {t(labelId, labelEn)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className={cn('flex gap-1.5 min-[360px]:gap-2 lg:items-center', exploring && 'w-full')}>
            {exploring && (
              <button {...menuButton('places')} className={cn(paperLabel, 'min-w-0 flex-1 whitespace-nowrap px-1.5 text-[13px] min-[360px]:px-2 min-[360px]:text-sm sm:px-4')}>
                <Signpost className="h-4 w-4 shrink-0 max-[359px]:hidden" aria-hidden="true" />
                {t('Pergi ke', 'Go to')}
              </button>
            )}
            <button
              type="button"
              disabled={status !== 'ready'}
              onClick={(event) => onToggleCameraMode(event.nativeEvent)}
              className={cn(
                exploring
                  ? cn(paperLabel, 'min-w-0 px-1.5 text-[13px] min-[360px]:px-2 min-[360px]:text-sm sm:px-4')
                  : cn(mainLabel, 'disabled:cursor-not-allowed disabled:opacity-60 lg:flex-none'),
                'flex-1 whitespace-nowrap',
              )}
            >
              {exploring ? (
                <Armchair className="h-4 w-4 shrink-0 max-[359px]:hidden" aria-hidden="true" />
              ) : (
                <Footprints className="h-5 w-5 shrink-0" aria-hidden="true" />
              )}
              {exploring ? t('Duduk', 'Sit down') : t('Jelajah', 'Explore')}
            </button>
            {/* The header shows the sections from `md` up; below it they are behind a menu button */}
            {!exploring && (
              <button type="button" onClick={() => onOpenWorkspace('portfolio')} className={cn(paperLabel, 'md:hidden')}>
                {t('Karya', 'Work')}
              </button>
            )}
            {exploring && hasFlashlight && (
              <button
                type="button"
                aria-pressed={flashlightOn}
                onClick={onToggleFlashlight}
                className={cn(paperLabel, 'w-11 shrink-0 px-0 md:w-auto md:px-4 [@media(max-height:500px)]:w-11 [@media(max-height:500px)]:px-0', flashlightOn && labelOn)}
              >
                {flashlightOn ? (
                  <Flashlight className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <FlashlightOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span className="sr-only md:not-sr-only [@media(max-height:500px)]:sr-only">{t('Senter', 'Flashlight')}</span>
              </button>
            )}
            <button {...menuButton('settings')} className={cn(paperLabel, 'relative w-11 shrink-0 px-0 min-[360px]:w-12 md:w-auto md:px-4 [@media(max-height:500px)]:w-12 [@media(max-height:500px)]:px-0')}>
              <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sr-only md:not-sr-only [@media(max-height:500px)]:sr-only">{t('Pengaturan', 'Settings')}</span>
              {player.playing && (
                <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full border-2 border-ink bg-pop text-ink">
                  <Music className="h-3 w-3" aria-hidden="true" />
                  <span className="sr-only">{t('lagu sedang diputar', 'a song is playing')}</span>
                </span>
              )}
            </button>
          </div>
        </div>

        {exploring && (
          <p className="mt-2 px-1 text-sm font-semibold lg:text-center [@media(max-height:500px)]:sr-only">
            <span className="hidden [@media(pointer:coarse)]:inline">
              {t('Geser layar untuk menoleh.', 'Drag the screen to look around.')}
            </span>
            <span className="[@media(pointer:coarse)]:hidden">
              {t(
                'Jalan pakai WASD. Klik layar untuk menoleh dengan mouse.',
                'Walk with WASD. Click the scene to look around with the mouse.',
              )}
            </span>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-10 text-ink">
      {pointerLocked && (
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-white"
        />
      )}

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:pb-5">
        {/* On a phone the stick and the sign's button share a row, one for each thumb */}
        {exploring && status !== 'failed' && (
          <div className="flex w-full items-end justify-between gap-3 md:contents">
            <WalkStick
              onMove={onMoveInput}
              className="pointer-events-auto hidden md:absolute md:bottom-5 md:left-5 [@media(pointer:coarse)]:grid"
            />
            <div
              aria-live="polite"
              className="flex flex-1 justify-end [@media(pointer:fine)]:justify-center md:[@media(max-height:500px)]:absolute md:[@media(max-height:500px)]:bottom-5 md:[@media(max-height:500px)]:right-5"
            >
              {nearbySign && (
                <button
                  type="button"
                  onClick={() => onOpenWorkspace(nearbySign.tab)}
                  className={cn(mainLabel, 'pointer-events-auto')}
                >
                  <kbd
                    aria-hidden="true"
                    className="rounded-sm border-2 border-ink bg-sheet px-1.5 font-code text-sm leading-snug [@media(pointer:coarse)]:hidden"
                  >
                    E
                  </kbd>
                  {t(`Buka ${nearbySign.labelId}`, `Open ${nearbySign.labelEn}`)}
                </button>
              )}
              {!nearbySign && nearbyFlashlight && (
                <button
                  type="button"
                  onClick={onPickupFlashlight}
                  className={cn(mainLabel, 'pointer-events-auto')}
                >
                  <kbd
                    aria-hidden="true"
                    className="rounded-sm border-2 border-ink bg-sheet px-1.5 font-code text-sm leading-snug [@media(pointer:coarse)]:hidden"
                  >
                    E
                  </kbd>
                  {t(nearbyFlashlight.labelId, nearbyFlashlight.labelEn)}
                </button>
              )}
            </div>
          </div>
        )}

        <div className="relative w-full max-w-md lg:w-auto lg:max-w-none [@media(max-height:500px)]:w-full [@media(max-height:500px)]:max-w-none">
          {board}

          <Flyout id={`${menuId}-places`} label={t('Pergi ke', 'Go to')} open={menu === 'places'} className="left-0 right-auto">
            <ul className="grid gap-0.5 bg-line [@media(max-height:500px)]:grid-cols-2">
              {DESTINATIONS.map(({ id, labelId, labelEn }) => (
                <li key={id} className="bg-sheet [@media(max-height:500px)]:last:odd:col-span-2">
                  <button
                    type="button"
                    onClick={(event) => goTo(id, event.nativeEvent)}
                    className="flex min-h-[56px] w-full flex-col justify-center px-4 py-2 text-left [@media(hover:hover)]:hover:bg-white focus-visible:-outline-offset-4 active:bg-white"
                  >
                    <span className="font-display text-base font-extrabold leading-tight">{t(labelId, labelEn)}</span>
                    <span className="text-sm text-ink-muted">{t(PLACES[id].id, PLACES[id].en)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Flyout>

          <Flyout id={`${menuId}-settings`} label={t('Pengaturan', 'Settings')} open={menu === 'settings'}>
            <Settings timeMode={timeMode} onTimeChange={onTimeChange} song={song} player={player} />
          </Flyout>
        </div>
      </div>

      <Dialog.Root open={easterEggOpen} onOpenChange={(open) => !open && onCloseEasterEgg()}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/60" />
          <Dialog.Content
            className={cn(
              paperPanel,
              'fixed left-1/2 top-1/2 z-50 w-[min(92vw,24rem)] -translate-x-1/2 -translate-y-1/2 p-6 text-center',
            )}
          >
            <Dialog.Title className="font-display text-xl font-extrabold tracking-tight">
              {t('Dibuat di Bogor', 'Made in Bogor')}
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-ink-muted">
              {t(
                'Kamu menemukan catatan di balik ID card. Meja, kafe, sawah, dan Gunung Salak di sini semuanya digambar lewat kode.',
                'You found the note behind the ID card. The desk, café, paddies, and Mount Salak here are all drawn in code.',
              )}
            </Dialog.Description>
            <Dialog.Close className={cn(mainLabel, 'mt-5')}>{t('Tutup', 'Close')}</Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
