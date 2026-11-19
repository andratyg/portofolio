"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { 
  Sparkles, 
  Coffee, 
  Sun, 
  Moon, 
  Snowflake, 
  Flame, 
  ShieldCheck, 
  CheckCircle2, 
  Terminal 
} from 'lucide-react';

export interface ThemeAvailabilityBadgeProps {
  theme?: string;
  language?: 'id' | 'en';
  className?: string;
  compact?: boolean;
}

export const ThemeAvailabilityBadge: React.FC<ThemeAvailabilityBadgeProps> = ({
  theme = 'dark',
  language = 'id',
  className,
  compact = false,
}) => {
  const isId = language === 'id';

  // 1. SWISS MINIMALIS (light) : Architectural Precision Tag
  if (theme === 'light') {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-3 py-1 rounded-full bg-foreground/[0.04] hover:bg-foreground/[0.07] border border-foreground/20 text-foreground font-mono text-[11px] font-medium tracking-wider transition-all select-none shadow-xs",
          className
        )}
      >
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600 dark:bg-emerald-400" />
        </span>
        <span className="font-semibold text-foreground/90">
          {isId
            ? 'TERSEDIA: MAGANG & FREELANCE'
            : 'AVAILABLE: INTERNSHIP & FREELANCE'}
        </span>
        <span className="text-foreground/25 font-light select-none">/</span>
        <span className="text-foreground/60 font-semibold tracking-wider">2026/27</span>
      </div>
    );
  }

  // 2. LIQUID GLASS (liquid) : VisionOS Spatial Frosted Glass Capsule
  if (theme === 'liquid') {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border border-white/80 dark:border-white/20 text-slate-800 dark:text-slate-100 text-xs font-semibold shadow-[0_8px_24px_rgba(0,122,255,0.12),inset_0_1px_1px_rgba(255,255,255,0.9)] hover:scale-105 transition-all duration-300",
          className
        )}
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
        </span>
        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-sky-300 dark:to-blue-400 bg-clip-text text-transparent font-bold">
          {isId ? 'Peluang Magang & Proyek Baru' : 'Internship & Project Ready'}
        </span>
        <span className="text-slate-400 dark:text-slate-500">·</span>
        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-blue-500" />
          {isId ? 'Terbuka' : 'Available'}
        </span>
      </div>
    );
  }

  // 3. ARTISAN MOCHA (catppuccin) : Handcrafted Stitched Notebook Tag
  if (theme === 'catppuccin') {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#f7efe1] dark:bg-[#2e2620] border-2 border-dashed border-[#b58863]/60 text-[#5c4033] dark:text-[#eedcce] font-serif text-xs font-medium shadow-sm transform -rotate-1 hover:rotate-0 transition-transform",
          className
        )}
      >
        <Coffee className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
        <span className="font-bold">
          {isId ? 'Status Meja Kerja:' : 'Desk Status:'}
        </span>
        <span className="italic text-amber-800 dark:text-amber-200">
          {isId ? 'Terbuka untuk Magang & Kolaborasi' : 'Open for Internship & Work'}
        </span>
      </div>
    );
  }

  // 4. SENJA PASIFIK (sunset) : Coastal Beach Sunrise Horizon Pill
  if (theme === 'sunset') {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500/15 via-orange-500/20 to-sky-500/15 dark:from-orange-950/60 dark:via-rose-950/50 dark:to-slate-900/80 border border-orange-400/40 text-orange-900 dark:text-orange-200 text-xs font-bold shadow-[0_4px_16px_rgba(249,115,22,0.15)] hover:scale-105 transition-transform",
          className
        )}
      >
        <Sun className="w-3.5 h-3.5 text-orange-500 animate-spin-slow" />
        <span>
          {isId ? 'Siap Berlayar :' : 'Ready to Sail :'}
        </span>
        <span className="font-semibold text-orange-700 dark:text-orange-300">
          {isId ? 'Terbuka untuk Magang & Proyek Baru' : 'Open for Internship & Projects'}
        </span>
      </div>
    );
  }

  // 5. BERKAS RAHASIA (dossier) : Classified Top Secret Clearance Rubber Stamp
  if (theme === 'dossier') {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-3.5 py-1 bg-red-600/10 border-2 border-red-600/80 text-red-700 dark:text-red-400 font-mono text-[11px] font-black tracking-widest uppercase transform -rotate-1 shadow-xs select-none",
          className
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping inline-block" />
        <span>
          {isId
            ? '[KLASIFIKASI: SIAP PENUGASAN // TERBUKA UNTUK MAGANG]'
            : '[CLEARANCE: DEPLOYMENT READY // OPEN FOR ASSIGNMENT]'}
        </span>
      </div>
    );
  }

  // 6. KEMULIAAN RAMADAN (ramadan) : Moorish Royal Zellij Plaque
  if (theme === 'ramadan') {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2.5 px-4 py-1.5 rounded-2xl bg-gradient-to-r from-emerald-950/90 via-teal-950/90 to-emerald-950/90 border border-amber-400/50 text-amber-300 text-xs font-serif tracking-wide shadow-[0_0_20px_rgba(234,179,8,0.2)]",
          className
        )}
      >
        <span className="text-amber-400 font-bold text-sm">۞</span>
        <span className="font-bold text-amber-200 uppercase tracking-widest text-[11px]">
          {isId ? 'SIAP BERKHIDMAT :' : 'IN SERVICE :'}
        </span>
        <span className="text-yellow-100 font-medium">
          {isId ? 'Terbuka untuk Magang & Kerjasama' : 'Open for Collaboration & Internship'}
        </span>
      </div>
    );
  }

  // 7. SUTRA KEKAISARAN (imlek) : Imperial Silk Cinnabar Lacquer Plaque
  if (theme === 'imlek') {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-gradient-to-r from-red-950/95 via-red-900/95 to-amber-950/95 border-2 border-amber-400/60 text-amber-200 text-xs font-bold tracking-wide shadow-[0_4px_20px_rgba(220,38,38,0.35)]",
          className
        )}
      >
        <span className="w-2 h-2 rounded-full bg-amber-400 inline-block shrink-0" />
        <span className="text-amber-300 tracking-wider">
          {isId ? 'PAVILIUN KARYA :' : 'IMPERIAL COURT :'}
        </span>
        <span className="text-amber-100 font-semibold">
          {isId ? 'Menerima Peluang Magang & Proyek' : 'Open for Internship & Projects'}
        </span>
        <span className="text-[10px] px-1.5 py-0.5 rounded-xs bg-amber-400 text-red-950 font-black">
          吉
        </span>
      </div>
    );
  }

  // 8. PONDOK SALJU (natal) : Nordic Winter Hearth Pine Wood Sign
  if (theme === 'natal') {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-4 py-1.5 rounded-2xl bg-slate-900/90 border border-cyan-400/40 text-cyan-200 text-xs font-semibold shadow-[0_0_20px_rgba(56,189,248,0.25)]",
          className
        )}
      >
        <Snowflake className="w-3.5 h-3.5 text-cyan-300 animate-spin-slow" />
        <span className="text-cyan-100">
          {isId ? 'Pintu Pondok Terbuka :' : 'Hearth is Warm :'}
        </span>
        <span className="text-cyan-300 font-bold">
          {isId ? 'Menyambut Magang & Proyek Hangat' : 'Welcoming Internship & Projects'}
        </span>
        <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
      </div>
    );
  }

  // 10. BOGOR RAIN SANCTUARY (bogor) : Dewy Celadon & Evergreen Plaque
  if (theme === 'bogor') {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#cfded4] text-[#14271e] text-xs shadow-xs",
          className
        )}
      >
        <span className="relative flex h-2 w-2 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1f7a52] opacity-60" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#1f7a52]" />
        </span>
        <span className="font-bold text-[#1f7a52] tracking-wider uppercase text-[11px]">
          {isId ? 'TERSEDIA: MAGANG & PROYEK KOTA HUJAN' : 'AVAILABLE: INTERNSHIP & PROJECTS'}
        </span>
        <span className="text-[#cfded4]">·</span>
        <span className="text-[#5b7165] font-medium text-[11px]">
          2026/27
        </span>
      </div>
    );
  }

  // 9. OBSIDIAN MIDNIGHT (dark / default) : Cyberpunk Telemetry HUD Capsule
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-emerald-500/30 text-xs text-slate-200 shadow-[0_0_20px_rgba(16,185,129,0.15)] backdrop-blur-md",
        className
      )}
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
      </span>
      <span className="text-emerald-400 font-mono font-bold text-xs tracking-wider">
        {isId ? 'STATUS: SIAP REKRUT // MAGANG & PROYEK' : 'TELEMETRY: READY FOR HIRE // INTERNSHIP OPEN'}
      </span>
      <span className="text-slate-600">·</span>
      <span className="text-slate-400 text-[11px] font-mono">
        ACTIVE
      </span>
    </div>
  );
};
