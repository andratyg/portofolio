"use client";

import React, { useState } from 'react';
import { GuestbookEntry } from '@/lib/types';
import { PageCanvas, PageHeader } from '@/components/site/page';
import { useT } from '@/components/site/ui';
import { GuestbookForm } from './GuestbookForm';
import { GuestbookList } from './GuestbookList';

interface GuestbookClientProps {
  initialEntries: GuestbookEntry[];
}

/** Guestbook: visitors stick notes on the canvas. */
export function GuestbookClient({ initialEntries }: GuestbookClientProps) {
  const t = useT();
  const [entries, setEntries] = useState<GuestbookEntry[]>(Array.isArray(initialEntries) ? initialEntries : []);

  return (
    <PageCanvas>
      <PageHeader
        number="07"
        label={t('Buku tamu', 'Guestbook')}
        title={t('Tempel catatanmu di sini', 'Stick a note here')}
        note={t('apa saja, asal sopan', 'anything, just keep it kind')}
      >
        <p className="mt-6 max-w-2xl text-lg text-brand-soft">
          {t(
            'Terima kasih sudah mampir. Tulis kesan, saran, atau sekadar sapaan. Catatanmu langsung tertempel di bawah untuk dibaca pengunjung lain.',
            'Thanks for stopping by. Leave a thought, a tip, or just a hello. Your note goes straight onto the wall below for other visitors to read.',
          )}
        </p>
      </PageHeader>

      <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
        <div className="max-w-xl">
          <GuestbookForm onEntryAdded={(entry) => setEntries((prev) => [entry, ...prev])} />
        </div>
        <div className="mt-16">
          <GuestbookList entries={entries} />
        </div>
      </div>
    </PageCanvas>
  );
}
