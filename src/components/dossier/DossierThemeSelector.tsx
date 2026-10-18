"use client";

import React from 'react';
import { useTheme, themes, THEME_CONFIGS, Theme } from '@/components/providers/ThemeContext';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Palette, ChevronDown, Check, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DossierThemeSelectorProps {
  compact?: boolean;
}

export const DossierThemeSelector: React.FC<DossierThemeSelectorProps> = ({ compact = false }) => {
  const { theme, setTheme } = useTheme();
  const { language } = useLanguage();
  const { play } = useAudioFX();

  const activeConfig = THEME_CONFIGS[theme] || THEME_CONFIGS.dossier;

  const handleSelect = (tKey: Theme) => {
    play('tab');
    setTheme(tKey, true);
  };

  const renderThemeItem = (tKey: Theme, isGrid: boolean = false) => {
    const cfg = THEME_CONFIGS[tKey];
    const isActive = theme === tKey;

    if (isGrid) {
      return (
        <DropdownMenuItem
          key={tKey}
          onClick={() => handleSelect(tKey)}
          className={cn(
            "rounded-xl p-2.5 cursor-pointer transition-all outline-none border flex flex-col items-start gap-1.5 select-none",
            isActive
              ? "bg-red-950/40 border-red-500/50 text-white font-bold shadow-xs"
              : "bg-neutral-900/60 hover:bg-neutral-800 border-neutral-800/80 text-neutral-300"
          )}
        >
          <div className="flex items-center justify-between w-full">
            {/* 3-Color Swatch Pill */}
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-black/50 border border-white/10 shrink-0">
              <span className="w-2 h-2 rounded-full ring-1 ring-black/40 shadow-xs" style={{ backgroundColor: cfg.colors.bg }} />
              <span className="w-2 h-2 rounded-full ring-1 ring-black/40 shadow-xs" style={{ backgroundColor: cfg.colors.primary }} />
              <span className="w-2 h-2 rounded-full ring-1 ring-black/40 shadow-xs" style={{ backgroundColor: cfg.colors.accent }} />
            </div>
            {isActive && <Check className="w-3.5 h-3.5 text-red-400" />}
          </div>

          <div className="text-left w-full">
            <p className="text-xs font-bold leading-snug flex items-center gap-1.5 text-white">
              <span>{cfg.emoji}</span>
              <span>{cfg.name[language]}</span>
            </p>
            <p className="text-[10px] text-neutral-400 line-clamp-1 mt-0.5 font-sans leading-normal">
              {cfg.description[language]}
            </p>
          </div>
        </DropdownMenuItem>
      );
    }

    return (
      <DropdownMenuItem
        key={tKey}
        onClick={() => handleSelect(tKey)}
        className={cn(
          "rounded-xl p-2.5 cursor-pointer transition-all outline-none border flex items-center justify-between gap-2.5 select-none",
          isActive
            ? "bg-red-950/40 border-red-500/50 text-white font-bold shadow-xs"
            : "bg-neutral-900/60 hover:bg-neutral-800 border-neutral-800/80 text-neutral-300"
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {/* 3-Color Swatch Pill */}
          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-black/50 border border-white/10 shrink-0">
            <span className="w-2 h-2 rounded-full ring-1 ring-black/40 shadow-xs" style={{ backgroundColor: cfg.colors.bg }} />
            <span className="w-2 h-2 rounded-full ring-1 ring-black/40 shadow-xs" style={{ backgroundColor: cfg.colors.primary }} />
            <span className="w-2 h-2 rounded-full ring-1 ring-black/40 shadow-xs" style={{ backgroundColor: cfg.colors.accent }} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold leading-none flex items-center gap-1.5 text-white truncate">
              <span>{cfg.emoji}</span>
              <span>{cfg.name[language]}</span>
            </p>
            <p className="text-[10.5px] text-neutral-400 truncate mt-1 font-sans">
              {cfg.description[language]}
            </p>
          </div>
        </div>

        {isActive && <Check className="w-4 h-4 text-red-400 shrink-0" />}
      </DropdownMenuItem>
    );
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          onClick={() => play('click')}
          className={cn(
            "group flex items-center gap-2 rounded-lg bg-neutral-800/90 hover:bg-neutral-700/90 border border-neutral-700 text-neutral-200 transition-all shadow-xs hover:border-neutral-500 cursor-pointer outline-none select-none",
            compact ? "px-2.5 py-1.5" : "px-3 py-1.5"
          )}
          title={language === 'id' ? 'Ganti Tema Tampilan Portofolio' : 'Change Portfolio Theme Appearance'}
        >
          {/* Palette Icon in Glowing Chip */}
          <div className="w-5 h-5 rounded-md bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
            <Palette className="w-3 h-3" />
          </div>

          {/* Dynamic 2-Dot Palette Swatch Indicator */}
          <span className="flex items-center gap-1 shrink-0">
            <span
              className="w-2.5 h-2.5 rounded-full ring-1 ring-white/20 shadow-xs"
              style={{ backgroundColor: activeConfig.colors.primary }}
            />
            <span
              className="w-2.5 h-2.5 rounded-full ring-1 ring-white/20 shadow-xs"
              style={{ backgroundColor: activeConfig.colors.accent }}
            />
          </span>

          {/* Theme Name & Emoji */}
          <span className="font-mono text-xs font-bold tracking-wide text-white truncate max-w-[110px] sm:max-w-[130px]">
            {activeConfig.name[language] || 'Tema'}
          </span>
          <span className="text-xs hidden sm:inline">{activeConfig.emoji}</span>

          <ChevronDown className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white transition-transform group-data-[state=open]:rotate-180 shrink-0" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80 sm:w-96 max-h-[85vh] overflow-y-auto p-3.5 rounded-2xl bg-[#141518]/98 backdrop-blur-2xl border border-neutral-700/80 shadow-[0_20px_50px_rgba(0,0,0,0.7)] text-neutral-200 z-50 space-y-3 font-sans no-scrollbar"
      >
        {/* Menu Header */}
        <div className="flex items-center justify-between px-2 pt-1 pb-2 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Palette className="w-3 h-3" />
            </div>
            <span className="font-mono text-xs font-black uppercase tracking-wider text-white">
              {language === 'id' ? 'TEMA & TATA LETAK' : 'THEME & ARCHIVES'}
            </span>
          </div>
          <span className="font-mono text-[10px] text-neutral-400 uppercase px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 font-bold">
            9 ARKETIPE
          </span>
        </div>

        {/* Section 1: Standard Collection */}
        <div>
          <p className="font-mono text-[10px] font-bold text-neutral-400 uppercase tracking-widest px-2 mb-1.5 flex items-center gap-1.5">
            <span className="text-amber-400">★</span>
            <span>{language === 'id' ? 'Koleksi Standar' : 'Standard Collection'}</span>
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(['light', 'dark'] as Theme[]).map((tKey) => renderThemeItem(tKey, true))}
          </div>
        </div>

        {/* Section 2: Modern Aesthetics */}
        <div>
          <p className="font-mono text-[10px] font-bold text-neutral-400 uppercase tracking-widest px-2 mb-1.5 flex items-center gap-1.5">
            <span className="text-blue-400">💎</span>
            <span>{language === 'id' ? 'Estetika Modern' : 'Modern Aesthetics'}</span>
          </p>
          <div className="space-y-1.5">
            {(['liquid', 'catppuccin', 'sunset', 'dossier'] as Theme[]).map((tKey) => renderThemeItem(tKey, false))}
          </div>
        </div>

        {/* Section 3: Seasonal Editions */}
        <div>
          <p className="font-mono text-[10px] font-bold text-neutral-400 uppercase tracking-widest px-2 mb-1.5 flex items-center gap-1.5">
            <span className="text-emerald-400">✨</span>
            <span>{language === 'id' ? 'Edisi Musiman & Hari Raya' : 'Seasonal Editions'}</span>
          </p>
          <div className="space-y-1.5">
            {(['ramadan', 'imlek', 'natal'] as Theme[]).map((tKey) => renderThemeItem(tKey, false))}
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
