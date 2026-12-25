import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { BlogDetailClient } from '@/components/blog/BlogDetailClient';
import { BlogListClient } from '@/components/blog/BlogListClient';
import { GuestbookList } from '@/components/guestbook/GuestbookList';
import { LanguageProvider } from '@/components/providers/LanguageContext';
import type { BlogPost, GuestbookEntry } from '@/lib/types';

// Half past one at night on the 25th in Bogor, and still the 24th in UTC.
const WRITTEN = '2026-12-24T18:30:00.000Z';

const ARTICLE = {
  id: 'hujan',
  slug: 'hujan',
  titleId: 'Hujan',
  titleEn: 'Rain',
  summaryId: 'Tentang hujan.',
  summaryEn: 'About rain.',
  contentId: 'Hujan di Bogor.',
  contentEn: 'Rain in Bogor.',
  publishedAt: WRITTEN,
} as unknown as BlogPost;

const NOTE = { id: 'budi', name: 'Budi', message: 'Keren!', claps: 0, createdAt: WRITTEN } as unknown as GuestbookEntry;

/** The HTML from a machine in that time zone. */
function renderIn(zone: string, piece: () => React.ReactElement) {
  const machine = vi
    .spyOn(Date.prototype, 'toLocaleDateString')
    .mockImplementation(function (this: Date, locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) {
      return new Intl.DateTimeFormat(locales, { timeZone: zone, ...options }).format(this);
    });
  try {
    return renderToStaticMarkup(<LanguageProvider>{piece()}</LanguageProvider>);
  } finally {
    machine.mockRestore();
  }
}

const PIECES: [where: string, piece: () => React.ReactElement, days: string[]][] = [
  ['in the guestbook', () => <GuestbookList entries={[NOTE]} />, ['25 Des 2026']],
  ['in the list of articles', () => <BlogListClient initialBlogs={[ARTICLE, { ...ARTICLE, id: 'banjir' }]} />, ['25 Des 2026', '25 Des 2026']],
  ['above an article', () => <BlogDetailClient slug="hujan" initialBlog={ARTICLE} />, ['25 Desember 2026']],
];

// The server is in UTC. When the browser starts with another day than the server's HTML, React builds the
// page again from nothing, and the site's script guard stops that: the visitor gets an error page.
describe('a date from after midnight in Bogor', () => {
  it.each(PIECES)('%s is the same day for the server and for every visitor', (_where, piece, days) => {
    const server = renderIn('UTC', piece);
    expect(server.match(/\d+ Des\w* \d+/g)).toEqual(days);
    expect(renderIn('Asia/Jakarta', piece)).toBe(server);
    expect(renderIn('America/Los_Angeles', piece)).toBe(server);
  });
});
