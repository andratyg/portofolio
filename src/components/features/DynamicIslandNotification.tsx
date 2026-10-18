"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Volume2, VolumeX, Palette, Globe, Copy, Check, Terminal, 
  Download, Sparkles, X, CheckCircle2, RotateCcw, Sliders, ArrowRight
} from 'lucide-react';
import { THEME_CONFIGS, Theme, ThemeConfig, useTheme } from '@/components/providers/ThemeContext';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { cn } from '@/lib/utils';

export interface DynamicIslandData {
  title: string;
  subtitle?: string;
  icon?: 'sound-on' | 'sound-off' | 'theme' | 'globe' | 'clipboard' | 'terminal' | 'download' | 'sparkles' | 'check';
  emoji?: string;
  duration?: number;
  themeId?: Theme;
  themeCategory?: string;
  colors?: { bg: string; primary: string; accent: string };
  badge?: string;
}

let lastNotifySig = '';
let lastNotifyTime = 0;

/**
 * Global helper to trigger Dynamic Island notifications from anywhere in the app
 * Throttles duplicate dispatches within 90ms
 */
export function notifyDynamicIsland(data: DynamicIslandData) {
  if (typeof window !== 'undefined') {
    const sig = `${data.title}_${data.subtitle || ''}_${data.themeId || ''}_${data.icon || ''}`;
    const now = performance.now();
    if (sig === lastNotifySig && now - lastNotifyTime < 90) {
      return;
    }
    lastNotifySig = sig;
    lastNotifyTime = now;
    window.dispatchEvent(new CustomEvent('dynamic-island-notify', { detail: data }));
  }
}

/**
 * Synthesizes a soft, velvety VisionOS dual-harmonic spatial chime
 * Reuses a single shared AudioContext and defers to rAF to guarantee 0 dropped frames
 */
let sharedAudioContext: AudioContext | null = null;
let lastChimeTime = 0;

function playSpatialChime() {
  const nowMs = performance.now();
  if (nowMs - lastChimeTime < 220) return;
  lastChimeTime = nowMs;

  requestAnimationFrame(() => {
    try {
      if (typeof window === 'undefined') return;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedAudioContext) {
        sharedAudioContext = new AudioCtx();
      }
      if (sharedAudioContext.state === 'suspended') {
        sharedAudioContext.resume().catch(() => {});
      }

      const ctx = sharedAudioContext;
      const now = ctx.currentTime;
      // Harmonic chime: E6 (1318.5 Hz) gliding gently to B6 (1975.5 Hz)
      const osc = ctx.createOscillator();
      const oscHarmonic = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1318.5, now);
      osc.frequency.exponentialRampToValueAtTime(1975.5, now + 0.08);

      oscHarmonic.type = 'sine';
      oscHarmonic.frequency.setValueAtTime(2637, now);
      oscHarmonic.frequency.exponentialRampToValueAtTime(3951, now + 0.08);

      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.connect(gain);
      oscHarmonic.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      oscHarmonic.start(now);
      osc.stop(now + 0.16);
      oscHarmonic.stop(now + 0.16);
    } catch {
      // Silently continue if audio context is blocked
    }
  });
}

