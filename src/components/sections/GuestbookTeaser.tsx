"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useTheme } from '@/components/providers/ThemeContext';
import { BookOpen, ArrowRight, MessageSquare, CloudRain } from 'lucide-react';
import { cn } from '@/lib/utils';

export function GuestbookTeaser() {
  const { language } = useLanguage();
  const { play } = useAudioFX();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? theme : 'light';
  const isBogor = currentTheme === 'bogor';

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className={cn(
        "relative rounded-[2.5rem] border shadow-2xl p-8 sm:p-12 overflow-hidden transition-all duration-300",
        isBogor 
          ? "bg-white border-[#cfded4] shadow-[0_20px_45px_rgba(31,122,82,0.08)] text-[#14271e]"
          : "bg-gradient-to-br from-card/90 via-card/50 to-muted/30 backdrop-blur-xl border-border/80"
      )}>
        {/* Subtle radial accent backdrop */}
        <div 
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-10 pointer-events-none"
          style={{ background: isBogor ? 'radial-gradient(circle, #1f7a52 0%, transparent 70%)' : 'radial-gradient(circle, var(--primary) 0%, transparent 70%)' }}
        />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className={cn(
              "inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
              isBogor
                ? "bg-[#f0f4f1] border border-[#cfded4] text-[#1f7a52]"
                : "bg-primary/10 border border-primary/20 text-primary font-mono"
            )}>
              {isBogor ? <CloudRain className="h-3 w-3 text-[#1f7a52]" /> : <MessageSquare className="h-3 w-3" />}
              <span>{language === 'id' ? 'KOLABORASI & KOMUNITAS' : 'COMMUNITY & GUESTBOOK'}</span>
            </div>

            <h3 className={cn(
              "text-2xl sm:text-3xl font-black tracking-tight",
              isBogor ? "font-fraunces font-normal text-[#14271e]" : "text-foreground"
            )}>
              {language === 'id' ? 'Buku Tamu Digital Portofolio' : 'Live Community Guestbook'}
            </h3>

            <p className={cn(
              "text-xs sm:text-sm leading-relaxed",
              isBogor ? "text-[#5b7165]" : "text-muted-foreground"
            )}>
              {language === 'id'
                ? 'Punya kesan, saran, atau sekadar ingin menyapa sesama developer? Tinggalkan jejak dan pesan singkat Anda di Buku Tamu Digital interaktif kami.'
                : 'Have thoughts, feedback, or simply want to say hello? Leave your mark and message in our live interactive digital guestbook.'}
            </p>
          </div>

          <div className="shrink-0 w-full md:w-auto">
            <Link
              href="/guestbook"
              onClick={() => play('click')}
              className={cn(
                "w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all group min-h-[44px]",
                isBogor
                  ? "bg-[#1f7a52] text-white hover:bg-[#186342] shadow-[#1f7a52]/20"
                  : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/20"
              )}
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
