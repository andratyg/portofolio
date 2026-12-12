"use client";

import React from 'react';
import { ExternalLink, Headphones, Loader2, Pause, Play } from 'lucide-react';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useT } from '@/components/site/ui';
import { useFavouriteSong, useSpotifyPlayer, type Song } from '@/components/site/use-spotify-player';
import { useProjectStore } from '@/stores/ProjectStore';
import { spotifyTrackEmbedUrl } from '@/lib/spotify-embed';
import { resolveOwnerName, type ProfileData } from '@/lib/types';
import { cn } from '@/lib/utils';

/** Grooves on the record, as radii in viewBox units. */
const GROOVES = [112, 102, 92, 82, 72, 62];

/**
 * The turntable, drawn from token colours only. The record spins only while
 * Spotify reports the song playing; the arm drops as soon as play is pressed.
 */
function TurntableDrawing({ song, spinning, armDown }: { song: Song; spinning: boolean; armDown: boolean }) {
  const label = song.title.length > 16 ? `${song.title.slice(0, 15)}…` : song.title;
  return (
    <svg viewBox="0 0 420 340" className="h-auto w-full" aria-hidden="true">
      {/* Plinth and platter */}
      <rect x="8" y="14" width="404" height="312" rx="16" className="fill-ink" transform="translate(6 6)" />
      <rect x="8" y="14" width="404" height="312" rx="16" className="fill-sheet stroke-ink" strokeWidth="3" />
      <circle cx="170" cy="170" r="132" className="fill-brand-deep stroke-ink" strokeWidth="3" />

      {/* Record */}
      <g
        className={cn(
          'origin-[170px_170px] [transform-box:view-box]',
          spinning && 'animate-[spin_1.8s_linear_infinite] motion-reduce:animate-none',
        )}
      >
        <circle cx="170" cy="170" r="122" className="fill-ink" />
        {GROOVES.map((r) => (
          <circle key={r} cx="170" cy="170" r={r} className="fill-none stroke-sheet" strokeOpacity="0.16" strokeWidth="1.5" />
        ))}
        <circle cx="170" cy="170" r="44" className="fill-pop stroke-ink" strokeWidth="2" />
        <text x="170" y="164" textAnchor="middle" className="fill-ink font-display text-[15px] font-extrabold tracking-[0.12em]">
          NARA
        </text>
        <text x="170" y="182" textAnchor="middle" className="fill-ink font-body text-[9px] font-semibold">
          {label}
        </text>
        {/* A notch on the label, so the turning is visible. */}
        <rect x="167" y="128" width="6" height="10" rx="2" className="fill-ink" />
        <circle cx="170" cy="170" r="4" className="fill-sheet stroke-ink" strokeWidth="1.5" />
      </g>

      {/* Knobs */}
      <circle cx="372" cy="286" r="14" className="fill-pop stroke-ink" strokeWidth="2.5" />
      <text x="372" y="290" textAnchor="middle" className="fill-ink font-display text-[11px] font-extrabold">33</text>
      <rect x="318" y="278" width="28" height="16" rx="4" className="fill-brand stroke-ink" strokeWidth="2.5" />

      {/* Tone arm, pivoting on its base */}
      <g
        className="origin-[352px_66px] [transform-box:view-box] transition-transform duration-[600ms] ease-out motion-reduce:transition-none"
        style={{ transform: `rotate(${armDown ? 30 : 0}deg)` }}
      >
        <path d="M352 66 L352 214 L338 244" className="fill-none stroke-ink" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M352 66 L352 214 L338 244" className="fill-none stroke-sheet" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="326" y="238" width="22" height="16" rx="3" transform="rotate(25 337 246)" className="fill-pop stroke-ink" strokeWidth="2.5" />
      </g>
      <circle cx="352" cy="66" r="20" className="fill-sheet stroke-ink" strokeWidth="3" />
      <circle cx="352" cy="66" r="7" className="fill-ink" />
    </svg>
  );
}

/**
 * Hero of the Rak kaset & vinyl theme (see DESIGN.md): the name, a fixed
 * student line, and a turntable that plays the favourite song from admin.
 * Spotify's player is only loaded after the first press.
 */
export function TurntableHero({ initialProfile }: { initialProfile?: ProfileData }) {
  const t = useT();
  const { play: sfx } = useAudioFX();
  const { profile: storeProfile } = useProjectStore();
  const profile = storeProfile ?? initialProfile;
  const name = resolveOwnerName(profile?.name);
  const words = name.split(' ');
  const last = words.pop();

  const { projects, experiences, certificates } = useProjectStore();
  const counts = { projects: projects.length, route: experiences.length, tapes: certificates.length };

  const song = useFavouriteSong();
  return <Deck key={song.id} song={song} words={words} last={last} t={t} sfx={sfx} counts={counts} />;
}

type DeckProps = {
  song: Song;
  words: string[];
  last?: string;
  t: ReturnType<typeof useT>;
  sfx: ReturnType<typeof useAudioFX>['play'];
  counts: Counts;
};

type Counts = { projects: number; route: number; tapes: number };

