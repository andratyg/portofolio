"use client";

import { useEffect, useRef, useState } from 'react';
import { useProjectStore } from '@/stores/ProjectStore';
import { connectSpotifyEmbed, parseSpotifyTrackId } from '@/lib/spotify-embed';
import { DEFAULT_PROFILE } from '@/lib/types';

/**
 * idle: nothing loaded yet. loading: embed requested. ready: the embed answered,
 * so the page's own button drives it. standalone: the embed never answered, so it
 * plays from its own controls and the page's button turns into a link.
 */
export type PlayerPhase = 'idle' | 'loading' | 'ready' | 'standalone';

/**
 * State for one Spotify track embed that is not loaded until the first press.
 * Render the iframe (with `iframeRef`) once `phase !== 'idle'`; `press()` loads
 * it the first time and toggles playback after that. `playing` is only true
 * while Spotify itself reports the song playing.
 */
export function useSpotifyPlayer() {
  const [phase, setPhase] = useState<PlayerPhase>('idle');
  const [paused, setPaused] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<ReturnType<typeof connectSpotifyEmbed> | null>(null);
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

  const press = () => {
    if (phase === 'idle') setPhase('loading');
    else if (phase === 'ready') playerRef.current?.toggle();
  };

  return { phase, playing: phase === 'ready' && !paused, iframeRef, press };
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
