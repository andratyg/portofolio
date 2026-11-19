"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ArrowRight, 
  Download, 
  FileText, 
  ShieldCheck, 
  Terminal, 
  ExternalLink,
  MapPin,
  Clock,
  Layers,
  FolderOpen
} from 'lucide-react';
import { ThemeHeroVariantProps } from '@/types/theme-layout';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { StampBadge } from '@/components/common/StampBadge';
import { PaperClip } from '@/components/common/PaperClip';
import { TapeStrip } from '@/components/common/TapeStrip';
import { ThemeAvailabilityBadge } from '@/components/common/ThemeAvailabilityBadge';

export const DossierHero: React.FC<ThemeHeroVariantProps> = ({
  profile,
  language,
  localTime,
  displayText,
  cvUrl,
  featuredProject,
}) => {
  const { play } = useAudioFX();
  const name = profile?.name || 'Nara Andra Tyaga';
  const role = language === 'id' 
    ? (profile?.roleId || 'Siswa PPLG & Web Developer') 
    : (profile?.roleEn || 'Software Engineering Cadet & Web Developer');

  return (
    <div className="w-full relative z-10 py-6 sm:py-10 text-stone-900 font-sans">
      {/* Background Folder Frame Border */}
      <div className="relative rounded-t-xl rounded-b-sm bg-[#faf6ee] border-3 border-stone-800/25 p-6 sm:p-10 shadow-[0_20px_50px_rgba(70,45,25,0.20)] overflow-hidden">
        
        {/* Binder Holes along left margin */}
        <div className="hidden xl:flex absolute left-3 top-0 bottom-0 flex-col justify-between py-12 pointer-events-none select-none" aria-hidden="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-4 h-4 rounded-full bg-stone-300 border border-stone-400 shadow-inner flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-[#4a3d31] shadow-inner" />
            </div>
          ))}
        </div>

        {/* Top File Header Telemetry */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-8 border-b-2 border-stone-800/20 font-mono xl:pl-8">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="bg-red-800 text-white font-black text-xs px-2 py-0.5 rounded-xs tracking-wider">
              {language === 'id' ? 'DOKUMEN RAHASIA // DIBATASI' : 'TOP SECRET // RESTRICTED'}
            </span>
            <span className="text-xs font-bold text-amber-950 uppercase">
              FILE NO: NT-2026-X8
            </span>
            <span className="text-xs text-stone-400">·</span>
            <span className="text-xs text-stone-600 flex items-center gap-1 font-semibold">
              <MapPin className="w-3 h-3 text-red-700" />
              {"BOGOR, ID (6°35'S 106°47'E)"}
            </span>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-[11px] text-stone-500 font-semibold uppercase flex items-center gap-1">
              <Clock className="w-3 h-3 text-stone-600" />
              {language === 'id' ? 'WAKTU:' : 'TIME:'} {localTime || '17:00:00 WIB'}
            </span>
            <StampBadge text={language === 'id' ? 'TERVERIFIKASI' : 'VERIFIED'} variant="red" size="sm" rotation={-4} />
          </div>
        </div>

        {/* Main 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center xl:pl-8">
          
          {/* Left Column: Dossier Brief & Identity (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <ThemeAvailabilityBadge theme="dossier" language={language} />
              </div>
              
              <h1 className="font-display-hero font-mono tracking-tight text-stone-900 uppercase leading-[1.05]">
                {name}
              </h1>

              {/* Typewriter text line */}
              <div className="flex items-center gap-2 font-mono text-sm sm:text-lg text-amber-950 font-bold bg-[#ede4d1]/70 px-3 py-1.5 rounded-xs border-l-4 border-red-800 w-fit">
                <span>&gt;</span>
                <span>{displayText?.replace(/—/g, '/') || role}</span>
                <span className="inline-block w-2 h-4 bg-red-800 animate-pulse" />
              </div>
            </div>

            {/* Narrative Summary */}
            <p className="text-sm sm:text-base leading-relaxed text-stone-800 font-sans">
              {language === 'id'
                ? 'Berkas spesialisasi rekayasa perangkat lunak modern. Membangun antarmuka web taktil dengan performa tinggi, sistem Next.js bebas layout shift, dan integrasi cloud Firebase berskala siap rilis.'
                : 'Classified engineering dossier. Crafting tactile high-performance web interfaces with Next.js, zero layout shifts, and production-grade Firebase cloud architectures.'}
            </p>

            {/* Tactical CTA Actions */}
            <div className="flex items-center gap-3 pt-2 flex-wrap font-mono text-xs">
              <a
                href="#portfolio"
                onClick={() => play('tab')}
                className="px-5 py-3 rounded-xs bg-stone-900 hover:bg-stone-800 text-stone-50 font-black uppercase tracking-wider flex items-center gap-2 transition-all shadow-md hover:translate-y-[-1px] cursor-pointer"
              >
                <span>{language === 'id' ? 'Buka Bukti Kasus' : 'Examine Case Evidence'}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <Link
                href="/dossier"
                onClick={() => play('click')}
                className="px-4 py-3 rounded-xs bg-amber-100 hover:bg-amber-200 border-2 border-amber-900/40 text-amber-950 font-bold uppercase tracking-wider flex items-center gap-2 transition-all"
              >
                <FolderOpen className="w-4 h-4 text-amber-800" />
                <span>{language === 'id' ? 'Tampilan Map Penuh' : 'Full Folder Deck'}</span>
              </Link>

              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => play('success')}
                  className="px-4 py-3 rounded-xs bg-white hover:bg-stone-100 border border-stone-300 text-stone-800 font-bold uppercase tracking-wider flex items-center gap-2 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>CV FILE</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Column: Case Brief Preview (lg:col-span-5) */}
          <div className="lg:col-span-5">
            <div className="relative p-5 rounded-xs bg-white border-2 border-stone-800/20 shadow-[0_8px_25px_rgba(0,0,0,0.08)] transform rotate-1 hover:rotate-0 transition-transform duration-300">
              <PaperClip position="top-right" variant="silver" size="md" rotation={12} />
              <TapeStrip position="bottom-left" width="w-20" />

              {/* Case Brief Header */}
              <div className="border-b border-stone-200 pb-2 mb-3 flex items-center justify-between font-mono text-xs">
                <span className="font-black text-amber-950 uppercase flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-red-700" />
                  [ATTACHMENT // PRJ-01]
                </span>
                <span className="text-[10px] text-stone-500 font-bold">
                  FLAG: FEATURED
                </span>
              </div>

              {/* Featured Project Image Preview */}
              {featuredProject && (
                <div className="space-y-3">
                  <div className="relative aspect-16/10 w-full bg-stone-100 border border-stone-300 overflow-hidden rounded-xs">
                    <Image
                      src={featuredProject.imageUrl || '/media/projects/case-001.png'}
                      alt={featuredProject.titleEn || 'Featured Case'}
                      fill
                      sizes="(max-width: 768px) 100vw, 360px"
                      className="object-cover contrast-[1.05]"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    <span className="absolute bottom-2 left-2 font-mono text-[10px] font-black uppercase text-white bg-black/70 px-2 py-0.5 rounded-xs">
                      {featuredProject.type || 'WEB APPARATUS'}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-mono text-sm font-black uppercase text-stone-900 leading-snug">
                      {language === 'id' 
                        ? (featuredProject.titleId || 'Platform Portofolio Multi-Tema') 
                        : (featuredProject.titleEn || 'Multi-Theme Architecture Hub')}
                    </h3>
                    <p className="text-xs text-stone-600 line-clamp-2 mt-1">
                      {language === 'id'
                        ? (featuredProject.shortDescriptionId || 'Sistem portofolio 9 tema dengan arsitektur slot delegator kustom.')
                        : (featuredProject.shortDescriptionEn || '9-theme bespoke portfolio architecture with modular slot delegation.')}
                    </p>
                  </div>

                  {/* Impact Stats */}
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between font-mono text-[11px] text-stone-600">
                    <span>{language === 'id' ? 'STATUS: BEROPERASI' : 'STATUS: OPERATIONAL'}</span>
                    <span className="font-bold text-emerald-800">100/100 CWV</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
