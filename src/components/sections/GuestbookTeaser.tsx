"use client";

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { BookOpen, ArrowRight, Sparkles, MessageSquare } from 'lucide-react';

export function GuestbookTeaser() {
  const { language } = useLanguage();
  const { play } = useAudioFX();

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="relative rounded-[2.5rem] bg-gradient-to-br from-card/90 via-card/50 to-muted/30 backdrop-blur-xl border border-border/80 shadow-2xl p-8 sm:p-12 overflow-hidden">
        {/* Subtle radial accent backdrop */}
        <div 
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)' }}
        />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-mono font-bold text-primary">
              <Sparkles className="h-3 w-3" />
              <span>{language === 'id' ? 'INTERAKSI PENGUNJUNG' : 'VISITOR INTERACTION'}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              {language === 'id' ? 'Buku Tamu Digital Portofolio' : 'Live Community Guestbook'}
            </h3>

            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {language === 'id'
                ? 'Punya kesan, saran, atau sekadar ingin menyapa sesama developer? Tinggalkan jejak dan pesan singkat Anda di Buku Tamu Digital interaktif kami.'
                : 'Have thoughts, feedback, or simply want to say hello? Leave your mark and message in our live interactive digital guestbook.'}
            </p>
          </div>

          <div className="shrink-0 w-full md:w-auto">
            <Link
              href="/guestbook"
              onClick={() => play('click')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-wider bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all group"
            >
              <BookOpen className="h-4 w-4" />
              <span>{language === 'id' ? 'Buka Buku Tamu' : 'Open Guestbook'}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