export function DynamicIslandNotification() {
  const { language } = useLanguage();
  const { play, soundEnabled } = useAudioFX();
  const { theme: currentAppTheme, setTheme } = useTheme();

  const [notification, setNotification] = useState<DynamicIslandData | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [previousTheme, setPreviousTheme] = useState<Theme | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevThemeTrackerRef = useRef<Theme>(currentAppTheme);

  const durationMs = notification?.duration || 3800;

  const dismiss = useCallback(() => {
    play('click');
    setNotification(null);
    setIsHovered(false);
    setCopiedHex(null);
  }, [play]);

  // Handle Undo Theme Revert
  const handleUndoTheme = useCallback(() => {
    if (!previousTheme) return;
    play('toggle');
    const target = previousTheme;
    const cfg = THEME_CONFIGS[target];
    setTheme(target, true);
    setPreviousTheme(null);
    setNotification({
      title: cfg?.name[language] || target,
      subtitle: language === 'id' ? 'Tema berhasil dikembalikan' : 'Theme successfully reverted',
      icon: 'theme',
      emoji: cfg?.emoji,
      themeId: target,
      colors: cfg?.colors,
      duration: 3200,
      badge: language === 'id' ? 'Dipulihkan' : 'Reverted',
    });
  }, [previousTheme, play, language, setTheme]);

  // Copy hex to clipboard on swatch click
  const handleCopyHex = (e: React.MouseEvent, hex: string, label: string) => {
    e.stopPropagation();
    try {
      navigator.clipboard.writeText(hex);
      setCopiedHex(`${label}: ${hex}`);
      play('click');
      setTimeout(() => setCopiedHex(null), 1800);
    } catch {
      // Ignore clipboard write errors
    }
  };

  useEffect(() => {
    const handleNotify = (e: Event) => {
      const customEvent = e as CustomEvent<DynamicIslandData>;
      if (!customEvent.detail) return;

      const data = customEvent.detail;

      // Track previous theme for the Undo button if this is a theme notification
      if (data.themeId && data.themeId !== prevThemeTrackerRef.current) {
        setPreviousTheme(prevThemeTrackerRef.current);
        prevThemeTrackerRef.current = data.themeId;
      }

      if (timerRef.current) clearTimeout(timerRef.current);
      setNotification(data);
      setIsHovered(false);
      setCopiedHex(null);

      // Play soft spatial sound feedback
      if (soundEnabled) {
        try {
          playSpatialChime();
        } catch {
          // Fallback
          play('modal');
        }
      }

      const dur = data.duration || 3800;
      timerRef.current = setTimeout(() => {
        setNotification(null);
      }, dur);
    };

    window.addEventListener('dynamic-island-notify', handleNotify);
    return () => {
      window.removeEventListener('dynamic-island-notify', handleNotify);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [play, soundEnabled]);

  // Keep tracker in sync with application theme
  useEffect(() => {
    if (!notification?.themeId) {
      prevThemeTrackerRef.current = currentAppTheme;
    }
  }, [currentAppTheme, notification?.themeId]);

  // Handle pause on hover
  useEffect(() => {
    if (isHovered && timerRef.current) {
      clearTimeout(timerRef.current);
    } else if (!isHovered && notification) {
      // Resume timer after unhover
      timerRef.current = setTimeout(() => {
        setNotification(null);
      }, 2400);
    }
  }, [isHovered, notification]);

  // Smart Theme Resolver: Detect theme metadata even from legacy triggers
  const themeDetails = useMemo<ThemeConfig | null>(() => {
    if (!notification) return null;

    if (notification.themeId && THEME_CONFIGS[notification.themeId]) {
      return THEME_CONFIGS[notification.themeId];
    }

    if (notification.emoji) {
      const match = Object.values(THEME_CONFIGS).find(c => c.emoji === notification.emoji);
      if (match) return match;
    }

    const titleLower = notification.title.toLowerCase();
    const match = Object.values(THEME_CONFIGS).find(c => 
      titleLower.includes(c.name.id.toLowerCase()) || 
      titleLower.includes(c.name.en.toLowerCase()) ||
      titleLower.includes(c.id.toLowerCase())
    );
    if (match) return match;

    return null;
  }, [notification]);

  const isThemeNotification = Boolean(themeDetails || notification?.icon === 'theme');

  // Palette colors with safe fallbacks
  const primaryColor = notification?.colors?.primary || themeDetails?.colors?.primary || '#38bdf8';
  const accentColor = notification?.colors?.accent || themeDetails?.colors?.accent || '#818cf8';
  const bgColor = notification?.colors?.bg || themeDetails?.colors?.bg || '#0b0f19';

  // Clean title without redundant prefixes
  const cleanTitle = useMemo(() => {
    if (!notification) return '';
    return notification.title.replace(/^(Tema|Theme):\s*/i, '');
  }, [notification]);

  // Clean category badge
  const categoryBadge = useMemo(() => {
    if (!isThemeNotification) {
      return notification?.badge || null;
    }
    if (notification?.themeCategory) return notification.themeCategory;
    if (themeDetails?.category === 'seasonal') {
      return language === 'id' ? 'Koleksi Musiman' : 'Seasonal Edition';
    }
    if (themeDetails?.category === 'standard') {
      return language === 'id' ? 'Koleksi Standar' : 'Standard Edition';
    }
    return language === 'id' ? 'Edisi Desain' : 'Design Edition';
  }, [isThemeNotification, notification, themeDetails, language]);

  // Icon renderer
  const renderIcon = (iconName?: string, emoji?: string) => {
    if (emoji) {
      return (
        <motion.span 
          initial={{ scale: 0.5, rotate: -15, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 18 }}
          className="text-2xl sm:text-3xl select-none leading-none drop-shadow-md filter brightness-105"
        >
          {emoji}
        </motion.span>
      );
    }
    switch (iconName) {
      case 'sound-on':
        return <Volume2 className="h-5 w-5 text-emerald-400 drop-shadow" />;
      case 'sound-off':
        return <VolumeX className="h-5 w-5 text-amber-400 drop-shadow" />;
      case 'theme':
        return <Palette className="h-5 w-5 text-sky-400 drop-shadow" />;
      case 'globe':
        return <Globe className="h-5 w-5 text-cyan-400 drop-shadow" />;
      case 'clipboard':
        return <Copy className="h-5 w-5 text-indigo-400 drop-shadow" />;
      case 'terminal':
        return <Terminal className="h-5 w-5 text-emerald-400 drop-shadow" />;
      case 'download':
        return <Download className="h-5 w-5 text-sky-400 drop-shadow" />;
      case 'check':
        return <Check className="h-5 w-5 text-emerald-400 drop-shadow" />;
      case 'sparkles':
      default:
        return <Sparkles className="h-5 w-5 text-amber-400 drop-shadow" />;
    }
  };

  return (
    <aside
      className="fixed top-2 sm:top-3.5 md:top-4 left-1/2 -translate-x-1/2 z-[100] pointer-events-none select-none w-fit max-w-[96vw] px-2 sm:px-0"
      aria-live="polite"
    >
      <AnimatePresence>
        {notification && (
          <motion.div
            key="dynamic-island-pill"
            initial={{ scale: 0.92, y: -20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: -16, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 28,
              mass: 0.58,
            }}
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            style={{
              willChange: 'transform, opacity',
              transform: 'translateZ(0)',
            }}
            className="pointer-events-auto"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <div
              role="status"
              className={cn(
                "group relative overflow-hidden flex items-center gap-2.5 sm:gap-4 px-3 sm:px-5 py-2 sm:py-3",
                "rounded-full cursor-pointer transition-[border-color,box-shadow] duration-150",
                "backdrop-blur-xl text-white border border-white/25 hover:border-white/40",
                "w-auto max-w-[95vw] sm:max-w-xl md:max-w-2xl shadow-2xl"
              )}
              style={{
                background: 'radial-gradient(130% 120% at 50% -20%, rgba(14, 20, 36, 0.99) 0%, rgba(5, 8, 16, 0.98) 100%)',
                boxShadow: `0 20px 48px -8px rgba(0,0,0,0.92), 0 0 38px -4px ${primaryColor}40, 0 0 16px -2px ${accentColor}30, inset 0 1.5px 1.5px rgba(255,255,255,0.4), inset 0 -1.5px 1.5px rgba(0,0,0,0.6)`
              }}
              onClick={() => dismiss()}
            >
              {/* Dynamic Glass Refraction Sheen Wipe Beam */}
              <motion.div
                initial={{ x: '-120%', opacity: 0.8 }}
                animate={{ x: '300%', opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                style={{ willChange: 'transform' }}
                className="absolute inset-y-0 w-44 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-12 pointer-events-none"
              />

              {/* Glowing Specular Top Rim Highlight */}
              <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/60 to-transparent pointer-events-none" />

              {/* Ambient Radial Backlight Glow Bloom */}
              <div 
                className="absolute -top-10 left-1/3 w-48 h-24 rounded-full blur-2xl opacity-30 pointer-events-none"
                style={{ backgroundColor: primaryColor }}
              />

              {/* Left Squircle Orb Container */}
              <motion.div 
                whileHover={{ scale: 1.08, rotate: 4 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                className="relative flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-xl sm:rounded-2xl shrink-0 overflow-hidden border border-white/25 shadow-inner"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${primaryColor}45, ${bgColor}95)`,
                  boxShadow: `inset 0 1.5px 1.5px rgba(255,255,255,0.4), 0 4px 14px rgba(0,0,0,0.4)`
                }}
              >
                {/* Ambient breathing halo inside icon orb */}
                <span 
                  className="absolute inset-0 opacity-45 blur-xs pointer-events-none"
                  style={{ backgroundColor: primaryColor }}
                />
                {renderIcon(notification.icon, notification.emoji)}
              </motion.div>

              {/* Center Message Content */}
              <div className="flex flex-col min-w-0 flex-1 text-left">
                {/* Top Meta Line: Status Beacon + Dynamic Waveform + Category Tag */}
                <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="relative flex h-2 w-2">
                      <span 
                        className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                        style={{ backgroundColor: isThemeNotification ? primaryColor : '#10b981' }}
                      />
                      <span 
                        className="relative inline-flex rounded-full h-2 w-2"
                        style={{ backgroundColor: isThemeNotification ? primaryColor : '#10b981' }}
                      />
                    </span>

                    {/* Dynamic Equalizer / Activity Wave Bars (Zero layout-reflow via GPU scaleY) */}
                    <div className="flex items-end gap-[2px] h-3 px-0.5">
                      <motion.span 
                        animate={{ scaleY: [0.35, 1, 0.35] }}
                        transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
                        className="w-[2px] h-2.5 rounded-full"
                        style={{ 
                          originY: 1,
                          willChange: 'transform',
                          backgroundColor: isThemeNotification ? primaryColor : '#10b981' 
                        }}
                      />
                      <motion.span 
                        animate={{ scaleY: [1, 0.35, 1] }}
                        transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut', delay: 0.2 }}
                        className="w-[2px] h-2.5 rounded-full"
                        style={{ 
                          originY: 1,
                          willChange: 'transform',
                          backgroundColor: isThemeNotification ? accentColor : '#34d399' 
                        }}
                      />
                      <motion.span 
                        animate={{ scaleY: [0.45, 1, 0.45] }}
                        transition={{ repeat: Infinity, duration: 1.3, ease: 'easeInOut', delay: 0.1 }}
                        className="w-[2px] h-2.5 rounded-full"
                        style={{ 
                          originY: 1,
                          willChange: 'transform',
                          backgroundColor: isThemeNotification ? primaryColor : '#10b981' 
                        }}
                      />
                    </div>

                    <span className="text-[9.5px] sm:text-[11px] font-black uppercase tracking-wider text-slate-200">
                      {isThemeNotification 
                        ? (language === 'id' ? 'Tema Diterapkan' : 'Theme Activated')
                        : (notification.badge || (language === 'id' ? 'Sistem' : 'System'))
                      }
                    </span>
                  </div>

                  {categoryBadge && (
                    <span className="hidden sm:inline text-[10px] sm:text-[11px] font-medium text-slate-400 truncate">
                      • {categoryBadge}
                    </span>
                  )}

                  {/* 3-Color 3D Gemstone Swatches with Click-to-Copy */}
                  {isThemeNotification && (
                    <div 
                      className="hidden min-[360px]:flex items-center gap-1 sm:gap-1.5 ml-auto px-1.5 sm:px-2 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-2xs shrink-0"
                      title={language === 'id' ? 'Klik bulatan warna untuk salin kode HEX' : 'Click color gem to copy HEX code'}
                    >
                      {/* Background gem */}
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.35 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => handleCopyHex(e, bgColor, 'Bg')}
                        className="w-3 h-3 rounded-full ring-1 ring-white/20 shadow-xs relative overflow-hidden shrink-0 cursor-pointer"
                        style={{
                          backgroundColor: bgColor,
                          boxShadow: `0 0 6px ${bgColor}80`
                        }}
                      >
                        <span className="absolute top-0.5 left-0.5 w-1 h-0.5 bg-white/80 rounded-full" />
                      </motion.button>

                      {/* Primary gem */}
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.35 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => handleCopyHex(e, primaryColor, 'Primary')}
                        className="w-3 h-3 rounded-full ring-1 ring-white/20 shadow-xs relative overflow-hidden shrink-0 cursor-pointer"
                        style={{
                          backgroundColor: primaryColor,
                          boxShadow: `0 0 8px ${primaryColor}90`
                        }}
                      >
                        <span className="absolute top-0.5 left-0.5 w-1 h-0.5 bg-white/80 rounded-full" />
                      </motion.button>

                      {/* Accent gem */}
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.35 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => handleCopyHex(e, accentColor, 'Accent')}
                        className="w-3 h-3 rounded-full ring-1 ring-white/20 shadow-xs relative overflow-hidden shrink-0 cursor-pointer"
                        style={{
                          backgroundColor: accentColor,
                          boxShadow: `0 0 8px ${accentColor}90`
                        }}
                      >
                        <span className="absolute top-0.5 left-0.5 w-1 h-0.5 bg-white/80 rounded-full" />
                      </motion.button>

                      {/* Copied Hex Floating Badge */}
                      <AnimatePresence>
                        {copiedHex && (
                          <motion.span
                            initial={{ opacity: 0, y: 6, scale: 0.8 }}
                            animate={{ opacity: 1, y: -22, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="absolute -top-1 right-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 shadow-lg pointer-events-none z-20 whitespace-nowrap"
                          >
                            ✓ {copiedHex}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>

                {/* Main Headline (Theme / Action Name) */}
                <h4 className="text-xs sm:text-[15px] font-black text-white tracking-tight leading-snug truncate drop-shadow-sm flex items-center gap-1.5">
                  <span>{cleanTitle}</span>
                  {isHovered && (
                    <span className="text-[10px] font-normal text-slate-400 opacity-80 shrink-0 hidden sm:inline">
                      ({language === 'id' ? 'jeda kursor · klik untuk tutup' : 'paused · click to close'})
                    </span>
                  )}
                </h4>

                {/* Subtitle / Poetic Description */}
                {notification.subtitle && (
                  <p className="text-[11px] sm:text-[12px] text-slate-300/90 font-medium leading-tight truncate mt-0.5">
                    {notification.subtitle}
                  </p>
                )}
              </div>

              {/* Right Side: Quick Action (Undo / Active Status) & Tactile Dismiss */}
              <div className="flex items-center gap-1.5 shrink-0 pl-1">
                {/* Undo Button (if previous theme was different) */}
                {isThemeNotification && previousTheme && previousTheme !== notification.themeId && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUndoTheme();
                    }}
                    className="flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[10.5px] font-bold text-slate-200 hover:text-white transition-all shadow-xs"
                    title={language === 'id' ? 'Kembalikan ke tema sebelumnya' : 'Revert to previous theme'}
                  >
                    <RotateCcw className="w-3 h-3 text-sky-400" />
                    <span className="hidden sm:inline">{language === 'id' ? 'Urungkan' : 'Undo'}</span>
                  </motion.button>
                )}

                {/* Active Indicator Badge */}
                {isThemeNotification && (!previousTheme || previousTheme === notification.themeId) ? (
                  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10.5px] font-mono font-bold text-emerald-400 shadow-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{language === 'id' ? 'Aktif' : 'Active'}</span>
                  </div>
                ) : notification.icon === 'sound-on' ? (
                  <div className="flex items-center gap-0.5 h-3.5 px-1.5">
                    <span className="w-0.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
                    <span className="w-0.5 h-4 bg-emerald-400 rounded-full animate-bounce" />
                    <span className="w-0.5 h-2 bg-emerald-400 rounded-full animate-pulse" />
                  </div>
                ) : null}

                {/* Tactical Dismiss Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismiss();
                  }}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 active:scale-90 flex items-center justify-center text-slate-300 hover:text-white transition-all ml-0.5"
                  title={language === 'id' ? 'Tutup Notifikasi' : 'Dismiss Notification'}
                  aria-label="Dismiss Notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Bottom Glowing Laser Energy Bar with Leading Comet Particle */}
              <div className="absolute bottom-0 inset-x-0 h-[2.5px] overflow-hidden pointer-events-none">
                {/* Ambient laser glow reflection */}
                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: isHovered ? 1 : 0 }}
                  transition={{ duration: isHovered ? 0 : durationMs / 1000, ease: "linear" }}
                  style={{
                    originX: 0,
                    willChange: 'transform',
                    backgroundImage: isHovered 
                      ? 'linear-gradient(to right, #10b981, #06b6d4)'
                      : `linear-gradient(to right, transparent, ${primaryColor}, ${accentColor})`
                  }}
                  className="absolute inset-0 blur-[1px] opacity-80"
                />
                {/* Crisp laser beam line */}
                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: isHovered ? 1 : 0 }}
                  transition={{ duration: isHovered ? 0 : durationMs / 1000, ease: "linear" }}
                  style={{
                    originX: 0,
                    willChange: 'transform',
                    backgroundImage: isHovered
                      ? 'linear-gradient(to right, #10b981, #06b6d4)'
                      : `linear-gradient(to right, transparent, ${primaryColor}, ${accentColor})`
                  }}
                  className="absolute inset-0"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