/** The rest of the page as side A of the record: each track jumps to its section. */
function Tracklist({ t, counts }: { t: ReturnType<typeof useT>; counts: Counts }) {
  const tracks = [
    { href: '#portfolio', name: t('Peti album', 'The album crate'), note: t(`${counts.projects} album`, `${counts.projects} albums`) },
    { href: '#journey', name: t('Sampul belakang', 'The back cover'), note: t(`${counts.route} perhentian`, `${counts.route} stops`) },
    { href: '#certificates', name: t('Rak kaset', 'The tape rack'), note: t(`${counts.tapes} kaset`, `${counts.tapes} tapes`) },
    { href: '#contact', name: t('Kartu permintaan', 'Request card'), note: t('tulis pesan', 'write to me') },
  ];
  return (
    <nav aria-label={t('Isi halaman', 'On this page')} className="mt-6 max-w-md">
      <p className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-brand-soft">{t('Daftar lagu sisi A', 'Side A tracklist')}</p>
      <ol className="mt-2 border-t-2 border-brand-soft/30">
        {tracks.map((tr, i) => (
          <li key={tr.href} className="border-b-2 border-brand-soft/30">
            <a href={tr.href} className="group flex min-h-[44px] items-center gap-3 text-white">
              <span className="w-7 font-display text-sm font-extrabold tabular-nums text-pop">A{i + 1}</span>
              <span className="flex-1 font-semibold group-hover:underline group-hover:decoration-pop group-hover:decoration-2 group-hover:underline-offset-4">{tr.name}</span>
              <span className="text-sm tabular-nums text-brand-soft">{tr.note}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Record sleeves standing spine-out along the bottom of the hero, like a shop wall. */
const SPINES = Array.from({ length: 48 }, (_, i) => ({
  w: 10 + ((i * 7) % 4) * 4,
  h: 52 + ((i * 13) % 5) * 9,
  tone: ['bg-sheet', 'bg-brand-deep', 'bg-pop', 'bg-brand-soft', 'bg-ink'][(i * 3) % 5],
}));

function RecordWall() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex h-24 items-end gap-[3px] overflow-hidden border-b-[6px] border-ink px-2 opacity-90">
      {SPINES.map((s, i) => (
        <span key={i} className={cn('shrink-0 rounded-t-[2px] border-2 border-b-0 border-ink', s.tone)} style={{ width: s.w, height: s.h }} />
      ))}
    </div>
  );
}

/** Keyed by song, so a new song from admin starts from an unloaded player. */
function Deck({ song, words, last, t, sfx, counts }: DeckProps) {
  const { phase, playing, iframeRef, press } = useSpotifyPlayer();
  const armDown = phase === 'loading' || phase === 'standalone' || playing;

  const onPress = () => {
    sfx('click');
    press();
  };

  const label =
    phase === 'idle'
      ? t(`Putar ${song.title} dari ${song.artist} di Spotify`, `Play ${song.title} by ${song.artist} on Spotify`)
      : playing
        ? t('Jeda lagu', 'Pause the song')
        : t('Lanjutkan lagu', 'Resume the song');

  return (
    <section id="hero" className="relative overflow-hidden bg-brand pb-36 pt-28 sm:pt-32">
      <RecordWall />
      <div className="mx-auto grid max-w-6xl items-center gap-x-14 gap-y-10 px-4 sm:px-6 lg:grid-cols-2 lg:grid-rows-[auto_auto]">
        <div className="lg:self-end">
          <p className="font-hand text-2xl text-pop">{t('sisi A, lagu pertama', 'side A, track one')}</p>
          <h1 className="mt-1 text-[clamp(2.5rem,6.4vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-white">
            {words.join(' ')} {last && <span className="text-pop">{last}</span>}
          </h1>
          <p className="mt-5 text-lg font-semibold text-brand-soft">{t('Siswa PPLG · SMK Wikrama Bogor', 'PPLG student · SMK Wikrama Bogor')}</p>
          <p className="mt-3 max-w-md text-lg leading-relaxed text-brand-soft">
            {t(
              'Putar lagu favorit saya, lalu bongkar peti albumnya. Tiap sampul satu karya.',
              'Play my favourite song, then dig through the crate. Every sleeve is one project.',
            )}
          </p>
        </div>

        {/* The record player. The drawing is a second play button for pointer users. */}
        <div className="mx-auto w-full max-w-[540px] lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {phase === 'standalone' ? (
            <TurntableDrawing song={song} spinning={false} armDown={armDown} />
          ) : (
            <button
              type="button"
              onClick={onPress}
              disabled={phase === 'loading'}
              tabIndex={-1}
              aria-hidden="true"
              className="block w-full -rotate-1 transition-transform duration-300 hover:rotate-0 disabled:cursor-wait motion-reduce:transition-none"
            >
              <TurntableDrawing song={song} spinning={playing} armDown={armDown} />
            </button>
          )}
        </div>

        <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
          <div className={cn('ink-box max-w-md bg-sheet p-4 text-ink')}>
            <div className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  {playing ? t('Lagi diputar', 'Now playing') : t('Lagu favorit', 'Favourite song')}
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold leading-tight">{song.title}</p>
                {song.artist && <p className="truncate text-sm text-ink-muted">{song.artist}</p>}
              </div>
              {phase === 'standalone' ? (
                <a
                  href={`https://open.spotify.com/track/${song.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t(`Buka ${song.title} di Spotify (tab baru)`, `Open ${song.title} on Spotify (new tab)`)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pop text-ink"
                >
                  <ExternalLink className="h-5 w-5" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onPress}
                  disabled={phase === 'loading'}
                  aria-label={label}
                  className="ink-press flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pop text-ink disabled:cursor-wait"
                >
                  {phase === 'loading' ? (
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  ) : playing ? (
                    <Pause className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Play className="h-5 w-5 translate-x-px" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>

            {phase !== 'idle' && (
              <div className="relative mt-3 h-20 overflow-hidden rounded-lg bg-line">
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

          <Tracklist t={t} counts={counts} />
        </div>
      </div>
    </section>
  );
}
