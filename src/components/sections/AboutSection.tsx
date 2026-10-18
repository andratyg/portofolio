"use client";

import React from 'react';
import Image from 'next/image';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { DOSSIER_DATA } from '@/data/dossierData';
import { PaperClip } from '@/components/common/PaperClip';
import { TapeStrip } from '@/components/common/TapeStrip';
import { StampBadge } from '@/components/common/StampBadge';
import { StickyNote } from '@/components/common/StickyNote';
import { 
  ShieldCheck, 
  MapPin, 
  GraduationCap, 
  Code2, 
  Terminal, 
  FileText,
  Mail,
  Send,
  ExternalLink,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export const AboutSection: React.FC = () => {
  const { language } = useLanguage();
  const { profile: storeProfile } = useProjectStore();
  const defaultProfile = DOSSIER_DATA.profile;

  // Merge live profile data from Firestore with fallback to dossier seed
  const name = storeProfile?.name || defaultProfile.name;
  const role = language === 'id' 
    ? (storeProfile?.roleId || defaultProfile.roleId)
    : (storeProfile?.roleEn || defaultProfile.roleEn);
  const bio = language === 'id'
    ? (storeProfile?.aboutMeId || defaultProfile.bioId)
    : (storeProfile?.aboutMeEn || defaultProfile.bioEn);
  const avatarUrl = storeProfile?.profilePictureUrl || defaultProfile.avatarUrl;
  const email = storeProfile?.email || defaultProfile.contact.email;
  const whatsapp = storeProfile?.whatsapp || defaultProfile.contact.whatsapp;
  const location = (language === 'id' ? storeProfile?.highlight2ValueId : storeProfile?.highlight2ValueEn) || defaultProfile.location;
  const education = (language === 'id' ? storeProfile?.highlight1ValueId : storeProfile?.highlight1ValueEn) || defaultProfile.education;
  const coreFocus = (language === 'id' ? storeProfile?.highlight3ValueId : storeProfile?.highlight3ValueEn) || defaultProfile.specialization;
  const approach = (language === 'id' ? storeProfile?.highlight4ValueId : storeProfile?.highlight4ValueEn) || 'Human-Crafted & Performa';

  return (
    <div className="space-y-8 text-stone-900 font-sans">
      {/* Header Document Sheet Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-stone-800/20">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-amber-900 font-black uppercase tracking-wider mb-1">
            <span className="w-2.5 h-2.5 bg-blue-700 rounded-xs inline-block" />
            <span>RECORD // FILE-01</span>
            <span>·</span>
            <span>{language === 'id' ? 'PROFIL & BIODATA PENGEMBANG' : 'DEVELOPER PROFILE & BIOGRAPHY'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-900 font-mono uppercase">
            {name}
          </h2>
          <p className="text-xs sm:text-sm font-mono text-stone-600 mt-0.5">
            {role} · {location}
          </p>
        </div>

        {/* Top Right Stamp */}
        <div className="flex items-center gap-3">
          <StampBadge 
            text="TERSEDIA" 
            subtext="SIAP BEKERJA" 
            variant="green" 
            size="sm" 
            rotation={-4} 
          />
          <StampBadge 
            text="VERIFIED" 
            variant="blue" 
            size="sm" 
            rotation={4} 
            className="hidden sm:inline-flex" 
          />
        </div>
      </div>

      {/* Main Grid: Photo Attachment & Identity Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Polaroid Style Personnel Photo (lg:col-span-4) */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <div className="relative p-3 pb-7 bg-white border border-stone-300 shadow-[0_8px_24px_rgba(0,0,0,0.12)] rounded-xs w-full max-w-[280px] transform -rotate-1 hover:rotate-0 transition-transform duration-300">
            {/* Metallic Paperclip holding the photo */}
            <PaperClip position="top-right" variant="silver" size="md" rotation={15} />

            {/* Photo Avatar */}
            <div className="relative aspect-square w-full bg-stone-100 overflow-hidden border border-stone-200">
              <Image
                src={avatarUrl}
                alt={name}
                fill
                sizes="(max-width: 768px) 100vw, 280px"
                className="object-cover contrast-[1.05] sepia-[0.08]"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Photo Caption Label */}
            <div className="mt-3 text-center">
              <p className="font-mono text-xs font-black tracking-wider text-stone-800 uppercase">
                {name}
              </p>
              <p className="font-mono text-[10px] text-stone-500 tracking-tight mt-0.5 uppercase">
                {role}
              </p>
            </div>
          </div>

          {/* Post-it Memo Under Photo */}
          <div className="mt-6 w-full max-w-[280px]">
            <StickyNote color="yellow" rotation={2} title="CATATAN UTAMA">
              {language === 'id'
                ? "“Fokus kerja: Clean code, zero-runtime crash, dan pengalaman antarmuka yang mengalir alami tanpa friksi.”"
                : "“Core focus: Clean code, zero-runtime crashes, and natural friction-free interface experiences.”"}
            </StickyNote>
          </div>
        </div>

        {/* Right Column: Identity Form (lg:col-span-8) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Summary Overview */}
          <div className="p-4 sm:p-5 rounded-xs bg-amber-50/70 border border-amber-900/15 shadow-xs">
            <h3 className="font-mono text-xs font-black uppercase tracking-wider text-amber-950 mb-2 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-amber-800" />
              {language === 'id' ? 'RINGKASAN TENTANG SAYA' : 'EXECUTIVE SUMMARY'}
            </h3>
            <p className="text-sm leading-relaxed text-stone-800 font-sans">
              {bio || defaultProfile.summaryId}
            </p>
          </div>

          {/* Structured Attributes Table / Form Layout */}
          <div className="border-2 border-stone-800/20 rounded-xs overflow-hidden font-mono text-xs">
            <div className="bg-stone-200/80 px-4 py-2 border-b border-stone-800/20 font-black uppercase text-stone-700 flex items-center justify-between">
              <span>{language === 'id' ? 'INFORMASI & PROFIL PENGEMBANG' : 'DEVELOPER PROFILE & SPECIFICATIONS'}</span>
              <span className="text-[10px] opacity-70">DATABASE-SYNCED</span>
            </div>

            <div className="divide-y divide-stone-800/15 bg-white/60">
              {/* Row 1: Status Ketersediaan Kerja */}
              <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 items-center gap-2">
                <div className="sm:col-span-4 font-bold text-stone-600 uppercase flex items-center gap-1.5">
                  <span className="text-[10px] text-amber-800 font-mono">[STATUS]</span>
                  <span>{language === 'id' ? 'Ketersediaan' : 'Availability'}:</span>
                </div>
                <div className="sm:col-span-8 font-semibold text-emerald-800 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  <span>{language === 'id' ? 'Siap Kerja & Terima Proyek Web' : 'Available for Work & Projects'}</span>
                </div>
              </div>

              {/* Row 2: Domisili / Lokasi */}
              <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 items-center gap-2">
                <div className="sm:col-span-4 font-bold text-stone-600 uppercase flex items-center gap-1.5">
                  <span className="text-[10px] text-amber-800 font-mono">[DOM]</span>
                  <span>{language === 'id' ? 'Domisili' : 'Location'}:</span>
                </div>
                <div className="sm:col-span-8 font-semibold text-stone-900">
                  {location}
                </div>
              </div>

              {/* Row 3: Pendidikan */}
              <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 items-center gap-2">
                <div className="sm:col-span-4 font-bold text-stone-600 uppercase flex items-center gap-1.5">
                  <span className="text-[10px] text-amber-800 font-mono">[EDC]</span>
                  <span>{language === 'id' ? 'Pendidikan' : 'Education'}:</span>
                </div>
                <div className="sm:col-span-8 font-semibold text-stone-900">
                  {education}
                </div>
              </div>

              {/* Row 4: Fokus Utama */}
              <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 items-center gap-2">
                <div className="sm:col-span-4 font-bold text-stone-600 uppercase flex items-center gap-1.5">
                  <span className="text-[10px] text-amber-800 font-mono">[FOC]</span>
                  <span>{language === 'id' ? 'Fokus Utama' : 'Core Focus'}:</span>
                </div>
                <div className="sm:col-span-8 font-semibold text-stone-900">
                  {coreFocus}
                </div>
              </div>

              {/* Row 5: Gaya Kerja / Pendekatan */}
              <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 items-center gap-2">
                <div className="sm:col-span-4 font-bold text-stone-600 uppercase flex items-center gap-1.5">
                  <span className="text-[10px] text-amber-800 font-mono">[APR]</span>
                  <span>{language === 'id' ? 'Gaya Kerja' : 'Approach'}:</span>
                </div>
                <div className="sm:col-span-8 font-semibold text-stone-900">
                  {approach}
                </div>
              </div>

              {/* Row 6: Kanal Kontak */}
              <div className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 items-center gap-2">
                <div className="sm:col-span-4 font-bold text-stone-600 uppercase flex items-center gap-1.5">
                  <span className="text-[10px] text-amber-800 font-mono">[COMMS]</span>
                  <span>{language === 'id' ? 'Kanal Kontak' : 'Contact Channels'}:</span>
                </div>
                <div className="sm:col-span-8 font-semibold text-stone-900 flex flex-wrap gap-3">
                  {email && (
                    <a href={`mailto:${email}`} className="text-blue-800 hover:underline">
                      {email}
                    </a>
                  )}
                  {whatsapp && (
                    <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="text-emerald-800 hover:underline">
                      WhatsApp (+{whatsapp})
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
