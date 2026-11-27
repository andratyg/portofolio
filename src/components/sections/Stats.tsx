"use client"

import React, { useEffect, useState } from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { useTheme } from '../providers/ThemeContext';
import { cn } from '@/lib/utils';

type StatItem = {
  key: string;
  label: string;
  value: number;
};

// Only numbers the owner typed into /admin are shown. A missing or zero value
// hides that figure instead of falling back to an invented one (antislop R-17).
function toCount(raw: unknown): number {
  const n = parseInt(String(raw ?? ''), 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

const THEME_STYLES: Record<string, { section: string; title: string; label: string; value: string; rule: string }> = {
  dark: {
    section: 'bg-[#0e0a1a] text-[#f7f5fc]',
    title: 'text-white',
    label: 'text-[#b5acd1]',
    value: 'text-white',
    rule: 'border-[#4c3d75]/60',
  },
  light: {
    section: 'bg-gradient-to-b from-[#114594] via-[#124696] to-[#124899] text-white',
    title: 'text-white',
    label: 'text-sky-100/90',
    value: 'text-white',
    rule: 'border-white/20',
  },
  bogor: {
    section: 'bg-[#060907] text-[#f2f6f3]',
    title: 'text-[#f2f6f3]',
    label: 'text-[#9eb2a4]',
    value: 'text-[#f2f6f3]',
    rule: 'border-white/12',
  },
};

const DEFAULT_STYLE = {
  section: 'bg-background text-foreground',
  title: 'text-foreground',
  label: 'text-muted-foreground',
  value: 'text-foreground',
  rule: 'border-border/40',
};

export const Stats = () => {
  const { language } = useLanguage();
  const { stats } = useProjectStore();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = mounted ? theme : 'light';
  const style = THEME_STYLES[currentTheme] ?? DEFAULT_STYLE;
  const isId = language === 'id';

  const statsData: StatItem[] = [
    {
      key: 'projects',
      label: isId ? 'Proyek selesai' : 'Projects finished',
      value: toCount(stats?.completedProjects),
    },
    {
      key: 'years',
      label: isId ? 'Tahun menulis kode' : 'Years writing code',
      value: toCount(stats?.yearsExperience),
    },
    {
      key: 'tech',
      label: isId ? 'Teknologi yang dipakai' : 'Technologies used',
      value: toCount(stats?.techMastered),
    },
  ].filter((item) => item.value > 0);

  if (statsData.length === 0) return null;

  return (
    <section
      id="stats"
      aria-labelledby="stats-heading"
      className={cn('py-16 md:py-24 relative transition-colors duration-500', style.section)}
    >
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <h2
          id="stats-heading"
          className={cn('font-headline text-2xl sm:text-3xl font-bold tracking-tight mb-8 md:mb-10', style.title)}
        >
          {isId ? 'Sejauh ini' : 'So far'}
        </h2>

        <dl
          className={cn(
            'grid grid-cols-1 sm:grid-cols-3 border-t',
            style.rule
          )}
        >
          {statsData.map((item, index) => (
            <div
              key={item.key}
              className={cn(
                'flex flex-col-reverse gap-2 py-6 sm:py-8 sm:pr-8',
                index > 0 && 'border-t sm:border-t-0 sm:border-l sm:pl-8',
                style.rule
              )}
            >
              <dt className={cn('text-sm', style.label)}>{item.label}</dt>
              <dd className={cn('font-headline text-5xl sm:text-6xl font-bold tabular-nums leading-none', style.value)}>
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
