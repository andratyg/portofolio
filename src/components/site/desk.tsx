"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { m as motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import { ExternalLink, Headphones, Loader2, Pause, Play } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { ZoomLink } from '@/components/site/zoom-link';
import { useProjectStore } from '@/stores/ProjectStore';
import { connectSpotifyEmbed, parseSpotifyTrackId, spotifyTrackEmbedUrl } from '@/lib/spotify-embed';
import { DEFAULT_PROFILE } from '@/lib/types';
import { cn } from '@/lib/utils';

/** Mouse position over the hero, from -1 to 1 on each axis, already smoothed. */
export const DeskPointerContext = createContext<{ x: MotionValue<number>; y: MotionValue<number> } | null>(null);

/** How far the hero has scrolled out of view, 0 to 1. Desk items scatter outward with it. */
export const DeskScrollContext = createContext<MotionValue<number> | null>(null);

// A drag that ends right before a click should not also count as a click.
let lastDragEnd = 0;
export const justDragged = () => Date.now() - lastDragEnd < 200;

/**
 * Only mouse/trackpad users can drag desk items; on touch they stay put so scrolling works.
 * Also off below the xl breakpoint, where the desk layer is hidden: Framer re-fits dragged
 * items on window resize, and measuring a hidden layer would pile every item in the middle.
 */
function useCanDrag() {
  const [canDrag, setCanDrag] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference) and (min-width: 1280px)');
    const update = () => setCanDrag(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return canDrag;
}

/**
 * Something lying on the desk, in four layers:
 * 1. drag (mouse only, wide screens),
 * 2. parallax: shifts against the mouse by `depth`, so near items move more than far ones,
 *    and, as the hero scrolls away, drifts out toward its `side` (near items faster),
 * 3. idle float: a slow breath so the desk never looks frozen,
 * 4. the CSS entrance: dropped onto the desk, then resting at its tilt.
 */
