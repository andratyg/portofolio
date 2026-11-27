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
  const isDark = currentTheme === 'dark';
  const isLight = currentTheme === 'light';

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className={cn(
        "relative rounded-[2rem] border shadow-2xl p-8 sm:p-12 overflow-hidden transition-all duration-300",
        isBogor 
          ? "rounded-sm bg-[#0d130f] border-white/12 shadow-2xl text-[#f2f6f3]"
          : isDark
          ? "bg-[#17112b]/95 border-[#5b4891]/50 shadow-[0_24px_60px_rgba(8,5,16,0.75)] text-[#f7f5fc]"
          : isLight
          ? "bg-gradient-to-br from-white via-[#f8fbff] to-[#e6f1fc] border-[#bfdbfe] shadow-[0_20px_50px_-14px_rgba(15,91,168,0.14)] text-[#0f1f38]"
          : "bg-gradient-to-br from-card/90 via-card/50 to-muted/30 backdrop-blur-xl border-border/80"
      )}>
        {/* Subtle radial accent backdrop */}
        <div 
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-15 pointer-events-none"
          style={{
            background: isBogor
              ? 'radial-gradient(circle, rgba(52, 211, 153, 0.25) 0%, transparent 70%)'
              : isDark
              ? 'radial-gradient(circle, rgba(245, 158, 11, 0.35) 0%, transparent 70%)'
              : isLight
              ? 'radial-gradient(circle, rgba(15, 91, 168, 0.25) 0%, transparent 70%)'
              : 'radial-gradient(circle, var(--primary) 0%, transparent 70%)'
          }}
        />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className={cn(
              "inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider",
              isBogor
                ? "rounded-sm bg-[#14221a] border border-white/12 text-[#6ee7b7]"
                : isDark
                ? "bg-[#21183d] border border-[#6b57a8]/50 text-amber-300"
                : isLight
                ? "bg-[#e0f0fe] border border-[#93c5fd] text-[#0f5ba8]"
                : "bg-primary/10 border border-primary/20 text-primary font-mono"
            )}>
              {isBogor ? <CloudRain className="h-3 w-3 text-[#34d399]" /> : <MessageSquare className="h-3 w-3" />}
              <span>{language === 'id' ? 'KOLABORASI & KOMUNITAS' : 'COMMUNITY & GUESTBOOK'}</span>
            </div>

            <h3 className={cn(
              "text-2xl sm:text-3xl font-black tracking-tight",
              isBogor ? "font-bold text-[#f2f6f3]" : isDark ? "font-headline uppercase tracking-wide text-white" : isLight ? "font-headline text-[#0f1f38]" : "text-foreground"
            )}>
              {language === 'id' ? 'Buku Tamu Digital Portofolio' : 'Live Community Guestbook'}
            </h3>

            <p className={cn(
              "text-xs sm:text-sm leading-relaxed",
              isBogor ? "text-[#9eb2a4]" : isDark ? "text-[#c4bddb]" : isLight ? "text-[#3d5678]" : "text-muted-foreground"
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
                "w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-4 rounded-full font-bold text-xs uppercase tracking-wider shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all group min-h-[46px]",
                isBogor
                  ? "rounded-sm bg-[#f2f6f3] text-[#060907] hover:bg-[#34d399] hover:text-[#05120b] shadow-lg"
                  : isDark
                  ? "bg-white text-[#110c1e] hover:bg-amber-400 hover:text-[#110c1e] shadow-[0_8px_24px_rgba(255,255,255,0.12)]"
                  : isLight
                  ? "bg-[#d13252] text-white hover:bg-[#c82848] shadow-[0_10px_26px_rgba(209,50,82,0.32)]"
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
