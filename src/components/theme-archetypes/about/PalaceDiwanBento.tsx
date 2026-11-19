"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { Moon, Star } from 'lucide-react';

export const PalaceDiwanBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';

  return (
    <div className="w-full text-amber-50 space-y-8 font-serif">
      {/* Palace Header */}
      <div className="flex items-center justify-between pb-3 border-b border-yellow-500/30">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-yellow-500/15 border border-yellow-400/40 text-xs font-semibold text-yellow-300">
          <span>۞</span>
          <span className="tracking-wider">
            {language === 'id' ? 'DIWAN MAJLIS // BIOGRAFI RESMI' : 'DIWAN COUNCIL // OFFICIAL BIOGRAPHY'}
          </span>
          <span>۞</span>
        </div>
        <div className="text-xs text-yellow-200/70">
          {language === 'id' ? 'Darul Hikmah 1447H' : 'House of Wisdom 1447H'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Mihrab-Arched Portrait (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-emerald-950/80 border-2 border-yellow-500/40 p-4 shadow-[0_15px_40px_rgba(0,0,0,0.5),0_0_25px_rgba(234,179,8,0.15)] relative">
            <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-emerald-900 border border-yellow-500/30">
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
                <div className="text-yellow-400 font-semibold">{role}</div>
              </div>
              <span className="text-yellow-400 font-bold text-base">۞</span>
            </div>
          </div>
        </div>

        {/* Right: Diwan Text & Star Cells (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl bg-emerald-950/70 border-2 border-yellow-500/30 p-6 sm:p-8 shadow-md space-y-3">
            <h3 className="text-2xl font-bold text-white tracking-tight">
              {profile.greetingHeadlineId || (language === 'id' ? `Assalamu'alaikum, Saya ${name}` : `Greetings, I'm ${name}`)}
            </h3>
            <p className="text-base text-emerald-100/90 leading-relaxed font-sans whitespace-pre-line">
              {aboutText}
            </p>
          </div>

          {/* 4 Rub el Hizb Cells */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.id || idx}
                  className="rounded-2xl bg-emerald-950/80 border-2 border-yellow-500/30 hover:border-yellow-400 p-5 shadow-xs transition-all relative group"
                >
                  <span className="absolute top-2 right-2 text-xs text-yellow-400/50 group-hover:text-yellow-300">
                    ۞
                  </span>

                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-yellow-500/15 border border-yellow-500/30 text-yellow-300 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider text-yellow-300/80">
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