export function DeskItem({
  children,
  bounds,
  rot = 0,
  delay = 0,
  depth = 0,
  side = 0,
  className,
}: {
  children: React.ReactNode;
  bounds?: React.RefObject<HTMLElement | null>;
  rot?: number;
  delay?: number;
  depth?: number;
  /** Which way the item leaves when the hero scrolls away: -1 left, 1 right. */
  side?: -1 | 0 | 1;
  className?: string;
}) {
  const canDrag = useCanDrag() && Boolean(bounds);
  const pointer = useContext(DeskPointerContext);
  const scroll = useContext(DeskScrollContext);
  const still = useMotionValue(0);
  const x = useTransform([pointer?.x ?? still, scroll ?? still], ([px, sp]: number[]) => px * depth * -16 + sp * side * depth * 140);
  const y = useTransform([pointer?.y ?? still, scroll ?? still], ([py, sp]: number[]) => py * depth * -10 - sp * depth * 90);
  const rotate = useTransform(scroll ?? still, (sp) => sp * side * depth * 10);

  return (
    <motion.div
      drag={canDrag}
      dragConstraints={bounds}
      dragElastic={0.15}
      dragMomentum={false}
      whileHover={canDrag ? { scale: 1.03 } : undefined}
      whileDrag={{ scale: 1.05, zIndex: 40 }}
      onDragEnd={() => (lastDragEnd = Date.now())}
      className={cn(canDrag && 'cursor-grab active:cursor-grabbing', className)}
    >
      <motion.div style={{ x, y, rotate }}>
        <div style={{ '--float-d': `${delay * 2.3}s` } as React.CSSProperties} className="desk-float">
          <div
            style={{ '--d': `${delay}s`, '--rot': `${rot}deg`, '--rot-from': `${rot - 12}deg` } as React.CSSProperties}
            className="enter enter-drop"
          >
            {children}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

const CODE = ['const nara = {', "  sekolah: 'SMK Wikrama',", "  suka: ['kode', 'game',", "    'foto', 'musik'],", '};'];

/** Laptop with code typing on its screen. Decorative. */
export function Laptop() {
  return (
    <div aria-hidden="true" className="w-[250px] select-none">
      <div className="rounded-t-xl border-2 border-ink bg-ink p-2 shadow-ink">
        <div className="laptop-screen rounded-md bg-white/[0.06] px-3 py-2.5 font-code text-[11px] leading-[1.55]">
          {CODE.map((line, i) => (
            <span
              key={line}
              style={{ '--n': line.length, '--d': `${i * 0.7}s` } as React.CSSProperties}
              className={cn('type-line', i === 0 || i === 4 ? 'text-pop' : 'text-brand-soft')}
            >
              {line}
            </span>
          ))}
          <span className="caret-blink inline-block h-3 w-1.5 translate-y-0.5 bg-white" />
        </div>
      </div>
      <div className="mx-[-10px] h-4 rounded-b-xl border-2 border-t-0 border-ink bg-sheet">
        <div className="mx-auto h-1.5 w-16 rounded-b-md bg-line" />
      </div>
    </div>
  );
}

export type Song = { id: string; title: string; artist: string; isDefault: boolean };

const DEFAULT_SONG_ID = parseSpotifyTrackId(DEFAULT_PROFILE.songUrl) as string;

/**
 * The owner's favourite song, as set in the admin dashboard. A link that is not
 * a Spotify track falls back to the default song so the card never breaks.
 */
export function useFavouriteSong(): Song {
  const { profile } = useProjectStore();
  const id = parseSpotifyTrackId(profile?.songUrl);
  if (!id) {
    return { id: DEFAULT_SONG_ID, title: DEFAULT_PROFILE.songTitle!, artist: DEFAULT_PROFILE.songArtist!, isDefault: true };
  }
  const isDefault = id === DEFAULT_SONG_ID;
  return {
    id,
    title: profile.songTitle?.trim() || (isDefault ? DEFAULT_PROFILE.songTitle! : 'Spotify'),
    artist: profile.songArtist?.trim() || (isDefault ? DEFAULT_PROFILE.songArtist! : ''),
    isDefault,
  };
}

/**
 * idle: nothing loaded yet. loading: embed requested. ready: the embed answered,
 * so the card's button drives it. standalone: the embed never answered, so it
 * plays from its own controls and the card's button turns into a link.
 */
type PlayerPhase = 'idle' | 'loading' | 'ready' | 'standalone';

/**
 * Favourite-song card. Pressing play loads Spotify's player inside the card;
 * after that the round button drives the real player, and the equalizer only
 * moves while the song is actually playing.
 */
export function NowPlaying() {
  const song = useFavouriteSong();
  // A new song starts from a fresh, unloaded player.
  return <NowPlayingCard key={song.id} song={song} />;
}

function NowPlayingCard({ song }: { song: Song }) {
  const t = useT();
  const { play: sfx } = useAudioFX();
  const [phase, setPhase] = useState<PlayerPhase>('idle');
  const [paused, setPaused] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<ReturnType<typeof connectSpotifyEmbed> | null>(null);
  const bars = [0, 0.15, 0.3, 0.1, 0.25];
  const playing = phase === 'ready' && !paused;

  const opened = phase !== 'idle';

  // Listen to the embed for as long as it is on the page.
  useEffect(() => {
    if (!opened || !iframeRef.current) return;
    const player = connectSpotifyEmbed(iframeRef.current, {
      onReady: () => {
        setPhase('ready');
        player.play();
      },
      onPlayback: (state) => setPaused(state.isPaused),
    });
    playerRef.current = player;
    return () => {
      player.disconnect();
      playerRef.current = null;
    };
  }, [opened]);

  // If the embed never answers, stop waiting: it still plays from its own controls.
  useEffect(() => {
    if (phase !== 'loading') return;
    const timer = window.setTimeout(() => setPhase((p) => (p === 'loading' ? 'standalone' : p)), 10000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const onButton = () => {
    if (justDragged()) return;
    sfx('click');
    if (phase === 'idle') setPhase('loading');
    else if (phase === 'ready') playerRef.current?.toggle();
  };

  const label =
    phase === 'idle'
      ? t(`Putar ${song.title} dari ${song.artist} di Spotify`, `Play ${song.title} by ${song.artist} on Spotify`)
      : playing
        ? t('Jeda lagu', 'Pause the song')
        : t('Lanjutkan lagu', 'Resume the song');

  return (
    <div className={cn('ink-box w-[280px] bg-sheet p-3 text-ink', !playing && 'is-paused')}>
      <div className="flex items-center gap-3">
        <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-end justify-center gap-[3px] rounded-md border-2 border-ink bg-brand px-1.5 pb-2">
          {bars.map((d, i) => (
            <span key={i} style={{ '--d': `${d}s` } as React.CSSProperties} className="eq-bar h-6 w-1 rounded-sm bg-white" />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted">
            <Headphones className="h-3 w-3" aria-hidden="true" />
            {playing ? t('Lagi diputar', 'Now playing') : t('Lagu favorit', 'Favourite song')}
          </p>
          <p className="font-display text-base font-extrabold leading-tight">{song.title}</p>
          <p className="truncate text-xs text-ink-muted">{song.artist}</p>
        </div>
        {phase === 'standalone' ? (
          <a
            href={`https://open.spotify.com/track/${song.id}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(`Buka ${song.title} di Spotify (tab baru)`, `Open ${song.title} on Spotify (new tab)`)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pop text-ink"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : (
          <button
            type="button"
            onClick={onButton}
            disabled={phase === 'loading'}
            aria-label={label}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pop text-ink disabled:cursor-wait"
          >
            {phase === 'loading' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : playing ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Spotify's own player, shown once opened. Not loaded at all until the first press. */}
      {phase !== 'idle' && (
        <div className="relative mt-3 h-20 overflow-hidden rounded-xl bg-line">
          {phase === 'loading' && (
            <span className="absolute inset-0 grid place-items-center text-xs font-semibold text-ink-muted">
              {t('Memuat pemutar Spotify...', 'Loading the Spotify player...')}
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

/** Camera. Clicking fires the flash over the hero and plays a shutter sound. */
/** A project to print when the camera fires. */
export type PrintSubject = { id: string; title: string; image?: string };

/**
 * Camera. Clicking fires the flash, plays a shutter sound and prints one of the
 * projects as an instant photo that slides out of the top and develops.
 */
export function Camera({ onShoot, print, shot = 0 }: { onShoot: () => void; print?: PrintSubject | null; shot?: number }) {
  const t = useT();
  const { play } = useAudioFX();
  return (
    <div className="relative">
      {print && <PrintOut key={shot} subject={print} />}
      <button
        type="button"
        onClick={() => {
          if (justDragged()) return;
          play('shutter');
          onShoot();
        }}
        aria-label={t('Ambil foto: kamera mencetak salah satu karya', 'Take a photo: the camera prints one of my projects')}
        className="relative z-[1] block rounded-xl transition-transform active:scale-95"
      >
        <svg viewBox="0 0 150 104" className="w-[150px]" aria-hidden="true">
          <g stroke="rgb(var(--ink))" strokeWidth="3" strokeLinejoin="round">
            <rect x="30" y="6" width="34" height="16" rx="3" fill="rgb(var(--sheet))" />
            <rect x="108" y="10" width="20" height="10" rx="2" fill="rgb(var(--pop))" />
            <rect x="4" y="18" width="142" height="80" rx="12" fill="rgb(var(--ink))" />
            <rect x="4" y="34" width="142" height="44" fill="rgb(var(--sheet))" />
            <circle cx="75" cy="58" r="30" fill="rgb(var(--ink))" />
            <circle cx="75" cy="58" r="20" fill="rgb(var(--brand))" />
            <circle cx="75" cy="58" r="9" fill="rgb(var(--ink))" />
          </g>
          <circle cx="68" cy="51" r="4" fill="white" opacity="0.8" />
        </svg>
      </button>
    </div>
  );
}

/** The instant photo: slides out of the camera, then develops from grey to colour. */
function PrintOut({ subject }: { subject: PrintSubject }) {
  const t = useT();
  const [developed, setDeveloped] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setDeveloped(true), 650);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <ZoomLink
      href={`/projects/${subject.id}`}
      image={subject.image}
      data-zoom-root
      data-developed={developed}
      draggable={false}
      onClick={(e) => justDragged() && e.preventDefault()}
      className="print-eject develop ink-box absolute bottom-[70px] left-[calc(50%-68px)] z-0 block w-[136px] bg-sheet p-2 pb-9 text-ink"
    >
      <span data-zoom-source className="relative block aspect-square overflow-hidden rounded-sm border-2 border-ink bg-brand-deep">
        {subject.image && (
          <Image src={subject.image} alt="" fill loading="lazy" sizes="136px" className="object-cover object-top" draggable={false} />
        )}
      </span>
      <span className="absolute bottom-1.5 left-2 right-2 truncate font-hand text-lg leading-tight">{subject.title}</span>
      <span className="sr-only">{t(`: buka proyek ${subject.title}`, `: open the ${subject.title} project`)}</span>
    </ZoomLink>
  );
}

/** Handheld game. Each press adds a point, with a small +1 pop. */
export function GamePhone() {
  const t = useT();
  const { play } = useAudioFX();
  const [score, setScore] = useState(0);

  return (
    <div className="w-[220px] rounded-2xl border-2 border-ink bg-ink p-2 shadow-ink">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 grid-cols-3 grid-rows-3 gap-0.5 p-1">
          <span /><span className="rounded-sm bg-sheet/80" /><span />
          <span className="rounded-sm bg-sheet/80" /><span className="rounded-sm bg-sheet/40" /><span className="rounded-sm bg-sheet/80" />
          <span /><span className="rounded-sm bg-sheet/80" /><span />
        </span>
        <button
          type="button"
          onClick={() => {
            if (justDragged()) return;
            play('success');
            setScore((s) => s + 1);
          }}
          aria-label={t(`Main game, skor sekarang ${score}`, `Play the game, current score ${score}`)}
          className="relative flex h-24 flex-1 flex-col items-center justify-center overflow-hidden rounded-md border-2 border-brand-soft/40 bg-brand-deep font-code text-white"
        >
          {score === 0 ? (
            <span className="press-blink text-xs font-bold tracking-[0.15em]">PRESS START</span>
          ) : (
            <>
              <span className="text-[10px] tracking-[0.2em] text-brand-soft">{t('SKOR', 'SCORE')}</span>
              <span className="text-2xl font-bold tabular-nums">{String(score).padStart(3, '0')}</span>
              <span key={score} aria-hidden="true" className="score-pop absolute right-3 top-2 text-sm font-bold text-pop">
                +1
              </span>
            </>
          )}
        </button>
        <span aria-hidden="true" className="flex shrink-0 flex-col gap-1.5 px-1">
          <span className="h-4 w-4 rounded-full bg-pop" />
          <span className="h-4 w-4 rounded-full bg-brand" />
        </span>
      </div>
    </div>
  );
}

/** Polaroid of the owner. */
export function Polaroid({ src, name, shake }: { src: string; name: string; shake?: number }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  // Restart the wiggle each time the camera fires.
  useEffect(() => {
    if (!shake || !ref.current) return;
    ref.current.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0deg)' }],
      { duration: 450, easing: 'ease-in-out' },
    );
  }, [shake]);

  return (
    <div ref={ref} className="ink-box relative w-[180px] bg-sheet p-2.5 pb-10">
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm border-2 border-ink bg-brand-soft">
        <Image src={src} alt={t(`Foto ${name}`, `Photo of ${name}`)} fill priority sizes="180px" className="object-cover" draggable={false} />
      </div>
      <p className="absolute bottom-2 left-3 font-hand text-xl text-ink">
        {t('ini saya', "that's me")} <span aria-hidden="true">↖</span>
      </p>
    </div>
  );
}
