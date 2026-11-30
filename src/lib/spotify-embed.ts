/**
 * Talks to a Spotify embed <iframe> with the same postMessage protocol that
 * Spotify's own iFrame API uses (https://developer.spotify.com/documentation/embeds/references/iframe-api).
 * Their API script is not loaded: it runs `eval`, which this site's CSP blocks.
 * If Spotify ever changes the protocol, the embed still plays on its own; only
 * the card's play button and equalizer stop following it.
 */

export const SPOTIFY_ORIGIN = 'https://open.spotify.com';

export type SpotifyPlayback = { isPaused: boolean; isBuffering?: boolean; position?: number; duration?: number };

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
