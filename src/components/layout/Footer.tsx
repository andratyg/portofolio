"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useTheme } from '@/components/providers/ThemeContext';
import { Github, Linkedin, Instagram, ArrowUp, Terminal, Heart, Sparkles } from 'lucide-react';
import { TikTokIcon } from '@/components/icons/TikTokIcon';
import { cn } from '@/lib/utils';

export const Footer = () => {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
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
    { icon: Github, href: 'https://github.com/andratyg', label: 'GitHub' },
    { icon: Linkedin, href: 'https://linkedin.com/in/nara-andra-tyaga', label: 'LinkedIn' },
    { icon: Instagram, href: 'https://instagram.com/nara.dev', label: 'Instagram' },
    { icon: TikTokIcon, href: 'https://www.tiktok.com/@naradev', label: 'TikTok' },
  ];

  const techBadges = ['Next.js 15', 'React', 'TypeScript', 'Tailwind CSS', 'Firebase'];

  return (
    <footer className={cn(
      "relative pt-16 pb-12 sm:pb-16 overflow-hidden transition-colors duration-500",
      currentTheme === 'dark' ? "font-mono border-t border-primary/20 bg-black/40" : "border-t border-border/40"
    )}>
      {/* Background Ambience */}
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 cyber-grid-bg opacity-20 pointer-events-none" />
      )}
      {currentTheme === 'light' && (
        <div className="absolute inset-0 editorial-grid-bg opacity-15 pointer-events-none" />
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
                <div className="w-8 h-8 border border-primary bg-primary/10 text-primary flex items-center justify-center font-mono text-xs font-bold shadow-[0_0_10px_rgba(34,197,94,0.4)]">
                  &gt;_
                </div>
              ) : currentTheme === 'light' ? (
                <div className="w-8 h-8 rounded-full border-2 border-foreground bg-foreground text-background flex items-center justify-center font-headline text-xs font-black">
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
                  currentTheme === 'dark' && "font-mono text-primary",
                  currentTheme === 'light' && "font-headline tracking-tighter"
                )}>
                  Nara Andra Tyaga
                </span>
                {currentTheme === 'dark' && (
                  <span className="block text-[11px] text-muted-foreground font-mono">
                    DAEMON_STATUS: RUNNING // PORT: 443
                  </span>
                )}
              </div>
            </div>

            <p className={cn(
              "text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-sm",
              currentTheme === 'light' && "font-serif italic",
              currentTheme === 'dark' && "font-mono"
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
                      ? "border border-primary/30 bg-card/60 text-primary hover:border-primary hover:bg-primary/10 shadow-[0_0_8px_rgba(34,197,94,0.2)]"
                      : currentTheme === 'light'
                      ? "border border-foreground/20 rounded-full text-foreground hover:bg-foreground hover:text-background"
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
              currentTheme === 'dark' && "font-mono text-primary",
              currentTheme === 'light' && "font-mono tracking-[0.2em]"
            )}>
              {currentTheme === 'dark' ? '// ROUTE_INDEX' : language === 'id' ? 'Navigasi Cepat' : 'Navigation'}
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {footerLinks.map(link => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={cn(
                    "text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors duration-200",
                    currentTheme === 'dark' && "font-mono hover:text-primary"
                  )}
                >
                  {currentTheme === 'dark' ? `> ${link.label}` : link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Back to top & Colophon (2 Cols) */}
          <div className="sm:col-span-2 flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-4">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className={cn(
                "w-10 h-10 flex items-center justify-center transition-all duration-300 hover:-translate-y-1 group",
                currentTheme === 'dark'
                  ? "border border-primary bg-black text-primary hover:bg-primary hover:text-black shadow-[0_0_12px_rgba(34,197,94,0.3)]"
                  : currentTheme === 'light'
                  ? "border border-foreground/30 rounded-full text-foreground hover:bg-foreground hover:text-background"
                  : "rounded-2xl glass-card text-muted-foreground hover:text-primary hover:border-primary/40 shadow-sm"
              )}
              aria-label="Back to top"
            >
              <ArrowUp className="h-4 w-4 group-hover:-translate-y-0.5 transition-transform" />
            </button>
            
            <div className="text-right hidden sm:block">
              <span className="text-[11px] font-mono text-muted-foreground/60 block">
                {currentTheme === 'dark' ? 'SYS_KERNEL // 2026' : currentTheme === 'light' ? 'COLOPHON // IMPRINT' : 'NAT STUDIO'}
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* BOTTOM BAR & TECH BADGES */}
        {/* ========================================================================= */}
        <div className="pt-6 border-t border-border/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className={cn(
            "text-xs text-muted-foreground text-center md:text-left",
            currentTheme === 'dark' && "font-mono"
          )}>
            {currentTheme === 'dark' 
              ? `© ${new Date().getFullYear()} NARA_ANDRA_TYAGA // ALL_RIGHTS_RESERVED [SHA-256]`
              : t.footerCopyright}
          </p>

          <div className="flex flex-wrap justify-center gap-1.5">
            {techBadges.map(tech => (
              <span
                key={tech}
                className={cn(
                  "text-[11px] sm:text-xs px-2.5 py-0.5 rounded-full border transition-colors cursor-default",
                  currentTheme === 'dark'
                    ? "font-mono border-primary/20 text-primary/70 bg-primary/5"
                    : currentTheme === 'light'
                    ? "font-mono rounded-none border-foreground/20 text-muted-foreground"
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
