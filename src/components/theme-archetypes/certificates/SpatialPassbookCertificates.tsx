"use client";

import React from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Certificate } from '@/lib/types';
import { Award, Sparkles, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';

export const SpatialPassbookCertificates: React.FC<ThemeCertificatesVariantProps> = ({
  certificates,
  language,
  onSelectCertificate,
}) => {
  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
      {certificates.map((cert, idx) => {
        const title = (language === 'id' ? cert.titleId : (cert.titleEn || cert.titleId)) || cert.titleId || 'Sertifikat';
        const shortDesc = (language === 'id' ? cert.shortDescriptionId : (cert.shortDescriptionEn || cert.shortDescriptionId)) || '';
        const hasImage = typeof cert.imageUrl === 'string' && cert.imageUrl.trim().startsWith('http');

        return (
          <motion.div
            key={cert.id || idx}
            whileHover={{ y: -5, scale: 1.02 }}
            onClick={() => onSelectCertificate(cert)}
            className="cursor-pointer rounded-[2rem] bg-white/70 dark:bg-slate-900/60 backdrop-blur-2xl border-t border-t-white/95 border-x border-x-white/50 border-b border-b-white/20 shadow-[0_16px_40px_rgba(0,122,255,0.1)] hover:shadow-[0_24px_50px_rgba(0,122,255,0.22)] transition-all flex flex-col justify-between overflow-hidden group relative"
          >
            {/* Top Passbook Header */}
            <div className="px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 border-b border-white/40">
              <span className="flex items-center gap-1.5 text-blue-600 font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{language === 'id' ? 'Tiket Terverifikasi' : 'Verified Pass'}</span>
              </span>
              <span className="font-mono text-[10px] text-slate-500 bg-white/50 dark:bg-slate-800/50 px-2 py-0.5 rounded-full">
                {cert.year}
              </span>
            </div>

            {/* Certificate Preview Image */}
            <div className="relative aspect-video w-full bg-slate-100 dark:bg-slate-800/40 overflow-hidden">
              {hasImage ? (
                <Image
                  src={cert.imageUrl}
                  alt={title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-blue-500/50 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 dark:from-slate-900 dark:to-slate-800">
                  <Award className="w-12 h-12 mb-1" />
                  <span className="text-[10px] font-semibold">{language === 'id' ? 'Dokumen Kredensial' : 'Pass Document'}</span>
                </div>
              )}
              {/* VisionOS Specular glass shine */}
              <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Body */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="text-[11px] font-semibold text-blue-600 uppercase tracking-wide mb-1">
                  {cert.issuer}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors line-clamp-2">
                  {title}
                </h3>
                {shortDesc && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {shortDesc}
                  </p>
                )}
              </div>

              {/* Passbook barcode/nfc indicator */}
              <div className="pt-3 border-t border-white/40 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{language === 'id' ? 'Tersertifikasi' : 'Authenticated'}</span>
                </span>
                <span className="text-blue-600 font-semibold text-[11px] group-hover:translate-x-0.5 transition-transform">
                  {language === 'id' ? 'Buka Detail Tiket →' : 'View Pass Details →'}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
