import { describe, expect, it } from 'vitest';
import { parseSpotifyTrackId } from '@/lib/spotify-embed';

const ID = '41jLKrK1nJisuz8JJ2t09Y';

describe('parseSpotifyTrackId', () => {
  it('reads share links, localised links, URIs and bare ids', () => {
    expect(parseSpotifyTrackId(`https://open.spotify.com/track/${ID}`)).toBe(ID);
    expect(parseSpotifyTrackId(`https://open.spotify.com/track/${ID}?si=abc123`)).toBe(ID);
    expect(parseSpotifyTrackId(`https://open.spotify.com/intl-id/track/${ID}`)).toBe(ID);
    expect(parseSpotifyTrackId(`  spotify:track:${ID} `)).toBe(ID);
    expect(parseSpotifyTrackId(ID)).toBe(ID);
  });

  it('rejects anything that is not a Spotify track', () => {
    expect(parseSpotifyTrackId('')).toBeNull();
    expect(parseSpotifyTrackId(undefined)).toBeNull();
    expect(parseSpotifyTrackId(`https://open.spotify.com/album/${ID}`)).toBeNull();
    expect(parseSpotifyTrackId(`http://open.spotify.com/track/${ID}`)).toBeNull();
    expect(parseSpotifyTrackId(`https://evil.example/track/${ID}`)).toBeNull();
    expect(parseSpotifyTrackId('https://open.spotify.com/track/short')).toBeNull();
    expect(parseSpotifyTrackId('https://www.youtube.com/watch?v=abc')).toBeNull();
  });
});
