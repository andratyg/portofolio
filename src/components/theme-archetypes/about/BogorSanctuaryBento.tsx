"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { Sparkles, MapPin, GraduationCap, Compass, Code2, CloudRain } from 'lucide-react';

export const BogorSanctuaryBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';

  return (
    <div className="w-full text-[#14271e] space-y-8">
      {/* Editorial Section Header */}
      <div className="border-b border-[#cfded4] pb-4 flex flex-wrap justify-between items-baseline gap-4">
        <div>
          <span className="text-xs font-bold tracking-widest uppercase text-[#1f7a52] block">
            {language === 'id' ? 'PROFIL & FILOSOFI REKAYASA' : 'PROFILE & CRAFT PHILOSOPHY'}
          </span>
          <h2 className="font-fraunces text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#14271e]">
            {language === 'id' ? 'Biografi & Identitas Rekayasa' : 'Biography & Engineering Vision'}
          </h2>
        </div>
        <div className="text-right text-xs font-semibold text-[#5b7165] flex items-center gap-1.5">
          <CloudRain className="w-3.5 h-3.5 text-[#1f7a52]" />
          <span>{language === 'id' ? 'BOGOR, JAWA BARAT · SMK WIKRAMA' : 'BOGOR, ID · SMK WIKRAMA'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Botanical Natural Portrait Framing (5 Cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-[#cfded4] bg-white p-4 shadow-sm relative">
          <div className="relative aspect-[4/5] w-full rounded-xl overflow-hidden bg-[#e1ebe4] border border-[#cfded4]">
            <Image
              src={profileImage}
              alt={name}
              fill
              className="object-cover transition-transform duration-500 hover:scale-[1.02]"
              sizes="(max-width: 640px) 90vw, 420px"
            />
          </div>

          <div className="pt-3.5 border-t border-[#cfded4] flex justify-between items-center text-xs mt-3">
            <div>
              <div className="font-bold text-[#14271e] tracking-wide">{name}</div>
              <div className="text-[11px] text-[#5b7165]">{role}</div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="font-bold bg-[#1f7a52]/10 text-[#1f7a52] border border-[#1f7a52]/25 px-2.5 py-0.5 rounded-full text-[10px]">
                {language === 'id' ? 'KOTA HUJAN BOGOR' : 'BOGOR RAIN SANCTUARY'}
              </span>
              <span className="text-[10px] text-[#5b7165] font-mono">6.60° S, 106.80° E</span>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-[#5b7165] leading-relaxed italic border-t border-[#cfded4] pt-2.5">
            {language === 'id'
              ? 'Sintesis antara ketahanan arsitektur perangkat lunak modern dan keasrian pengalaman digital yang berdaya tahan tinggi.'
              : 'A synthesis of modern software architectural resilience and high-performance digital craft.'}
          </p>
        </div>

        {/* Right: Narrative Monograph & Matrix Highlights (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Story Narrative */}
          <div className="rounded-2xl border border-[#cfded4] bg-white p-6 sm:p-7 shadow-sm">
            <div className="flex items-center gap-2 mb-3 text-xs font-bold text-[#1f7a52] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#1f7a52]" />
              <span>{language === 'id' ? 'Catatan Rekayasa' : 'Engineering Narrative'}</span>
            </div>
            <p className="text-sm sm:text-base text-[#2d473b] leading-relaxed whitespace-pre-line">
              {aboutText}
            </p>
          </div>

          {/* Heritage Lawang Salapan Philosophy Banner */}
          <div className="rounded-2xl border border-[#1f7a52]/30 bg-gradient-to-br from-[#f0f4f1] to-white p-5 sm:p-6 shadow-xs relative overflow-hidden">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#1f7a52] text-white flex items-center justify-center shrink-0 shadow-xs">
                <CloudRain className="w-5 h-5 text-[#a7f3d0]" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#1f7a52]">
                  {language === 'id' ? 'FILOSOFI LAWANG SALAPAN BOGOR' : 'LAWANG SALAPAN PHILOSOPHY'}
                </span>
                <p className="font-fraunces text-base sm:text-lg text-[#14271e] italic leading-snug">
                  &ldquo;Di Nu Kiwari Ngancik Nu Bihari, Seja Ayeuna Sampeureun Jaga&rdquo;
                </p>
                <p className="text-xs text-[#5b7165] leading-relaxed">
                  {language === 'id'
                    ? 'Karya hari ini berpijak dari ketekunan masa lalu, dipersiapkan dengan integritas untuk masa depan.'
                    : 'The craft of today stands upon the discipline of the past, built with integrity for tomorrow.'}
                </p>
              </div>
            </div>
          </div>

          {/* 4 Specifications Matrix Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Stat 1 */}
            <div className="rounded-xl border border-[#cfded4] bg-white p-4 shadow-sm hover:border-[#1f7a52]/60 transition-colors">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5b7165] mb-1">
                <GraduationCap className="w-3.5 h-3.5 text-[#1f7a52]" />
                <span>{profile?.highlight1LabelId || (language === 'id' ? 'Pendidikan' : 'Education')}</span>
              </div>
              <div className="text-sm font-bold text-[#14271e]">
                {profile?.highlight1ValueId || 'SMK Wikrama Bogor (PPLG)'}
              </div>
            </div>

            {/* Stat 2 */}
            <div className="rounded-xl border border-[#cfded4] bg-white p-4 shadow-sm hover:border-[#1f7a52]/60 transition-colors">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5b7165] mb-1">
                <MapPin className="w-3.5 h-3.5 text-[#1f7a52]" />
                <span>{profile?.highlight2LabelId || (language === 'id' ? 'Domisili' : 'Location')}</span>
              </div>
              <div className="text-sm font-bold text-[#14271e]">
                {profile?.highlight2ValueId || 'Bogor, Jawa Barat, ID'}
              </div>
            </div>

            {/* Stat 3 */}
            <div className="rounded-xl border border-[#cfded4] bg-white p-4 shadow-sm hover:border-[#1f7a52]/60 transition-colors">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5b7165] mb-1">
                <Code2 className="w-3.5 h-3.5 text-[#1f7a52]" />
                <span>{profile?.highlight3LabelId || (language === 'id' ? 'Fokus Utama' : 'Core Focus')}</span>
              </div>
              <div className="text-sm font-bold text-[#14271e]">
                {profile?.highlight3ValueId || 'Full-Stack Web & Next.js'}
              </div>
            </div>

            {/* Stat 4 */}
            <div className="rounded-xl border border-[#cfded4] bg-white p-4 shadow-sm hover:border-[#1f7a52]/60 transition-colors">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5b7165] mb-1">
                <Compass className="w-3.5 h-3.5 text-[#1f7a52]" />
                <span>{profile?.highlight4LabelId || (language === 'id' ? 'Gaya Kerja' : 'Work Ethic')}</span>
              </div>
              <div className="text-sm font-bold text-[#14271e]">
                {profile?.highlight4ValueId || 'Clean Code & High Performance'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

