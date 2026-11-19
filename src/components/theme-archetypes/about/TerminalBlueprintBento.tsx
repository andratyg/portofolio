"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { User, Sparkles, CheckCircle2, Award, HeartHandshake } from 'lucide-react';

export const TerminalBlueprintBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';

  return (
    <div className="w-full font-sans text-slate-200 space-y-8">
      {/* Header Intro */}
      <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-sky-400 font-semibold">
          <User className="w-4 h-4 text-primary" />
          <span>{language === 'id' ? 'Tentang Saya: Rekayasa & Karakter' : 'About Me: Engineering & Craft'}</span>
        </div>
        <div className="text-slate-400 text-xs flex items-center gap-1.5 bg-slate-900/80 px-3 py-1 rounded-full border border-slate-800">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{language === 'id' ? 'Profil Terverifikasi Resmi' : 'Verified Developer Profile'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Official Portrait Card (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-primary/30 bg-slate-950/90 shadow-[0_0_25px_rgba(59,130,246,0.12)] overflow-hidden">
            {/* Portrait Header Bar */}
            <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300">
              <span className="flex items-center gap-2 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>{language === 'id' ? 'Foto Profil Resmi' : 'Official Portrait'}</span>
              </span>
              <span className="text-slate-400 text-[11px] font-mono">ID: NAT-2026</span>
            </div>

            {/* Profile Image Display */}
            <div className="relative aspect-[4/5] w-full bg-slate-900 overflow-hidden group">
              <Image
                src={profileImage}
                alt={name}
                fill
                className="object-cover transition-all duration-300 group-hover:scale-105"
                sizes="(max-width: 640px) 90vw, 420px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent pointer-events-none" />

              {/* Bottom Identity Card */}
              <div className="absolute bottom-3 inset-x-3 bg-slate-950/90 border border-slate-800/90 rounded-xl p-3.5 text-xs flex justify-between items-center backdrop-blur-md shadow-lg">
                <div>
                  <div className="font-bold text-white text-sm">{name}</div>
                  <div className="text-xs text-sky-400 font-medium">{role}</div>
                </div>
                <div className="text-right text-[11px] text-slate-400">
                  <div className="text-emerald-400 font-semibold">{language === 'id' ? '● Aktif' : '● Active'}</div>
                  <div>Bogor, ID</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Bio Narrative & Key Highlights (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Narrative Bio Box */}
          <div className="p-5 sm:p-6 rounded-2xl border border-primary/25 bg-slate-950/70 space-y-3.5 shadow-sm">
            <div className="text-xs font-semibold text-sky-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>{language === 'id' ? 'Cerita Singkat & Visi Kerja' : 'Brief Story & Work Principles'}</span>
            </div>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans font-normal whitespace-pre-line">
              {aboutText}
            </p>
          </div>

          {/* 4 Stat Cards: Clean, Friendly, and Readable */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id || idx}
                  className="relative p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-primary/60 transition-all group shadow-[0_0_15px_rgba(59,130,246,0.04)] hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary group-hover:bg-primary/20 transition-all shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-slate-400 font-medium">
                        {stat.label}
                      </div>
                      <div className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                        {stat.val}
                      </div>
                    </div>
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
