"use client";

import React from 'react';
import { ThemeCertificatesVariantProps } from '@/types/theme-layout';
import { Certificate } from '@/lib/types';
import { Award, Stamp } from 'lucide-react';
import Image from 'next/image';
import { m as motion } from 'framer-motion';

export const JournalGalleryCertificates: React.FC<ThemeCertificatesVariantProps> = ({
  certificates,
  language,
  onSelectCertificate,
}) => {
  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 font-serif">
      {certificates.map((cert, idx) => {
        const title = (language === 'id' ? cert.titleId : (cert.titleEn || cert.titleId)) || cert.titleId || 'Sertifikat';
        const shortDesc = (language === 'id' ? cert.shortDescriptionId : (cert.shortDescriptionEn || cert.shortDescriptionId)) || '';
        const hasImage = typeof cert.imageUrl === 'string' && cert.imageUrl.trim().startsWith('http');

        return (
          <motion.div
            key={cert.id || idx}
            whileHover={{ y: -4, rotate: idx % 2 === 0 ? 0.5 : -0.5 }}
            onClick={() => onSelectCertificate(cert)}
            className="cursor-pointer rounded-2xl bg-[#fffcf7] dark:bg-[#1e1e2e] border-2 border-dashed border-amber-900/25 dark:border-amber-200/20 shadow-md hover:border-amber-800 transition-all flex flex-col justify-between overflow-hidden group p-3 relative"
          >
            {/* Washi tape pin on top */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-16 h-3 bg-amber-200/60 dark:bg-amber-900/40 rounded-xs rotate-1 pointer-events-none z-10 border border-amber-400/30" />

            {/* Vintage Postmark Header */}
            <div className="pt-2 px-2 pb-2 flex items-center justify-between text-xs italic text-amber-900/70 dark:text-amber-200/70 border-b border-amber-900/15 dark:border-amber-200/15">
              <span>{language === 'id' ? 'Ijazah Studio Pengrajin' : 'Artisan Studio Diploma'}</span>
              <span className="font-mono text-[10px] bg-amber-100 dark:bg-amber-950 px-2 py-0.5 rounded-sm">
                № {cert.year}
              </span>
            </div>

            {/* Certificate Preview Image */}
            <div className="relative aspect-video w-full rounded-xl bg-amber-50 dark:bg-slate-900 overflow-hidden border border-amber-900/10 my-3">
              {hasImage ? (
                <Image
                  src={cert.imageUrl}
                  alt={title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-103 transition-transform duration-500 filter sepia-[0.15]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-amber-800/40 dark:text-amber-300/40">
                  <Award className="w-10 h-10 mb-1" />
                  <span className="text-[10px] italic">{language === 'id' ? 'Arsip Kredensial' : 'Artisan Archive'}</span>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="px-2 pb-1 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider mb-1 font-mono">
                  {cert.issuer}
                </div>
                <h3 className="text-base font-bold text-[#3b2b1b] dark:text-[#cdd6f4] group-hover:text-amber-800 dark:group-hover:text-amber-300 transition-colors line-clamp-2">
                  {title}
                </h3>
                {shortDesc && (
                  <p className="text-xs text-[#5c4a38] dark:text-[#a6adc8] mt-2 line-clamp-2 leading-relaxed">
                    {shortDesc}
                  </p>
                )}
              </div>

              {/* Wax seal / stamp footer */}
              <div className="pt-3 border-t border-amber-900/15 dark:border-amber-200/15 flex items-center justify-between text-xs text-amber-900/70 dark:text-amber-200/70 font-mono">
                <span className="flex items-center gap-1">
                  <span className="text-amber-700">✦</span>
                  <span>{language === 'id' ? 'Kurasi Kriya' : 'Handcrafted Review'}</span>
                </span>
                <span className="text-amber-800 dark:text-amber-300 font-bold italic">
                  {language === 'id' ? 'Buka Rekam Jejak' : 'Read Record'}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
