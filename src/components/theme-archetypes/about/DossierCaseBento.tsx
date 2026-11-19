"use client";

import React from 'react';
import Image from 'next/image';
import { ThemeBentoVariantProps } from '@/types/theme-layout';
import { PaperClip } from '@/components/common/PaperClip';
import { StampBadge } from '@/components/common/StampBadge';
import { StickyNote } from '@/components/common/StickyNote';
import { FileText, Award, MapPin, GraduationCap, CheckCircle2 } from 'lucide-react';

export const DossierCaseBento: React.FC<ThemeBentoVariantProps> = ({
  profile,
  language,
  role,
  aboutText,
  profileImage,
  quickStats,
}) => {
  const name = profile?.name || 'Nara Andra Tyaga';

  return (
    <div className="w-full font-sans text-stone-900 space-y-8">
      {/* Dossier File Case Container */}
      <div className="p-6 sm:p-8 rounded-sm bg-[#faf6ee] border-2 border-stone-800/25 shadow-[0_12px_36px_rgba(78,53,36,0.12)]">
        
        {/* Top Header */}
        <div className="border-b-2 border-stone-800/20 pb-4 mb-6 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          <div className="flex items-center gap-2 text-amber-950 font-black">
            <span className="w-2.5 h-2.5 bg-red-800 rounded-xs inline-block" />
            <span>{language === 'id' ? '[BERKAS // KLASIFIKASI IDENTITAS]' : '[DOSSIER // IDENTITY CLASSIFICATION]'}</span>
            <span className="text-stone-400">·</span>
            <span className="text-stone-600 font-bold uppercase">{name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-stone-500">
              {language === 'id' ? 'OTORITAS:' : 'CLEARANCE:'}
            </span>
            <StampBadge text={language === 'id' ? 'TERVERIFIKASI' : 'VERIFIED'} variant="red" size="sm" rotation={-3} />
          </div>
        </div>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Photo & Memo (lg:col-span-4) */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="relative p-3 pb-6 bg-white border border-stone-300 shadow-[0_8px_20px_rgba(0,0,0,0.1)] rounded-xs w-full max-w-[260px] transform -rotate-1 hover:rotate-0 transition-transform duration-300">
              <PaperClip position="top-right" variant="silver" size="sm" />
              
              <div className="relative aspect-square w-full bg-stone-100 overflow-hidden border border-stone-200">
                <Image
                  src={profileImage}
                  alt={name}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, 260px"
                  className="object-cover contrast-[1.05]"
                />
              </div>

              <div className="mt-2.5 text-center font-mono">
                <p className="text-xs font-black uppercase text-stone-800">{name}</p>
                <p className="text-[10px] text-stone-500 uppercase mt-0.5">{role}</p>
              </div>
            </div>

            <div className="mt-6 w-full max-w-[260px]">
              <StickyNote color="yellow" rotation={2} title={language === 'id' ? 'CATATAN TAKTIS' : 'TACTICAL MEMO'}>
                {language === 'id'
                  ? 'Fokus utama: Kualitas kode bersih, kecepatan pemuatan kilat, dan arsitektur Next.js multi-tema.'
                  : 'Core priority: Clean code craftsmanship, lightning speed, and multi-theme Next.js systems.'}
              </StickyNote>
            </div>
          </div>

          {/* Right Column: Identity Form & Intelligence Metrics (lg:col-span-8) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Executive Bio Narrative */}
            <div className="p-4 sm:p-5 rounded-xs bg-amber-50/70 border border-amber-900/15">
              <h3 className="font-mono text-xs font-black uppercase text-amber-950 mb-2 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-amber-800" />
                {language === 'id' ? 'RINGKASAN PROFIL' : 'PROFILE BRIEF'}
              </h3>
              <p className="text-sm leading-relaxed text-stone-800">
                {aboutText}
              </p>
            </div>

            {/* Quick Intelligence Metrics (Bento Stat Cards) */}
            <div>
              <span className="font-mono text-xs font-black uppercase tracking-wider text-stone-700 block mb-3">
                {language === 'id' ? 'TELEMETRI INTELIJEN:' : 'INTELLIGENCE READOUTS:'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                {quickStats.map((stat) => (
                  <div
                    key={stat.id}
                    className="p-3 rounded-xs bg-white border border-stone-300 shadow-xs text-center space-y-1 hover:border-stone-800 transition-colors"
                  >
                    <span className="text-[10px] text-stone-500 uppercase font-bold block truncate">
                      {stat.label}
                    </span>
                    <span className="text-xl sm:text-2xl font-black text-stone-900 block">
                      {stat.val}
                    </span>
                    <span className="inline-block text-[9px] uppercase px-1.5 py-0.2 bg-amber-100 text-amber-900 font-bold rounded-xs">
                      {stat.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Station Coordinates */}
            <div className="p-3.5 rounded-xs bg-stone-100 border border-stone-300 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-700" />
                <span>{language === 'id' ? 'PANGKALAN:' : 'STATION BASE:'} <strong>Bogor, Jawa Barat (SMK Wikrama)</strong></span>
              </div>
              <div className="text-[10px] text-stone-500 uppercase font-bold">
                {language === 'id' ? 'STATUS: AKTIF BEROPERASI' : 'STATUS: OPERATIONAL ACTIVE'}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
