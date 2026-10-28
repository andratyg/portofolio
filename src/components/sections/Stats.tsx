"use client"

import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { useTheme } from '../providers/ThemeContext';
import { 
  Briefcase, 
  ShieldCheck, 
  Activity, 
  Terminal, 
  Sparkles, 
  Award, 
  CheckCircle2, 
  Gauge,
  TrendingUp,
  Snowflake,
  Moon,
  type LucideIcon 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { m as motion, useInView, useSpring, useTransform } from 'framer-motion';

// Count-up animation using Framer Motion
function AnimatedCounter({ value }: { value: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const spring = useSpring(0, { bounce: 0, duration: 1800 });
  const display = useTransform(spring, (current) => Math.floor(current));

  useEffect(() => {
    if (isInView) spring.set(value);
  }, [isInView, spring, value]);

  return <motion.span ref={ref}>{display}</motion.span>;
}

type StatItem = {
  label: string;
  value: number;
  suffix: string;
  icon: LucideIcon;
  description: string;
  size: 'large' | 'small' | 'wide';
};

export const Stats = () => {
  const { t, language } = useLanguage();
  const { stats } = useProjectStore();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? theme : 'light';

  const statsData: StatItem[] = [
    { 
      label: t.statsCompleted || 'Proyek Selesai',    
      value: parseInt(String(stats.completedProjects), 10) || 12,  
      suffix: '+', 
      icon: Briefcase,    
      description: language === 'id' ? 'Proyek selesai & terpublikasi' : 'Completed & deployed systems', 
      size: 'large' 
    },
    { 
      label: t.statsExperience || 'Tahun Pengalaman',   
      value: parseInt(String(stats.yearsExperience), 10) || 3,    
      suffix: '+', 
      icon: Activity,     
      description: language === 'id' ? 'Tahun pengalaman aktif' : 'Years of active engineering',          
      size: 'small' 
    },
    { 
      label: t.statsTechnologies || 'Teknologi Dikuasai', 
      value: parseInt(String(stats.techMastered), 10) || 16,       
      suffix: '+', 
      icon: Terminal,     
      description: language === 'id' ? 'Teknologi inti & arsitektur' : 'Core technologies mastered',              
      size: 'small' 
    },
    { 
      label: language === 'id' ? 'Tingkat Kepuasan' : 'Satisfaction Rate',    
      value: parseInt(String(stats.clientSatisfaction), 10) || 100, 
      suffix: '%', 
      icon: ShieldCheck,  
      description: language === 'id' ? 'Indeks kepuasan klien & kolaborator' : 'Client & collaborator satisfaction',         
      size: 'wide'  
    },
  ];

  return (
    <section id="stats" className="py-20 md:py-28 relative overflow-hidden transition-colors duration-500">
      {currentTheme === 'dark' && (
        <div className="absolute inset-0 cyber-grid-bg opacity-15 pointer-events-none" />
      )}
      {currentTheme === 'liquid' && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,122,255,0.06)_0%,transparent_70%)] pointer-events-none" />
      )}

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-6xl">
        {/* ========================================================================= */}
        {/* SECTION HEADER PER THEME */}
        {/* ========================================================================= */}
        {currentTheme === 'dark' ? (
          <div className="mb-12 md:mb-16 font-mono space-y-2 text-left">
            <div className="flex items-center gap-2 text-xs text-primary tracking-widest uppercase">
              <Gauge className="h-4 w-4" />
              <span>SYS_METRICS // CORE_TELEMETRY [LIVE]</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-2" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground uppercase">
              Operational Impact <span className="text-primary">[METRICS]</span>
            </h2>
          </div>
        ) : currentTheme === 'light' ? (
          <div className="mb-14 md:mb-18 flex flex-col md:flex-row md:items-end justify-between border-b-2 border-foreground/10 pb-6 gap-4">
            <div className="space-y-2">
              <span className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground block">
                03 / Métriques &amp; Performance
              </span>
              <h2 className="text-3xl sm:text-5xl font-light font-headline tracking-tighter text-foreground">
                Measurable <span className="italic font-serif font-normal">Impact</span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground font-mono max-w-xs">
              Quantifiable delivery benchmarks across production platforms and engineering systems.
            </p>
          </div>
        ) : currentTheme === 'catppuccin' ? (
          <div className="text-center mb-12 md:mb-16 space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100/90 border border-amber-900/20 text-amber-950 text-xs font-bold shadow-2xs">
              <TrendingUp className="h-3.5 w-3.5 text-amber-800" />
              <span>Catatan Rekor &amp; Pencapaian</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Angka di Balik Karya
            </h2>
          </div>
        ) : currentTheme === 'sunset' ? (
          <div className="text-center mb-12 md:mb-16 space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-wider">
              <TrendingUp className="h-3.5 w-3.5" />
              Coastline Milestones &amp; Track Record
            </div>
            <h2 className="text-3xl sm:text-5xl font-black font-headline tracking-tight bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 bg-clip-text text-transparent">
              Capaian Terukur
            </h2>
          </div>
        ) : currentTheme === 'ramadan' ? (
          <div className="text-center mb-12 md:mb-16 space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold tracking-widest uppercase">
              <Moon className="w-3.5 h-3.5 text-amber-400" />
              <span>Metrik &amp; Capaian Berkah</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-amber-200">
              Jejak Manfaat Nyata
            </h2>
          </div>
        ) : currentTheme === 'imlek' ? (
          <div className="text-center mb-12 md:mb-16 space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-950/40 border border-red-700/40 text-amber-400 text-xs font-bold tracking-widest uppercase">
              <span className="w-3 h-4 rounded-[40%_40%_35%_35%] bg-gradient-to-b from-amber-400 to-amber-600 border border-amber-300/50 shadow-[0_0_6px_rgba(234,179,8,0.5)] inline-block shrink-0" />
              <span>實績 — Capaian &amp; Rekor</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-amber-300">
              Hasil Nyata &amp; Kemajuan
            </h2>
          </div>
        ) : currentTheme === 'natal' ? (
          <div className="text-center mb-12 md:mb-16 space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/30 border border-cyan-400/30 text-cyan-200 text-xs font-bold tracking-wider">
              <Snowflake className="w-3.5 h-3.5 text-cyan-300 animate-spin-slow" />
              <span>Winter Expedition Metrics</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-cyan-100">
              Expedition Benchmarks
            </h2>
          </div>
        ) : currentTheme === 'dossier' ? (
          <div className="text-center mb-12 md:mb-16 space-y-3 font-mono">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xs bg-[#ded0b3] border-2 border-stone-800/30 text-stone-900 text-xs font-black uppercase">
              <span className="w-2 h-2 rounded-full bg-red-800 animate-pulse" />
              <span>METRICS // OPERATIONAL PERFORMANCE READOUT</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-stone-900 uppercase">
              {language === 'id' ? 'STATISTIK & BUKTI CAPAIAN' : 'FIELD PERFORMANCE METRICS'}
            </h2>
          </div>
        ) : (
          /* Liquid / Default */
          <div className="text-center mb-12 md:mb-16 space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card text-primary text-xs font-bold tracking-wider uppercase backdrop-blur-xl">
              <Sparkles className="h-3.5 w-3.5" />
              Verified Performance Indicators
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Impact by the Numbers
            </h2>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STATS BENTO GRID */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6">
          {/* Card 1: Completed Projects (Hero Stat - 5 Cols on desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className={cn(
              "sm:col-span-5 p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden transition-all duration-300 group",
              currentTheme === 'dark' 
                ? "bg-card/90 border border-primary/30 font-mono shadow-[0_4px_25px_rgba(0,0,0,0.5)]"
                : currentTheme === 'light'
                ? "border-2 border-foreground/80 bg-card shadow-none"
                : currentTheme === 'catppuccin'
                ? "craft-stitched-border bg-card/95 rounded-[2rem] shadow-md"
                : currentTheme === 'sunset'
                ? "glass-card rounded-[2.2rem] border border-orange-500/25 bg-gradient-to-br from-card to-orange-950/15 shadow-lg"
                : currentTheme === 'ramadan'
                ? "mihrab-arch-card border border-amber-500/30 bg-card/90 shadow-lg"
                : currentTheme === 'imlek'
                ? "rounded-2xl border-2 border-red-700/40 bg-card/95 shadow-xl relative"
                : currentTheme === 'natal'
                ? "frost-window-card border border-cyan-400/30 bg-card/80 shadow-lg"
                : "glass-card rounded-[2.5rem] border border-white/20 backdrop-blur-2xl shadow-xl"
            )}
          >
            {currentTheme === 'dark' && (
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-primary" />
            )}
            {currentTheme === 'catppuccin' && (
              <div className="washi-tape-strip -top-3 left-8 w-24" />
            )}
            {currentTheme === 'imlek' && (
              <div className="oriental-seal-stamp top-3 right-3 text-[10px]">
                成
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-6">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                  currentTheme === 'dark' ? "bg-primary/10 border border-primary/30 text-primary" :
                  currentTheme === 'light' ? "border border-foreground bg-foreground text-background" :
                  "bg-primary/10 text-primary"
                )}>
                  <Briefcase className="h-6 w-6" />
                </div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground font-semibold">
                  {statsData[0].label}
                </span>
              </div>

              <div className="flex items-baseline gap-1 my-4">
                <span className={cn(
                  "text-6xl sm:text-7xl lg:text-8xl font-black tracking-tight tabular-nums leading-none",
                  currentTheme === 'light' ? "font-headline text-foreground" : "text-foreground",
                  currentTheme === 'sunset' && "bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent"
                )}>
                  <AnimatedCounter value={statsData[0].value} />
                </span>
                <span className="text-3xl sm:text-4xl font-bold text-primary">
                  {statsData[0].suffix}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-4 border-t border-border/30">
              {statsData[0].description}
            </p>
          </motion.div>

          {/* Right Column: 2 Small Cards + 1 Wide Card (7 Cols on desktop) */}
          <div className="sm:col-span-7 flex flex-col gap-5 sm:gap-6">
            <div className="grid sm:grid-cols-2 gap-5 sm:gap-6">
              {/* Card 2: Years Experience */}
              <motion.div
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className={cn(
                  "p-6 sm:p-7 flex flex-col justify-between transition-all duration-300",
                  currentTheme === 'dark' 
                    ? "bg-card/90 border border-primary/30 font-mono shadow-md"
                    : currentTheme === 'light'
                    ? "border border-foreground/30 bg-card"
                    : currentTheme === 'catppuccin'
                    ? "craft-stitched-border bg-card/95 rounded-2xl"
                    : currentTheme === 'sunset'
                    ? "glass-card rounded-2xl border border-orange-500/20"
                    : currentTheme === 'ramadan'
                    ? "mihrab-arch-card border border-amber-500/30 bg-card/90"
                    : currentTheme === 'imlek'
                    ? "rounded-xl border border-red-700/40 bg-card/95"
                    : currentTheme === 'natal'
                    ? "frost-window-card border border-cyan-400/30 bg-card/80"
                    : "glass-card rounded-[2rem] border border-white/20 backdrop-blur-xl"
                )}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <Activity className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                    {statsData[1].label}
                  </span>
                </div>
                <div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-4xl sm:text-5xl font-black tracking-tight text-foreground tabular-nums">
                      <AnimatedCounter value={statsData[1].value} />
                    </span>
                    <span className="text-xl font-bold text-primary">{statsData[1].suffix}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{statsData[1].description}</p>
                </div>
              </motion.div>

              {/* Card 3: Technologies Mastered */}
              <motion.div
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className={cn(
                  "p-6 sm:p-7 flex flex-col justify-between transition-all duration-300",
                  currentTheme === 'dark' 
                    ? "bg-card/90 border border-primary/30 font-mono shadow-md"
                    : currentTheme === 'light'
                    ? "border border-foreground/30 bg-card"
                    : currentTheme === 'catppuccin'
                    ? "craft-stitched-border bg-card/95 rounded-2xl"
                    : currentTheme === 'sunset'
                    ? "glass-card rounded-2xl border border-orange-500/20"
                    : currentTheme === 'ramadan'
                    ? "mihrab-arch-card border border-amber-500/30 bg-card/90"
                    : currentTheme === 'imlek'
                    ? "rounded-xl border border-red-700/40 bg-card/95"
                    : currentTheme === 'natal'
                    ? "frost-window-card border border-cyan-400/30 bg-card/80"
                    : "glass-card rounded-[2rem] border border-white/20 backdrop-blur-xl"
                )}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <Terminal className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                    {statsData[2].label}
                  </span>
                </div>
                <div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-4xl sm:text-5xl font-black tracking-tight text-foreground tabular-nums">
                      <AnimatedCounter value={statsData[2].value} />
                    </span>
                    <span className="text-xl font-bold text-primary">{statsData[2].suffix}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{statsData[2].description}</p>
                </div>
              </motion.div>
            </div>

            {/* Card 4: Satisfaction Rate (Wide Banner) */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className={cn(
                "p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-300",
                currentTheme === 'dark' 
                  ? "bg-card/90 border border-primary/30 font-mono shadow-md"
                  : currentTheme === 'light'
                  ? "border border-foreground/30 bg-card"
                  : currentTheme === 'catppuccin'
                  ? "craft-stitched-border bg-card/95 rounded-2xl"
                  : currentTheme === 'sunset'
                  ? "glass-card rounded-2xl border border-orange-500/20"
                  : currentTheme === 'ramadan'
                  ? "mihrab-arch-card border border-amber-500/30 bg-card/90"
                  : currentTheme === 'imlek'
                  ? "rounded-xl border border-red-700/40 bg-card/95"
                  : currentTheme === 'natal'
                  ? "frost-window-card border border-cyan-400/30 bg-card/80"
                  : "glass-card rounded-[2rem] border border-white/20 backdrop-blur-xl"
              )}
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">
                    {statsData[3].label}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {statsData[3].description}
                  </p>
                </div>
              </div>

              <div className="flex items-baseline gap-1 shrink-0 self-end sm:self-center">
                <span className="text-4xl sm:text-5xl font-black tracking-tight text-foreground tabular-nums">
                  <AnimatedCounter value={statsData[3].value} />
                </span>
                <span className="text-2xl font-black text-primary">{statsData[3].suffix}</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
