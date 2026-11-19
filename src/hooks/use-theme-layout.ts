"use client";

import { useMemo, useState, useEffect } from 'react';
import { useTheme, Theme } from '@/components/providers/ThemeContext';
import { LayoutFamily, ThemeLayoutCapabilities } from '@/types/theme-layout';

const THEME_TO_LAYOUT_MAP: Record<Theme, LayoutFamily> = {
  dark: 'terminal',
  light: 'editorial',
  liquid: 'spatial',
  catppuccin: 'journal',
  sunset: 'coastal',
  ramadan: 'palace',
  imlek: 'scroll',
  natal: 'cabin',
  dossier: 'dossier',
  bogor: 'bogor',
};

const THEME_CAPABILITIES_MAP: Record<LayoutFamily, ThemeLayoutCapabilities> = {
  terminal: {
    layoutFamily: 'terminal',
    cardRadius: 'rounded-lg border border-primary/30',
    badgeRadius: 'rounded font-mono text-[11px] uppercase tracking-wider',
    buttonRadius: 'rounded font-mono tracking-tight',
    borderStyle: 'border border-primary/30 bg-black/50',
    glassClass: 'backdrop-blur-md bg-black/60 border border-primary/25 shadow-[0_0_25px_rgba(0,255,170,0.06)]',
    elevationShadow: 'shadow-[0_4px_24px_rgba(0,0,0,0.5),0_0_15px_rgba(0,255,170,0.08)]',
    fontDisplay: 'font-mono tracking-tight',
    fontMono: 'font-mono',
    accentGlow: 'shadow-[0_0_15px_rgba(0,255,170,0.25)]',
    decorativePattern: 'terminal-grid',
  },
  editorial: {
    layoutFamily: 'editorial',
    cardRadius: 'rounded-none border border-black/15 dark:border-white/15',
    badgeRadius: 'rounded-none text-[10px] font-bold uppercase tracking-widest',
    buttonRadius: 'rounded-none uppercase tracking-widest text-xs font-bold',
    borderStyle: 'border-t border-b border-black/15',
    glassClass: 'bg-white/90 backdrop-blur-md border border-black/10 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.06)]',
    elevationShadow: 'shadow-[0_12px_32px_rgba(0,0,0,0.05)]',
    fontDisplay: 'font-heading tracking-tight font-black',
    fontMono: 'font-mono text-xs',
    accentGlow: 'none',
    decorativePattern: 'swiss-editorial-lines',
  },
  spatial: {
    layoutFamily: 'spatial',
    cardRadius: 'rounded-[2rem] border border-white/70 shadow-[0_8px_32px_rgba(0,122,255,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)]',
    badgeRadius: 'rounded-full px-3 py-1 font-semibold text-xs',
    buttonRadius: 'rounded-full px-5 py-2.5 font-bold',
    borderStyle: 'border border-white/60',
    glassClass: 'liquid-glass-card backdrop-blur-2xl bg-white/60 text-slate-800 shadow-[0_20px_50px_rgba(0,122,255,0.12),inset_0_1px_1.5px_rgba(255,255,255,0.9)]',
    elevationShadow: 'shadow-[0_24px_60px_-10px_rgba(0,122,255,0.16)]',
    fontDisplay: 'font-sans font-black tracking-tight',
    fontMono: 'font-mono text-xs font-semibold',
    accentGlow: 'shadow-[0_0_24px_rgba(0,122,255,0.35)]',
    decorativePattern: 'spatial-caustics',
  },
  journal: {
    layoutFamily: 'journal',
    cardRadius: 'rounded-2xl border border-amber-900/15 shadow-[0_4px_16px_rgba(90,60,40,0.06)]',
    badgeRadius: 'rounded-md px-2.5 py-0.5 font-serif italic text-xs',
    buttonRadius: 'rounded-xl font-medium tracking-wide',
    borderStyle: 'border border-amber-900/20 bg-amber-50/40',
    glassClass: 'backdrop-blur-md bg-stone-900/40 border border-amber-500/20 shadow-[0_8px_30px_rgba(30,20,10,0.3)]',
    elevationShadow: 'shadow-[0_10px_25px_rgba(60,40,20,0.15)]',
    fontDisplay: 'font-serif font-bold tracking-normal',
    fontMono: 'font-mono text-xs',
    accentGlow: 'shadow-[0_0_20px_rgba(245,169,127,0.2)]',
    decorativePattern: 'craft-paper-grain',
  },
  coastal: {
    layoutFamily: 'coastal',
    cardRadius: 'rounded-3xl border border-orange-500/20 shadow-[0_10px_30px_rgba(249,115,22,0.1)]',
    badgeRadius: 'rounded-full px-3 py-1 font-bold text-xs',
    buttonRadius: 'rounded-2xl font-bold tracking-tight',
    borderStyle: 'border border-orange-400/25 bg-gradient-to-br from-orange-500/5 to-rose-500/10',
    glassClass: 'backdrop-blur-xl bg-slate-900/60 border border-orange-400/20 shadow-[0_12px_40px_rgba(249,115,22,0.12)]',
    elevationShadow: 'shadow-[0_15px_35px_rgba(249,115,22,0.18)]',
    fontDisplay: 'font-heading font-black tracking-tight',
    fontMono: 'font-mono text-xs',
    accentGlow: 'shadow-[0_0_25px_rgba(251,146,60,0.35)]',
    decorativePattern: 'ocean-wave-curves',
  },
  palace: {
    layoutFamily: 'palace',
    cardRadius: 'rounded-2xl border-2 border-emerald-500/25 shadow-[0_8px_30px_rgba(16,185,129,0.12)]',
    badgeRadius: 'rounded-lg px-2.5 py-1 font-semibold text-xs border border-amber-400/40',
    buttonRadius: 'rounded-xl font-bold tracking-wide',
    borderStyle: 'border border-emerald-500/30 bg-emerald-950/20',
    glassClass: 'backdrop-blur-xl bg-emerald-950/60 border border-amber-400/30 shadow-[0_15px_40px_rgba(6,78,59,0.3)]',
    elevationShadow: 'shadow-[0_12px_36px_rgba(5,150,105,0.2)]',
    fontDisplay: 'font-heading font-bold tracking-tight',
    fontMono: 'font-mono text-xs',
    accentGlow: 'shadow-[0_0_25px_rgba(234,179,8,0.35)]',
    decorativePattern: 'arabesque-star-geometry',
  },
  scroll: {
    layoutFamily: 'scroll',
    cardRadius: 'rounded-2xl border-2 border-red-500/30 shadow-[0_8px_30px_rgba(220,38,38,0.15)]',
    badgeRadius: 'rounded-md px-2.5 py-0.5 font-bold text-xs border border-yellow-400/50',
    buttonRadius: 'rounded-xl font-bold tracking-wider uppercase',
    borderStyle: 'border border-red-600/30 bg-red-950/20',
    glassClass: 'backdrop-blur-xl bg-red-950/60 border border-yellow-400/30 shadow-[0_15px_45px_rgba(153,27,27,0.35)]',
    elevationShadow: 'shadow-[0_15px_40px_rgba(220,38,38,0.22)]',
    fontDisplay: 'font-heading font-black tracking-normal',
    fontMono: 'font-mono text-xs font-bold',
    accentGlow: 'shadow-[0_0_25px_rgba(250,204,21,0.4)]',
    decorativePattern: 'auspicious-cloud-scroll',
  },
  cabin: {
    layoutFamily: 'cabin',
    cardRadius: 'rounded-2xl border border-emerald-600/30 shadow-[0_8px_30px_rgba(16,185,129,0.1)]',
    badgeRadius: 'rounded-full px-3 py-0.5 font-semibold text-xs border border-red-400/40',
    buttonRadius: 'rounded-xl font-bold tracking-tight',
    borderStyle: 'border border-emerald-600/25 bg-emerald-950/20',
    glassClass: 'backdrop-blur-xl bg-slate-900/65 border border-emerald-400/25 shadow-[0_15px_40px_rgba(16,185,129,0.15)]',
    elevationShadow: 'shadow-[0_12px_35px_rgba(225,29,72,0.15)]',
    fontDisplay: 'font-heading font-black tracking-tight',
    fontMono: 'font-mono text-xs',
    accentGlow: 'shadow-[0_0_25px_rgba(244,63,94,0.35)]',
    decorativePattern: 'winter-pine-frost',
  },
  dossier: {
    layoutFamily: 'dossier',
    cardRadius: 'rounded-xs border-2 border-stone-800/25 shadow-[0_4px_16px_rgba(78,53,36,0.12)]',
    badgeRadius: 'rounded-none px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider border border-red-700/60 text-red-800 bg-red-100/60',
    buttonRadius: 'rounded-xs font-mono uppercase tracking-wider text-xs font-black border-2 border-stone-800',
    borderStyle: 'border-2 border-stone-800/25 bg-[#faf6ee]',
    glassClass: 'bg-[#fcfaf4]/95 backdrop-blur-xs border border-amber-950/20 shadow-[0_8px_24px_rgba(60,40,20,0.12)]',
    elevationShadow: 'shadow-[0_12px_32px_rgba(78,53,36,0.18)]',
    fontDisplay: 'font-mono uppercase font-black tracking-tight',
    fontMono: 'font-mono text-xs',
    accentGlow: 'shadow-[0_0_15px_rgba(185,28,28,0.25)]',
    decorativePattern: 'manila-cardboard-grid',
  },
  bogor: {
    layoutFamily: 'bogor',
    cardRadius: 'rounded-2xl border border-[#cfded4] bg-white',
    badgeRadius: 'rounded-full px-3 py-1 font-semibold text-xs tracking-wider uppercase',
    buttonRadius: 'rounded-xl px-5 py-2.5 font-bold',
    borderStyle: 'border border-[#cfded4]',
    glassClass: 'bg-[#f0f4f1]/95 backdrop-blur-md border border-[#cfded4] shadow-md',
    elevationShadow: 'shadow-[0_16px_36px_rgba(20,39,30,0.06)]',
    fontDisplay: 'font-fraunces tracking-tight',
    fontMono: 'font-mono text-xs',
    accentGlow: 'shadow-[0_0_20px_rgba(31,122,82,0.2)]',
    decorativePattern: 'bogor-mist',
  },
};

export const useThemeLayout = () => {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme: Theme = mounted ? theme : 'light';
  const layoutFamily: LayoutFamily = useMemo(
    () => THEME_TO_LAYOUT_MAP[currentTheme] || 'editorial',
    [currentTheme]
  );

  const capabilities = useMemo(
    () => THEME_CAPABILITIES_MAP[layoutFamily],
    [layoutFamily]
  );

  return {
    theme,
    currentTheme,
    layoutFamily,
    capabilities,
    mounted,
  };
};
