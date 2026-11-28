"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useTheme } from '@/components/providers/ThemeContext';
import { Github, Linkedin, Instagram, ArrowUp, Terminal, Heart, Sparkles } from 'lucide-react';
import { TikTokIcon } from '@/components/icons/TikTokIcon';
import { cn } from '@/lib/utils';
import { useProjectStore } from '@/stores/ProjectStore';

export const Footer = () => {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const { profile } = useProjectStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? theme : 'light';

  const footerLinks = [
    { label: language === 'id' ? 'Beranda' : 'Home', href: '/' },
    { label: language === 'id' ? 'Portofolio' : 'Portfolio', href: '/projects' },
    { label: language === 'id' ? 'Sertifikat' : 'Certificates', href: '/certificates' },
    { label: language === 'id' ? 'Perjalanan' : 'Experience', href: '/experience' },
    { label: language === 'id' ? 'Buku Tamu' : 'Guestbook', href: '/guestbook' },
    { label: 'CV / Resume', href: '/resume' },
    { label: language === 'id' ? 'Blog' : 'Blog', href: '/blog' },
    { label: language === 'id' ? 'Kontak' : 'Contact', href: '/contact' },
    { label: language === 'id' ? 'Privasi' : 'Privacy', href: '/privacy' },
    { label: language === 'id' ? 'Syarat' : 'Terms', href: '/terms' },
  ];

  const socialLinks = [
    { icon: Github, href: profile.github, label: 'GitHub' },
    { icon: Linkedin, href: profile.linkedin, label: 'LinkedIn' },
    { icon: Instagram, href: profile.instagram, label: 'Instagram' },
    { icon: TikTokIcon, href: profile.tiktok, label: 'TikTok' },
  ].filter((link) => Boolean(link.href));

  const techBadges = ['Next.js 15', 'React', 'TypeScript', 'Tailwind CSS', 'Firebase'];

  return (
    <footer className={cn(
      "relative pt-16 pb-12 sm:pb-16 overflow-hidden transition-colors duration-500",
      currentTheme === 'dark'
        ? "border-t border-[#3d2f66]/60 bg-[#090612] text-[#f7f5fc]"
        : currentTheme === 'light'
          ? "border-t border-[#bfdbfe] bg-gradient-to-b from-[#f4f9fe] to-[#e6f1fc] text-[#0f1f38]"
          : currentTheme === 'bogor'
            ? "border-t border-white/12 bg-[#040605] text-[#f2f6f3]"
            : "border-t border-border/40"
    )}>
      {/* Background Ambience */}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_0%,rgba(109,87,168,0.10),transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'light' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(15,91,168,0.06),transparent_70%)] pointer-events-none" />
      )}
      {currentTheme === 'liquid' && (
        <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent pointer-events-none" />
      )}

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-6xl">
        {/* ========================================================================= */}
        {/* MAIN FOOTER GRID */}
        {/* ========================================================================= */}
        <div className="grid sm:grid-cols-12 gap-8 sm:gap-10 mb-12 sm:mb-16">
          {/* Brand Signature Column (6 Cols) */}
          <div className="sm:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              {currentTheme === 'dark' ? (
                <div className="w-9 h-9 rounded-lg border border-[#6b57a8]/60 bg-[#17112b] text-amber-400 flex items-center justify-center font-headline text-sm font-black shadow-[0_0_16px_rgba(245,158,11,0.18)]">
                  N
                </div>
              ) : currentTheme === 'light' ? (
                <div className="w-9 h-9 rounded-full border-2 border-[#d13252] bg-gradient-to-br from-[#0f5ba8] to-[#1e3a8a] text-white flex items-center justify-center font-headline text-sm font-black shadow-[0_6px_16px_rgba(15,91,168,0.22)]">
                  N
                </div>
              ) : currentTheme === 'catppuccin' ? (
                <div className="w-8 h-8 rounded-xl bg-amber-100/90 border border-amber-900/20 text-amber-950 flex items-center justify-center text-xs font-bold shadow-2xs">
                  N
                </div>
              ) : currentTheme === 'sunset' ? (
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 text-white flex items-center justify-center text-xs font-black shadow-md">
                  N
                </div>
              ) : currentTheme === 'ramadan' ? (
                <div className="w-8 h-8 rounded-lg bg-amber-950/80 border border-amber-500/50 text-amber-300 flex items-center justify-center text-xs font-bold">
                  N
                </div>
              ) : currentTheme === 'imlek' ? (
                <div className="w-8 h-8 rounded-full bg-red-900 border border-amber-500 text-amber-300 flex items-center justify-center text-xs font-bold">
                  福
                </div>
              ) : currentTheme === 'natal' ? (
                <div className="w-8 h-8 rounded-full bg-cyan-950/80 border border-cyan-400 text-cyan-200 flex items-center justify-center text-xs font-bold">
                  N
                </div>
              ) : (
                <div className="w-8 h-8 rounded-xl bg-primary text-primary-foreground flex items-center justify-center text-xs font-black shadow-md">
                  N
                </div>
              )}

              <div>
                <span className={cn(
                  "text-lg font-black tracking-tight",
                  currentTheme === 'dark' && "font-headline uppercase tracking-wider text-white",
                  currentTheme === 'light' && "font-headline tracking-tight text-[#0f1f38]"
                )}>
                  Nara Andra Tyaga
                </span>
                {(currentTheme === 'dark' || currentTheme === 'light') && (
                  <span className={cn(
                    "block text-[11px] mt-0.5",
                    currentTheme === 'dark' ? "text-[#b5acd1]" : "text-[#3d5678] font-medium"
                  )}>
                    Bogor, Indonesia · UTC+7
                  </span>
                )}
              </div>
            </div>

            <p className={cn(
              "text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-sm",
              currentTheme === 'light' && "text-[#3d5678]",
              currentTheme === 'dark' && "text-[#c4bddb]"
            )}>
              {language === 'id' 
                ? 'Membangun solusi rekayasa digital berkinerja tinggi, arsitektur bersih, dan pengalaman interaktif yang elegan.'
                : 'Crafting high-performance digital systems, clean software architectures, and memorable interactive experiences.'}
            </p>

            {/* Social channels */}
            <div className="flex gap-2.5 pt-2">
              {socialLinks.map(link => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "w-9 h-9 flex items-center justify-center transition-all duration-300 hover:-translate-y-1",
                    currentTheme === 'dark'
                      ? "rounded-lg border border-[#5b4891]/50 bg-[#17112b] text-[#d9d2ec] hover:border-amber-400 hover:text-amber-400 shadow-xs"
                      : currentTheme === 'light'
                      ? "border border-[#93c5fd] bg-white rounded-full text-[#0f5ba8] hover:bg-[#d13252] hover:border-[#d13252] hover:text-white shadow-xs"
                      : currentTheme === 'catppuccin'
                      ? "craft-stitched-border bg-card rounded-xl text-amber-950 hover:bg-amber-100/70 hover:text-amber-900 shadow-2xs"
                      : "rounded-xl glass-card text-muted-foreground hover:text-primary hover:border-primary/30"
                  )}
                  aria-label={link.label}
                >
                  <link.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links Column (4 Cols) */}
          <div className="sm:col-span-4 space-y-3">
            <h3 className={cn(
              "text-xs font-bold uppercase tracking-wider text-foreground",
              currentTheme === 'dark' && "text-amber-400 tracking-[0.18em]",
              currentTheme === 'light' && "text-[#0f5ba8] tracking-[0.16em]"
            )}>
              {language === 'id' ? 'Navigasi Cepat' : 'Navigation'}
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {footerLinks.map(link => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={cn(
                    "text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors duration-200",
                    currentTheme === 'dark' && "text-[#b5acd1] hover:text-white",
                    currentTheme === 'light' && "text-[#2c4364] hover:text-[#d13252] font-medium"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Back to top & Colophon (2 Cols) */}
          <div className="sm:col-span-2 flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-4">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className={cn(
                "w-11 h-11 flex items-center justify-center transition-all duration-300 hover:-translate-y-1 group cursor-pointer",
                currentTheme === 'dark'
                  ? "rounded-lg border border-[#6b57a8]/60 bg-[#17112b] text-white hover:bg-white hover:text-[#0e0a1a] shadow-md"
                  : currentTheme === 'light'
                  ? "border border-[#93c5fd] bg-white rounded-full text-[#0f5ba8] hover:bg-[#d13252] hover:border-[#d13252] hover:text-white shadow-sm"
                  : "rounded-2xl glass-card text-muted-foreground hover:text-primary hover:border-primary/40 shadow-sm"
              )}
              aria-label="Back to top"
            >
              <ArrowUp className="h-4 w-4 group-hover:-translate-y-0.5 transition-transform" />
            </button>
            
            <div className="text-right hidden sm:block">
              <span className={cn(
                "text-[11px] font-mono block",
                currentTheme === 'light' ? "text-[#3d5678] font-semibold" : "text-muted-foreground/60"
              )}>
                {currentTheme === 'dark' ? 'TWILIGHT ED. 2026' : currentTheme === 'light' ? 'COASTAL HORIZON 2026' : currentTheme === 'bogor' ? 'BOGOR SANCTUARY 2026' : 'NAT STUDIO'}
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* BOTTOM BAR & TECH BADGES */}
        {/* ========================================================================= */}
        <div className={cn(
          "pt-6 border-t flex flex-col md:flex-row items-center justify-between gap-4",
          currentTheme === 'light' ? "border-[#bfdbfe]" : "border-border/30"
        )}>
          <p className={cn(
            "text-xs text-muted-foreground text-center md:text-left",
            currentTheme === 'dark' && "text-[#b5acd1]",
            currentTheme === 'light' && "text-[#3d5678] font-medium"
          )}>
            {currentTheme === 'dark' 
              ? `© ${new Date().getFullYear()} Nara Andra Tyaga. All rights reserved.`
              : t.footerCopyright}
          </p>

          <div className="flex flex-wrap justify-center gap-1.5">
            {techBadges.map(tech => (
              <span
                key={tech}
                className={cn(
                  "text-[11px] sm:text-xs px-2.5 py-0.5 rounded-full border transition-colors cursor-default",
                  currentTheme === 'dark'
                    ? "border-[#4c3d75]/60 text-[#d9d2ec] bg-[#17112b]"
                    : currentTheme === 'light'
                    ? "rounded-full border-[#93c5fd]/80 bg-white/90 text-[#0f5ba8] font-semibold"
                    : "border-border/40 text-muted-foreground hover:text-primary hover:border-primary/30"
                )}
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
