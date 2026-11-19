"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { Sparkles, Compass } from 'lucide-react';

export const SpatialVisionBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';

  return (
    <div className="w-full text-slate-800 space-y-8">
      {/* VisionOS Section Pill */}
      <div className="flex items-center justify-between pb-2 border-b border-white/60">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/70 backdrop-blur-xl border border-white/80 shadow-xs text-xs font-bold text-blue-600">
          <Compass className="w-3.5 h-3.5" />
          <span>{language === 'id' ? 'Biografi & Karakter Kerja' : 'Biography & Spatial Perspective'}</span>
        </div>
        <div className="text-xs font-semibold text-slate-500">
          Spatial OS 2.6
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Spatial Floating Squircle Portrait (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="rounded-[2.5rem] bg-white/70 backdrop-blur-2xl border border-white/90 p-4 shadow-[0_20px_50px_rgba(0,122,255,0.12),inset_0_1px_1px_rgba(255,255,255,0.9)] relative group">
            <div className="relative aspect-[4/5] w-full rounded-[2rem] overflow-hidden bg-slate-100 shadow-inner">
              <Image
                src={profileImage}
                alt={name}
                fill
                className="object-cover transition-all duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 90vw, 420px"
              />
            </div>

            <div className="mt-4 px-2 flex justify-between items-center text-xs">
              <div>
                <div className="font-bold text-slate-900 text-sm">{name}</div>
                <div className="text-blue-600 font-semibold">{role}</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 font-bold text-[10px]">
                SPATIAL PROFILE
              </span>
            </div>
          </div>
        </div>

        {/* Right: Spatial Cards & Highlights (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-[2rem] bg-white/65 backdrop-blur-2xl border border-white/80 p-6 sm:p-8 shadow-[0_15px_35px_rgba(0,122,255,0.08)] space-y-3">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">
              {language === 'id' 
                ? (profile.greetingHeadlineId || `Halo, Saya ${name}`)
                : (profile.greetingHeadlineEn || profile.greetingHeadlineId || `Hello, I'm ${name}`)}
            </h3>
            <p className="text-base text-slate-600 leading-relaxed font-sans whitespace-pre-line">
              {aboutText}
            </p>
          </div>

          {/* 4 Squircle Bento Cells */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id || idx}
                  className="rounded-[1.75rem] bg-white/70 backdrop-blur-xl border border-white/90 p-5 shadow-[0_10px_25px_rgba(0,122,255,0.06)] hover:shadow-[0_16px_40px_rgba(0,122,255,0.14)] hover:scale-[1.02] transition-all group"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {stat.label}
                    </div>
                  </div>

                  <div className="text-sm font-black text-slate-900 pl-1">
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
