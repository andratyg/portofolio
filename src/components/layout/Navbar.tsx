
"use client"

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { m as motion } from 'framer-motion';
import { springs } from '@/components/motion/motion-config';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useTheme, themes, THEME_CONFIGS, Theme } from '@/components/providers/ThemeContext';
import { Button } from '@/components/ui/button';
import { Globe, Palette, LogIn, Menu, X, ChevronDown, Search, Sparkles, Check, Volume2, VolumeX, Terminal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { notifyDynamicIsland } from '@/components/features/DynamicIslandNotification';
import { cn } from '@/lib/utils';
import { useRouter, usePathname } from 'next/navigation';
import { getLenisInstance, smoothScrollTo } from '@/lib/smooth-scroll';

const MotionLink = motion.create(Link);

export const Navbar = () => {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme, isAutoTheme, setAutoTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => { 
    setMounted(true); 
    setIsScrolled(window.scrollY > 20);
  }, []);

  const currentTheme = mounted ? theme : 'light';

  const { soundEnabled, toggleSound, play } = useAudioFX();
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isHomePage = pathname === '/';
  const isLightHeroTop = currentTheme === 'light' && isHomePage && !isScrolled && !isMobileMenuOpen;
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = React.useRef(0);
  const isMobileMenuOpenRef = React.useRef(false);
  const scrollProgressBarRef = React.useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState('/');

  useEffect(() => {
    isMobileMenuOpenRef.current = isMobileMenuOpen;
  }, [isMobileMenuOpen]);

  const logoClickCountRef = React.useRef(0);
  const logoClickTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Prevent background scroll and support Esc key when mobile menu is active
  useEffect(() => {
    const lenis = getLenisInstance();
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      lenis?.stop();
    } else {
      document.body.style.overflow = '';
      lenis?.start();
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      lenis?.start();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    setIsScrolled(window.scrollY > 20);
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const scrolledNow = currentScrollY > 20;

        if (scrollProgressBarRef.current) {
          const maxScroll = document.documentElement.scrollHeight - document.documentElement.clientHeight;
          const progress = maxScroll > 0 ? Math.min(1, Math.max(0, currentScrollY / maxScroll)) : 0;
          scrollProgressBarRef.current.style.transform = `scaleX(${progress})`;
        }

        setIsScrolled((prev) => (prev !== scrolledNow ? scrolledNow : prev));

        if (currentScrollY < 200 && window.location.pathname === '/') {
          setActiveSection((prev) => (prev !== '/' ? '/' : prev));
        }

        if (isMobileMenuOpenRef.current) {
          setIsVisible(true);
          lastScrollYRef.current = currentScrollY;
          ticking = false;
          return;
        }

        if (currentScrollY < 40) {
          setIsVisible(true);
        } else {
          const scrollDelta = currentScrollY - lastScrollYRef.current;
          if (scrollDelta > 12 && currentScrollY > 80) {
            setIsVisible(false);
          } else if (scrollDelta < -6) {
            setIsVisible(true);
          }
        }

        lastScrollYRef.current = currentScrollY;
        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Non-blocking IntersectionObserver for ScrollSpy on homepage sections (0ms layout reflow)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.location.pathname.startsWith('/blog')) {
      setActiveSection('/blog');
      return;
    }
    if (window.location.pathname !== '/') {
      setActiveSection(window.location.pathname);
      return;
    }

    const sections = ['portfolio', 'journey', 'contact'];
    const sectionElements = sections
      .map(id => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (sectionElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          if (id === 'journey') setActiveSection('/experience');
          else if (id === 'contact') setActiveSection('/contact');
          else setActiveSection(`#${id}`);
        }
      }
    }, {
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0.1
    });

    sectionElements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Instant single-click response with smooth scroll or navigation, plus rolling 5-tap secret admin trigger
  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    play('click');

    logoClickCountRef.current += 1;

    if (logoClickTimerRef.current) {
      clearTimeout(logoClickTimerRef.current);
    }

    if (logoClickCountRef.current >= 5) {
      logoClickCountRef.current = 0;
      toast({
        title: "Admin Portal",
        description: "Membuka portal otentikasi...",
      });
      router.push('/admin/login');
      return;
    }

    logoClickTimerRef.current = setTimeout(() => {
      logoClickCountRef.current = 0;
    }, 1500);

    if (isMobileMenuOpen) setIsMobileMenuOpen(false);

    if (window.location.pathname !== '/') {
      router.push('/');
    } else {
      smoothScrollTo(0, { duration: 1.05 });
    }
  };

  /**
   * Handles nav link clicks.
   * - Links starting with '#': smooth scroll on homepage with fixed navbar offset; navigate otherwise.
   * - Links to /experience: smooth scroll to #journey on homepage with offset; navigate otherwise.
   * - Links to /contact: smooth scroll to #contact on homepage with offset; navigate otherwise.
   * - Other links: navigate normally.
   */
  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>, href: string) => {
    const isHomePage = typeof window !== 'undefined' && window.location.pathname === '/';

    // Map dedicated routes to their homepage anchor equivalents
    const anchorMap: Record<string, string> = {
      '/experience': 'journey',
      '/contact': 'contact',
    };

    if (anchorMap[href]) {
      if (isHomePage) {
        e.preventDefault();
        const element = document.getElementById(anchorMap[href]);
        if (element) {
          smoothScrollTo(element, { offset: -76, duration: 1.05 });
        }
        if (isMobileMenuOpen) setIsMobileMenuOpen(false);
        return;
      }
      if (isMobileMenuOpen) setIsMobileMenuOpen(false);
      return;
    }

    if (href.startsWith('#')) {
      if (!isHomePage) {
        e.preventDefault();
        router.push('/' + href);
        if (isMobileMenuOpen) setIsMobileMenuOpen(false);
        return;
      }
      e.preventDefault();
      const elementId = href.substring(1);
      const element = document.getElementById(elementId);
      if (element) {
        smoothScrollTo(element, { offset: -76, duration: 1.05 });
      }
      if (isMobileMenuOpen) setIsMobileMenuOpen(false);
    } else {
      if (isMobileMenuOpen) setIsMobileMenuOpen(false);
    }
  };

  const handleThemeSelect = (tName: Theme) => {
    if (tName === currentTheme) return;
    play('toggle');
    setTheme(tName, true);
    const cfg = THEME_CONFIGS[tName];
    notifyDynamicIsland({
      title: cfg?.name[language] || tName,
      subtitle: cfg?.description[language] || (language === 'id' ? "Tema tampilan berhasil diaktifkan" : "Theme appearance successfully activated"),
      icon: "theme",
      emoji: cfg?.emoji,
      themeId: tName,
      colors: cfg?.colors,
      duration: 3800,
    });
  };

  const navItems = [
    { label: t.navHome, href: '/' },
    { label: t.navPortfolio, href: '#portfolio' },
    { label: t.navJourney, href: '/experience' },
    { label: t.navBlog, href: '/blog' },
    { label: language === 'id' ? 'Buku Tamu' : 'Guestbook', href: '/guestbook' },
    { label: 'Resume', href: '/resume' },
    { label: t.navContact, href: '/contact' },
  ];

  return (
    <nav 
      suppressHydrationWarning
      className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out",
      currentTheme === 'liquid'
        ? "pt-2 sm:pt-3.5 px-3 sm:px-6 pointer-events-auto"
        : currentTheme === 'dark'
        ? (isScrolled || isMobileMenuOpen)
          ? "bg-[#0e0a1a]/95 backdrop-blur-2xl border-b border-[#5b4891]/40 shadow-[0_12px_36px_rgba(7,4,15,0.75)] text-[#f7f5fc]"
          : "bg-transparent border-b border-transparent shadow-none text-[#f7f5fc]"
        : currentTheme === 'catppuccin'
        ? (isScrolled || isMobileMenuOpen)
          ? "bg-[#fdf8f0]/98 backdrop-blur-md border-b border-dashed border-amber-900/30 shadow-md text-amber-950"
          : "bg-[#fdf8f0]/90 backdrop-blur-sm border-b border-dashed border-amber-900/20 text-amber-950"
        : currentTheme === 'sunset'
        ? (isScrolled || isMobileMenuOpen)
          ? "bg-white/95 backdrop-blur-xl border-b-2 border-orange-400/50 shadow-[0_6px_25px_rgba(247,127,0,0.12)] text-stone-900"
          : "bg-white/85 backdrop-blur-lg border-b-2 border-orange-400/30 text-stone-900"
        : currentTheme === 'ramadan'
        ? (isScrolled || isMobileMenuOpen)
          ? "bg-[#064e3b]/98 backdrop-blur-xl border-b border-yellow-500/40 shadow-[0_6px_30px_rgba(234,179,8,0.18)] text-white"
          : "bg-[#064e3b]/90 backdrop-blur-lg border-b border-yellow-500/20 text-white"
        : currentTheme === 'imlek'
        ? (isScrolled || isMobileMenuOpen)
          ? "bg-[#7f1d1d]/98 backdrop-blur-xl border-b border-yellow-500/50 shadow-[0_6px_30px_rgba(220,38,38,0.25)] text-white"
          : "bg-[#7f1d1d]/90 backdrop-blur-lg border-b border-yellow-500/30 text-white"
        : currentTheme === 'natal'
        ? (isScrolled || isMobileMenuOpen)
          ? "bg-[#0c2340]/98 backdrop-blur-xl border-b border-sky-300/40 shadow-[0_6px_25px_rgba(186,230,253,0.2)] text-white"
          : "bg-[#0c2340]/90 backdrop-blur-lg border-b border-sky-300/20 text-white"
        : currentTheme === 'dossier'
        ? (isScrolled || isMobileMenuOpen)
          ? "bg-[#dfd3ba]/98 backdrop-blur-md border-b-2 border-amber-950/35 shadow-[0_6px_20px_rgba(78,53,36,0.18)] text-stone-900"
          : "bg-[#dfd3ba]/90 backdrop-blur-sm border-b-2 border-amber-950/20 text-stone-900"
        : currentTheme === 'bogor'
        ? (isScrolled || isMobileMenuOpen)
          ? "bg-[#060907]/94 backdrop-blur-xl border-b border-white/12 shadow-[0_12px_36px_rgba(0,0,0,0.7)] text-[#f2f6f3]"
          : "bg-transparent border-b border-transparent shadow-none text-[#f2f6f3]"
        : currentTheme === 'light'
        ? isLightHeroTop
          ? "bg-transparent border-b border-transparent shadow-none text-white"
          : "bg-[#f4f9fe]/95 backdrop-blur-2xl border-b border-[#bfdbfe] shadow-[0_10px_32px_rgba(15,91,168,0.10)] text-[#0f1f38]"
        : (isScrolled || isMobileMenuOpen)
        ? "bg-white/95 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.06)] text-slate-900"
        : "bg-white/85 backdrop-blur-md border-b border-slate-900/10 shadow-[0_1px_3px_rgba(0,0,0,0.03)] text-slate-900",
      // Keep navbar always visible on Bogor theme, or when mobile menu is open, or follow auto-hide on other themes
      (currentTheme === 'bogor' || isMobileMenuOpen || isVisible) ? "translate-y-0" : "-translate-y-full"
    )}>
      <div className={cn(
        "container mx-auto flex items-center justify-between transition-all duration-500",
        currentTheme === 'liquid'
          ? "max-w-6xl xl:max-w-7xl h-14 sm:h-16 px-4 sm:px-6 rounded-full bg-white/85 backdrop-blur-3xl border border-white/95 shadow-[0_16px_40px_-10px_rgba(15,23,42,0.10),0_0_0_1px_rgba(0,122,255,0.12),inset_0_1.5px_1px_rgba(255,255,255,1),inset_0_-1px_2px_rgba(0,0,0,0.03)] pointer-events-auto"
          : "px-4 sm:px-6 h-14 sm:h-16"
      )}>
        <div className="flex items-center gap-3 sm:gap-6 lg:gap-8 min-w-0">
          <div className="flex items-center gap-3 shrink-0">
            <motion.a 
              href="/" 
              onClick={handleLogoClick}
              suppressHydrationWarning
              className="text-xl sm:text-2xl font-black cursor-pointer tracking-normal select-none flex items-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              {currentTheme === 'dark' && (
                <span className="font-headline font-black tracking-[0.14em] uppercase text-white flex items-center gap-2 drop-shadow-sm">
                  <span className="w-2.5 h-2.5 rotate-45 bg-amber-400 inline-block shadow-[0_0_10px_rgba(245,158,11,0.65)]" />
                  <span>NAT</span>
                </span>
              )}
              {currentTheme === 'catppuccin' && (
                <span className="font-bold tracking-tight text-amber-950 flex items-center gap-1.5">
                  NAT <span className="text-[11px] font-mono uppercase px-1.5 py-0.5 rounded-sm bg-amber-900/10 text-amber-800 border border-amber-900/20">STUDIO</span>
                </span>
              )}
              {currentTheme === 'sunset' && (
                <span className="font-black tracking-normal text-orange-500 flex items-center gap-1">
                  NAT<span className="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block ml-0.5" />
                </span>
              )}
              {currentTheme === 'ramadan' && (
                <span className="font-bold tracking-wider text-yellow-400 flex items-center gap-1.5">
                  NAT<span className="w-1.5 h-1.5 rounded-full bg-yellow-400 inline-block ml-0.5" />
                </span>
              )}
              {currentTheme === 'imlek' && (
                <span className="font-black tracking-wider text-yellow-400 flex items-center gap-1.5">
                  NAT <span className="text-xs font-serif text-yellow-300">祥</span>
                </span>
              )}
              {currentTheme === 'natal' && (
                <span className="font-black tracking-wider text-white flex items-center gap-1.5">
                  NAT<span className="w-1.5 h-1.5 rounded-full bg-cyan-300 inline-block ml-0.5" />
                </span>
              )}
              {currentTheme === 'dossier' && (
                <span className="font-mono font-black tracking-wider text-stone-900 flex items-center gap-1.5 uppercase text-sm sm:text-base">
                  <span className="px-1.5 py-0.5 rounded-xs bg-red-800 text-white text-[10px] font-black">CASE</span>
                  <span>NAT-2026</span>
                </span>
              )}
              {currentTheme === 'bogor' && (
                <span className="font-bold tracking-tight text-[#f2f6f3] flex items-center gap-0.5 drop-shadow-sm text-base sm:text-lg">
                  <span>Nara Andra</span>
                  <span className="text-[#34d399]">.</span>
                </span>
              )}
              {currentTheme === 'light' && (
                <span className={cn(
                  "font-headline font-black tracking-[0.06em] uppercase flex items-center gap-2 transition-colors",
                  isLightHeroTop ? "text-white drop-shadow-sm" : "text-[#0f1f38]"
                )}>
                  <span className="w-6 h-6 rounded-full border-2 border-[#d13252] bg-gradient-to-br from-[#0f5ba8] to-[#38bdf8] flex items-center justify-center shadow-[0_2px_10px_rgba(209,50,82,0.35)] shrink-0">
                    <span className="w-2 h-2 rounded-full bg-white" />
                  </span>
                  <span className="text-sm sm:text-base">NAT</span>
                </span>
              )}
              {currentTheme === 'liquid' && (
                <span className="font-black tracking-tight text-foreground flex items-center gap-1">
                  NAT<span className="text-primary font-black">.</span>
                </span>
              )}
            </motion.a>
          </div>
          
          <div className="hidden md:flex gap-1.5 lg:gap-3 items-center relative">
            {navItems.map((item) => {
              const isActive = activeSection === item.href;
              const displayLabel = item.label;

              return (
                <Link 
                  key={item.label} 
                  href={item.href}
                  onClick={(e) => {
                    play('tab');
                    handleSmoothScroll(e, item.href);
                  }}
                  onMouseEnter={() => play('hover')}
                  className={cn(
                    "relative text-xs font-bold transition-all duration-200",
                    currentTheme === 'liquid'
                      ? isActive
                        ? "px-3 py-1.5 rounded-full bg-white/95 text-primary shadow-[0_2px_8px_rgba(0,122,255,0.15),inset_0_1px_0.5px_white] tracking-[0.1em] uppercase"
                        : "px-3 py-1.5 rounded-full text-slate-600 hover:text-slate-900 hover:bg-white/40 tracking-[0.1em] uppercase"
                      : currentTheme === 'dark'
                      ? cn(
                          "tracking-[0.14em] py-2 uppercase text-[11px] font-semibold transition-colors drop-shadow-sm",
                          isActive ? "text-amber-400 font-bold" : isScrolled ? "text-[#d9d2ec] hover:text-white" : "text-white/85 hover:text-white"
                        )
                      : currentTheme === 'bogor'
                      ? cn(
                          "tracking-[0.14em] py-2 uppercase text-[11px] font-semibold transition-colors drop-shadow-sm",
                          isActive ? "text-[#34d399] font-bold" : isScrolled ? "text-emerald-100/90 hover:text-white" : "text-white/85 hover:text-white"
                        )
                      : currentTheme === 'light'
                      ? cn(
                          "tracking-[0.12em] py-2 uppercase text-[11px] font-bold transition-colors",
                          isLightHeroTop
                            ? isActive
                              ? "text-white font-black drop-shadow-sm"
                              : "text-white/90 hover:text-white drop-shadow-sm"
                            : isActive
                              ? "text-[#d13252] font-black"
                              : "text-[#2c4364] hover:text-[#0f5ba8]"
                        )
                      : cn(
                          "tracking-[0.14em] py-2 uppercase",
                          isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                        )
                  )}
                >
                  {displayLabel}
                  {isActive && currentTheme !== 'liquid' && (
                    <motion.span
                      layoutId="desktopNavActiveIndicator"
                      className={cn(
                        "absolute -bottom-1 left-0 right-0 h-0.5 pointer-events-none rounded-full",
                        currentTheme === 'bogor' 
                          ? "bg-[#34d399] shadow-[0_0_8px_rgba(82,183,136,0.6)]" 
                          : currentTheme === 'dark'
                          ? "bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.55)]"
                          : currentTheme === 'light'
                          ? "bg-[#d13252] shadow-[0_0_8px_rgba(209,50,82,0.45)]"
                          : "bg-primary shadow-[0_0_8px_rgba(59,130,246,0.4)]"
                      )}
                      transition={springs.snappy}
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Developer CLI Terminal Trigger (Disabled on Bogor theme) */}
          {currentTheme !== 'bogor' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                play('tab');
                window.dispatchEvent(new CustomEvent('open-dev-terminal'));
              }}
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 text-xs transition-all shrink-0",
                currentTheme === 'liquid'
                  ? "rounded-full bg-white/70 hover:bg-white text-slate-700 border-white/80 shadow-[0_2px_8px_rgba(0,122,255,0.08),inset_0_1px_0.5px_white]"
                  : currentTheme === 'light'
                    ? isLightHeroTop
                      ? "rounded-full bg-white/15 hover:bg-white/25 text-white border-white/30 backdrop-blur-md"
                      : "rounded-full bg-white/90 hover:bg-white text-[#0f1f38] border-[#bfdbfe] shadow-xs"
                    : "rounded-xl text-muted-foreground hover:text-emerald-400 border-border/60 glass-card hover:border-emerald-500/40"
              )}
              title="Buka Developer Terminal (`)"
              aria-label="Buka Developer Terminal"
            >
              <Terminal className={cn(
                "h-3.5 w-3.5 shrink-0",
                currentTheme === 'light' ? (isLightHeroTop ? "text-white" : "text-[#0f5ba8]") : "text-emerald-500"
              )} />
              <span className="hidden xl:inline text-[11px] font-mono font-bold">CLI</span>
              <kbd className={cn(
                "hidden 2xl:inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-mono border",
                currentTheme === 'liquid' ? "bg-slate-100 text-slate-600 border-slate-200" : isLightHeroTop ? "bg-white/20 text-white border-white/25" : currentTheme === 'light' ? "bg-[#e0f0fe] text-[#0f5ba8] border-[#bfdbfe]" : "bg-muted text-muted-foreground border-border/60"
              )}>
                `
              </kbd>
            </Button>
          )}

          {/* Spotlight Search / Command Palette Trigger */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.dispatchEvent(new CustomEvent('open-command-palette'))}
            className={cn(
              "hidden sm:inline-flex items-center gap-2 h-9 px-2.5 sm:px-3 text-xs transition-all shrink-0",
              currentTheme === 'liquid'
                ? "rounded-full bg-white/70 hover:bg-white text-slate-700 border-white/80 shadow-[0_2px_8px_rgba(0,122,255,0.08),inset_0_1px_0.5px_white]"
                : currentTheme === 'bogor'
                ? "rounded-full bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-md"
                : currentTheme === 'dark'
                ? "rounded-full bg-white/10 hover:bg-white/20 text-white border-white/25 backdrop-blur-md"
                : currentTheme === 'light'
                ? isLightHeroTop
                  ? "rounded-full bg-white/15 hover:bg-white/25 text-white border-white/30 backdrop-blur-md"
                  : "rounded-full bg-white/90 hover:bg-white text-[#0f1f38] border-[#bfdbfe] shadow-xs"
                : "rounded-xl text-muted-foreground hover:text-foreground border-border/60 glass-card hover:border-primary/40"
            )}
            aria-label="Buka Pencarian Cepat"
          >
            <Search className={cn("h-3.5 w-3.5", currentTheme === 'bogor' ? "text-[#34d399]" : currentTheme === 'dark' ? "text-amber-400" : currentTheme === 'light' ? (isLightHeroTop ? "text-white" : "text-[#d13252]") : "text-primary")} />
            <span className="hidden xl:inline text-[11px] font-medium">Cari...</span>
            <kbd className={cn(
              "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-mono border",
              currentTheme === 'liquid' ? "bg-slate-100 text-slate-600 border-slate-200" : (currentTheme === 'bogor' || currentTheme === 'dark' || isLightHeroTop) ? "bg-white/15 text-white border-white/20" : currentTheme === 'light' ? "bg-[#e0f0fe] text-[#0f5ba8] border-[#bfdbfe]" : "bg-muted text-muted-foreground border-border/60"
            )}>
              <span className="text-xs">⌘</span>K
            </kbd>
          </Button>

          {/* Mobile search trigger */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.dispatchEvent(new CustomEvent('open-command-palette'))}
            className={cn(
              "rounded-xl sm:hidden min-h-[44px] min-w-[44px] h-11 w-11 text-muted-foreground hover:text-primary shrink-0 transition-all flex items-center justify-center",
              currentTheme === 'liquid' && "rounded-full bg-white/70 text-slate-700",
              (currentTheme === 'bogor' || currentTheme === 'dark' || isLightHeroTop) && "rounded-full bg-white/15 text-white border border-white/30 hover:bg-white/25",
              currentTheme === 'light' && !isLightHeroTop && "rounded-full bg-white/90 text-[#0f1f38] border border-[#bfdbfe]"
            )}
            aria-label="Buka Pencarian Cepat"
          >
            <Search className="h-4 w-4" />
          </Button>

          {/* Mobile CLI trigger */}
          {currentTheme !== 'bogor' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                play('tab');
                window.dispatchEvent(new CustomEvent('open-dev-terminal'));
              }}
              className={cn(
                "rounded-xl sm:hidden min-h-[44px] min-w-[44px] h-11 w-11 text-muted-foreground hover:text-emerald-400 shrink-0 transition-all flex items-center justify-center",
                currentTheme === 'liquid' && "rounded-full bg-white/70 text-slate-700",
                isLightHeroTop && "rounded-full bg-white/15 text-white border border-white/30 hover:bg-white/25",
                currentTheme === 'light' && !isLightHeroTop && "rounded-full bg-white/90 text-[#0f5ba8] border border-[#bfdbfe]"
              )}
              aria-label="Buka Developer Terminal"
              title="Developer Terminal"
            >
              <Terminal className={cn("h-4 w-4", currentTheme === 'light' ? (isLightHeroTop ? "text-white" : "text-[#0f5ba8]") : "text-emerald-500")} />
            </Button>
          )}

          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            {/* Sound FX Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-9 w-9 shrink-0 relative transition-all",
                currentTheme === 'liquid'
                  ? "rounded-full bg-white/70 hover:bg-white text-slate-700 border border-white/80 shadow-[0_2px_8px_rgba(0,122,255,0.08),inset_0_1px_0.5px_white]"
                  : (currentTheme === 'bogor' || currentTheme === 'dark' || isLightHeroTop)
                  ? "rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur-md"
                  : currentTheme === 'light'
                  ? "rounded-full bg-white/90 hover:bg-white text-[#0f1f38] border border-[#bfdbfe] shadow-xs"
                  : "rounded-xl"
              )}
              onClick={() => {
                toggleSound();
                if (!soundEnabled) {
                  setTimeout(() => play('success'), 50);
                }
                notifyDynamicIsland({
                  title: !soundEnabled ? "Audio FX: Aktif" : "Audio FX: Mode Hening",
                  subtitle: !soundEnabled ? "Efek audio interaktif dinyalakan" : "Efek audio interaktif dimatikan",
                  icon: !soundEnabled ? "sound-on" : "sound-off",
                });
              }}
              title={soundEnabled ? (language === 'id' ? 'Matikan Suara UI (M)' : 'Mute UI Sound (M)') : (language === 'id' ? 'Nyalakan Suara UI (M)' : 'Unmute UI Sound (M)')}
              aria-label={soundEnabled ? 'Mute sound FX' : 'Unmute sound FX'}
            >
              {soundEnabled ? (
                <Volume2 className={cn("h-4 w-4", currentTheme === 'bogor' ? "text-[#34d399]" : currentTheme === 'dark' ? "text-amber-400" : isLightHeroTop ? "text-white" : currentTheme === 'light' ? "text-[#d13252]" : "text-primary")} />
              ) : (
                <VolumeX className={cn("h-4 w-4 opacity-70", isLightHeroTop ? "text-white" : "text-muted-foreground")} />
              )}
            </Button>

            {/* Language Toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={cn(
                    "h-9 w-9 shrink-0 transition-all",
                    currentTheme === 'liquid'
                      ? "rounded-full bg-white/70 hover:bg-white text-slate-700 border border-white/80 shadow-[0_2px_8px_rgba(0,122,255,0.08),inset_0_1px_0.5px_white]"
                      : (currentTheme === 'bogor' || currentTheme === 'dark' || isLightHeroTop)
                      ? "rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur-md"
                      : currentTheme === 'light'
                      ? "rounded-full bg-white/90 hover:bg-white text-[#0f1f38] border border-[#bfdbfe] shadow-xs"
                      : "rounded-xl"
                  )} 
                  aria-label="Change language"
                >
                  <Globe className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align="end" 
                className={cn(
                  "rounded-2xl p-2 z-[70]",
                  currentTheme === 'liquid'
                    ? "bg-white/95 backdrop-blur-2xl border border-white/90 shadow-[0_16px_40px_-10px_rgba(15,23,42,0.15)] text-slate-900"
                    : "border-none shadow-2xl bg-card/95 backdrop-blur-sm"
                )}
              >
                <DropdownMenuItem 
                  onSelect={() => {
                    if (language === 'en') return;
                    play('click');
                    setLanguage('en');
                    notifyDynamicIsland({
                      title: "English Selected",
                      subtitle: "Interface language updated",
                      icon: "globe",
                    });
                  }} 
                  className={cn(
                    "rounded-xl font-bold uppercase text-xs tracking-wider px-4 py-2.5 cursor-pointer",
                    currentTheme === 'liquid' ? "hover:bg-slate-100 text-slate-800" : ""
                  )}
                >
                  English {language === 'en' && '✓'}
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onSelect={() => {
                    if (language === 'id') return;
                    play('click');
                    setLanguage('id');
                    notifyDynamicIsland({
                      title: "Bahasa Indonesia",
                      subtitle: "Bahasa antarmuka diperbarui",
                      icon: "globe",
                    });
                  }} 
                  className={cn(
                    "rounded-xl font-bold uppercase text-xs tracking-wider px-4 py-2.5 cursor-pointer",
                    currentTheme === 'liquid' ? "hover:bg-slate-100 text-slate-800" : ""
                  )}
                >
                  Indonesia {language === 'id' && '✓'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Theme Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className={cn(
                    "shrink-0 gap-1.5 sm:gap-2 font-semibold text-xs tracking-tight transition-all",
                    currentTheme === 'liquid'
                      ? "h-9 rounded-full px-2.5 sm:px-3 bg-white/75 hover:bg-white text-slate-800 border border-white/90 shadow-[0_2px_8px_rgba(0,122,255,0.10),inset_0_1px_0.5px_white]"
                      : (currentTheme === 'bogor' || currentTheme === 'dark' || isLightHeroTop)
                      ? "h-9 rounded-full px-2.5 sm:px-3 bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur-md"
                      : currentTheme === 'light'
                      ? "h-9 rounded-full px-2.5 sm:px-3 bg-white/90 hover:bg-white text-[#0f1f38] border border-[#bfdbfe] shadow-xs"
                      : "h-9 rounded-xl px-2.5 sm:px-3 hover:bg-primary/10 text-foreground"
                  )} 
                  aria-label="Change theme"
                  suppressHydrationWarning
                >
                  <Palette className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="flex items-center gap-1 shrink-0" suppressHydrationWarning>
                    <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: THEME_CONFIGS[currentTheme]?.colors.primary }} suppressHydrationWarning />
                    <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: THEME_CONFIGS[currentTheme]?.colors.accent }} suppressHydrationWarning />
                  </span>
                  <span className="hidden xl:inline max-w-[170px] truncate font-bold" suppressHydrationWarning>
                    {THEME_CONFIGS[currentTheme]?.name[language] || currentTheme}
                  </span>
                  <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align="end" 
                className={cn(
                  "w-80 sm:w-[23rem] max-h-[85vh] overflow-y-auto p-3.5 rounded-3xl border shadow-2xl space-y-3 no-scrollbar z-[70]",
                  currentTheme === 'liquid'
                    ? "bg-white/95 backdrop-blur-2xl border-white/90 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18),0_0_0_1px_rgba(0,122,255,0.08),inset_0_1.5px_1px_white] text-slate-900"
                    : "border-border/80 bg-card/95 backdrop-blur-xl text-card-foreground"
                )}
              >
                {/* Header */}
                <div className={cn(
                  "flex items-center justify-between px-2 pt-1 pb-1.5 border-b",
                  currentTheme === 'liquid' ? "border-slate-200/60" : "border-border/40"
                )}>
                  <span className={cn(
                    "text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5",
                    currentTheme === 'liquid' ? "text-slate-600" : "text-muted-foreground"
                  )}>
                    <Palette className="h-3.5 w-3.5 text-primary" />
                    {language === 'id' ? 'Tema Tampilan' : 'Appearance'}
                  </span>
                  {isAutoTheme && (
                    <span className={cn(
                      "text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border",
                      currentTheme === 'liquid' 
                        ? "bg-blue-50 text-blue-600 border-blue-200" 
                        : "bg-primary/10 text-primary border-primary/20"
                    )}>
                      Auto Mode
                    </span>
                  )}
                </div>

                {/* Standard Themes */}
                <div>
                  <p className={cn(
                    "text-[11px] font-bold uppercase tracking-wider px-2 mb-1.5",
                    currentTheme === 'liquid' ? "text-slate-500" : "text-muted-foreground/80"
                  )}>
                    {language === 'id' ? 'Koleksi Standar' : 'Standard Collection'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['light', 'dark'] as Theme[]).map((tName) => {
                      const cfg = THEME_CONFIGS[tName];
                      const isCurrent = currentTheme === tName;
                      return (
                        <DropdownMenuItem
                          key={tName}
                          onSelect={() => handleThemeSelect(tName)}
                          className={cn(
                            "rounded-2xl p-2.5 cursor-pointer transition-all outline-none border flex flex-col items-start gap-1.5",
                            isCurrent
                              ? currentTheme === 'liquid'
                                ? "bg-blue-50/90 border-blue-200/90 text-blue-600 font-bold shadow-xs"
                                : "bg-primary/15 border-primary/40 text-primary font-bold shadow-sm"
                              : currentTheme === 'liquid'
                                ? "hover:bg-slate-100/70 border-transparent text-slate-800"
                                : "hover:bg-muted/60 border-transparent text-foreground"
                          )}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className={cn(
                              "flex items-center gap-1 px-1.5 py-0.5 rounded-full border shrink-0",
                              currentTheme === 'liquid' ? "bg-slate-100/80 border-slate-200/80" : "bg-background/80 border-border/60"
                            )}>
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.bg }} />
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.primary }} />
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.accent }} />
                            </div>
                            {isCurrent && <Check className="h-3.5 w-3.5 text-primary" />}
                          </div>
                          <div className="text-left w-full">
                            <p className="text-xs font-bold leading-snug flex items-center gap-1">
                              <span>{cfg.name[language]}</span>
                              
                            </p>
                            <p className={cn(
                              "text-[10.5px] line-clamp-1 mt-0.5",
                              currentTheme === 'liquid' ? "text-slate-500" : "text-muted-foreground"
                            )}>{cfg.description[language]}</p>
                          </div>
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                </div>

                {/* Modern Aesthetic Themes */}
                <div>
                  <p className={cn(
                    "text-[11px] font-bold uppercase tracking-wider px-2 mb-1.5",
                    currentTheme === 'liquid' ? "text-slate-500" : "text-muted-foreground/80"
                  )}>
                    {language === 'id' ? 'Koleksi Estetika Modern' : 'Modern Aesthetics'}
                  </p>
                  <div className="space-y-1.5">
                    {(['catppuccin', 'sunset', 'liquid', 'dossier', 'bogor'] as Theme[]).map((tName) => {
                      const cfg = THEME_CONFIGS[tName];
                      const isCurrent = currentTheme === tName;
                      return (
                        <DropdownMenuItem
                          key={tName}
                          onSelect={() => handleThemeSelect(tName)}
                          className={cn(
                            "rounded-2xl p-2.5 cursor-pointer transition-all outline-none border flex items-center justify-between gap-2.5",
                            isCurrent
                              ? currentTheme === 'liquid'
                                ? "bg-blue-50/90 border-blue-200/90 text-blue-600 font-bold shadow-xs"
                                : "bg-primary/15 border-primary/40 text-primary font-bold shadow-sm"
                              : currentTheme === 'liquid'
                                ? "hover:bg-slate-100/70 border-transparent text-slate-800"
                                : "hover:bg-muted/60 border-transparent text-foreground"
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={cn(
                              "flex items-center gap-1 px-1.5 py-0.5 rounded-full border shrink-0",
                              currentTheme === 'liquid' ? "bg-slate-100/80 border-slate-200/80" : "bg-background/80 border-border/60"
                            )}>
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.bg }} />
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.primary }} />
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.accent }} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold leading-none flex items-center gap-1.5 truncate">
                                <span>{cfg.name[language]}</span>
                                
                              </p>
                              <p className={cn(
                                "text-[11px] truncate mt-0.5",
                                currentTheme === 'liquid' ? "text-slate-500" : "text-muted-foreground"
                              )}>{cfg.description[language]}</p>
                            </div>
                          </div>
                          {isCurrent && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                </div>

                {/* Seasonal Themes */}
                <div>
                  <p className={cn(
                    "text-[11px] font-bold uppercase tracking-wider px-2 mb-1.5",
                    currentTheme === 'liquid' ? "text-slate-500" : "text-muted-foreground/80"
                  )}>
                    {language === 'id' ? 'Edisi Musiman & Hari Raya' : 'Seasonal & Holidays'}
                  </p>
                  <div className="space-y-1.5">
                    {(['ramadan', 'imlek', 'natal'] as Theme[]).map((tName) => {
                      const cfg = THEME_CONFIGS[tName];
                      const isCurrent = currentTheme === tName;
                      return (
                        <DropdownMenuItem
                          key={tName}
                          onSelect={() => handleThemeSelect(tName)}
                          className={cn(
                            "rounded-2xl p-2.5 cursor-pointer transition-all outline-none border flex items-center justify-between gap-2.5",
                            isCurrent
                              ? currentTheme === 'liquid'
                                ? "bg-blue-50/90 border-blue-200/90 text-blue-600 font-bold shadow-xs"
                                : "bg-primary/15 border-primary/40 text-primary font-bold shadow-sm"
                              : currentTheme === 'liquid'
                                ? "hover:bg-slate-100/70 border-transparent text-slate-800"
                                : "hover:bg-muted/60 border-transparent text-foreground"
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={cn(
                              "flex items-center gap-1 px-1.5 py-0.5 rounded-full border shrink-0",
                              currentTheme === 'liquid' ? "bg-slate-100/80 border-slate-200/80" : "bg-background/80 border-border/60"
                            )}>
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.bg }} />
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.primary }} />
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.accent }} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold leading-none flex items-center gap-1.5 truncate">
                                <span>{cfg.name[language]}</span>
                                
                              </p>
                              <p className={cn(
                                "text-[11px] truncate mt-0.5",
                                currentTheme === 'liquid' ? "text-slate-500" : "text-muted-foreground"
                              )}>{cfg.description[language]}</p>
                            </div>
                          </div>
                          {isCurrent && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                </div>

                {/* Auto-Detect Switch */}
                <div 
                  className={cn(
                    "flex items-center justify-between p-2.5 rounded-2xl transition-colors cursor-pointer border",
                    currentTheme === 'liquid'
                      ? "bg-slate-100/60 hover:bg-slate-100/90 border-slate-200/70 text-slate-800"
                      : "bg-muted/40 hover:bg-muted/70 border-border/50 text-foreground"
                  )} 
                  onClick={(e) => {
                    e.preventDefault();
                    setAutoTheme(!isAutoTheme);
                  }}
                >
                  <div className="flex flex-col pr-2">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      {language === 'id' ? 'Auto-Detect Cerdas' : 'Smart Auto-Detect'}
                    </span>
                    <span className={cn(
                      "text-[11px]",
                      currentTheme === 'liquid' ? "text-slate-500" : "text-muted-foreground"
                    )}>
                      {language === 'id' ? 'Sesuaikan musiman & mode gelap OS' : 'Match seasonal events & OS dark mode'}
                    </span>
                  </div>
                  <div className={cn(
                    "w-9 h-5 rounded-full transition-colors relative shrink-0",
                    isAutoTheme ? "bg-primary" : "bg-muted-foreground/30"
                  )}>
                    <div className={cn(
                      "absolute top-0.5 w-4 h-4 rounded-full bg-background shadow-md transition-all",
                      isAutoTheme ? "left-[18px]" : "left-0.5"
                    )} />
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Button 
            variant="ghost" 
            size="icon" 
            className={cn(
              "md:hidden min-h-[44px] min-w-[44px] h-11 w-11 rounded-xl transition-all flex items-center justify-center shrink-0",
              (currentTheme === 'bogor' || currentTheme === 'dark' || isLightHeroTop)
                ? "rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-md"
                : currentTheme === 'liquid'
                ? "rounded-full bg-white/80 hover:bg-white text-slate-800 border border-white/90 shadow-sm"
                : currentTheme === 'light'
                ? "rounded-full bg-white/90 hover:bg-white text-[#0f1f38] border border-[#bfdbfe] shadow-xs"
                : "bg-muted/40 hover:bg-muted text-foreground border border-border/50"
            )}
            onClick={() => {
              play('toggle');
              setIsMobileMenuOpen(!isMobileMenuOpen);
            }}
            aria-label={isMobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Backdrop Scrim for Mobile Menu */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300"
          onClick={() => {
            play('click');
            setIsMobileMenuOpen(false);
          }}
          aria-hidden="true"
        />
      )}

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className={cn(
          "md:hidden relative z-50 animate-in slide-in-from-top-2 duration-300 overflow-hidden shadow-2xl pointer-events-auto",
          currentTheme === 'liquid'
            ? "mx-3 sm:mx-auto max-w-md mt-2 rounded-3xl bg-white/95 backdrop-blur-2xl border border-white/90 ring-1 ring-blue-400/30 shadow-2xl text-slate-900"
            : currentTheme === 'bogor'
            ? "mx-3 sm:mx-auto max-w-md mt-2 rounded-sm bg-[#060907]/98 text-[#f2f6f3] backdrop-blur-2xl border border-white/15 shadow-2xl"
            : currentTheme === 'dark'
            ? "mx-3 sm:mx-auto max-w-md mt-2 rounded-3xl bg-[#120d22]/98 text-[#f7f5fc] backdrop-blur-2xl border border-[#5b4891]/50 shadow-2xl"
            : currentTheme === 'light'
            ? "mx-3 sm:mx-auto max-w-md mt-2 rounded-3xl bg-[#f4f9fe]/98 text-[#0f1f38] backdrop-blur-2xl border border-[#93c5fd] shadow-2xl"
            : "mx-3 sm:mx-auto max-w-md mt-2 rounded-3xl bg-card/95 text-card-foreground backdrop-blur-xl border border-border/80 shadow-2xl"
        )}>
          <div className="flex flex-col p-4 sm:p-5 gap-1.5 max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain">
            {navItems.map((item) => {
              const isActive = activeSection === item.href;
              return (
                <Link 
                  key={item.label} 
                  href={item.href}
                  onClick={(e) => { 
                    play('tab'); 
                    handleSmoothScroll(e, item.href); 
                  }}
                  className={cn(
                    "flex items-center justify-between min-h-[46px] px-4 py-2.5 rounded-xl font-bold text-sm tracking-wide transition-all duration-200 select-none",
                    isActive
                      ? currentTheme === 'bogor'
                        ? "bg-[#34d399]/20 text-[#34d399] border border-[#34d399]/30 font-black"
                        : currentTheme === 'light'
                        ? "bg-[#d13252]/12 text-[#d13252] border border-[#d13252]/30 font-black"
                        : "bg-primary/15 text-primary border border-primary/25 font-black"
                      : currentTheme === 'bogor'
                      ? "text-emerald-50/90 hover:text-white hover:bg-white/10"
                      : currentTheme === 'light'
                      ? "text-[#2c4364] hover:text-[#0f5ba8] hover:bg-[#e0f0fe]"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  )}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className={cn(
                      "w-2 h-2 rounded-full",
                      currentTheme === 'bogor' ? "bg-[#34d399] shadow-[0_0_8px_#34d399]" : currentTheme === 'light' ? "bg-[#d13252] shadow-[0_0_8px_rgba(209,50,82,0.55)]" : "bg-primary shadow-[0_0_8px_var(--primary)]"
                    )} />
                  )}
                </Link>
              );
            })}

            {/* Quick Actions Bar */}
            <div className={cn(
              "flex items-center justify-between gap-2 pt-3 mt-2 border-t flex-wrap",
              currentTheme === 'bogor' ? "border-[#34d399]/20" : "border-border/40"
            )}>
              <div className="flex items-center gap-2">
                {/* Language Toggle */}
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => { 
                    play('click'); 
                    const nextLang = language === 'id' ? 'en' : 'id';
                    setLanguage(nextLang); 
                    notifyDynamicIsland({
                      title: nextLang === 'id' ? "Bahasa Indonesia" : "English Selected",
                      subtitle: nextLang === 'id' ? "Bahasa antarmuka diperbarui" : "Interface language updated",
                      icon: "globe",
                    });
                  }} 
                  className={cn(
                    "rounded-xl min-h-[44px] min-w-[44px] h-11 w-11 transition-all flex items-center justify-center",
                    currentTheme === 'bogor' ? "bg-white/10 text-white hover:bg-white/20 border border-white/20" : "bg-muted/50 hover:bg-muted text-foreground border border-border/40"
                  )} 
                  aria-label="Ganti Bahasa"
                  title="Ganti Bahasa"
                >
                  <Globe className="h-5 w-5" />
                </Button>

                {/* Sound FX Toggle */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    toggleSound();
                    if (!soundEnabled) {
                      setTimeout(() => play('success'), 50);
                    }
                    notifyDynamicIsland({
                      title: !soundEnabled ? "Audio FX: Aktif" : "Audio FX: Mode Hening",
                      subtitle: !soundEnabled ? "Efek audio interaktif dinyalakan" : "Efek audio interaktif dimatikan",
                      icon: !soundEnabled ? "sound-on" : "sound-off",
                    });
                  }}
                  className={cn(
                    "rounded-xl min-h-[44px] min-w-[44px] h-11 w-11 transition-all flex items-center justify-center",
                    currentTheme === 'bogor' ? "bg-white/10 text-white hover:bg-white/20 border border-white/20" : "bg-muted/50 hover:bg-muted text-foreground border border-border/40"
                  )}
                  aria-label={soundEnabled ? 'Matikan Suara UI' : 'Nyalakan Suara UI'}
                  title={soundEnabled ? 'Matikan Suara UI' : 'Nyalakan Suara UI'}
                >
                  {soundEnabled ? (
                    <Volume2 className={cn("h-5 w-5", currentTheme === 'bogor' ? "text-[#34d399]" : "text-primary")} />
                  ) : (
                    <VolumeX className="h-5 w-5 opacity-60 text-muted-foreground" />
                  )}
                </Button>

                {/* Terminal CLI Trigger (Disabled on Bogor theme) */}
                {currentTheme !== 'bogor' && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      play('tab');
                      setIsMobileMenuOpen(false);
                      window.dispatchEvent(new CustomEvent('open-dev-terminal'));
                    }}
                    className="rounded-xl min-h-[44px] min-w-[44px] h-11 w-11 bg-muted/50 hover:bg-muted text-emerald-500 border border-border/40 flex items-center justify-center"
                    aria-label="Buka Developer Terminal"
                    title="Developer Terminal"
                  >
                    <Terminal className="h-5 w-5" />
                  </Button>
                )}
              </div>

              {/* Theme Selector Dropdown in Mobile Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className={cn(
                      "rounded-xl min-h-[44px] h-11 px-3 gap-2 text-xs font-bold transition-all border flex items-center",
                      currentTheme === 'bogor' 
                        ? "bg-white/10 text-white hover:bg-white/20 border-white/20" 
                        : "bg-muted/50 hover:bg-muted text-foreground border-border/40"
                    )} 
                    aria-label="Pilih Tema"
                  >
                    <Palette className={cn("h-4 w-4", currentTheme === 'bogor' ? "text-[#34d399]" : "text-primary")} />
                    <span className="max-w-[100px] truncate">
                      {THEME_CONFIGS[currentTheme]?.name[language] || currentTheme}
                    </span>
                    <ChevronDown className="h-3 w-3 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="end" 
                  className={cn(
                    "w-72 sm:w-80 max-h-[75vh] overflow-y-auto p-3.5 rounded-3xl border shadow-2xl space-y-2.5 no-scrollbar z-[70]",
                    currentTheme === 'liquid'
                      ? "bg-white/95 backdrop-blur-2xl border-white/90 shadow-2xl text-slate-900"
                      : currentTheme === 'bogor'
                      ? "bg-[#060907]/98 text-[#f2f6f3] backdrop-blur-2xl border border-white/15 shadow-2xl"
                      : "border-border/80 bg-card/95 backdrop-blur-xl text-card-foreground"
                  )}
                >
                  <p className={cn(
                    "text-xs font-bold uppercase tracking-wider px-2",
                    currentTheme === 'liquid' ? "text-slate-500" : currentTheme === 'bogor' ? "text-emerald-300" : "text-muted-foreground"
                  )}>
                    {language === 'id' ? 'Pilih Tema' : 'Select Theme'}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {themes.map((tName) => {
                      const cfg = THEME_CONFIGS[tName];
                      const isCurrent = currentTheme === tName;
                      return (
                        <DropdownMenuItem 
                          key={tName} 
                          onSelect={() => {
                            handleThemeSelect(tName);
                            setIsMobileMenuOpen(false);
                          }}
                          className={cn(
                            "rounded-2xl p-2.5 cursor-pointer transition-all border flex flex-col items-start gap-1.5",
                            isCurrent 
                              ? currentTheme === 'liquid'
                                ? "bg-blue-50/90 border-blue-200/90 text-blue-600 font-bold shadow-xs"
                                : currentTheme === 'bogor'
                                ? "bg-[#34d399]/20 border-[#34d399]/40 text-[#34d399] font-bold shadow-sm"
                                : "bg-primary/15 border-primary/40 text-primary font-bold shadow-sm"
                              : currentTheme === 'liquid'
                                ? "hover:bg-slate-100/70 border-transparent text-slate-800"
                                : currentTheme === 'bogor'
                                ? "hover:bg-white/10 border-transparent text-emerald-100"
                                : "hover:bg-muted/60 border-transparent text-foreground"
                          )}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className={cn(
                              "flex items-center gap-1 px-1.5 py-0.5 rounded-full border shrink-0",
                              currentTheme === 'liquid' ? "bg-slate-100/80 border-slate-200/80" : currentTheme === 'bogor' ? "bg-black/40 border-white/10" : "bg-background/80 border-border/60"
                            )}>
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.bg }} />
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.primary }} />
                              <span className="w-2 h-2 rounded-full ring-1 ring-black/15 shadow-xs" style={{ backgroundColor: cfg.colors.accent }} />
                            </div>
                            {cfg.emoji ? <span className="text-xs">{cfg.emoji}</span> : (isCurrent && <Check className="h-3.5 w-3.5 text-primary" />)}
                          </div>
                          <span className="text-xs font-bold leading-tight truncate">{cfg.name[language]}</span>
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      )}
      {/* Scroll Progress Hairline Indicator */}
      <div 
        ref={scrollProgressBarRef}
        className={cn(
          "absolute bottom-0 left-0 right-0 h-[2px] origin-left will-change-transform opacity-85 pointer-events-none",
          currentTheme === 'bogor' ? "bg-[#34d399]" : currentTheme === 'dark' ? "bg-amber-400" : currentTheme === 'light' ? "bg-[#d13252]" : "bg-primary"
        )} 
        style={{ transform: 'scaleX(0)' }} 
      />
    </nav>
  );
};
