"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeBentoVariantProps } from '@/types/theme-layout';

export const ScrollPaperCutBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';

  return (
    <div className="w-full text-amber-100 space-y-8">
      {/* Imperial Header */}
      <div className="flex items-center justify-between pb-3 border-b border-red-500/30">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-950 border border-amber-400/40 text-xs font-bold text-amber-300">
          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
          <span className="tracking-widest">
            {language === 'id' ? '个人画卷 // BIOGRAFI SUTRA KEKAISARAN' : '个人画卷 // IMPERIAL BIOGRAPHY'}
          </span>
        </div>
        <div className="text-xs text-amber-200/70">
          {language === 'id' ? '茂物纪事 · BOGOR' : 'BOGOR CHRONICLES · 茂物'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Imperial Mandate Portrait Frame (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-red-950/80 border-2 border-amber-400/50 p-4 shadow-[0_15px_40px_rgba(153,27,27,0.4),0_0_25px_rgba(251,191,36,0.2)] relative">
            <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-red-900 border border-amber-400/40">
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
                <div className="text-amber-300 font-semibold">{role}</div>
              </div>
              <span className="w-6 h-6 rounded-full bg-red-800 border border-amber-400 flex items-center justify-center text-amber-300 text-xs font-bold">
                福
              </span>
            </div>
          </div>
        </div>

        {/* Right: Auspicious Narrative & Seals (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl bg-red-950/70 border-2 border-amber-400/40 p-6 sm:p-8 shadow-md space-y-3">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {profile.greetingHeadlineId || (language === 'id' ? `Halo, Saya ${name}` : `Hello, I'm ${name}`)}
            </h3>
            <p className="text-base text-amber-100/90 leading-relaxed font-sans whitespace-pre-line">
              {aboutText}
            </p>
          </div>

          {/* 4 Auspicious Cells */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id || idx}
                  className="rounded-2xl bg-red-950/80 border-2 border-amber-400/35 hover:border-amber-400 p-5 shadow-xs transition-all relative group"
                >
                  <span className="absolute top-2 right-2 text-[10px] font-serif px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    吉
                  </span>

                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-300/80">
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
