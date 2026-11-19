"use client";

import React, { useState } from 'react';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { GuestbookEntry } from '@/lib/types';
import { Heart, Sparkles, MessageCircle, Clock, Search } from 'lucide-react';

interface GuestbookListProps {
  entries: GuestbookEntry[];
}

export function GuestbookList({ entries }: GuestbookListProps) {
  const [clapsMap, setClapsMap] = useState<Record<string, number>>({});
  const [clappedIds, setClappedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const { language } = useLanguage();
  const { play } = useAudioFX();

  const handleClap = async (id: string, currentClaps: number) => {
    play('click');
    setClappedIds((prev) => new Set(prev).add(id));
    setClapsMap((prev) => ({
      ...prev,
      [id]: (prev[id] ?? currentClaps) + 1,
    }));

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
    try {
      if (!iso) return '-';
      const d = new Date(iso);
      if (isNaN(d.getTime())) return '-';
      return d.toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '-';
    }
  };

  const safeEntries = Array.isArray(entries) ? entries : [];

  const filteredEntries = safeEntries.filter((e) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nameMatch = (e?.name || '').toLowerCase().includes(q);
    const messageMatch = (e?.message || '').toLowerCase().includes(q);
    return nameMatch || messageMatch;
  });

  return (
    <div className="space-y-6">
      {/* Search & Counter Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-primary" />
            <span>
              {language === 'id'
                ? `Pesan Terkumpul (${safeEntries.length})`
                : `Community Notes (${safeEntries.length})`}
            </span>
          </h4>
        </div>

        {safeEntries.length > 3 && (
          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'id' ? 'Cari pesan...' : 'Search notes...'}
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-muted/30 border border-border/60 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-all"
            />
          </div>
        )}
      </div>

      {/* Empty State */}
      {filteredEntries.length === 0 && (
        <div className="p-12 text-center rounded-3xl bg-card/40 border border-dashed border-border/80">
          <MessageCircle className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
          <h4 className="font-bold text-sm text-foreground">
            {language === 'id' ? 'Belum Ada Pesan yang Ditemukan' : 'No Notes Found'}
          </h4>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            {language === 'id'
              ? 'Jadilah orang pertama yang menulis kesan atau sapaan di buku tamu ini!'
              : 'Be the first person to leave a note or greeting in this guestbook!'}
          </p>
        </div>
      )}

      {/* Grid of Notes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredEntries.map((entry) => {
          const currentClaps = clapsMap[entry.id] ?? (entry.claps || 0);
          const hasClapped = clappedIds.has(entry.id);
          const initials = (entry?.name || 'NAT')
            .split(' ')
            .slice(0, 2)
            .map((s) => s[0]?.toUpperCase() || '')
            .join('');

          return (
            <div
              key={entry.id}
              className="p-5 rounded-2xl bg-card/70 backdrop-blur-md border border-border/70 hover:border-border transition-all flex flex-col justify-between group shadow-sm hover:shadow-md"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 text-primary font-black text-xs flex items-center justify-center shrink-0">
                      {initials || 'NAT'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground truncate max-w-[150px] sm:max-w-[200px]">
                        {entry.name}
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{formatDate(entry.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {entry.senderTheme && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted/50 border border-border/50 text-[9px] font-mono text-muted-foreground shrink-0">
                      <Sparkles className="h-2.5 w-2.5 text-primary" />
                      <span className="truncate max-w-[90px]">{entry.senderTheme}</span>
                    </span>
                  )}
                </div>

                {/* Body Message */}
                <p className="text-xs sm:text-sm text-foreground/90 font-medium leading-relaxed break-words whitespace-pre-wrap">
                  {entry.message}
                </p>
              </div>

              {/* Footer with Clap Button */}
              <div className="flex items-center justify-between pt-4 mt-3 border-t border-border/40">
                <span className="text-[10px] text-muted-foreground/60 font-mono">
                  #guestbook
                </span>
                <button
                  type="button"
                  onClick={() => handleClap(entry.id, entry.claps || 0)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                    hasClapped
                      ? 'bg-red-500/15 text-red-500 border border-red-500/30 scale-105'
                      : 'bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted border border-border/60'
                  }`}
                  title={language === 'id' ? 'Beri apresiasi' : 'Send appreciation'}
                >
                  <Heart
                    className={`h-3.5 w-3.5 transition-transform ${
                      hasClapped ? 'fill-red-500 text-red-500 scale-110' : 'group-hover:scale-110'
                    }`}
                  />
                  <span className="font-mono text-[11px]">{currentClaps}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
