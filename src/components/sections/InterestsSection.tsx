"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { m as motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { DOSSIER_DATA } from '@/data/dossierData';
import { TapeStrip } from '@/components/common/TapeStrip';
import { StampBadge } from '@/components/common/StampBadge';
import { ImageLightbox } from '@/components/ui/ImageLightbox';
import { Coffee, Camera, Gamepad2, Cpu, CheckCircle2, ZoomIn, Compass, Briefcase, Calendar, MapPin, Building, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export const InterestsSection: React.FC = () => {
  const { language } = useLanguage();
  const { play } = useAudioFX();
  const { experiences } = useProjectStore();
  const interests = DOSSIER_DATA.interests;
  const [selectedId, setSelectedId] = useState<string>(interests[0]?.id || '');
  
  // Pagination for Career Experiences
  const EXPERIENCES_PER_PAGE = 4;
  const [careerPage, setCareerPage] = useState(1);
  const totalCareerPages = Math.ceil((experiences?.length || 0) / EXPERIENCES_PER_PAGE);
  const validCareerPage = Math.max(1, Math.min(careerPage, totalCareerPages || 1));
  const careerStartIndex = (validCareerPage - 1) * EXPERIENCES_PER_PAGE;
  const careerEndIndex = Math.min(careerStartIndex + EXPERIENCES_PER_PAGE, experiences?.length || 0);
  const paginatedExperiences = (experiences || []).slice(careerStartIndex, careerEndIndex);

  // Lightbox Inspection State
  const [lightbox, setLightbox] = useState<{
    isOpen: boolean;
    src: string;
    alt: string;
  }>({
    isOpen: false,
    src: '',
    alt: '',
  });

  const isCareerSelected = selectedId === 'career-journey';
  const activeInterest = interests.find((item) => item.id === selectedId) || interests[0];

  const getInterestIcon = (id: string) => {
    switch (id) {
      case 'career-journey':
        return <Briefcase className="w-5 h-5" />;
      case 'nongkrong-coffee':
        return <Coffee className="w-5 h-5" />;
      case 'ekspedisi-urban':
        return <Camera className="w-5 h-5" />;
      case 'mobile-legends':
        return <Gamepad2 className="w-5 h-5" />;
      case 'hardware-keyboards':
        return <Cpu className="w-5 h-5" />;
      default:
        return <Compass className="w-5 h-5" />;
    }
  };

  const openInspection = (src: string, alt: string) => {
    play('modal');
    setLightbox({ isOpen: true, src, alt });
  };

  return (
    <div className="space-y-8 text-neutral-900 font-sans">
      {/* Dossier Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-neutral-300 pb-4 font-mono text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold tracking-widest text-red-800 bg-red-100 px-2 py-0.5 rounded border border-red-200">
            DOSSIER #02
          </span>
          <span className="text-neutral-500 uppercase tracking-wider">
            SUBJECT: FIELD NOTES, PURSUITS &amp; MISSION EXPERIENCES
          </span>
        </div>
        <div className="flex items-center gap-2">
          <StampBadge text="FIELD REPORT // OBSERVATION" variant="red" size="sm" rotation={2} />
        </div>
      </div>

      {/* Section Title & Subtitle */}
      <div className="space-y-2">
        <h1 className="font-sans text-3xl sm:text-4xl lg:text-5xl uppercase tracking-wide text-neutral-950 font-black leading-tight">
          {language === 'id' ? 'CATATAN LAPANGAN & MISI' : 'FIELD NOTES & MISSION PURSUITS'}
        </h1>
        <p className="font-serif text-base sm:text-lg text-neutral-700 max-w-3xl leading-relaxed">
          {language === 'id'
            ? 'Dokumentasi terpadu catatan lapangan, eksplorasi kopi spesialti, geometri arsitektur kota, serta arsip riwayat misi & pengalaman kerja dari database.'
            : 'Combined field documentation: specialty coffee research, urban architectural exploration, and live mission employment history from the database.'}
        </p>
      </div>

      {/* Interactive Category Selector Tabs */}
      <div 
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3"
        role="tablist"
        aria-label="Kategori Catatan Lapangan"
      >
        {/* Career Experience Tab from Database */}
        <button
          role="tab"
          aria-selected={isCareerSelected}
          onMouseEnter={() => play('hover')}
          onClick={() => {
            play('tab');
            setSelectedId('career-journey');
          }}
          className={cn(
            "p-3.5 rounded-md border text-left transition-all flex flex-col justify-between min-h-[105px] cursor-pointer outline-none select-none active:scale-[0.98]",
            isCareerSelected
              ? "bg-red-600 text-white border-red-700 shadow-md translate-y-[-2px] ring-2 ring-red-400/40"
              : "bg-white text-neutral-900 border-neutral-300 hover:border-red-400 hover:shadow-xs hover:bg-neutral-50"
          )}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className={cn(isCareerSelected ? "text-white" : "text-red-600")}>
                <Briefcase className="w-5 h-5" />
              </span>
              <span className={cn(
                "font-mono text-[10px] font-bold uppercase tracking-wider",
                isCareerSelected ? "text-red-100" : "text-neutral-500"
              )}>
                LIVE DB
              </span>
            </div>
            <h4 className={cn(
              "font-sans text-xs sm:text-sm font-bold leading-tight uppercase tracking-wide",
              isCareerSelected ? "text-white" : "text-neutral-950"
            )}>
              {language === 'id' ? 'MISI KARIR' : 'CAREER MISSIONS'}
            </h4>
          </div>
        </button>

        {/* Tactical Personal Interests */}
        {interests.map((item) => {
          const isSelected = item.id === selectedId;
          const title = language === 'id' ? item.titleId : item.titleEn;

          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={isSelected}
              onMouseEnter={() => play('hover')}
              onClick={() => {
                play('tab');
                setSelectedId(item.id);
              }}
              className={cn(
                "p-3.5 rounded-md border text-left transition-all flex flex-col justify-between min-h-[105px] cursor-pointer outline-none select-none active:scale-[0.98]",
                isSelected
                  ? "bg-red-600 text-white border-red-700 shadow-md translate-y-[-2px] ring-2 ring-red-400/40"
                  : "bg-white text-neutral-900 border-neutral-300 hover:border-red-400 hover:shadow-xs hover:bg-neutral-50"
              )}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={cn(isSelected ? "text-white" : "text-red-600")}>
                    {getInterestIcon(item.id)}
                  </span>
                  <span className={cn(
                    "font-mono text-[10px] font-bold uppercase tracking-wider",
                    isSelected ? "text-red-100" : "text-neutral-500"
                  )}>
                    {item.badge}
                  </span>
                </div>
                <h4 className={cn(
                  "font-sans text-xs sm:text-sm font-bold leading-tight uppercase tracking-wide",
                  isSelected ? "text-white" : "text-neutral-950"
                )}>
                  {title.split('&')[0].trim()}
                </h4>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      <AnimatePresence mode="wait">
        {isCareerSelected ? (
          // ==========================================
          // Live Career Deployments from Database
          // ==========================================
          <motion.div
            key="career-view"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="bg-white/80 p-6 sm:p-8 rounded-sm border border-neutral-300 shadow-sm space-y-6"
          >
            <div className="border-b border-neutral-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-red-700 font-bold">
                  DATABASE SYNC // RECORD LOGS
                </span>
                <h2 className="font-sans text-2xl sm:text-3xl uppercase tracking-wide text-neutral-950 font-black leading-tight mt-1">
                  {language === 'id' ? 'ARSIP MISI & PENGALAMAN KARIR' : 'MISSION LOGS & CAREER DEPLOYMENTS'}
                </h2>
                <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider mt-0.5">
                  SOURCE: FIRESTORE CAREER TIMELINE ENTRIES
                </p>
              </div>
              <StampBadge text="CONFIDENTIAL" variant="red" size="sm" rotation={-3} />
            </div>

            {/* Top anchor for career pagination */}
            <div id="dossier-career-top" className="scroll-mt-8" />

            {/* List of Career Experiences (Paginated) */}
            <div className="space-y-4 font-mono">
              {paginatedExperiences && paginatedExperiences.length > 0 ? (
                paginatedExperiences.map((exp, index) => {
                  const actualIndex = careerStartIndex + index;
                  const role = language === 'id' ? (exp.titleId || exp.titleEn) : (exp.titleEn || exp.titleId);
                  const company = exp.company;
                  const period = exp.year;
                  const desc = language === 'id' ? (exp.descriptionId || exp.descriptionEn) : (exp.descriptionEn || exp.descriptionId);

                  return (
                    <div
                      key={exp.id || actualIndex}
                      className="p-4 sm:p-5 rounded-xs bg-white border-2 border-stone-800/15 shadow-2xs space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-xs bg-stone-900 text-white font-bold text-[10px]">
                            MISSION #{actualIndex + 1}
                          </span>
                          <span className="font-sans text-base font-black text-stone-900 uppercase">
                            {role}
                          </span>
                          <span className="text-stone-400">@</span>
                          <span className="font-bold text-amber-950 uppercase text-sm">
                            {company}
                          </span>
                        </div>
                        <span className="text-xs text-stone-600 font-bold">
                          {period}
                        </span>
                      </div>

                      <p className="font-sans text-xs sm:text-sm text-stone-700 leading-relaxed">
                        {desc}
                      </p>

                      <div className="pt-2 flex items-center justify-between text-[11px] text-stone-500 uppercase font-mono">
                        <span className="flex items-center gap-1.5 text-emerald-800 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>STATUS: VERIFIED RECORD</span>
                        </span>
                        <span>CLEARANCE: APPROVED</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-stone-500 font-mono text-xs">
                  {language === 'id'
                    ? 'Tidak ada riwayat misi karir di database saat ini.'
                    : 'No active career mission entries in database at this moment.'}
                </div>
              )}

              {/* Career Missions Pagination Controller */}
              {totalCareerPages > 1 && (
                <div className="p-4 rounded-xs bg-[#f4ece0] border-2 border-stone-800/25 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs mt-4">
                  <div className="text-stone-700 font-bold uppercase tracking-wider text-[11px]">
                    {language === 'id'
                      ? `MISI ${careerStartIndex + 1} - ${careerEndIndex} DARI ${experiences?.length || 0} RIWAYAT`
                      : `MISSIONS ${careerStartIndex + 1} - ${careerEndIndex} OF ${experiences?.length || 0} ENTRIES`}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        play('tab');
                        setCareerPage(validCareerPage - 1);
                        document.getElementById('dossier-career-top')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      disabled={validCareerPage === 1}
                      className={cn(
                        "px-2.5 py-1 rounded-xs border font-bold uppercase transition-all flex items-center gap-1 cursor-pointer",
                        validCareerPage === 1
                          ? "opacity-40 cursor-not-allowed border-stone-300 text-stone-400 bg-stone-200"
                          : "bg-white border-stone-800/30 text-stone-900 hover:bg-stone-900 hover:text-stone-100 shadow-2xs"
                      )}
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>{language === 'id' ? 'SEBELUMNYA' : 'PREV'}</span>
                    </button>

                    {Array.from({ length: totalCareerPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => {
                          play('tab');
                          setCareerPage(page);
                          document.getElementById('dossier-career-top')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={cn(
                          "w-7 h-7 rounded-xs border font-bold transition-all cursor-pointer flex items-center justify-center text-xs",
                          validCareerPage === page
                            ? "bg-stone-900 text-stone-100 border-stone-950 shadow-xs font-black"
                            : "bg-white text-stone-700 border-stone-300 hover:bg-stone-200"
                        )}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        play('tab');
                        setCareerPage(validCareerPage + 1);
                        document.getElementById('dossier-career-top')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      disabled={validCareerPage === totalCareerPages}
                      className={cn(
                        "px-2.5 py-1 rounded-xs border font-bold uppercase transition-all flex items-center gap-1 cursor-pointer",
                        validCareerPage === totalCareerPages
                          ? "opacity-40 cursor-not-allowed border-stone-300 text-stone-400 bg-stone-200"
                          : "bg-white border-stone-800/30 text-stone-900 hover:bg-stone-900 hover:text-stone-100 shadow-2xs"
                      )}
                    >
                      <span>{language === 'id' ? 'BERIKUTNYA' : 'NEXT'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          // ==========================================
          // Tactical Personal Pursuit Detail
          // ==========================================
          <motion.div
            key={activeInterest.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="bg-white/80 p-6 sm:p-8 rounded-sm border border-neutral-300 shadow-sm space-y-8"
          >
            <div className="space-y-6">
              {/* Header */}
              <div className="space-y-1">
                <span className="font-mono text-xs uppercase tracking-widest text-red-700 font-bold">
                  {activeInterest.badge}{" // CASE LOG"}
                </span>
                <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl uppercase tracking-wide text-neutral-950 font-black leading-tight">
                  {language === 'id' ? activeInterest.titleId : activeInterest.titleEn}
                </h2>
                <p className="font-mono text-xs text-neutral-500 uppercase tracking-wider">
                  {language === 'id' ? activeInterest.taglineId : activeInterest.taglineEn}
                </p>
              </div>

              {/* Narrative Body with Classic Editorial Drop-Cap */}
              <p className="font-serif text-base sm:text-lg text-neutral-800 leading-relaxed first-letter:float-left first-letter:text-5xl first-letter:font-black first-letter:pr-3 first-letter:text-red-700 first-letter:font-sans first-letter:leading-none">
                {language === 'id' ? activeInterest.contentId : activeInterest.contentEn}
              </p>

              {/* Observation Metrics & Core Principles */}
              <div className="space-y-3 pt-2">
                <h4 className="font-mono text-xs uppercase tracking-wider font-bold text-neutral-700 border-b border-neutral-200 pb-1 flex items-center justify-between">
                  <span>OBSERVATION METRICS &amp; CORE PRINCIPLES</span>
                  <span className="text-[10px] text-neutral-400 font-mono">FIELD METRICS</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
                  {(language === 'id' ? activeInterest.detailsId : activeInterest.detailsEn).map((detail, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded bg-white/70 border border-neutral-200 shadow-2xs hover:border-neutral-300 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4 text-red-600 mt-1 shrink-0" />
                      <span className="font-serif text-sm sm:text-base text-neutral-800 leading-snug">
                        {detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Field Notes Quotes if present */}
              {(activeInterest.fieldNotesId || activeInterest.fieldNotesEn) && (
                <div className="p-4 rounded bg-amber-50/70 border-l-4 border-red-700 font-mono text-xs space-y-1.5 text-neutral-800">
                  {(language === 'id' ? activeInterest.fieldNotesId : activeInterest.fieldNotesEn)?.map((note, i) => (
                    <p key={i} className="leading-relaxed">
                      {note}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* FIELD PHOTOGRAPHIC EVIDENCE // ARCHIVED SNAPSHOTS */}
            <div className="pt-6 border-t border-neutral-300 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                  <h3 className="font-mono text-xs uppercase font-bold tracking-widest text-neutral-800">
                    FIELD PHOTOGRAPHIC EVIDENCE // ARCHIVED SNAPSHOTS
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-neutral-500 uppercase tracking-wider bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                  ATTACHMENTS: 02 SLOTS
                </span>
              </div>

              {/* 2 Polaroids Side-by-Side with Click-to-Zoom Inspection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 items-stretch">
                {/* Snapshot Slot 1 */}
                <div
                  onClick={() =>
                    openInspection(
                      activeInterest.imageUrl,
                      `${language === 'id' ? activeInterest.titleId : activeInterest.titleEn} - Snapshot 01`
                    )
                  }
                  className="relative bg-white p-3.5 sm:p-4 rounded shadow-md border border-neutral-200 group flex flex-col justify-between cursor-pointer hover:border-red-300 hover:shadow-lg transition-all"
                  title={language === 'id' ? "Klik untuk memperbesar foto bukti" : "Click to inspect full photo"}
                >
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                    <TapeStrip position="top-center" width="w-20" className="-top-1" />
                  </div>

                  <div className="aspect-16/10 sm:aspect-4/3 w-full bg-neutral-100 rounded overflow-hidden relative border border-neutral-200">
                    <Image
                      src={activeInterest.imageUrl}
                      alt={`${language === 'id' ? activeInterest.titleId : activeInterest.titleEn} - Snapshot 01`}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 420px"
                      className="object-cover contrast-[1.05] sepia-[0.06] transition-all duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    
                    <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white font-mono text-xs font-bold">
                      <ZoomIn className="w-4 h-4" />
                      <span>{language === 'id' ? 'PERBESAR BUKTI' : 'INSPECT EVIDENCE'}</span>
                    </div>

                    <span className="absolute bottom-2 left-2 font-mono text-[9px] font-black uppercase text-white bg-black/70 px-1.5 py-0.5 rounded-xs">
                      SLOT-01 // CAPTURED
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-neutral-600 uppercase tracking-wider px-1">
                    <span className="font-bold text-neutral-800">FIELD SNAPSHOT #01</span>
                    <span className="text-red-700 font-bold group-hover:underline">
                      {language === 'id' ? 'INSPEKSI' : 'ZOOM'}
                    </span>
                  </div>
                </div>

                {/* Snapshot Slot 2 */}
                <div
                  onClick={() =>
                    openInspection(
                      activeInterest.imageUrl2 || activeInterest.imageUrl,
                      `${language === 'id' ? activeInterest.titleId : activeInterest.titleEn} - Snapshot 02`
                    )
                  }
                  className="relative bg-white p-3.5 sm:p-4 rounded shadow-md border border-neutral-200 group flex flex-col justify-between cursor-pointer hover:border-red-300 hover:shadow-lg transition-all"
                  title={language === 'id' ? "Klik untuk memperbesar foto bukti" : "Click to inspect full photo"}
                >
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                    <TapeStrip position="top-center" width="w-20" className="-top-1" />
                  </div>

                  <div className="aspect-16/10 sm:aspect-4/3 w-full bg-neutral-100 rounded overflow-hidden relative border border-neutral-200">
                    <Image
                      src={activeInterest.imageUrl2 || activeInterest.imageUrl}
                      alt={`${language === 'id' ? activeInterest.titleId : activeInterest.titleEn} - Snapshot 02`}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 420px"
                      className="object-cover contrast-[1.05] sepia-[0.06] transition-all duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    
                    <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white font-mono text-xs font-bold">
                      <ZoomIn className="w-4 h-4" />
                      <span>{language === 'id' ? 'PERBESAR BUKTI' : 'INSPECT EVIDENCE'}</span>
                    </div>

                    <span className="absolute bottom-2 left-2 font-mono text-[9px] font-black uppercase text-white bg-black/70 px-1.5 py-0.5 rounded-xs">
                      SLOT-02 // ARCHIVED
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-neutral-600 uppercase tracking-wider px-1">
                    <span className="font-bold text-neutral-800">FIELD SNAPSHOT #02</span>
                    <span className="text-red-700 font-bold group-hover:underline">
                      {language === 'id' ? 'INSPEKSI' : 'ZOOM'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Modal for Full Zoom Inspection */}
      <ImageLightbox
        isOpen={lightbox.isOpen}
        src={lightbox.src}
        alt={lightbox.alt}
        onClose={() => setLightbox((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
