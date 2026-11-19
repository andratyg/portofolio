"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { Snowflake, Gift, Flame } from 'lucide-react';

export const CabinMantelpieceBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';

  return (
    <div className="w-full text-slate-100 space-y-8">
      {/* Cabin Header */}
      <div className="flex items-center justify-between pb-3 border-b border-cyan-400/20">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900 border border-cyan-400/30 text-xs font-bold text-cyan-300">
          <Snowflake className="w-3.5 h-3.5" />
          <span>
            {language === 'id' ? 'PERAPIAN PONDOK // ARSIP BIOGRAFI' : 'CABIN MANTELPIECE // BIOGRAPHY ARCHIVE'}
          </span>
        </div>
        <div className="text-xs text-slate-400 flex items-center gap-1">
          <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>{language === 'id' ? 'Perapian Bogor' : 'Fireside Bogor'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Frosted Window Portrait (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-slate-900/80 border-2 border-cyan-400/30 p-4 shadow-[0_15px_40px_rgba(0,0,0,0.6),0_0_25px_rgba(6,182,212,0.15)] relative">
            <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-slate-950 border border-cyan-300/20">
              <Image
                src={profileImage}
                alt={name}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 90vw, 420px"
              />
            </div>

            <div className="mt-3 px-2 flex justify-between items-center text-xs">
              <div>
                <div className="font-bold text-white text-sm">{name}</div>
                <div className="text-cyan-300 font-semibold">{role}</div>
              </div>
              <Snowflake className="w-4 h-4 text-cyan-300 animate-spin-slow" />
            </div>
          </div>
        </div>

        {/* Right: Hearth Text & Gift Cells (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl bg-slate-900/70 border border-cyan-400/30 p-6 sm:p-8 shadow-md space-y-3">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {(language === 'id'
                ? (profile?.greetingHeadlineId || profile?.greetingHeadlineEn)
                : (profile?.greetingHeadlineEn || profile?.greetingHeadlineId)) ||
                (language === 'id' ? `Halo, Saya ${name}` : `Hello, I'm ${name}`)}
            </h3>
            <p className="text-base text-slate-300 leading-relaxed font-sans whitespace-pre-line">
              {aboutText}
            </p>
          </div>

          {/* 4 Holiday Cells */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id || idx}
                  className="rounded-2xl bg-slate-900/80 border border-cyan-400/25 hover:border-cyan-300 p-5 shadow-xs transition-all relative group"
                >
                  <Snowflake className="absolute top-2.5 right-2.5 w-3.5 h-3.5 text-cyan-400/30 group-hover:text-cyan-200 group-hover:rotate-45 transition-all" />

                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-cyan-400/15 border border-cyan-400/30 text-cyan-300 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider text-cyan-300/80">
                      {stat.label}
                    </div>
                  </div>

                  <div className="text-sm font-bold text-white font-sans pl-1">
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
