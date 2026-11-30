/**
 * Talks to a Spotify embed <iframe> with the same postMessage protocol that
 * Spotify's own iFrame API uses (https://developer.spotify.com/documentation/embeds/references/iframe-api).
 * Their API script is not loaded: it runs `eval`, which this site's CSP blocks.
 * If Spotify ever changes the protocol, the embed still plays on its own; only
 * the card's play button and equalizer stop following it.
 */

export const SPOTIFY_ORIGIN = 'https://open.spotify.com';

export type SpotifyPlayback = { isPaused: boolean; isBuffering?: boolean; position?: number; duration?: number };

/** Track ids are 22 base-62 characters. */
const TRACK_ID = /^[A-Za-z0-9]{22}$/;

/**
 * Read a Spotify track id from what an admin pastes: a share link
 * (open.spotify.com/track/..., with or without /intl-xx/ and ?si=), a
 * spotify:track: URI, or the bare id. Anything else returns null.
 */
export function parseSpotifyTrackId(input: string | undefined | null): string | null {
  const value = input?.trim();
  if (!value) return null;
  if (TRACK_ID.test(value)) return value;
  const uri = value.match(/^spotify:track:([A-Za-z0-9]{22})$/);
  if (uri) return uri[1];
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com') return null;
    const parts = url.pathname.split('/').filter(Boolean);
    const at = parts.indexOf('track');
    const id = at >= 0 ? parts[at + 1] : undefined;
    return id && TRACK_ID.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** `utm_source=iframe-api` is what makes the embed send playback messages to the page. */
export const spotifyTrackEmbedUrl = (trackId: string) => `${SPOTIFY_ORIGIN}/embed/track/${trackId}?utm_source=iframe-api`;

export function connectSpotifyEmbed(
  iframe: HTMLIFrameElement,
  handlers: { onReady: () => void; onPlayback: (state: SpotifyPlayback) => void },
) {
  const send = (command: 'load_complete_ack' | 'play' | 'pause' | 'resume' | 'toggle') =>
    iframe.contentWindow?.postMessage({ command }, SPOTIFY_ORIGIN);

  const onMessage = (event: MessageEvent) => {
    if (event.origin !== SPOTIFY_ORIGIN || event.source !== iframe.contentWindow) return;
    const data = event.data as { type?: string; payload?: Partial<SpotifyPlayback> } | null;
    if (data?.type === 'ready') {
      send('load_complete_ack');
      handlers.onReady();
    } else if ((data?.type === 'playback_update' || data?.type === 'playback_started') && typeof data.payload?.isPaused === 'boolean') {
      handlers.onPlayback(data.payload as SpotifyPlayback);
    }
  };

  window.addEventListener('message', onMessage);
  return {
    play: () => send('play'),
    toggle: () => send('toggle'),
    disconnect: () => window.removeEventListener('message', onMessage),
  };
}
