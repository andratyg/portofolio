"use client";

import React, { useState } from 'react';
import { Heart, Search } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { GuestbookEntry } from '@/lib/types';
import { field, sheet } from '@/components/site/page';
import { useT } from '@/components/site/ui';
import { cn } from '@/lib/utils';

interface GuestbookListProps {
  entries: GuestbookEntry[];
}

// Notes are stuck on at slightly different angles, like real sticky notes.
const TILTS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-0'];

export function GuestbookList({ entries }: GuestbookListProps) {
  const t = useT();
  const { language } = useLanguage();
  const { play } = useAudioFX();
  const [clapsMap, setClapsMap] = useState<Record<string, number>>({});
  const [clappedIds, setClappedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  const handleClap = async (id: string, currentClaps: number) => {
    play('click');
    setClappedIds((prev) => new Set(prev).add(id));
    setClapsMap((prev) => ({ ...prev, [id]: (prev[id] ?? currentClaps) + 1 }));
    try {
      await fetch('/api/guestbook', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
    } catch (err) {
      console.warn('[Guestbook] Failed to clap:', err);
    }
  };

  const formatDate = (iso: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      // Not the visitor's own time zone: the first render has to match the server's HTML.
      timeZone: 'Asia/Jakarta',
    });
  };

  const safeEntries = Array.isArray(entries) ? entries : [];
  const query = searchQuery.toLowerCase().trim();
  const filteredEntries = safeEntries.filter(
    (e) => !query || (e?.name || '').toLowerCase().includes(query) || (e?.message || '').toLowerCase().includes(query),
  );

  return (
    <section aria-labelledby="guestbook-wall">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 id="guestbook-wall" className="font-display text-3xl font-extrabold text-white">
          {t('Dinding catatan', 'The wall')}
          <span className="ml-3 font-code text-base font-normal text-brand-soft">{safeEntries.length}</span>
        </h2>
        {safeEntries.length > 3 && (
          <label className="relative block w-full sm:w-72">
            <span className="sr-only">{t('Cari catatan', 'Search notes')}</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Cari catatan...', 'Search notes...')}
              className={cn(field, 'min-h-[44px] py-2 pl-9')}
            />
          </label>
        )}
      </div>

      {filteredEntries.length === 0 ? (
        <p className={cn(sheet, 'mt-8 p-8 text-center font-display text-lg font-bold text-ink-muted')}>
          {query
            ? t('Tidak ada catatan yang cocok.', 'No notes match.')
            : t('Belum ada catatan. Jadilah yang pertama menempel.', 'No notes yet. Be the first to stick one up.')}
        </p>
      ) : (
        <ul className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEntries.map((entry, i) => {
            const currentClaps = clapsMap[entry.id] ?? (entry.claps || 0);
            const hasClapped = clappedIds.has(entry.id);
            return (
              <li key={entry.id}>
                <article
                  className={cn(
                    'relative flex h-full flex-col border-2 border-ink bg-pop p-5 text-ink shadow-ink transition-transform duration-200 hover:rotate-0',
                    TILTS[i % TILTS.length],
                  )}
                >
                  {/* A strip of tape holding the note. */}
                  <span aria-hidden="true" className="absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-3 border border-ink/20 bg-white/70" />
                  <p className="whitespace-pre-wrap break-words text-base font-medium leading-relaxed">{entry.message}</p>
                  <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                    <p className="min-w-0">
                      <span className="block truncate font-hand text-2xl leading-none">{entry.name}</span>
                      {formatDate(entry.createdAt) && <span className="font-code text-xs">{formatDate(entry.createdAt)}</span>}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleClap(entry.id, entry.claps || 0)}
                      aria-pressed={hasClapped}
                      aria-label={t(`Suka catatan dari ${entry.name}`, `Like the note from ${entry.name}`)}
                      className={cn(
                        'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-md border-2 border-ink px-3 font-code text-sm font-bold',
                        hasClapped ? 'bg-ink text-white' : 'bg-white/80 hover:bg-white',
                      )}
                    >
                      <Heart className={cn('h-4 w-4', hasClapped && 'fill-current')} aria-hidden="true" />
                      {currentClaps}
                    </button>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
