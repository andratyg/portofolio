"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { Waves, Sun } from 'lucide-react';

export const CoastalWaveBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';

  return (
    <div className="w-full text-slate-800 dark:text-slate-100 space-y-8">
      {/* Coastal Header */}
      <div className="flex items-center justify-between pb-3 border-b border-orange-500/20">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-500/10 border border-orange-400/30 text-xs font-bold text-orange-600 dark:text-orange-400">
          <Waves className="w-3.5 h-3.5" />
          <span>{language === 'id' ? 'BENTO OMBAK PESISIR // PROFIL PENGEMBANG' : 'COASTAL WAVE BENTO // MAKER PROFILE'}</span>
        </div>
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {language === 'id' ? 'Stasiun Pasang Surut 2026' : 'Tide Station 2026'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Pebble-Contoured Portrait Frame (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="rounded-[2.5rem] bg-gradient-to-br from-orange-400/20 to-rose-400/10 p-3.5 border-2 border-orange-300/40 shadow-lg relative group">
            <div className="relative aspect-[4/5] w-full rounded-[2rem] overflow-hidden bg-white dark:bg-slate-900 shadow-md">
              <Image
                src={profileImage}
                alt={name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 90vw, 420px"
              />
            </div>

            <div className="mt-3 px-2 flex justify-between items-center text-xs">
              <div>
                <div className="font-bold text-slate-900 dark:text-white text-sm">{name}</div>
                <div className="text-orange-600 dark:text-orange-400 font-semibold">{role}</div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-700 dark:text-orange-300 font-bold text-[10px]">
                {language === 'id' ? 'GELOMBANG KREATIF' : 'CALIFORNIA SWELL'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Flowing Cards & Pebble Cells (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-[2rem] bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-orange-200 dark:border-orange-950 p-6 sm:p-8 shadow-sm space-y-3">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {profile.greetingHeadlineId || (language === 'id' ? `Halo, Saya ${name}` : `Hello, I'm ${name}`)}
            </h3>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-line">
              {aboutText}
            </p>
          </div>

          {/* 4 Beach Pebble Cells */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id || idx}
                  className="rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-orange-200 dark:border-slate-800 p-5 shadow-xs hover:border-orange-400 hover:shadow-md hover:shadow-orange-500/10 transition-all"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider text-orange-600/80 dark:text-orange-400/80">
                      {stat.label}
                    </div>
                  </div>

                  <div className="text-sm font-bold text-slate-900 dark:text-white pl-1">
                    {stat.val}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
