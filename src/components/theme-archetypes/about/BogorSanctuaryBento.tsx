"use client";

import React, { useRef } from 'react';
import Image from 'next/image';
import { m as motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { MapPin, GraduationCap, Compass, Code2 } from 'lucide-react';
import { AnimeStagger } from '@/components/motion/AnimeStagger';

export const BogorSanctuaryBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';
  const portraitContainerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: portraitContainerRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 24,
    restDelta: 0.001,
  });
  const portraitY = useTransform(smoothProgress, [0, 1], ['2%', '-10%']);

  return (
    <div className="w-full text-[#f2f6f3] space-y-10">
      {/* Editorial Section Header */}
      <div className="border-b border-white/12 pb-6 flex flex-wrap justify-between items-end gap-4">
        <div className="space-y-2">
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#6ee7b7] block">
            {language === 'id' ? '00 / Profil & Disiplin' : '00 / Identity & Engineering'}
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#f2f6f3]">
            {language === 'id' ? 'Arsitektur dari Kota Hujan.' : 'Engineered in Bogor.'}
          </h2>
        </div>
        <div className="text-right text-xs font-medium text-[#9eb2a4] tracking-wide">
          {language === 'id' ? 'Bogor, Jawa Barat / SMK Wikrama' : 'Bogor, West Java / SMK Wikrama'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Moody Architectural Portrait Frame with Parallax (5 Cols) */}
        <div
          ref={portraitContainerRef}
          className="lg:col-span-5 border border-white/12 bg-[#0d130f] p-4 sm:p-5 space-y-4"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#060907] border border-white/10">
            <motion.div style={{ y: portraitY }} className="w-full h-[110%] relative">
              <Image
                src={profileImage}
                alt={name}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 90vw, 420px"
              />
            </motion.div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060907]/85 to-transparent"
            />
            <span className="pointer-events-none absolute bottom-3 left-3 text-4xl font-light text-white/90 leading-none select-none drop-shadow">
              N
            </span>
          </div>

          <div className="pt-2 border-t border-white/10 flex justify-between items-center text-xs">
            <div>
              <div className="font-bold text-[#f2f6f3] tracking-wide">{name}</div>
              <div className="text-[11px] text-[#9eb2a4]">{role}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6ee7b7]">
                {language === 'id' ? 'Kota Hujan' : 'Rain City'}
              </div>
              <div className="text-[11px] text-[#9eb2a4] font-mono">6.60° S, 106.80° E</div>
            </div>
          </div>
        </div>

        {/* Right: Narrative & 4 Capability Specifications via AnimeStagger (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Narrative Block */}
          <div className="border border-white/12 bg-[#0d130f] p-6 sm:p-8 space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6ee7b7] block">
              {language === 'id' ? 'Catatan Rekayasa' : 'Engineering Narrative'}
            </span>
            <p className="text-sm sm:text-base text-[#e2ebe4] leading-relaxed whitespace-pre-line">
              {aboutText}
            </p>
          </div>

          {/* Lawang Salapan Inscription Rule */}
          <div className="border-l-2 border-[#34d399] bg-[#0d130f] p-5 sm:p-6 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#6ee7b7] block">
              {language === 'id' ? 'Prinsip Lawang Salapan Bogor' : 'Lawang Salapan Ethos'}
            </span>
            <p className="text-base sm:text-lg text-[#f2f6f3] font-medium leading-snug">
              &ldquo;Di Nu Kiwari Ngancik Nu Bihari, Seja Ayeuna Sampeureun Jaga&rdquo;
            </p>
            <p className="text-xs text-[#9eb2a4] leading-relaxed">
              {language === 'id'
                ? 'Karya hari ini berpijak dari ketekunan masa lalu, dipersiapkan dengan integritas untuk masa depan.'
                : 'The craft of today stands upon yesterday discipline, engineered with integrity for tomorrow.'}
            </p>
          </div>

          {/* 4 Structured Specifications with AnimeStagger */}
          <AnimeStagger staggerDelay={65} translateY={18} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-white/12 bg-[#0d130f] p-4 sm:p-5 hover:border-[#34d399]/50 transition-colors">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#9eb2a4] mb-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-[#34d399]" />
                <span>{profile?.highlight1LabelId || (language === 'id' ? 'Pendidikan' : 'Education')}</span>
              </div>
              <div className="text-sm font-bold text-[#f2f6f3]">
                {profile?.highlight1ValueId || 'SMK Wikrama Bogor (PPLG)'}
              </div>
            </div>

            <div className="border border-white/12 bg-[#0d130f] p-4 sm:p-5 hover:border-[#34d399]/50 transition-colors">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#9eb2a4] mb-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#34d399]" />
                <span>{profile?.highlight2LabelId || (language === 'id' ? 'Domisili' : 'Location')}</span>
              </div>
              <div className="text-sm font-bold text-[#f2f6f3]">
                {profile?.highlight2ValueId || 'Bogor, Jawa Barat, ID'}
              </div>
            </div>

            <div className="border border-white/12 bg-[#0d130f] p-4 sm:p-5 hover:border-[#34d399]/50 transition-colors">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#9eb2a4] mb-1.5">
                <Code2 className="w-3.5 h-3.5 text-[#34d399]" />
                <span>{profile?.highlight3LabelId || (language === 'id' ? 'Fokus Utama' : 'Core Focus')}</span>
              </div>
              <div className="text-sm font-bold text-[#f2f6f3]">
                {profile?.highlight3ValueId || 'Full-Stack Web & Next.js'}
              </div>
            </div>

            <div className="border border-white/12 bg-[#0d130f] p-4 sm:p-5 hover:border-[#34d399]/50 transition-colors">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#9eb2a4] mb-1.5">
                <Compass className="w-3.5 h-3.5 text-[#34d399]" />
                <span>{profile?.highlight4LabelId || (language === 'id' ? 'Etos Kerja' : 'Work Ethic')}</span>
              </div>
              <div className="text-sm font-bold text-[#f2f6f3]">
                {profile?.highlight4ValueId || 'Clean Code & Core Web Vitals'}
              </div>
            </div>
          </AnimeStagger>
        </div>
      </div>
    </div>
  );
};
