"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { useLanguage } from '@/components/providers/LanguageContext';
import { useAudioFX } from '@/components/providers/AudioFXContext';
import { useProjectStore } from '@/stores/ProjectStore';
import { Certificate } from '@/lib/types';
import { DOSSIER_DATA } from '@/data/dossierData';
import { StampBadge } from '@/components/common/StampBadge';
import { PaperClip } from '@/components/common/PaperClip';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Award, ExternalLink, Calendar, CheckCircle, ShieldCheck, Eye, Info, ZoomIn, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export const CertificatesSection: React.FC = () => {
  const { language } = useLanguage();
  const { play } = useAudioFX();
  const { certificates: storeCerts, isLoading } = useProjectStore();
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Pagination configuration (max 6 certificates per dossier sheet - 3 rows of 2)
  const CERTS_PER_PAGE = 6;
  const [currentPage, setCurrentPage] = useState(1);

  const hasStoreCerts = storeCerts && storeCerts.length > 0;
  const allCerts = hasStoreCerts ? storeCerts : DOSSIER_DATA.certificates;
  const totalCerts = allCerts.length;
  const totalPages = Math.ceil(totalCerts / CERTS_PER_PAGE);

  const validCurrentPage = Math.max(1, Math.min(currentPage, totalPages || 1));
  const startIndex = (validCurrentPage - 1) * CERTS_PER_PAGE;
  const endIndex = Math.min(startIndex + CERTS_PER_PAGE, totalCerts);

  const paginatedCerts = hasStoreCerts
    ? storeCerts.slice(startIndex, endIndex)
    : DOSSIER_DATA.certificates.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    play('tab');
    setCurrentPage(page);
    const topEl = document.getElementById('dossier-certs-top');
    if (topEl) {
      topEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCert = (cert: Certificate) => {
    play('modal');
    setSelectedCertificate(cert);
    setIsDialogOpen(true);
  };

  const selectedTitle = selectedCertificate 
    ? (language === 'id' ? (selectedCertificate.titleId || selectedCertificate.titleEn) : (selectedCertificate.titleEn || selectedCertificate.titleId))
    : '';

  return (
    <div className="space-y-8 text-stone-900 font-sans">
      {/* Header Document Sheet Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-stone-800/20">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-amber-900 font-black uppercase tracking-wider mb-1">
            <span className="w-2.5 h-2.5 bg-emerald-700 rounded-xs inline-block" />
            <span>RECORD // SEC-04</span>
            <span>·</span>
            <span>OFFICIAL CLEARANCE &amp; CREDENTIALS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-stone-900 font-mono uppercase">
            {language === 'id' ? 'ARSIP SERTIFIKASI RESMI' : 'OFFICIAL CERTIFICATE ARCHIVES'}
          </h2>
          <p className="text-xs sm:text-sm font-mono text-stone-600 mt-0.5">
            {language === 'id'
              ? 'Koleksi sertifikat kelulusan, lisensi kompetensi profesi, & otorisasi resmi terverifikasi database'
              : 'Verified credentials, industry licenses, and official competencies validated by third-party boards'}
          </p>
        </div>

        {/* Top Right Stamp */}
        <div className="flex items-center gap-3">
          <StampBadge text="AUTHENTIC" subtext="REGISTRY CHECK" variant="green" size="sm" rotation={5} />
        </div>
      </div>

      {/* Top anchor for smooth pagination scroll */}
      <div id="dossier-certs-top" className="scroll-mt-8" />

      {/* Certificates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {hasStoreCerts ? (
          // Live Firestore Certificates (Paginated)
          (paginatedCerts as Certificate[]).map((cert, index) => {
            const actualIndex = startIndex + index;
            const title = language === 'id' ? (cert.titleId || cert.titleEn) : (cert.titleEn || cert.titleId);
            const shortDesc = language === 'id' ? (cert.shortDescriptionId || cert.shortDescriptionEn) : (cert.shortDescriptionEn || cert.shortDescriptionId);
            const docRef = `DOC-CRT-${actualIndex + 1 < 10 ? `0${actualIndex + 1}` : actualIndex + 1}`;

            return (
              <div
                key={cert.id || index}
                onClick={() => handleSelectCert(cert)}
                className="relative p-5 rounded-xs bg-white border-2 border-stone-800/15 shadow-[0_6px_20px_rgba(0,0,0,0.05)] hover:border-stone-800/40 hover:shadow-[0_10px_28px_rgba(0,0,0,0.1)] transition-all flex flex-col justify-between cursor-pointer group"
              >
                {/* Paperclip top corner */}
                <PaperClip
                  position={index % 2 === 0 ? "top-right" : "top-left"}
                  variant={index % 2 === 0 ? "silver" : "brass"}
                  size="sm"
                />

                <div>
                  {/* Document Number & Stamp */}
                  <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-stone-200 font-mono text-[11px]">
                    <span className="font-bold text-stone-600 uppercase">
                      {docRef}
                    </span>
                    <StampBadge
                      text="VERIFIED"
                      variant="green"
                      size="sm"
                      rotation={index % 2 === 0 ? -3 : 3}
                    />
                  </div>

                  {/* High-Res Certificate Photo Exhibit if available */}
                  {cert.imageUrl ? (
                    <div className="relative aspect-16/10 w-full mb-3 rounded-xs overflow-hidden border border-stone-300 bg-stone-100 shadow-2xs">
                      <Image
                        src={cert.imageUrl}
                        alt={title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 768px) 100vw, 360px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300 contrast-[1.05]"
                      />
                      <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-mono text-xs font-bold gap-1.5">
                        <ZoomIn className="w-4 h-4" />
                        <span>{language === 'id' ? 'PERBESAR KREDENSIAL' : 'INSPECT CREDENTIAL'}</span>
                      </div>
                      <span className="absolute bottom-1.5 left-2 font-mono text-[9px] font-black uppercase text-white bg-black/70 px-1.5 py-0.5 rounded-xs">
                        OFFICIAL ATTACHMENT
                      </span>
                    </div>
                  ) : null}

                  {/* Certificate Title */}
                  <h3 className="font-mono text-base sm:text-lg font-black uppercase text-stone-900 leading-snug group-hover:text-red-800 transition-colors">
                    {title}
                  </h3>

                  {/* Issuer & Year */}
                  <div className="flex items-center gap-2 mt-1.5 font-mono text-xs text-amber-900 font-semibold">
                    <Award className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>{cert.issuer}</span>
                    <span>·</span>
                    <span>{cert.year}</span>
                  </div>

                  {/* Summary Description */}
                  {shortDesc && (
                    <p className="text-xs text-stone-700 leading-relaxed font-sans mt-3 line-clamp-2">
                      {shortDesc}
                    </p>
                  )}
                </div>

                {/* Credential Action Footer */}
                <div className="mt-5 pt-3 border-t border-stone-200 flex items-center justify-between font-mono text-xs">
                  <span className="text-[10px] text-stone-500 uppercase font-semibold">
                    EXP: {cert.validUntil || (language === 'id' ? 'SEUMUR HIDUP' : 'LIFETIME')}
                  </span>

                  <span className="inline-flex items-center gap-1.5 font-bold text-stone-900 group-hover:text-red-800 transition-colors uppercase text-[11px]">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{language === 'id' ? 'Lihat Kredensial' : 'Inspect'}</span>
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          // Fallback to static rich dossier certificates (Paginated)
          (paginatedCerts as typeof DOSSIER_DATA.certificates).map((cert, index) => {
            const actualIndex = startIndex + index;
            const certObj: Certificate = {
              id: cert.id,
              imageUrl: cert.imageUrl,
              titleId: cert.titleId,
              titleEn: cert.titleEn,
              issuer: cert.issuer,
              year: cert.year,
              validUntil: cert.validUntil,
              credentialUrl: cert.credentialUrl,
              shortDescriptionId: cert.fieldSummaryId,
              shortDescriptionEn: cert.fieldSummaryEn,
              fullDescriptionId: cert.fieldSummaryId,
              fullDescriptionEn: cert.fieldSummaryEn,
            };

            return (
              <div
                key={cert.id}
                onClick={() => handleSelectCert(certObj)}
                className="relative p-5 rounded-xs bg-white border-2 border-stone-800/15 shadow-[0_6px_20px_rgba(0,0,0,0.05)] hover:border-stone-800/40 transition-all flex flex-col justify-between cursor-pointer group"
              >
                <PaperClip
                  position={index % 2 === 0 ? "top-right" : "top-left"}
                  variant={index % 2 === 0 ? "silver" : "brass"}
                  size="sm"
                />

                <div>
                  <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-stone-200 font-mono text-[11px]">
                    <span className="font-bold text-stone-600 uppercase">
                      {cert.documentNumber}
                    </span>
                    <StampBadge
                      text={cert.clearanceStamp}
                      variant={cert.clearanceStamp === 'APPROVED' ? 'blue' : 'green'}
                      size="sm"
                      rotation={index % 2 === 0 ? -4 : 4}
                    />
                  </div>

                  {cert.imageUrl ? (
                    <div className="relative aspect-16/10 w-full mb-3 rounded-xs overflow-hidden border border-stone-300 bg-stone-100 shadow-2xs">
                      <Image
                        src={cert.imageUrl}
                        alt={language === 'id' ? cert.titleId : cert.titleEn}
                        fill
                        loading="lazy"
                        sizes="(max-width: 768px) 100vw, 360px"
                        className="object-cover group-hover:scale-105 transition-transform duration-300 contrast-[1.05]"
                      />
                    </div>
                  ) : null}

                  <h3 className="font-mono text-base sm:text-lg font-black uppercase text-stone-900 leading-snug group-hover:text-red-800 transition-colors">
                    {language === 'id' ? cert.titleId : cert.titleEn}
                  </h3>

                  <div className="flex items-center gap-2 mt-1.5 font-mono text-xs text-amber-900 font-semibold">
                    <Award className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>{cert.issuer}</span>
                    <span>·</span>
                    <span>{cert.year}</span>
                  </div>

                  <p className="text-xs text-stone-700 leading-relaxed font-sans mt-3">
                    {language === 'id' ? cert.fieldSummaryId : cert.fieldSummaryEn}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-stone-200 flex items-center justify-between font-mono text-xs">
                  <span className="text-[10px] text-stone-500 uppercase font-semibold">
                    BERLAKU: {cert.validUntil}
                  </span>

                  <span className="inline-flex items-center gap-1.5 font-bold text-stone-900 group-hover:text-red-800 transition-colors">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{language === 'id' ? 'Inspeksi' : 'Inspect'}</span>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Tactical Dossier Pagination Controller */}
      {totalPages > 1 && (
        <div className="p-4 sm:p-5 rounded-xs bg-[#f4ece0] border-2 border-stone-800/25 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
          {/* Index summary */}
          <div className="flex items-center gap-2 text-stone-700">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-800 shrink-0" />
            <span className="font-bold uppercase tracking-wider">
              {language === 'id'
                ? `ARSIP SERTIFIKAT ${startIndex + 1} - ${endIndex} DARI TOTAL ${totalCerts} KREDENSIAL`
                : `CERTIFICATE ARCHIVES ${startIndex + 1} - ${endIndex} OF ${totalCerts} CREDENTIALS`}
            </span>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
            <button
              type="button"
              onClick={() => handlePageChange(validCurrentPage - 1)}
              disabled={validCurrentPage === 1}
              className={cn(
                "px-3 py-1.5 rounded-xs border font-bold uppercase transition-all flex items-center gap-1 cursor-pointer",
                validCurrentPage === 1
                  ? "opacity-40 cursor-not-allowed border-stone-300 text-stone-400 bg-stone-200"
                  : "bg-white border-stone-800/30 text-stone-900 hover:bg-stone-900 hover:text-stone-100 shadow-2xs"
              )}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{language === 'id' ? 'SEBELUMNYA' : 'PREV'}</span>
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => handlePageChange(page)}
                  className={cn(
                    "w-8 h-8 rounded-xs border font-bold transition-all cursor-pointer flex items-center justify-center",
                    validCurrentPage === page
                      ? "bg-stone-900 text-stone-100 border-stone-950 shadow-xs font-black"
                      : "bg-white text-stone-700 border-stone-300 hover:bg-stone-200"
                  )}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handlePageChange(validCurrentPage + 1)}
              disabled={validCurrentPage === totalPages}
              className={cn(
                "px-3 py-1.5 rounded-xs border font-bold uppercase transition-all flex items-center gap-1 cursor-pointer",
                validCurrentPage === totalPages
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

      {/* Official Certificate Verification Modal (Identical to other themes) */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        {selectedCertificate && (
          <DialogContent className="max-w-2xl w-[95vw] max-h-[90vh] p-0 flex flex-col overflow-hidden bg-[#faf8f5] border-2 border-stone-800/30 text-stone-900 font-sans z-50">
            <div className="px-6 py-4 border-b border-stone-300 flex items-center justify-between gap-4 bg-stone-100/90 font-mono">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="p-2 rounded-xs bg-stone-200 border border-stone-300 text-stone-800">
                  <Award className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-900 tracking-wider">
                    VERIFIED CREDENTIAL ARCHIVE
                  </span>
                  <DialogTitle className="text-base sm:text-lg font-black uppercase text-stone-950 truncate max-w-sm sm:max-w-md">
                    {selectedTitle}
                  </DialogTitle>
                </div>
              </div>

              {selectedCertificate.credentialUrl && (
                <Button 
                  onClick={() => window.open(selectedCertificate.credentialUrl, '_blank', 'noopener,noreferrer')}
                  className="rounded-xs h-9 gap-1.5 font-mono font-bold uppercase text-xs tracking-wider bg-stone-900 hover:bg-stone-800 text-white shrink-0 cursor-pointer"
                >
                  <span className="hidden sm:inline">{language === 'id' ? 'Buka Dokumen Asli' : 'Open Credential'}</span>
                  <span className="sm:hidden">Dokumen</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-6 no-scrollbar">
              {/* High-Res Certificate Photo */}
              {selectedCertificate.imageUrl ? (
                <div className="relative aspect-video rounded-xs overflow-hidden border-2 border-stone-300 shadow-md bg-stone-100">
                  <Image 
                    src={selectedCertificate.imageUrl}
                    alt={selectedTitle} 
                    fill 
                    className="object-contain"
                    sizes="(max-width: 768px) 95vw, 680px"
                    quality={90}
                  />
                </div>
              ) : (
                <div className="aspect-video rounded-xs bg-stone-100 border border-dashed border-stone-300 flex flex-col items-center justify-center text-stone-500 font-mono">
                  <Award className="h-12 w-12 opacity-30 mb-2" />
                  <p className="text-xs font-bold uppercase">
                    {language === 'id' ? 'Pratinjau visual sertifikat tersimpan di arsip fisik.' : 'Credential document preview archived physically.'}
                  </p>
                </div>
              )}

              {/* Status & Validity Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
                <div className="bg-white p-3 rounded-xs border border-stone-300 text-center">
                  <p className="text-[10px] font-bold text-stone-500 uppercase mb-0.5">{language === 'id' ? 'Penerbit' : 'Issuer'}</p>
                  <p className="font-black text-stone-900 truncate">{selectedCertificate.issuer}</p>
                </div>
                <div className="bg-white p-3 rounded-xs border border-stone-300 text-center">
                  <p className="text-[10px] font-bold text-stone-500 uppercase mb-0.5">{language === 'id' ? 'Tahun Terbit' : 'Year'}</p>
                  <p className="font-black text-stone-900">{selectedCertificate.year}</p>
                </div>
                <div className="bg-white p-3 rounded-xs border border-stone-300 text-center">
                  <p className="text-[10px] font-bold text-stone-500 uppercase mb-0.5">{language === 'id' ? 'Masa Berlaku' : 'Validity'}</p>
                  <p className="font-black text-stone-900">{selectedCertificate.validUntil || (language === 'id' ? 'Seumur Hidup' : 'Lifetime')}</p>
                </div>
                <div className="bg-white p-3 rounded-xs border border-stone-300 text-center">
                  <p className="text-[10px] font-bold text-stone-500 uppercase mb-0.5">{language === 'id' ? 'Status' : 'Status'}</p>
                  <p className="font-black text-emerald-800">{language === 'id' ? 'Terkonfirmasi' : 'Verified'}</p>
                </div>
              </div>

              {/* Validation Narrative */}
              <div className="bg-white p-5 rounded-xs border border-stone-300 space-y-2">
                <h4 className="font-mono text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  <span>{language === 'id' ? 'NARASI VALIDASI KREDENSIAL' : 'CREDENTIAL VALIDATION NARRATIVE'}</span>
                </h4>
                <DialogDescription className="text-stone-700 leading-relaxed text-sm font-sans whitespace-pre-wrap">
                  {(language === 'id' ? selectedCertificate.fullDescriptionId : selectedCertificate.fullDescriptionEn) || 
                   (language === 'id' ? selectedCertificate.shortDescriptionId : selectedCertificate.shortDescriptionEn) || 
                   (language === 'id' ? 'Sertifikasi kompetensi resmi telah diverifikasi melalui pengujian standar industri.' : 'Official certification verified via industry standard assessment.')}
                </DialogDescription>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
};
