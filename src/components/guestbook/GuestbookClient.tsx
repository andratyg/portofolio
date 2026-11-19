"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/providers/LanguageContext';
import { GuestbookEntry } from '@/lib/types';
import { GuestbookForm } from './GuestbookForm';
import { GuestbookList } from './GuestbookList';
import { ArrowLeft, BookOpen, Sparkles } from 'lucide-react';

interface GuestbookClientProps {
  initialEntries: GuestbookEntry[];
}

export function GuestbookClient({ initialEntries }: GuestbookClientProps) {
  const [entries, setEntries] = useState<GuestbookEntry[]>(Array.isArray(initialEntries) ? initialEntries : []);
  const { language } = useLanguage();

  const handleEntryAdded = (newEntry: GuestbookEntry) => {
    setEntries((prev) => [newEntry, ...prev]);
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Back button & Breadcrumb */}
      <div className="mb-8 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-card/60 backdrop-blur-md border border-border/60 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all group"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span>{language === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}</span>
        </Link>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[11px] font-mono font-bold text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          <span>LIVE GUESTBOOK</span>
        </div>
      </div>

      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
        <div className="w-14 h-14 rounded-3xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary mx-auto shadow-lg shadow-primary/10">
          <BookOpen className="h-7 w-7" />
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-foreground">
          {language === 'id' ? 'Buku Tamu Digital' : 'Digital Guestbook'}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          {language === 'id'
            ? 'Terima kasih telah mengunjungi portofolio saya. Tinggalkan pesan, kesan, rekomendasi, atau sekadar menyapa rekan-rekan sesama developer dan pengunjung lainnya!'
            : 'Thank you for visiting my portfolio. Leave a note, feedback, recommendation, or simply say hello to other developers and fellow visitors!'}
        </p>
      </div>

      {/* Form Section */}
      <div className="max-w-xl mx-auto mb-14">
        <GuestbookForm onEntryAdded={handleEntryAdded} />
      </div>

      {/* List Section */}
      <div className="pt-6 border-t border-border/60">
        <GuestbookList entries={entries} />
      </div>
    </div>
  );
}
