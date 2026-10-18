"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeBentoVariantProps } from '@/types/theme-layout';

export const SwissCatalogueBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';

  return (
    <div className="w-full text-foreground space-y-8">
      {/* Editorial Section Header */}
      <div className="border-b-2 border-foreground pb-4 flex justify-between items-end">
        <div>
          <span className="text-xs font-mono font-bold tracking-widest uppercase text-foreground/60 block">
            DOSSIER // SECTION 02
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-foreground">
            {language === 'id' ? 'Biografi & Identitas' : 'Biography & Identity'}
          </h2>
        </div>
        <div className="text-right text-xs font-mono text-foreground/50 hidden sm:block">
          ARCHITECTURAL CATALOGUE
          <br />
          INDEX 2026.02
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Crisp Architectural Framing (5 Cols) */}
        <div className="lg:col-span-5 border border-foreground/20 p-3 bg-card shadow-sm relative">
          <div className="relative aspect-[4/5] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <Image
              src={profileImage}
              alt={name}
              fill
              className="object-cover grayscale hover:grayscale-0 transition-all duration-500"
              sizes="(max-width: 640px) 90vw, 420px"
            />
          </div>

          <div className="pt-3 border-t border-foreground/15 flex justify-between items-center text-xs font-mono">
            <div>
              <div className="font-bold uppercase tracking-wider">{name}</div>
              <div className="text-[11px] text-foreground/60">{role}</div>
            </div>
            <span className="font-bold bg-foreground text-background px-2 py-0.5 text-[10px]">
              FIG. 01
            </span>
          </div>
        </div>

        {/* Right: Numbered Catalogue Specs (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          <div className="border-l-2 border-foreground pl-6 py-2">
            <h3 className="text-xl sm:text-2xl font-bold uppercase tracking-tight mb-3">
              {profile.greetingHeadlineId || (language === 'id' ? `Halo, Saya ${name}` : `Hello, I'm ${name}`)}
            </h3>
            <p className="text-base text-foreground/80 leading-relaxed font-sans whitespace-pre-line">
              {aboutText}
            </p>
          </div>

          {/* 4 Numbered Catalogue Sections */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-foreground/20">
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id || idx}
                  className="p-4 border border-foreground/20 bg-card hover:border-foreground transition-colors relative group"
                >
                  <span className="absolute top-2 right-3 font-mono font-black text-2xl text-foreground/15 group-hover:text-foreground transition-colors">
                    0{idx + 1}
                  </span>

                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-4 h-4 text-foreground/70" />
                    <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-foreground/60">
                      {stat.label}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-foreground font-sans">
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
